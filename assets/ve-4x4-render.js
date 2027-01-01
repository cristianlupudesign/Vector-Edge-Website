/* ============================================================
   VECTOR EDGE - 4x4 DESIGNER: WEBGL RENDERER
   Puts flat panel artwork onto a PSD camera view exactly as Photoshop's smart objects do:
   panel px -> 4x4 bicubic Bezier mesh (the smart object's warp) -> rect-to-quad perspective
   (its nonAffineTransform) -> clipped by the design area's layer mask.
   Pass 1 renders the colour layer C (body colour, then each area's vinyl over it) into a
   framebuffer; pass 2 shows W*C + K*(1-C)*0.45, where K / W are the PSD rendered with the body
   black / white, so the PSD's own shadows, levels, spotlights and highlights come back on
   both paint and vinyl (0.45: the PSD lifts black paint to ~27% grey; vinyl black should read black).
   Number plates are not paint: pass 3 draws them straight over the result.  Data: VED4.VIEWS (ve-4x4-views.js).
   Close-up (1 January 2027): draw(.., box) shows one part of the picture, drawn again at the size of the
   canvas, so the lettering stays sharp. A panel canvas may hold only the part of the panel that is in the
   close-up: canvas.share = {x, y, w, h} in shares of the panel (V.panelPart works it out).
   ============================================================ */
window.VED4 = window.VED4 || {};
(function (V) {
  var GRID_U = 48, GRID_V = 24;

  /* homography mapping the unit square corners to quad (TL TR BR BL) */
  function homography(w, h, q) {
    var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = q[i * 2], v = q[i * 2 + 1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    /* gaussian elimination, 8x8 */
    for (var c = 0; c < 8; c++) {
      var p = c;
      for (var r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      var t = A[c]; A[c] = A[p]; A[p] = t; t = b[c]; b[c] = b[p]; b[p] = t;
      for (r = 0; r < 8; r++) {
        if (r === c) continue;
        var f = A[r][c] / A[c][c];
        for (var k = c; k < 8; k++) A[r][k] -= f * A[c][k];
        b[r] -= f * b[c];
      }
    }
    var m = b.map(function (v, i) { return v / A[i][i]; });
    return function (x, y) { var d = m[6] * x + m[7] * y + 1; return [(m[0] * x + m[1] * y + m[2]) / d, (m[3] * x + m[4] * y + m[5]) / d]; };
  }
  function bern(t) { var s = 1 - t; return [s * s * s, 3 * t * s * s, 3 * t * t * s, t * t * t]; }

  /* triangle mesh for one design area: positions in view px, uv in master panel (0..1) */
  function areaMesh(a, panelSize) {
    var sw = a.size[0], sh = a.size[1], H = homography(sw, sh, a.quad), P = a.mesh;
    var sx = a.a[0], sy = a.a[1], tx = a.a[2], ty = a.a[3];
    var pos = [], uv = [], idx = [];
    for (var j = 0; j <= GRID_V; j++) {
      for (var i = 0; i <= GRID_U; i++) {
        var u = i / GRID_U, v = j / GRID_V, x, y;
        if (P) {
          var bu = bern(u), bv = bern(v); x = 0; y = 0;
          for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) { var w = bu[c] * bv[r], pt = P[r * 4 + c]; x += w * pt[0]; y += w * pt[1]; }
        } else { x = u * sw; y = v * sh; }
        var p = H(x, y);
        pos.push(p[0], p[1]);
        uv.push((u * sw - tx) / sx / panelSize[0], (v * sh - ty) / sy / panelSize[1]);
      }
    }
    for (j = 0; j < GRID_V; j++) for (i = 0; i < GRID_U; i++) {
      var a0 = j * (GRID_U + 1) + i, a1 = a0 + 1, b0 = a0 + GRID_U + 1, b1 = b0 + 1;
      idx.push(a0, a1, b1, a0, b1, b0);
    }
    return { pos: new Float32Array(pos), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
  }

  /* the finest numbers the phone has: with mediump a close-up's letters would swim */
  var PREC = '\n#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  /* uBox: the part of the picture that is shown (x, y, w, h in view px); uPart: the part of the panel its canvas holds */
  var VS_MESH = 'attribute vec2 aPos;attribute vec2 aUV;uniform vec2 uSize;uniform vec4 uBox;uniform vec4 uPart;varying vec2 vUV;varying vec2 vScr;' +
    'void main(){vUV=(aUV-uPart.xy)/uPart.zw;vScr=aPos/uSize;vec2 q=(aPos-uBox.xy)/uBox.zw;gl_Position=vec4(q.x*2.0-1.0,1.0-q.y*2.0,0.0,1.0);}';
  var FS_MESH = PREC + 'uniform sampler2D uTex;uniform sampler2D uMask;varying vec2 vUV;varying vec2 vScr;' +
    'void main(){if(vUV.x<0.0||vUV.y<0.0||vUV.x>1.0||vUV.y>1.0)discard;' +
    'gl_FragColor=texture2D(uTex,vUV)*texture2D(uMask,vScr).r;}';
  var VS_FULL = 'attribute vec2 aPos;uniform vec2 uSize;uniform vec4 uBox;varying vec2 vTop;varying vec2 vFb;' +
    'void main(){vFb=aPos*0.5+0.5;vTop=(uBox.xy+vec2(vFb.x,1.0-vFb.y)*uBox.zw)/uSize;gl_Position=vec4(aPos,0.0,1.0);}';
  var FS_FULL = PREC + 'uniform sampler2D uK;uniform sampler2D uW;uniform sampler2D uC;uniform sampler2D uP;varying vec2 vTop;varying vec2 vFb;' +
    'void main(){vec3 k=texture2D(uK,vTop).rgb;vec3 w=texture2D(uW,vTop).rgb;vec3 c=texture2D(uC,vFb).rgb;float p=texture2D(uP,vTop).r;' +
    'gl_FragColor=vec4(mix(w,w*c+k*(1.0-c)*0.45,p),1.0);}';

  function Renderer(canvas) {
    var gl = canvas.getContext('webgl', { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: true });
    if (!gl) throw new Error('WebGL not available');
    this.gl = gl; this.canvas = canvas; this.tex = {}; this.meshes = {}; this.sent = {};
    function prog(vs, fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
        var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
        gl.attachShader(p, sh);
      });
      gl.linkProgram(p);
      return p;
    }
    this.pMesh = prog(VS_MESH, FS_MESH);
    this.pFull = prog(VS_FULL, FS_FULL);
    this.full = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.full);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.fb = gl.createFramebuffer();
    this.fbTex = null;
  }
  Renderer.prototype.texture = function (src, key) {
    var gl = this.gl, t = (key && this.tex[key]) || gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (key) this.tex[key] = t;
    return t;
  };
  /* where a point of a panel (in panel units) comes out on the picture, in view px. i: the area's number in the view */
  V.panelPoint = function (view, i, x, y) {
    var a = view.areas[i], u = x * a.a[0] + a.a[2], v = y * a.a[1] + a.a[3];
    if (a.mesh) {
      var bu = bern(u / a.size[0]), bv = bern(v / a.size[1]), X = 0, Y = 0;
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) { var w = bu[c] * bv[r], pt = a.mesh[r * 4 + c]; X += w * pt[0]; Y += w * pt[1]; }
      u = X; v = Y;
    }
    return (a.H || (a.H = homography(a.size[0], a.size[1], a.quad)))(u, v);
  };
  /* the part of area i's panel that a close-up shows, in shares of the panel; null: none of it */
  V.panelPart = function (view, i, box) {
    var a = view.areas[i], s = V.PANELS[a.panel], n = 40, x0 = 2, y0 = 2, x1 = -1, y1 = -1;
    for (var j = 0; j <= n; j++) for (var k = 0; k <= n; k++) {
      var p = V.panelPoint(view, i, s[0] * k / n, s[1] * j / n), mx = box.w * .06, my = box.h * .06;
      if (p[0] < box.x - mx || p[0] > box.x + box.w + mx || p[1] < box.y - my || p[1] > box.y + box.h + my) continue;
      x0 = Math.min(x0, k / n); x1 = Math.max(x1, k / n); y0 = Math.min(y0, j / n); y1 = Math.max(y1, j / n);
    }
    if (x1 < 0) return null;
    x0 = Math.max(0, x0 - 1.01 / n); y0 = Math.max(0, y0 - 1.01 / n); x1 = Math.min(1, x1 + 1.01 / n); y1 = Math.min(1, y1 + 1.01 / n);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  /* view: VED4.VIEWS entry; imgs: {k, w, masks[]} loaded Images; panels: {name: canvas};
     paint: [r,g,b] 0..1 body colour; box (optional): {x, y, w, h} in view px, W and H the size of the canvas to fill */
  Renderer.prototype.draw = function (view, imgs, panels, paint, box) {
    var gl = this.gl, VW = view.size[0], VH = view.size[1], self = this;
    box = box || { x: 0, y: 0, w: VW, h: VH, W: VW, H: VH };
    var W = Math.round(box.W || VW), H = Math.round(box.H || W * box.h / box.w);
    function frame(p) { gl.uniform2f(gl.getUniformLocation(p, 'uSize'), VW, VH); gl.uniform4f(gl.getUniformLocation(p, 'uBox'), box.x, box.y, box.w, box.h); }
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    if (!this.fbTex || this.fbW !== W || this.fbH !== H) {
      this.fbTex = gl.createTexture(); this.fbW = W; this.fbH = H;
      gl.bindTexture(gl.TEXTURE_2D, this.fbTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.fbTex, 0);
    }
    /* pass 1: colour layer */
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.viewport(0, 0, W, H);
    gl.clearColor(paint[0], paint[1], paint[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.pMesh);
    var pm = this.pMesh;
    frame(pm);
    function drawArea(a, i) {
      var cv = panels[a.flip ? a.panel + ':flip' : a.panel];
      if (!cv) return;
      var pt = cv.share || { x: 0, y: 0, w: 1, h: 1 };
      gl.uniform4f(gl.getUniformLocation(pm, 'uPart'), pt.x, pt.y, pt.w, pt.h);
      var key = view.id + ':' + i, m = self.meshes[key];
      if (!m) {
        m = self.meshes[key] = areaMesh(a, V.PANELS[a.panel]);
        m.bp = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.bp); gl.bufferData(gl.ARRAY_BUFFER, m.pos, gl.STATIC_DRAW);
        m.bu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.bu); gl.bufferData(gl.ARRAY_BUFFER, m.uv, gl.STATIC_DRAW);
        m.bi = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
      }
      var pk = 'panel:' + a.panel + (a.flip ? ':flip' : '');
      gl.activeTexture(gl.TEXTURE0);
      if (self.sent[pk] === cv) gl.bindTexture(gl.TEXTURE_2D, self.tex[pk]); else { self.texture(cv, pk); self.sent[pk] = cv; }   /* the same lettering again: a move of the camera */
      gl.uniform1i(gl.getUniformLocation(pm, 'uTex'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, self.tex['img:' + a.mask] || self.texture(imgs.masks[i], 'img:' + a.mask));
      gl.uniform1i(gl.getUniformLocation(pm, 'uMask'), 1);
      var lp = gl.getAttribLocation(pm, 'aPos'), lu = gl.getAttribLocation(pm, 'aUV');
      gl.bindBuffer(gl.ARRAY_BUFFER, m.bp); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.bu); gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.bi);
      gl.drawElements(gl.TRIANGLES, m.idx.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(lu);
    }
    function isPlate(a) { return a.panel.indexOf('plate') === 0; }
    view.areas.forEach(function (a, i) { if (!isPlate(a)) drawArea(a, i); });
    gl.disable(gl.BLEND);
    /* pass 2: K + (W - K) * C */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    var pf = this.pFull;
    gl.useProgram(pf);
    frame(pf);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex['img:' + view.k] || this.texture(imgs.k, 'img:' + view.k));
    gl.uniform1i(gl.getUniformLocation(pf, 'uK'), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tex['img:' + view.w] || this.texture(imgs.w, 'img:' + view.w));
    gl.uniform1i(gl.getUniformLocation(pf, 'uW'), 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.fbTex);
    gl.uniform1i(gl.getUniformLocation(pf, 'uC'), 2);
    /* outside the body the photo stays as rendered white (the fill also tints the floor) */
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tex['img:' + view.p] || this.texture(imgs.p, 'img:' + view.p));
    gl.uniform1i(gl.getUniformLocation(pf, 'uP'), 3);
    var la = gl.getAttribLocation(pf, 'aPos');
    gl.bindBuffer(gl.ARRAY_BUFFER, this.full); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(la);
    /* pass 3: number plates straight onto the picture */
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pm);
    frame(pm);
    view.areas.forEach(function (a, i) { if (isPlate(a)) drawArea(a, i); });
    gl.disable(gl.BLEND);
  };
  V.Renderer = Renderer;
})(window.VED4);

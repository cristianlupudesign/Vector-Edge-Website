/* Every number the reels use. The kit draws with these and the guide prints them: change them here only. Pixels are on a 1080 x 1920 frame, times are seconds. */
window.STYLE = {
  frame: { w: 1080, h: 1920, fps: 30, top: 270, bottom: 1248, side: 72 },
  colour: { oxford: '#00205C', white: '#FFFFFF', road: '#00338F', deep: '#0040BD', blue: '#0057FF', pale: '#D1DBEE', soft: '#B9C7E4', back: '#9DB2DC', tape: '#EEF2FA', yellow: '#E5E521', tyre: '#001643', line: '#C3CEE4' },
  type: { headline: [108, 170], lines: 3, number: 190, small: 56, label: 38 },
  highlight: { up: .735, height: .86, left: .09, right: .117 },
  ring: 16, cutLine: 6,
  logo: { x: 72, y: 330, w: 640 },
  road: { lane: 1320, dash: 16 },
  blade: { small: 180, medium: 300, large: 400 },
  shadow: { pressed: { y: 4, blur: 6 }, lifted: { y: 14, blur: 24 } },
  curl: { piece: 26, tape: 84 },
  time: { cut: .8, weed: .3, press: .35, slide: .5, peel: .9, change: .4, lean: .6, word: .3, wordPlus: 1, holdMin: 1.5, end: 3, min: 6, max: 15 },
  camera: { tilt: 36, turn: 14, zoom: 1.4 },
  van: { length: 550, height: 240 }, person: 175
};

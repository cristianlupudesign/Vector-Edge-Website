const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const svg=fs.readFileSync(__dirname+'/logo-mark.svg','utf8');const m=[...svg.matchAll(/<path fill="(#E5E521)"[^>]*d="([^"]+)"/g)];
const d=m.map(x=>x[2]).join(' ');const n=d.match(/-?\d+\.?\d*/g).map(Number);let lo=1e9,tx=0;for(let i=0;i<n.length;i+=2)if(n[i+1]>-1&&n[i+1]*-1+0<lo){lo=-n[i+1];tx=n[i]}
const only=process.argv.slice(2);const jobs=[];for(const l of['a','b','c'])for(const k of[1,2,3])if(!only.length||only.includes(l+k))jobs.push([l,k]);
const b=await chromium.launch({args:['--allow-file-access-from-files']});const run=async()=>{for(let j;j=jobs.shift();){const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log(j.join(''),e.message));
await p.goto('file://'+__dirname+'/look.html');await p.evaluate(x=>{window.MARK=x},{d,tx:229.5,ty:9.5});await p.evaluate(([l,k])=>go(l,k),j);await p.waitForTimeout(150);await p.screenshot({path:__dirname+`/${j.join('')}.png`});await p.close()}};
const t=Date.now();await Promise.all([run(),run(),run()]);console.log('ms',Date.now()-t,'blade',tx,-lo);await b.close()})()

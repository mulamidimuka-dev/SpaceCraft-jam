const c=require('@sparticuz/chromium'),p=require('puppeteer-core');(async()=>{
const b=await p.launch({executablePath:await c.executablePath(),args:[...c.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],headless:true,protocolTimeout:200000});
const g=await b.newPage();await g.setViewport({width:844,height:390});g.on('pageerror',e=>console.log('PAGEERR',e.message));
await g.goto('http://127.0.0.1:8000/index.html');await g.waitForFunction('window.ready||window.err',{timeout:150000}).catch(()=>console.log('timeout'));
await new Promise(r=>setTimeout(r,4000));console.log('err',await g.evaluate('window.err'),await g.evaluate("document.getElementById('info').textContent"));
await g.screenshot({path:'a.png'});const bad=await g.evaluate('!window.ready||!!window.err');await b.close();if(bad)process.exit(1)})();

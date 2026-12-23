const N=()=>({connect(){},start(){},frequency:{},gain:{}});global.AudioContext=function(){return{createOscillator:N,createBiquadFilter:N,createGain:N,resume(){}}};
const X=new Proxy(function(){},{get:(t,p)=>p=='getImageData'||p=='createImageData'?(a,b,w,h)=>({data:new Uint8ClampedArray(4096*1024)}):p==Symbol.toPrimitive?()=>0:X,apply:()=>X,set:()=>true});
const E={},el=()=>({style:{},getBoundingClientRect:()=>({x:0,y:0}),setPointerCapture(){},textContent:''});
global.window=global.self=global;const T=require('./assets/three.min.js');global.THREE=T;
T.WebGLRenderer=function(){return{domElement:el(),setPixelRatio(){},setSize(){},render(){}}};T.Clock=function(){this.getDelta=()=>.05};
global.document={body:{prepend(){},appendChild:e=>E[e.id]=e},getElementById:i=>E[i]||=el(),createElement:()=>({style:{},getContext:()=>X})};Object.assign(global,{innerWidth:800,innerHeight:400,devicePixelRatio:2});
let nx;global.requestAnimationFrame=f=>nx=f;global.setTimeout=()=>0;
(0,eval)(require('fs').readFileSync('assets/models.js','utf8')+require('fs').readFileSync('assets/index.html','utf8').split('<script>')[1].split('</script>')[0]);
const run=n=>{while(n--)nx()},p={pointerId:1};
E.acc.onpointerdown(p);E.fire.onpointerdown(p);run(400);console.log(E.kmh.textContent,E.info.textContent);
for(const b of['cam','cam','cam','tp','rain'])E[b].onclick(),run(100);
E.gar.onclick();E.next.onclick();run(20);E.gar.onclick();run(100);(0,eval)('ore=9');E.bld.onclick();run(50);for(let i=0;i<10;i++)E.arm.onclick(),run(30);E.gar.onclick();for(let i=0;i<10;i++)E.next.onclick(),run(3);console.log('TEST OK')

const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
 canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
 const mobile=innerWidth<=760;
 const peak=(a,b)=>Math.exp(-a*a-b*b);
 for(let j=0;j<165;j++){
  const z=j/165;
  for(let i=0;i<280;i++){
   const x=i/280,u=x+.08*z;
   const mountain=.53*peak((u-.77)*7,(z-.43)*5)+.29*peak((u-.99)*9,(z-.56)*7)+.19*peak((u-.58)*10,(z-.68)*6);
   const wave=.046*Math.sin(u*17+z*8)+.026*Math.sin(u*36-z*12)+.008*Math.cos(u*85+z*20);
   const y=.52+.61*z-mountain+wave;
   const px=w*(mobile?x*1.7-.68:x*.76+.24);
   const py=h*(mobile?y+.09:y-.07);
   if(px>w||px<0||py>h)continue;
   ctx.globalAlpha=Math.max(0,Math.min(1,(x-.24)*4,z*6))*(.48+.45*Math.sin(z*27+u*12)**2);
   ctx.fillStyle=mountain>.4?'#a5fff0':z>.63?'#40adcf':'#49edd0';
   const size=(mobile?.85:1.15)+z*1.05;
   ctx.fillRect(px,py,size,size);
  }
 }
}
new ResizeObserver(draw).observe(canvas);

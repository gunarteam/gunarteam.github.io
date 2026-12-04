
(()=>{
 if(window.__gunarCanvasInitialized)return;window.__gunarCanvasInitialized=true;


const ctx=document.querySelector('canvas').getContext('2d');
if(ctx){
function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function shape(color,points){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
const sky=ctx.createLinearGradient(0,0,0,145);sky.addColorStop(0,'#312b24');sky.addColorStop(.68,'#8d765f');sky.addColorStop(1,'#3d352d');box(0,0,360,145,sky);
for(let i=0;i<98;i++){let x=(i*149+23)%360,y=(i*i*19+7)%80;box(x,y,1,1,i%4?'#9e9184':'#ece5de')}
for(let y=-12;y<=12;y++){let w=Math.floor(Math.sqrt(145-y*y));box(304-w,29+y,2*w,1,'#d9cabb')}
for(let layer=0;layer<3;layer++){let pts=[[0,145]];for(let x=0;x<=363;x+=3)pts.push([x,Math.round(79+layer*15+12*Math.sin(x/21+layer*2)+6*Math.sin(x/8+layer))]);pts.push([363,145]);shape(['#776655','#635242','#433c33'][layer],pts)}
function pine(x,y,s,c){box(x,y,2*s,19*s,c);for(let j=0;j<7;j++)box(x-(j>>1)*s,y+j*2*s,(2+(j>>1)*2)*s,3*s,c)}
for(let i=0;i<90;i++){const x=i*5-8;pine(x,105+Math.round(8*Math.cos(x/15)),1,'#342d26')}
for(let i=0;i<28;i++){const x=i*15-10;pine(x,106+Math.round(14*Math.sin(x/17)),2,'#29231d')}
// Draw the mascot on an integer grid, including stepped highlights and headphone trim.
ctx.save();ctx.translate(193,19);ctx.scale(1.6,1.6);
shape('#1d1919',[[0,86],[2,78],[9,72],[19,67],[25,59],[28,46],[27,30],[24,24],[26,14],[31,8],[40,5],[50,6],[58,12],[61,19],[60,22],[70,25],[74,28],[72,32],[60,34],[55,39],[51,40],[50,55],[53,65],[61,70],[67,79],[69,86]]);
shape('#e8e1da',[[3,85],[6,79],[16,73],[23,68],[28,59],[31,46],[30,29],[28,22],[30,15],[36,10],[46,8],[54,12],[58,17],[58,26],[54,35],[48,38],[47,54],[50,66],[58,72],[64,80],[65,86]]);
shape('#afbbc0',[[3,85],[6,79],[16,73],[23,68],[28,59],[31,46],[30,30],[35,31],[38,42],[36,57],[32,68],[24,76],[14,79],[11,85]]);
shape('#ffecda',[[44,14],[51,13],[56,17],[56,20],[51,18],[43,18]]);
box(50,20,6,2,'#352e27');box(54,21,3,4,'#1d1919');box(55,21,1,1,'#fff');
shape('#ffa043',[[58,23],[62,23],[65,25],[71,26],[72,28],[69,30],[57,31],[55,28]]);box(58,31,10,2,'#cf8337');box(61,25,2,1,'#976534');
shape('#201b1b',[[20,26],[20,15],[24,8],[31,3],[39,1],[48,2],[55,5],[58,10],[55,12],[50,8],[42,6],[34,7],[28,11],[25,17],[25,27]]);
shape('#ffa147',[[22,20],[22,14],[26,8],[33,4],[42,3],[48,4],[49,5],[36,5],[29,8],[25,14],[24,20]]);
box(20,20,13,19,'#231e1e');box(18,23,15,13,'#2a241e');box(20,23,9,12,'#b76b1f');box(22,23,6,11,'#ff9936');box(24,26,2,5,'#744619');
box(30,36,3,5,'#2e2822');box(32,40,11,2,'#2e2822');box(42,38,6,4,'#1e1a1a');ctx.restore();
}


})();

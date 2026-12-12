// Offline procedural panorama for ASTRA. Run from the repository root with
// node tools/firmament.mjs (requires ImageMagick). No runtime asset downloads.
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
let seed=6102;
function random(){ seed=(1664525*seed+1013904223)>>>0; return seed/4294967296 }
const W=4096,H=1024,tau=2*Math.PI,scale=W/tau,Y=H-120;
const image=new Float32Array(W*H*3), noise=Float32Array.from({length:65536},random);
const {floor,sin,cos,abs,exp,max,min,hypot,sqrt}=Math;
const smooth=t=>t*t*(3-2*t), sat=v=>max(0,min(1,v)), mix=(a,b,t)=>a+t*(b-a);
function n(x,y){
 const a=floor(x),b=floor(y),i=(a&255)+((b&255)<<8),j=(i+256)&65535,t=smooth(x-a);
 return mix(mix(noise[i],noise[(i&65280)|((a+1)&255)],t),mix(noise[j],noise[(j&65280)|((a+1)&255)],t),smooth(y-b));
}
function fb(x,y){
 let s=0,a=.46;
 for(let i=0;i<8;i++){s+=n(x,y)*a; a*=.55;[x,y]=[1.73*x+1.16*y,1.73*y-1.16*x]}
 return s;
}
// Angular coordinates in the initial camera's sky. Tile the cloud field at the seam.
function cloud(x,y){
 const s=fb(x*3,y*6),t=fb(x*4+s*1.7,y*12+s*2),u=fb(x*9+s+t,y*32+t*4);
 const h=y-.27-.19*sin(x*3+.2)-.07*sin(x*7);
 return max(0,(t*.63+u*.51+s*.43-.59))*exp(-abs(h+s*.37-.2)*7);
}
for(let i=0;i<H;i++) for(let j=0;j<W;j++){
 const x=(j-W/2)/scale,y=(Y-i)/scale,k=(i*W+j)*3;
 let gas=cloud(x,y);
 if(x>2.78)gas=mix(gas,cloud(x-tau,y),smooth((x-2.78)/(Math.PI-2.78)));
 const z=max(0,y),a=.58+.42*sin(x*4+.5),light=exp(-z*6),rim=exp(-z*27),v=gas*gas*7,
 dust=n(j/2,i/2)*4+random()*2-3;
 let r=4+light*(36+55*(1-a))+rim*83+v*(75-48*a)+dust,
 g=8+light*(36+a*65)+rim*67+v*(42+49*a)+dust,
 b=24+light*(116+a*18)+rim*16+v*172+dust;
 // A grazing sun lights the far hemisphere. Rings lie in an inclined plane.
 const dx=(x+.367)*.96,dy=y-.266,dist=hypot(dx,dy),R=.139,
 X=dx*.948+dy*.318,Yp=-dx*.318+dy*.948,rho=hypot(X,Yp*6.9);
 let edge=exp(-abs(dist-R)*28),lit=sat(.61+(dx*.88-dy*.42)*3.3);
 if(dist<R){
  const d=sqrt(1-(dist/R)**2),band=fb(X*17,Yp*59-d*2);
  const f=exp(-d*5)*lit*lit;
  r=9+f*207+band*6;
  g=15+f*315+band*13;
  b=43+f*329+band*20;
  const glow=max(0,dx/R*.91-dy/R*.4-d*2)*band;
  r+=glow*106;g+=glow*144;b+=glow*161;
 }
 const shine=(edge*24+exp(-abs(dist-R)*480)*180)*lit;
 r+=shine*.63;g+=shine;b+=shine*1.5;
 if((dist>R||Yp<0)&&rho>.177&&rho<.35){
  const ring=exp(-abs(rho-.242)*45)*(.2+.8*n(rho*900,0))+
     .76*exp(-abs(rho-.302)*850)+.34*exp(-abs(rho-.218)*900);
  r+=ring*128;g+=ring*164;b+=ring*210;
 }
 image[k]=r;image[k+1]=g;image[k+2]=b;
}
function flare(x,y,w,h,c){
 for(let j=-Math.ceil(w);j<=w;j++) for(let i=-Math.ceil(h);i<=h;i++){
  const k=3*((y+i)*W+((x+j+W)%W)),t=exp(-5*((j/w)**2+(i/h)**2));
  for(let z=0;z<3;z++)image[k+z]+=c[z]*t;
 }
}
for(let j=0;j<15500;j++){
 const x=floor(random()*W),y=floor(random()*Y),a=(x-W/2)/scale,b=(Y-y)/scale;
 if(hypot((a+.367)*.96,b-.266)<.14||b<.033)continue;
 const size=random()**8,lum=(.04+random()**4)*min(1,b*7),c=[(j%7?158:255)*lum,197*lum,(j%7?255:165)*lum];
 flare(x,y,.55+size*1.7,.55+size*1.7,c);
 if(size>.84&&lum>.6){
  flare(x,y,9,9,c.map(t=>t*.29));flare(x,y,1,7,c);flare(x,y,7,1,c);
 }
}
// Distant floating city. Nearby towers are separate 3D meshes with parallax.
for(let layer=0;layer<3;layer++){
 for(let j=0;j<510-layer*110;j++){
  const x=floor(random()*W),h=floor((4+random()**4*69)*(.63+.55*cos(x*.023)**4)*(1-.17*layer)),
  w=floor(2+random()*(h*.12+layer*3)),base=floor(Y-22+layer*17+random()*10),top=base-h;
  const o=.46+.2*layer;
  for(let i=top;i<Y+28;i++) for(let u=0;u<w;u++){
   if(i<top+5&&u>w*.5)continue;
   const k=3*(i*W+(x+u)%W),fog=exp(-abs(i-base)*.05),v=1+fog*.6+(u<w*.4?.33:0);
   const windows=random()>.91&&u%3===0&&i%2;
   for(let z=0;z<3;z++)image[k+z]=mix(image[k+z],[14,28,62][z]*v+(windows?[68,110,158][z]:0),o);
  }
  if(h>39&&j%2===1)flare(x,top,3,4,[120,181,247]);
 }
}
const data=Buffer.from(new Uint8ClampedArray(image));
const jpg=execFileSync('convert',['-size',W+'x'+H,'-depth','8','rgb:-','-sampling-factor','4:4:4','-quality','94','jpg:-'],{input:data,maxBuffer:8388608});
// A data URI also works on file:// where WebGL cannot upload sibling images.
writeFileSync('astra/sky.js',"const ASTRA_SKY='data:image/jpeg;base64,"+jpg.toString('base64')+"';\n");

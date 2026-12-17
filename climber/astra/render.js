// ASTRA • WebGL 1 render passes. No input, simulation, or combat randomness here.
function createAstraRenderer(gl, program, quadVS, quad, faces) {
  const precision = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
  `;
  const camera = `
    uniform vec3 eye,forward,right,up;
    uniform vec2 scale,offset;
    uniform float time;
  `;
  const world = program(quadVS, precision + camera + `
    varying vec2 uv;
    uniform sampler2D sky;
    uniform vec3 center, light;
    uniform float power;
    const float tau=6.28318531;
    vec3 vista(vec3 ray){
      float a=atan(ray.x*.751806-ray.z*.659385, -ray.x*.659385-ray.z*.751806);
      vec2 coord=vec2(a, -asin(clamp(abs(ray.y),0.,1.))*4.)/tau+vec2(.5,.8828125);
      return texture2D(sky,coord).rgb;
    }
    float band(float distance,float weight){
      return 1.-smoothstep(0.,weight,abs(distance));
    }
    void main(){
      vec2 q=(uv*2.-1.-offset)/scale;
      vec3 ray=normalize(forward+right*q.x+up*q.y);
      vec3 space=vista(ray)*vec3(.74,.74,.86);
      float t=eye.y/max(.001,-ray.y);
      vec3 c=space;
      if(ray.y<0.){
        vec2 p=eye.xz+t*ray.xz;
        float r=length(p);
        float a=atan(p.y,p.x)/tau;
        float focus=length(p-center.xz);
        float farFade=1.-smoothstep(13.,44.,r);
        float fresnel=pow(1.-abs(ray.y),6.);
        vec3 ice=vec3(.13,.66,1.);
        // Smoked glass inlaid with concentric, independently moving scales.
        vec2 grid=abs(fract(p*.5+.5)-.5);
        float w=clamp(.00042*t*t,.006,.1);
        float seams=band(min(grid.x,grid.y),w*.55)*.10;
        float arc=abs(fract((r-.26)/3.15+.5)-.5)*3.15;
        float sweep=fract(a*12.+time*.13+floor((r+1.3)/3.15)*.5);
        float pen=band(arc,.013+w)*(.2+.59*step(.58,sweep))+.13*band(arc-.09,.014+w);
        float hashmarks=step(.94,fract(a*240.))*band(arc-.127,.086);
        float poles=band(fract(a*24.+.5)-.5,.015)*.086;
        float circuit=band(r-3.5,.035+w)*.62+band(r-3.6,.025+w)*.24;
        float ticks=step(.62,fract(a*80.+time*.35))*band(r-3.26,.094)*.56;
        float spokes=step(.80,fract(a*12.-time*.123))*band(r-2.78,.031+w);
        vec3 surface=vec3(.012,.035,.086)+space*(.13+.43*fresnel);
        surface+=ice*(seams+pen+hashmarks*.23+poles)*farFade;
        surface+=ice*(circuit+ticks+spokes*.75+.15*exp(-abs(r-3.4)*4.));
        surface+=vec3(.48,.31,.89)*(.04+.12*fresnel);
        // Contact light follows the actual core (including lunges) and hit pulses.
        float filament=sin(focus*26.-time*4.)*.05+.86;
        surface+=light*power*(.47*exp(-abs(focus-1.42)*2.2)+.2*exp(-focus*.35))*filament;
        surface*=1.-.72*exp(-focus*focus*.55);
        c=mix(surface,space,smoothstep(28.,83.,t));
      }
      gl_FragColor=vec4(c,1.);
    }`);
  const shell = program(`
    attribute vec3 p;
    attribute vec2 st;
    attribute vec3 lighting;
    varying vec2 coord;
    varying vec3 sun;
    varying float altitude;
    uniform float mirror;
    `+camera+`
    void main(){
      coord=st; sun=lighting; altitude=p.y;
      vec3 d=p*vec3(1.,mirror,1.)-eye;
      float z=dot(d,forward);
      gl_Position=vec4(vec2(dot(d,right),dot(d,up))*scale+offset*z,1.001*z-.10005,z);
    }`,precision+`
    varying vec2 coord;
    varying vec3 sun;
    varying float altitude;
    uniform float time,mirror,heat,wave,hit,iris;
    uniform vec3 light;
    uniform sampler2D atlas;
    float stripe(float x,float w){return 1.-smoothstep(.0,w,abs(x));}
    void main(){
      vec2 p=coord;
      if(mirror<0.)p.x+=.013*sin(gl_FragCoord.y*2.3+time*1.7);
      float r=length(p);
      vec3 m=texture2D(atlas,p*.5+.5).rgb;
      float phase=dot(p,vec2(.41,.74))+sun.x;
      float glint=pow(max(0.,cos(phase*3.-time*.87)),16.);
      float glow=.69+.31*sin(time*2.3+phase*4.);
      // R = stepped ceramic plates, G = emissive channels, B = brass.
      vec3 c=vec3(.012,.023,.064)+vec3(.25,.46,.68)*m.r*(.34+sun.x);
      c+=vec3(.25,.41,.47)*glint*m.r*(.4+sun.x);
      c+=vec3(.94,.61,.27)*m.b*(.69+glint*.8+sun.x*.37);
      c+=light*(m.g*(.92+glow*.55)+.15*pow(max(abs(p.x),abs(p.y)),12.));
      c+=vec3(.7,.98,1.)*smoothstep(.86,1.,m.g)*.47;
      c+=light*(.2+.15*glow)*exp(-abs(r-.32)*9.);
      // A recessed iris: the pupil moves behind the lip at grazing angles.
      if(r<.334){
        vec2 h=p+sun.yz*.066;
        float d=length(h);
        float a=atan(h.y,h.x);
        float gear=step(.51,fract(a*3.8197+time*.24));
        float orbit=stripe(d-.214,.016)*gear+stripe(d-.235,.007);
        float beams=pow(.5+.5*cos(6.*a+time*.84),12.);
        float f=exp(-d*12.)*(2.4+glow+2.*beams)+orbit;
        c=light*(f+.18*pow(max(0.,r/.334),3.));
        c+=vec3(1.,.89,.68)*(stripe(d-.105,.012)+1.7*exp(-d*26.));
        c+=light*(stripe(r-.318,.014)+.3*stripe(h.y,.006));
        c*=iris;
      }
      c+=light*hit*(m.r*.53+.086);
      c=mix(c,vec3(1.,.034,.095)+c*.35,heat*(1.-smoothstep(wave*1.42-.17,wave*1.42+.12,r)));
      float alpha=mirror<0.?.36*exp(-.38*altitude):1.;
      gl_FragColor=vec4(c,alpha);
    }`);
  // Downsample once per octave. Bilinear taps collect light over a much larger
  // footprint than the original full-resolution bloom without radial ghosting.
  const blur = program(quadVS,precision+`
    varying vec2 uv;
    uniform sampler2D source;
    uniform vec2 delta;
    uniform float threshold;
    vec3 tap(vec2 q){
      vec3 c=texture2D(source,q).rgb;
      return c*smoothstep(threshold-.14,threshold+.28,max(c.r,max(c.g,c.b)));
    }
    void main(){
      vec2 d=delta, e=d*vec2(1.,-1.);
      gl_FragColor=vec4((tap(uv+d)+tap(uv-d)+tap(uv+e)+tap(uv-e))*.25,1.);
    }`);
  const post = program(quadVS,precision+`
    varying vec2 uv;
    uniform sampler2D scene,nearGlow,midGlow,farGlow;
    uniform vec2 shake;
    uniform float damage,motion,pulse,loss;
    uniform vec3 accent;
    void main(){
      vec2 v=uv-.5;
      float edge=smoothstep(.3,.54,max(abs(v.x),abs(v.y)));
      vec2 p=uv+shake;
      vec3 c=texture2D(scene,p).rgb;
      vec3 soft=texture2D(nearGlow,p).rgb*.38+texture2D(midGlow,p).rgb*.64+texture2D(farGlow,p).rgb*.96;
      c+=soft*(1.-.72*c)/(1.+soft*.38);
      c=c*(1.04-.72*dot(v,v));
      if(motion>.01){
        vec2 streak=v*edge*motion;
        c.r=mix(c.r,texture2D(scene,p+streak*.021).r,edge*.49);
        c.b+=texture2D(scene,p-streak*.025).b*edge*.24;
        c+=accent*(.12*edge*motion);
      }
      c+=accent*pulse*(.054+edge*.14);
      c=mix(c,vec3(1.,.026,.105),damage*edge*.76);
      c=mix(c,vec3(dot(c,vec3(.25,.58,.17)))*vec3(.72,.8,.95),loss*.85);
      gl_FragColor=vec4(c,1.);
    }`);
  const cache=new Map();
  function use(p) {
    gl.useProgram(p);
    if(!cache.has(p)){
      const slots={};
      for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
        const {name}=gl.getActiveUniform(p,i);
        slots[name]=gl.getUniformLocation(p,name);
      }
      cache.set(p,slots);
    }
    return cache.get(p);
  }
  function plane(p) {
    const u=use(p), at=gl.getAttribLocation(p,'pos');
    gl.bindBuffer(gl.ARRAY_BUFFER,quad);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
    return u;
  }
  function texture() {
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return tex;
  }
  function sample(loc,tex,index=0){
    gl.activeTexture(gl.TEXTURE0+index);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.uniform1i(loc,index);
  }
  const sky=texture(), image=new Image();
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([8,19,46,255]));
  image.onload=()=>{
    gl.bindTexture(gl.TEXTURE_2D,sky);
    let src=image;
    if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<image.width){
      src=document.createElement('canvas');
      src.width=gl.getParameter(gl.MAX_TEXTURE_SIZE);
      src.height=src.width/4;
      src.getContext('2d').drawImage(image,0,0,src.width,src.height);
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  };
  image.src=ASTRA_SKY;
  const atlas=texture();
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,astraCoreAtlas());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const panels=gl.createBuffer(),data=new Float32Array(36*8);
  const mips=Array.from({length:5},()=>({tex:texture(),fb:gl.createFramebuffer()}));
  function cameraUniforms(u,v){
    for(const key of ['eye','forward','right','up','light'])gl.uniform3fv(u[key],v[key]);
    gl.uniform2f(u.scale,v.sx,v.sy);
    gl.uniform2fv(u.offset,v.offset);
    gl.uniform1f(u.time,v.time);
  }
  function backdrop(v){
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const u=plane(world);
    cameraUniforms(u,v);
    gl.uniform3fv(u.center,v.center);
    gl.uniform1f(u.power,v.power);
    sample(u.sky,sky);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.enable(gl.DEPTH_TEST);
  }
  function core(v){
    if(!v.vertices)return;
    const u=use(shell);
    cameraUniforms(u,v);
    sample(u.atlas,atlas);
    gl.uniform1f(u.heat,v.cue.energy);
    gl.uniform1f(u.wave,v.cue.wave);
    gl.uniform1f(u.hit,v.hit);
    gl.uniform1f(u.iris,v.lobby ? 1 : v.snipe ? .24 : .58);
    let i=0;
    const uv=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(const f of faces){
      const q=f.map(j=>v.vertices[j]),a=q[0],b=q[1],d=q[3];
      const U=b.map((x,k)=>(x-a[k])/2.6),V=d.map((x,k)=>(x-a[k])/2.6);
      const N=q[2].map((x,k)=>((x+a[k])*.5-v.center[k])/1.3);
      const E=v.eye.map((x,k)=>x-v.center[k]);
      const dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2];

      const l=Math.max(.02,.34+dot(N,[-.41,.69,.32])*.64);
      const dist=Math.hypot(...E);
      const light=[l,dot(U,E)/dist,dot(V,E)/dist];
      for(const j of [0,1,2,0,2,3]){
        data.set(q[j],i);data.set(uv[j],i+3);data.set(light,i+5);i+=8;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,panels);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
    for(const [key,n,at] of [['p',3,0],['st',2,12],['lighting',3,20]]){
      const slot=gl.getAttribLocation(shell,key);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot,n,gl.FLOAT,false,32,at);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(u.mirror,-1);
    gl.drawArrays(gl.TRIANGLES,0,i/8);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.uniform1f(u.mirror,1);
    gl.drawArrays(gl.TRIANGLES,0,i/8);
  }
  function finish(v,scene,width,height,shake,damage,motion,pulse){
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    let u=plane(blur),w=width,h=height,source=scene;
    for(let i=0;i<mips.length;i++){
      const m=mips[i];
      gl.bindFramebuffer(gl.FRAMEBUFFER,m.fb);
      gl.uniform2f(u.delta,(i?1.22:.66)/w,(i?1.22:.66)/h);
      gl.uniform1f(u.threshold,i?-.3:.54);
      w=Math.max(1,w>>1);h=Math.max(1,h>>1);
      if(m.w!==w||m.h!==h){
        m.w=w;m.h=h;
        gl.bindTexture(gl.TEXTURE_2D,m.tex);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,m.tex,0);
      }
      gl.viewport(0,0,w,h);
      sample(u.source,source);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      source=m.tex;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,width,height);
    u=plane(post);
    sample(u.scene,scene);sample(u.nearGlow,mips[0].tex,1);
    sample(u.midGlow,mips[2].tex,2);sample(u.farGlow,mips[4].tex,3);
    gl.uniform2fv(u.shake,shake);gl.uniform1f(u.damage,damage);
    gl.uniform1f(u.motion,motion);gl.uniform1f(u.loss,v.loss);
    gl.uniform3fv(u.accent,v.accent);gl.uniform1f(u.pulse,pulse);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.activeTexture(gl.TEXTURE0);
  }
  return {backdrop,core,finish};
}

// Material channels painted once, then mipmapped so thin etching survives at range.
function astraCoreAtlas(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  c.translate(512,512);
  c.lineJoin='bevel';
  function shape(color,width,...pts){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      shape('#240000',0,0,0,512,512,0,512);
      shape('#610000',0,7,190,108,160,260,315,243,343,88,343,35,298,7,298);
      shape('#9b0000',3,8,190,107,160,258,315);
      shape('#380000',0,18,199,101,173,242,315,231,327,94,327,43,284,18,284);
      shape('#007600',4,28,262,28,209,90,187);
      shape('#360000',0,128,140,476,488,290,488,263,440,263,347,286,303);
      shape('#009700',5,152,154,416,418);
      shape('#00ff00',10,209,210,268,269);
      shape('#0000cd',5,364,389,311,336,311,369);
      shape('#880000',0,3,312,27,312,80,365,229,365,248,384,248,458,3,458);
      shape('#220000',0,0,324,20,324,74,378,221,378,234,390,234,448,0,448);
      for(let j=0;j<14;j++)shape('#770000',6,71+j*11,398,58+j*11,427);
      shape('#0000eb',6,0,381,23,381,35,393);
      shape('#004300',4,8,454,222,454);
      shape('#8d0000',0,330,495,293,445,293,381,398,486,465,486,481,496);
      shape('#0000f2',9,473,481,434,443,396,443,337,384);
      shape('#005800',13,0,480,241,480,261,500);
      shape('#00fb00',6,0,480,193,480);
      shape('#00ff00',10,0,511,512,511);
      shape('#00ae00',4,0,497,113,497);
      c.restore();
    }
  }
  for(const [r,color,width,dash] of [[186,'#090000',23,[]],[192,'#00009f',4,[35,40]],[179,'#00fc00',8,[117,24]],[166,'#008100',5,[]]]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=width;c.setLineDash(dash);c.strokeStyle=color;c.stroke();
  }
  return canvas;
}

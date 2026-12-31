# Headless geometry-pass renderer. Run with EGL_PLATFORM=surfaceless, libEGL + GLES2, Pillow and ffmpeg.
import ctypes as C, sys,json,os,base64,struct,subprocess,io,threading
from PIL import Image,ImageDraw
P=C.c_void_p; I=C.c_int; U=C.c_uint; F=C.c_float; by=C.byref; S=C.c_char_p
def bind(lib,name,ret,*args):
 f=getattr(lib,name);f.restype=ret;f.argtypes=args;return f
E=C.CDLL('libEGL.so.1');G=C.CDLL('libGLESv2.so.2');W,H=216,468
def ei(*a):return (I*len(a))(*a)
d=bind(E,'eglGetDisplay',P,P)(None);a=I();b=I();assert bind(E,'eglInitialize',U,P,C.POINTER(I),C.POINTER(I))(d,by(a),by(b))
cfg=P();num=I();attrs=ei(0x3024,8,0x3023,8,0x3022,8,0x3025,16,0x3033,1,0x3040,4,0x3038)
assert bind(E,'eglChooseConfig',U,P,P,C.POINTER(P),I,C.POINTER(I))(d,attrs,by(cfg),1,by(num)) and num.value
surface=bind(E,'eglCreatePbufferSurface',P,P,P,P)(d,cfg,ei(0x3057,W,0x3056,H,0x3038))
bind(E,'eglBindAPI',U,U)(0x30a0)
ctx=bind(E,'eglCreateContext',P,P,P,P,P)(d,cfg,None,ei(0x3098,2,0x3038))
assert bind(E,'eglMakeCurrent',U,P,P,P,P)(d,surface,surface,ctx)
def gl(n,ret,*types):return bind(G,'gl'+n,ret,*types)
gshader=gl('CreateShader',U,U);src=gl('ShaderSource',None,U,I,C.POINTER(S),P);comp=gl('CompileShader',None,U);cp=gl('CreateProgram',U);att=gl('AttachShader',None,U,U);link=gl('LinkProgram',None,U);use=gl('UseProgram',None,U)
def shader(kind,code):
 sh=gshader(kind);s=S(code.encode());src(sh,1,by(s),None);comp(sh);ok=I();gl('GetShaderiv',None,U,U,C.POINTER(I))(sh,0x8b81,by(ok));assert ok.value;return sh
conf=json.loads(sys.stdin.buffer.readline());pr=cp();att(pr,shader(0x8b31,conf['vs']));att(pr,shader(0x8b30,conf['fs']));link(pr);use(pr)
loc=gl('GetUniformLocation',I,U,S);locs={k:loc(pr,k.encode()) for k in ['uEye','uRight','uUp','uFwd','uScale','uOffset','uDpr','uPoints','uGain']}
u3=gl('Uniform3f',None,I,F,F,F);u2=gl('Uniform2f',None,I,F,F);u1=gl('Uniform1f',None,I,F);gBuf=U();gl('GenBuffers',None,I,C.POINTER(U))(1,by(gBuf));gl('BindBuffer',None,U,U)(0x8892,gBuf)
vp=gl('VertexAttribPointer',None,U,I,U,U,I,P)
for name,size,offset in [('aPos',3,0),('aColor',4,12),('aSize',1,28)]:
 i=gl('GetAttribLocation',I,U,S)(pr,name.encode());gl('EnableVertexAttribArray',None,U)(i);vp(i,size,0x1406,0,32,P(offset))
enable=gl('Enable',None,U);disable=gl('Disable',None,U);depth=gl('DepthMask',None,U);blend=gl('BlendFunc',None,U,U);data=gl('BufferData',None,U,C.c_ssize_t,P,U);draw=gl('DrawArrays',None,U,I,I);getpx=gl('ReadPixels',None,I,I,I,I,U,U,P);err=gl('GetError',U)
enable(0xb71);gl('DepthFunc',None,U)(0x0203);gl('Viewport',None,I,I,I,I)(0,0,W,H);gl('ClearColor',None,F,F,F,F)(.019,.028,.079,1)
ff=subprocess.Popen(['ffmpeg','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',str(W)+'x'+str(H),'-r','10','-i','pipe:0','-an','-c:v','libx264','-threads','1','-preset','veryfast','-crf','32','-pix_fmt','yuv420p','-movflags','frag_keyframe+empty_moov','-f','mp4','pipe:1'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
sheet=[];result=[];thread=threading.Thread(target=lambda:result.append(ff.stdout.read()));thread.start();n=0
for row in sys.stdin.buffer:
 j=json.loads(row);depth(1);gl('Clear',None,U)(0x4000|0x0100)
 for k in ('uEye','uRight','uUp','uFwd'):u3(locs[k],*j[k])
 for k in ('uScale','uOffset'):u2(locs[k],*j[k])
 u1(locs['uDpr'],1.);u1(locs['uGain'],1)
 for i,s in enumerate(j['buffers']):
  if not s:continue
  if i==0:disable(0xbe2);depth(1)
  else:enable(0xbe2);depth(0);blend(0x302,0x303 if i==1 else 1)
  u1(locs['uPoints'],1. if i==5 else 0.);u1(locs['uGain'],.54 if i==3 else 1.)
  raw=base64.b64decode(s);data(0x8892,len(raw),C.c_char_p(raw),0x88e8);draw(1 if i==4 else 0 if i==5 else 4,0,len(raw)//32)
 buf=C.create_string_buffer(W*H*4);getpx(0,0,W,H,0x1908,0x1401,buf);assert err()==0
 im=Image.frombytes('RGBA',(W,H),buf.raw).transpose(Image.Transpose.FLIP_TOP_BOTTOM).convert('RGB')
 d=ImageDraw.Draw(im);d.rectangle((0,0,W,24),fill=(7,12,23));d.text((8,6),'CLIMBER ASTRA  |  '+j['floor'],fill=(207,244,255))
 d.rectangle((0,H-22,W,H),fill=(7,12,23));d.text((8,H-17),j['label'],fill=(242,208,158))
 if n%50 in [12,29,40]:sheet.append(im.copy().resize((108,234)))
 ff.stdin.write(im.tobytes());n+=1
ff.stdin.close();thread.join();assert ff.wait()==0 and n>0;sys.stdout.buffer.write(result[0])

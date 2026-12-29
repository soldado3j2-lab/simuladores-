"use strict";
// ===== Motor 3D propio (WebGL2), sin librerías =====
const M={mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 // traslación, giro Y, giro X, giro Z y escala
 t(x,y,z,ry=0,rx=0,rz=0,sx=1,sy=sx,sz=sx){const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rx),d=Math.sin(rx),e=Math.cos(rz),f=Math.sin(rz);
  return new Float32Array([(a*e+b*d*f)*sx,c*f*sx,(-b*e+a*d*f)*sx,0,(-a*f+b*d*e)*sy,c*e*sy,(b*f+a*d*e)*sy,0,b*c*sz,-d*sz,a*c*sz,0,x,y,z,1])},
 look(e,t){let zx=e[0]-t[0],zy=e[1]-t[1],zz=e[2]-t[2],l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;let xx=zz,xz=-zx;l=Math.hypot(xx,xz);xx/=l;xz/=l;const yx=zy*xz,yy=zz*xx-zx*xz,yz=-zy*xx;
  return new Float32Array([xx,yx,zx,0,0,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])}};
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2));
const cv=document.getElementById('c'),gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
const GEO={};
function mesh(n,p,no,ix){GEO[n]={p:new Float32Array(p),n:new Float32Array(no),i:new Uint16Array(ix)}}
function lathe(name,pr,seg=20,e=2,flat=false){const P=[],N=[],I=[];const sup=a=>{const c=Math.cos(a),s=Math.sin(a),k=Math.pow(Math.abs(c)**e+Math.abs(s)**e,-1/e);return[c*k,s*k]};
 const pt=(i,j)=>{const[c,s]=sup(j/seg*Math.PI*2);return[pr[i][0]*c,pr[i][1],pr[i][0]*s]};
 for(let i=0;i<pr.length-1;i++)for(let j=0;j<seg;j++){const q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],b=P.length/3;const dr=pr[i+1][0]-pr[i][0],dy=pr[i+1][1]-pr[i][1],l=Math.hypot(dr,dy)||1;
  q.forEach((v,k)=>{P.push(...v);const jj=flat?j+.5:j+(k>1?1:0),a=jj/seg*Math.PI*2;let c=Math.cos(a),s=Math.sin(a);if(e>2){c=Math.sign(c)*Math.abs(c)**(e-1);s=Math.sign(s)*Math.abs(s)**(e-1);const m=Math.hypot(c,s);c/=m;s/=m}N.push(c*dy/l,-dr/l,s*dy/l)});
  I.push(b,b+1,b+2,b,b+2,b+3)}mesh(name,P,N,I)}
{const mk=(n,r,s)=>{const P=[],N=[],I=[],g=s?[-.5,-.5+r,.5-r,.5]:[-.5,-.5+r*.3,-.5+r,.5-r,.5-r*.3,.5],k=g.length;for(let ax=0;ax<3;ax++)for(const s of[-.5,.5]){const b=P.length/3;for(const u of g)for(const v of g){const p=[0,0,0];p[ax]=s;p[(ax+1)%3]=u;p[(ax+2)%3]=v;const q=p.map(t=>Math.max(-.5+r,Math.min(.5-r,t))),d=p.map((t,i)=>t-q[i]),l=Math.hypot(...d);N.push(...d.map(t=>t/l));P.push(...q.map((t,i)=>t+d[i]/l*r))}
  for(let i=0;i<k-1;i++)for(let j=0;j<k-1;j++){const a=b+i*k+j;I.push(a,a+1,a+k+1,a,a+k+1,a+k)}}mesh(n,P,N,I)};mk('box',.06);mk('soft',.22);const mk2=mk;mk('losa',.05,1);
 const sp=[];for(let i=0;i<=12;i++){const a=-Math.PI/2+i/12*Math.PI;sp.push([Math.cos(a)*.5,Math.sin(a)*.5])}lathe('ball',sp,18);
 lathe('cyl',[[0,-.5],[.46,-.5],[.5,-.46],[.5,.46],[.46,.5],[0,.5]],20);lathe('cone',[[0,-.5],[.5,-.5],[.47,-.42],[.03,.48],[0,.5]],14);
 lathe('cono',[[0,-.5],[.5,-.5],[.34,-.18],[.2,.18],[.11,.44],[.07,.5],[0,.46]],16);lathe('nieve',[[0,.02],[.29,.02],[.25,.13],[.145,.42],[.09,.53],[0,.51]],16);
 // versiones ligeras para el mapa, donde hay cientos de piezas pequeñas
 const s2=[];for(let i=0;i<=7;i++){const a=-Math.PI/2+i/7*Math.PI;s2.push([Math.cos(a)*.5,Math.sin(a)*.5])}lathe('bola',s2,10);mk2('sua',.24,1);lathe('cil',[[0,-.5],[.5,-.5],[.5,.5],[0,.5]],10);const s3=[];for(let i=0;i<=5;i++){const a=-Math.PI/2+i/5*Math.PI;s3.push([Math.cos(a)*.5,Math.sin(a)*.5])}lathe('bolita',s3,7);{const P=[],N=[],I=[];for(let ax=0;ax<3;ax++)for(const s of[-.5,.5]){const b=P.length/3;for(const u of[-.5,.5])for(const v of[-.5,.5]){const p=[0,0,0],n=[0,0,0];p[ax]=s;p[(ax+1)%3]=u;p[(ax+2)%3]=v;n[ax]=s*2;P.push(...p);N.push(...n)}I.push(b,b+1,b+3,b,b+3,b+2)}mesh('cubo',P,N,I)}
 lathe('con',[[0,-.5],[.5,-.5],[0,.5]],9);
 lathe('rock',[[0,-.5],[.42,-.5],[.5,-.1],[.36,.32],[0,.5]],6,2,true);lathe('under',[[0,-.5],[.16,-.4],[.36,0],[.5,.42],[.5,.5],[0,.5]],7,2,true);
 lathe('roof',[[0,-.5],[.5,-.5],[.5,-.4],[0,.5]],4,2,true);
 const tr=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI*2;tr.push([.44+Math.cos(a)*.06,Math.sin(a)*.06])}lathe('ring',tr,28);
 const py=[0,.05,.1,.15,.2,.25,.34],pr=y=>.36-.42*y-.4*y*y;for(let i=0;i<6;i++)lathe('p'+i,[[pr(py[i]),py[i]],[pr(py[i+1]),py[i+1]]],28,3);
 mesh('quad',[-1,-1,0,1,-1,0,1,1,0,-1,1,0],Array(12).fill(0),[0,1,2,0,2,3])}
const TH={
 paramo:{sky:'#3f9be0',hor:'#d3ecf7',sea:'#f3f9fc',mt:'#5d8fb0',mt2:'#7fb59a',cap:'#86c440',cap2:'#79b838',soil:'#8a5a3a',und:'#6f4730',sun:'#fff0d2',amb:'#a9cdea',gnd:'#7d8a5c',dir:[.55,.95,.45],si:2.5,ai:.85,leaf:'#3f8f46'},
 bosque:{sky:'#4d94bd',hor:'#ffd9a0',sea:'#fff0d8',mt:'#a0808a',mt2:'#d09a62',cap:'#d9b03c',cap2:'#cfa232',soil:'#8a4b32',und:'#6b3828',sun:'#ffd59a',amb:'#b9b8c8',gnd:'#a07048',dir:[-.7,.7,.5],si:2.7,ai:.75,leaf:'#c9652a'},
 nevado:{sky:'#2c7fd0',hor:'#cfe6f8',sea:'#ffffff',mt:'#6f97bf',mt2:'#a9c6dd',cap:'#f2f7fc',cap2:'#e3edf7',soil:'#6d7f95',und:'#54657b',sun:'#fff6e6',amb:'#a5c6ee',gnd:'#8fa5bf',dir:[.6,.8,.35],si:2.1,ai:.8,leaf:'#2f7d6a'},
 noche:{sky:'#0a1534',hor:'#4b63a0',sea:'#6b7fb4',mt:'#24365f',mt2:'#1d2c50',cap:'#8b93a8',cap2:'#7a8299',soil:'#4d5570',und:'#3b425a',sun:'#a9c0ff',amb:'#4a62a8',gnd:'#2c3350',dir:[-.45,.9,.4],si:.85,ai:.75,leaf:'#2d6b5a'}};
TH.selva={sky:'#4aa3c9',hor:'#d9efd2',sea:'#e6f4e2',mt:'#4f8f7c',mt2:'#4c9a63',cap:'#5fae3a',cap2:'#549f35',soil:'#7a4a2c',und:'#5a3a26',sun:'#fff2c4',amb:'#a5d3bd',gnd:'#5f7a45',dir:[.45,.95,.5],si:2.4,ai:.85,leaf:'#2f8a3c',sno:0};
TH.lago={sky:'#3c94d8',hor:'#d6ecf5',sea:'#eef7fa',mt:'#4f7f86',mt2:'#6faa6a',cap:'#7fc043',cap2:'#71b23b',soil:'#80553a',und:'#654430',sun:'#fff0cf',amb:'#a7cfe8',gnd:'#71885a',dir:[.4,.95,.55],si:2.45,ai:.85,leaf:'#3a8a4e',sno:.12};
TH.quito={sky:'#3f8fd6',hor:'#dcebf5',sea:'#f4f7fb',mt:'#5d7a72',mt2:'#7da05c',cap:'#8fbf4a',cap2:'#84b344',soil:'#8d6244',und:'#6b4b37',sun:'#fff0d2',amb:'#a9c6e6',gnd:'#7d8a62',dir:[.42,.95,.5],si:2.5,ai:.85,leaf:'#4a8a46',sno:0};
TH.banos={sky:'#4a96cc',hor:'#e6e3d6',sea:'#f0efe6',mt:'#4f7d6a',mt2:'#5d9a63',cap:'#6fb043',cap2:'#64a33b',soil:'#5b4a45',und:'#443836',sun:'#ffe9c4',amb:'#a9c9d6',gnd:'#66784f',dir:[.5,.95,.42],si:2.5,ai:.85,leaf:'#2f8a44',sno:0};
TH.riel={...TH.quito,sky:'#4a94d2',cap:'#c9b45c',cap2:'#bfa950',soil:'#96643f',und:'#6d472f',leaf:'#7a9a46'};
TH.cuenca={...TH.quito,cap:'#86bd55',cap2:'#7ab24a',soil:'#a9684a',und:'#7c4a36'};
TH.costa={sky:'#2fa0dc',hor:'#d5f1f2',sea:'#d9f3f1',mt:'#5a9a8c',mt2:'#5fae74',cap:'#efd595',cap2:'#e7c981',soil:'#c39a5e',und:'#8f6d43',sun:'#fff1c8',amb:'#abd8e4',gnd:'#a89468',dir:[.5,.95,.4],si:2.3,ai:.85,leaf:'#2f9a46',sno:0};
TH.puerto={...TH.costa,cap:'#cfc7b4',cap2:'#c3baa5',soil:'#a58a6a',und:'#75604a'};TH.playa={...TH.costa};TH.islas={...TH.costa,cap:'#a9b06a',cap2:'#9da45f',soil:'#5a5054',und:'#403a40',leaf:'#5d9a4a'};
for(const k in TH)for(const j in TH[k])if(typeof TH[k][j]==='string')TH[k][j]=hex(TH[k][j]);
// De día el mundo flota en el cielo: entre las nubes blancas se ve azul
for(const k of['paramo','nevado','selva','lago','quito','banos','riel','cuenca','puerto','playa','islas','costa']){const T=TH[k];T.nub=[1.12,1.11,1.1];T.nub2=T.sky.map((q,i)=>q*.35+[.24,.38,.58][i]);T.sea=T.sky.map((q,i)=>q*.6+T.hor[i]*.4);T.mt=T.mt.map((q,i)=>q*.4+T.sky[i]*.6);T.mt2=T.mt2.map((q,i)=>q*.4+T.sky[i]*.6)}
const V3=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in mat4 m;layout(location=6)in vec4 c;`,F3=`#version 300 es
precision highp float;precision highp sampler2DShadow;`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}}
let R=null;
function initGL(){
 const main=prog(V3+`uniform mat4 vp,lp;out vec3 w,nn;out vec4 cc,sh;void main(){vec4 q=m*vec4(p,1.);w=q.xyz;vec3 s=vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz));nn=normalize(mat3(m)*(n/s));cc=c;sh=lp*vec4(w+nn*.035,1.);gl_Position=vp*q;}`,
 F3+`in vec3 w,nn;in vec4 cc,sh;out vec4 o;uniform vec3 eye,sd,sc,amb,gnd,hor;uniform vec4 pl[8];uniform sampler2DShadow sm;uniform sampler2D hm;uniform vec2 ho;uniform float tx,fogA;
 float H(vec2 q){return texture(hm,(q+ho)/24.).r*8.;}
 void main(){vec3 N=normalize(nn),V=normalize(eye-w);vec3 b=cc.rgb;float e=cc.a;
 vec3 s=sh.xyz/sh.w*.5+.5;float S=0.;for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)-.5,float(i>>1)-.5)*tx*1.4;S+=texture(sm,vec3(s.xy+d,s.z-.0012));}S*=.25;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)S=1.;
 float oc=0.;for(int i=0;i<4;i++){vec2 d=i<2?vec2(float(i)*.7-.35,0.):vec2(0.,float(i)*.7-1.75);oc+=clamp((H(w.xz+d)-w.y)*1.5,0.,1.);}float ao=1.-.13*oc;
 float nl=max(dot(N,sd),0.);vec3 L=sc*nl*S+mix(gnd,amb,N.y*.5+.5)*ao;
 for(int i=0;i<8;i++){vec3 d=pl[i].xyz-w;float r=dot(d,d);L+=vec3(1.,.62,.26)*pl[i].w*(max(dot(N,normalize(d)),0.)*.85+.15)/(1.+r*1.1);}
 vec3 hv=normalize(sd+V);float sp=pow(max(dot(N,hv),0.),40.)*S*.16;float rim=pow(1.-max(dot(N,V),0.),3.)*.22;
 vec3 k=b*L*(1.-e)+b*e*1.7+sc*sp*(1.-e)+amb*rim*(1.-e);
 float f=clamp((length(eye-w)-fogA)/26.,0.,1.);k=mix(k,hor,f*.8);if(w.y<-1.2)k=mix(k,hor,clamp((-1.2-w.y)*.13,0.,.75));
 k=k/(k*.28+.86);o=vec4(pow(k,vec3(1./2.2)),1.);}`);
 const dep=prog(V3+`uniform mat4 lp;void main(){gl_Position=lp*m*vec4(p,1.);}`,F3+`void main(){}`);
 const sky=prog(`#version 300 es
 out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,1.,1.);}`,
 F3+`in vec2 q;out vec4 o;uniform vec3 r,u,f,sky,hor,sea,mt,mt2;uniform vec4 k;uniform float t,nig,sno;
 float h1(float x){return fract(sin(x*91.3)*4711.7);}float ns(float x){float i=floor(x);return mix(h1(i),h1(i+1.),smoothstep(0.,1.,fract(x)));}
 void main(){vec2 s=q+k.zw;vec3 d=normalize(f+r*s.x*k.x+u*s.y*k.y);float el=asin(clamp(d.y,-1.,1.))+nig*0.+asin(-f.y)*.8,az=atan(-d.x,-d.z);
 vec3 c=mix(hor,sky,smoothstep(0.,.75,el));
 if(nig>.5){vec2 g=floor(vec2(az*70.,el*70.));float z=h1(g.x+g.y*57.);vec2 fr=fract(vec2(az*70.,el*70.))-.5;c+=step(.985,z)*smoothstep(.22,0.,length(fr))*vec3(.8,.85,1.)*smoothstep(.12,.4,el);}
 float ap=0.;for(int i=0;i<4;i++){float a0=-3.+float(i)*1.62,dd=abs(az-a0);float y=(.33-.05*float(i%2))*mix(.35,1.,sno)*exp(-dd*4.2)+.02;y+=(ns(az*22.)-.5)*.012;float a=smoothstep(0.,.004,y-el);
  float sn=smoothstep(0.,.012,el-(.155+.05*(ns(az*34.)-.5)+.03*(ns(az*90.)-.5)));vec3 m=mix(mt,mix(vec3(.93,.96,1.),mt,nig*.55),sn*sno)*(az>a0?.86:1.05);c=mix(c,mix(hor,m,.35+.65*smoothstep(-.02,.2,el)),a);}
 for(int i=0;i<2;i++){float g=float(i);float y=.075-g*.035+.05*(ns(az*(5.+g*4.)+g*9.)-.4)+.012*ns(az*31.+g*3.);c=mix(c,mix(hor,mix(mt,mt2,.5+g*.5),.45+g*.3),smoothstep(0.,.004,y-el));}
 float cl=.012+.022*ns(az*9.+t*.02)+.012*ns(az*23.-t*.03);c=mix(c,mix(sea,hor,smoothstep(0.,-.5,el)*.7),smoothstep(-.004,.02,cl-el));
 c=c/(c*.28+.86);o=vec4(pow(c,vec3(1./2.2)),1.);}`);
 const glow=prog(V3+`uniform mat4 vp;uniform vec3 r,u;out vec2 q;out vec4 cc;void main(){q=p.xy;cc=c;gl_Position=vp*vec4(m[3].xyz+r*p.x*m[0].x+u*p.y*m[1].y,1.);}`,F3+`in vec2 q;in vec4 cc;out vec4 o;void main(){float a=max(0.,1.-length(q));o=vec4(cc.rgb*a*a*cc.a,1.);}`);
 const mk=(n)=>{const g=GEO[n],vao=gl.createVertexArray();gl.bindVertexArray(vao);const B=(d,l)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)};B(g.p,0);B(g.n,1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.i,gl.STATIC_DRAW);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);for(let i=0;i<5;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(2+i,1)}gl.bindVertexArray(null);return{vao,ib,c:g.i.length,n:0}};
 const set=()=>Object.fromEntries(Object.keys(GEO).map(n=>[n,mk(n)]));
 const hm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,hm);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 R={main,dep,sky,glow,st:set(),dy:set(),hm,fb:gl.createFramebuffer(),sm:null,ss:0,ev:gl.createVertexArray()};shadowSize(2048)}
function shadowSize(n){if(R.sm)gl.deleteTexture(R.sm);R.ss=n;R.sm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,R.sm);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.bindFramebuffer(gl.FRAMEBUFFER,R.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,R.sm,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
// Listas de piezas: cada pieza es una malla + matriz + color + emisión
let sinSombra=false;// se enciende solo en computadoras lentas
let LIG=null;const LEJOS={ball:'bolita',soft:'sua',cyl:'cil',box:'cubo',cone:'con'},LIGERO={ball:'bola',soft:'sua',cyl:'cil',box:'losa',cone:'con'};
class Bag{constructor(){this.l={}}put(n,m,c,e=0){n=LIG&&LIG[n]||n;const a=this.l[n]||(this.l[n]=[]);a.push(...m,c[0],c[1],c[2],e)}clear(){for(const k in this.l)this.l[k].length=0;this.f=null}
 // Para mundos grandes: guarda las piezas y sube solo las que se ven (dentro de la pantalla y de más de px puntos)
 congelar(){this.f={};for(const n in this.l){const a=new Float32Array(this.l[n]),t=new Float32Array(a.length/20*2);for(let i=0;i<t.length;i+=2){const o=i*10,e=[0,4,8].map(k=>Math.hypot(a[o+k],a[o+k+1],a[o+k+2])).sort((x,y)=>y-x);t[i]=e[0];t[i+1]=e[1]}this.f[n]={a,t,b:new Float32Array(a.length)};this.l[n].length=0}}
 recortar(set,m,as,k,px){for(const n in set){const F=this.f[n],g=set[n];if(!F){g.n=0;continue}const{a,t,b}=F;let c=0;for(let i=0,o=0;o<a.length;i+=2,o+=20){const x=a[o+12],y=a[o+13],z=a[o+14],w=m[3]*x+m[7]*y+m[11]*z+m[15],r=t[i]*1.6/w*2.9;if(w<.5||t[i+1]*k/w<px||Math.abs(m[0]*x+m[4]*y+m[8]*z+m[12])/w>1.04+r/as||Math.abs(m[1]*x+m[5]*y+m[9]*z+m[13])/w>1.04+r)continue;for(let j=0;j<20;j++)b[c+j]=a[o+j];c+=20}
  g.n=c/20;if(c){gl.bindBuffer(gl.ARRAY_BUFFER,g.ib);gl.bufferData(gl.ARRAY_BUFFER,b.subarray(0,c),gl.DYNAMIC_DRAW)}}}
 up(set){for(const n in set){const a=this.l[n],g=set[n];g.n=a?a.length/20:0;if(g.n){gl.bindBuffer(gl.ARRAY_BUFFER,g.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW)}}}}
const cam={yaw:.5,pit:.72,dist:14,t:[0,0,0],sx:0,sy:0,eye:[0,0,0]};
function drawSet(s,skip){for(const n in s){const g=s[n];if(!g.n||n===skip)continue;gl.bindVertexArray(g.vao);gl.drawElementsInstanced(gl.TRIANGLES,g.c,gl.UNSIGNED_SHORT,0,g.n)}}
// Matriz de la cámara
function camara(){const as=cv.width/cv.height,fy=Math.tan(.33),n=.5,f=190,cp=Math.cos(cam.pit),e=[cam.t[0]+Math.sin(cam.yaw)*cp*cam.dist,cam.t[1]+Math.sin(cam.pit)*cam.dist,cam.t[2]+Math.cos(cam.yaw)*cp*cam.dist],v=M.look(e,cam.t);cam.eye=e;cam.v=v;cam.fy=fy;cam.as=as;
 cam.vp=M.mul(new Float32Array([1/(fy*as),0,0,0,0,1/fy,0,0,-cam.sx,-cam.sy,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]),v)}
function render(th,lights,rad,time){const T=conCielo(th),w=cv.width,h=cv.height;camara();const{as,fy,v,vp,eye:e}=cam;
 const l=Math.hypot(...T.dir),sd=T.dir.map(x=>x/l),lv=M.look([cam.t[0]+sd[0]*30,sd[1]*30,cam.t[2]+sd[2]*30],[cam.t[0],0,cam.t[2]]),lp=M.mul(new Float32Array([1/rad,0,0,0,0,1/rad,0,0,0,0,-2/59,0,0,0,-61/59,1]),lv);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,R.fb);gl.viewport(0,0,R.ss,R.ss);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(R.dep.p);gl.uniformMatrix4fv(R.dep.u.lp,false,lp);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,3);if(!sinSombra){drawSet(R.st,'ball');drawSet(R.dy,'quad');if(W.mapa)pintarSuelo()}gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 const r=[v[0],v[4],v[8]],u=[v[1],v[5],v[9]],fw=[-v[2],-v[6],-v[10]];let s=R.sky;gl.useProgram(s.p);gl.disable(gl.DEPTH_TEST);gl.uniform3fv(s.u.r,r);gl.uniform3fv(s.u.u,u);gl.uniform3fv(s.u.f,fw);for(const k of['sky','hor','sea','mt','mt2'])gl.uniform3fv(s.u[k],T[k]);gl.uniform4f(s.u.k,fy*as,fy,-cam.sx,-cam.sy);gl.uniform1f(s.u.t,time);gl.uniform1f(s.u.nig,th==='noche'?1:0);gl.uniform1f(s.u.sno,T.sno===0?0:1);gl.bindVertexArray(R.ev);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
 s=R.main;gl.useProgram(s.p);gl.uniformMatrix4fv(s.u.vp,false,vp);gl.uniformMatrix4fv(s.u.lp,false,lp);gl.uniform3fv(s.u.eye,e);gl.uniform3fv(s.u.sd,sd);gl.uniform3fv(s.u.sc,T.sun.map(x=>x*T.si));gl.uniform3fv(s.u.amb,T.amb.map(x=>x*T.ai*1.25));gl.uniform3fv(s.u.gnd,T.gnd.map(x=>x*T.ai));gl.uniform3fv(s.u.hor,T.hor);gl.uniform1f(s.u.fogA,cam.dist+5);gl.uniform1f(s.u.tx,1/R.ss);gl.uniform2f(s.u.ho,...W.ho);
 const pl=new Float32Array(32);lights.slice(0,8).forEach((q,i)=>pl.set(q,i*4));gl.uniform4fv(s.u.pl,pl);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.sm);gl.uniform1i(s.u.sm,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R.hm);gl.uniform1i(s.u.hm,1);drawSet(R.st);drawSet(R.dy,'quad');if(W.mapa)pintarSuelo();pintarNubes(T,time,sd,lp);if(W.mapa)pintarMar(T,time,sd,lp);
 gl.activeTexture(gl.TEXTURE0);const q=R.dy.quad;if(q.n){s=R.glow;gl.useProgram(s.p);gl.uniformMatrix4fv(s.u.vp,false,vp);gl.uniform3fv(s.u.r,r);gl.uniform3fv(s.u.u,u);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(q.vao);gl.drawElementsInstanced(gl.TRIANGLES,q.c,gl.UNSIGNED_SHORT,0,q.n);gl.depthMask(true);gl.disable(gl.BLEND)}}

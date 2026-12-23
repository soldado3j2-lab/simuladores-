"use strict";
// ===== Nubes: cada bolita es una esfera dibujada en un cuadrado (2 triángulos), así caben cientos y salen redondas =====
let NUB=[];// [x, y, z, radio]
const nube=(x,y,z,s,n=6,k=1)=>{// una nube: una bolita grande al centro y otras más chicas alrededor
 for(let i=0;i<n;i++){const a=i*2.4+k*7,d=i?(.55+rnd(i,k)*.75)*s:0,r=i?s*(.42+rnd(k,i)*.34):s*.82;NUB.push([x+Math.sin(a)*d*1.45,y+(i?-.12*s+rnd(i+k,3)*.22*s:.12*s),z+Math.cos(a)*d*.8,r])}};
function subirNubes(){if(!R.nub){const s=prog(`#version 300 es
 layout(location=0)in vec4 c;uniform mat4 vp;uniform vec3 r,u;uniform float t;out vec2 q;out vec3 ce;flat out float R,k;void main(){q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*1.1;k=fract(c.x*3.7+c.z*1.3)*6.28;ce=c.xyz+vec3(sin(t*.13+c.z*.12)*.22,sin(t*.4+c.x*.35+c.z*.2)*.05,0.);R=c.w;gl_Position=vp*vec4(ce+(r*q.x+u*q.y)*c.w,1.);}`,
 F3+`in vec2 q;in vec3 ce;flat in float R,k;out vec4 o;uniform mat4 vp,lp;uniform vec3 r,u,f,sd,luz,som,hor,eye;uniform float fogA,sin_s;uniform sampler2DShadow sm;
 void main(){float a=atan(q.y,q.x),b=1.+.035*sin(a*5.+k)+.02*sin(a*9.-k*2.),l=length(q)/b,al=smoothstep(0.,1.,(1.-l)/max(fwidth(l),1e-4)+.5);if(al<=.01)discard;
 float z=sqrt(max(0.,1.-l*l));vec3 N=normalize(r*q.x+u*q.y+f*z),w=ce+N*R;vec4 cp=vp*vec4(w,1.);gl_FragDepth=cp.z/cp.w*.5+.5;
 vec3 s=(lp*vec4(w+N*.05,1.)).xyz*.5+.5;float S=1.;if(sin_s<.5&&s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)S=texture(sm,vec3(s.xy,s.z-.003));
 float n=dot(N,sd)*.5+.5;vec3 c=mix(som,luz,smoothstep(.2,.92,n)*(.55+.45*S));c+=vec3(.10,.03,.02)*smoothstep(.55,.2,n);c=mix(c,mix(som,hor,.55),clamp((-1.6-w.y)*.13,0.,.55));
 c=mix(c,hor,clamp((length(eye-w)-fogA)/45.,0.,.75));c=c/(c*.28+.86);o=vec4(pow(c,vec3(1./2.2)),al);}`);
  const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(0,1);gl.bindVertexArray(null);R.nub={...s,vao,b,n:0}}
 gl.bindBuffer(gl.ARRAY_BUFFER,R.nub.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(NUB.flat()),gl.STATIC_DRAW);R.nub.n=NUB.length;NUB=[]}
function pintarNubes(T,time,sd,lp){const s=R.nub;if(!s||!s.n)return;const v=cam.v;gl.useProgram(s.p);gl.uniformMatrix4fv(s.u.vp,false,cam.vp);gl.uniformMatrix4fv(s.u.lp,false,lp);gl.uniform3f(s.u.r,v[0],v[4],v[8]);gl.uniform3f(s.u.u,v[1],v[5],v[9]);gl.uniform3f(s.u.f,v[2],v[6],v[10]);gl.uniform3fv(s.u.sd,sd);gl.uniform3fv(s.u.eye,cam.eye);gl.uniform3fv(s.u.hor,T.hor);
 gl.uniform3fv(s.u.luz,T.nub||T.sea.map(q=>q*1.12));gl.uniform3fv(s.u.som,T.nub2||T.sky.map((q,i)=>q*.42+T.sea[i]*.42));gl.uniform1f(s.u.t,calm?0:time);gl.uniform1f(s.u.fogA,cam.dist+8);gl.uniform1f(s.u.sin_s,sinSombra?1:0);gl.uniform1i(s.u.sm,0);
 gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);gl.bindVertexArray(s.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.n);gl.colorMask(true,true,true,true);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)}

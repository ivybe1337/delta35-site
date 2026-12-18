// Project a rotating disk at grazing incidence, plus two bent images around its shadow.
const canvas=document.querySelector('#sky'),flight=document.querySelector('#flight')
const origin=document.querySelector('#origin'),land=document.querySelector('#land')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const gl=canvas.getContext('webgl',{alpha:false,antialias:false})
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
let uniforms
if(gl){
  const program=gl.createProgram()
  function compile(type,source){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source);gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  compile(gl.VERTEX_SHADER,'attribute vec2 xy;void main(){gl_Position=vec4(xy,0.,1.);}')
  compile(gl.FRAGMENT_SHADER,`precision highp float;
uniform vec2 center;
uniform float radius,time,fade;
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float gas(float r,float a){
  vec2 p=vec2(r*19.,sin(a+time*.32/pow(max(1.,r),1.5)+r*1.4)*3.);
  return (.24+.7*noise(p)+.42*noise(p*3.1)+.23*noise(p*8.))*smoothstep(1.32,1.6,r)*exp(-.84*max(0.,r-1.6));
}
void main(){
  vec2 p=(gl_FragCoord.xy-center)/radius;
  float tilt=.19+.024*sin(time*.09);
  p=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*p;
  float d=length(p),a=atan(p.y,p.x);
  vec2 st=gl_FragCoord.xy*.18+p/max(.18,d*d)*21.;
  float star=step(.983,hash(floor(st)))*pow(max(0.,1.-2.*length(fract(st)-.5)),4.);
  float beam=.98-.46*cos(a);
  float shadow=smoothstep(.995,1.008,d);
  float glow=exp(-abs(d-1.)*3.)*.29+.095*exp(-abs(p.y)*1.5-.28*abs(p.x));
  float ring=.8*exp(-110.*abs(d-1.))+.22*exp(-24.*abs(d-1.));
  float bend=p.y>0.?1.:1.13;
  float r=length(p*vec2(1.,bend));
  float lens=gas(1.4+(r-1.045)*(p.y>0.?4.3:10.),a)*1.45;
  float inc=.14+.022*sin(.15*time);
  vec2 q=vec2(p.x,p.y/inc);
  float disc=gas(length(q),atan(q.y,q.x));
  float back=mix(1.,shadow,smoothstep(-.08,.06,p.y));
  float haze=.18*exp(-abs(p.y)*5.-abs(p.x)*.36);
  float light=(shadow*(glow+lens+ring)+back*(disc*1.95+haze)+.26*ring)*beam;
  vec3 color=vec3(.011,.014,.022)+shadow*star*vec3(.65,.72,.85);
  color+=fade*(1.-exp(-light*vec3(1.85,1.12,.61)));
  color+=fade*vec3(.05,.1,.17)*min(1.,light*light);
  gl_FragColor=vec4(color,1.);
}`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const loc=gl.getAttribLocation(program,'xy')
  gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(loc)
  uniforms=['center','radius','time','fade'].map(n=>gl.getUniformLocation(program,n))
}
function frame(t){
  const w=innerWidth,h=innerHeight,mobile=w<=700,still=motion.matches
  const u=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-h))
  const end=ease((u-.78)/.18)
  const x=w*(mobile?.5:.742-.242*end),y=h*(mobile?.677-.26*end:.485-.05*end)
  const radius=Math.min(w,h)*(mobile?.185:.153)
  const fade=1-.85*end
  if(gl){
    const scale=Math.min(devicePixelRatio,1600/w,1230/h)
    if(canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale)){
      canvas.width=w*scale;canvas.height=h*scale;gl.viewport(0,0,canvas.width,canvas.height)
    }
    gl.uniform2f(uniforms[0],x*scale,(h-y)*scale);gl.uniform1f(uniforms[1],radius*scale)
    gl.uniform1f(uniforms[2],still?0:t*.001);gl.uniform1f(uniforms[3],fade)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }else{
    canvas.style.background='radial-gradient(circle at '+x+'px '+y+'px,black '+(radius-2)+'px,#ffdaae '+radius+'px,#723712 '+(radius+3)+'px,transparent '+2*radius+'px)'
    canvas.style.opacity=fade
  }
  if(!flight)return
  const from=origin.getBoundingClientRect(),to=land.getBoundingClientRect()
  const active=!still&&u>.012&&u<.978
  origin.style.opacity=still||u<=.012?1:0
  land.style.opacity=still||u>=.978?1:0
  flight.style.display=active?'block':'none'
  if(!active)return
  const pull=ease((u-.012)/.124),orbit=clamp((u-.136)/.654),exit=ease((u-.81)/.168)
  const angle=3.35+orbit*Math.PI*5.0
  const distance=radius*(1.88-.76*orbit-.88*ease((orbit-.89)/.11))
  const ox=x+Math.cos(angle)*distance,oy=y+Math.sin(angle)*distance*.88
  const mix=(a,b,t)=>a+(b-a)*t
  const px=mix(mix(from.left+from.width/2,ox,pull),x-radius*Math.cos(exit*2.7)*(1-exit)+exit*(to.left+to.width/2-x),exit)
  const py=mix(mix(from.top+from.height/2,oy,pull),to.top+to.height/2,exit)
  const width=mix(mix(from.width,radius*(.94-.8*orbit),pull),to.width,exit)
  const stretch=1+Math.sin(pull*Math.PI)*.9+1.45*ease((orbit-.88)/.12)*(1-exit)
  flight.style.width=width+'px'
  flight.style.opacity=1-ease((u-.763)/.026)+ease((u-.808)/.035)
  flight.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-50%) rotate('+((angle-3.35)*pull*(1-exit))+'rad) scale('+stretch+','+1/Math.sqrt(stretch)+')'
  flight.style.filter='drop-shadow(0 0 '+(4+12*exit)+'px #fdd6ac88)'
}
let raf
function draw(t){
  raf=0;frame(t)
  if(!motion.matches&&gl&&!document.hidden)schedule()
}
function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
for(const event of ['resize','scroll','pageshow'])addEventListener(event,schedule,{passive:true})
motion.addEventListener('change',schedule)
document.addEventListener('visibilitychange',schedule)
schedule()

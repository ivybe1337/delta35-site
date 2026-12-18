const eye=document.getElementById('eye'),ctx=eye.getContext('2d')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const replay=document.getElementById('replay'),caption=document.getElementById('moment')
const stops=[[0,-85,5],[340,86,-28],[620,42,22],[1020,-130,-20],[1410,75,29],[1650,-32,-17],[1970,129,12],[2480,-100,24],[2810,35,-26],[3030,-84,5],[3550,115,-12],[3870,0,0],[6150,0,0],[6350,-90,17],[6800,0,0]]
const clamp=v=>Math.min(1,Math.max(0,v))
const ease=v=>clamp(v)**2*(3-2*clamp(v))
let start,raf
function circle(x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function draw(t){
  const time=reduce.matches?8500:Math.max(0,t-start)
  const found=ease((time-3920)/820),memory=ease((time-6800)/300)
  const blink=Math.max(...[945,2110,3290,6160].map(v=>Math.exp(-(((time-v)/74)**2))))
  const label=time<3870?'01 / High loss':time<6050?'02 / Recognition':time<6800?'03 / Interruption':'04 / Recall'
  caption.textContent='Illustration · '+label
  const [at,x,y]=stops.findLast(([at])=>at<=time)
  const prev=stops[Math.max(0,stops.findIndex(a=>a[0]===at)-1)]
  const slide=ease((time-at)/95)
  const px=prev[1]+(x-prev[1])*slide+(1-found)*3*Math.sin(time/14),py=prev[2]+(y-prev[2])*slide
  ctx.setTransform(1,0,0,1,480,295);ctx.clearRect(-480,-295,960,580)
  const shine=found*(1-ease((time-5950)/240))+memory
  const light=ctx.createRadialGradient(0,0,85,0,0,410)
  light.addColorStop(0,'rgba(110,210,255,'+shine*.58+')');light.addColorStop(1,'transparent')
  circle(0,0,430,light)
  ctx.save()
  ctx.scale(1,(1-.994*blink)*(.94+.14*shine+.04*Math.sin(time*.012)*(1-found)))
  const lid=new Path2D('M-407 43 C-209 -244 136 -239 406 -29 C194 154 -69 254 -407 43Z')
  const white=ctx.createRadialGradient(5,0,47,0,-40,410)
  white.addColorStop(0,'#fffefa');white.addColorStop(.65,found>.5?'#bfdaeb':'#d8b6ad');white.addColorStop(1,'#392e39')
  ctx.lineWidth=7;ctx.strokeStyle='#ada9ab';ctx.stroke(lid);ctx.clip(lid);ctx.fillStyle=white;ctx.fill(lid)
  ctx.globalAlpha=.36*(1-found)
  for(let i=0;i<41;i++){
    const side=i%2?1:-1,v=Math.sin(i*83)*133
    ctx.beginPath();ctx.moveTo(side*398,v)
    ctx.bezierCurveTo(side*279,v-40,side*315,v+27,side*(166+70*Math.cos(i)),v+15*Math.sin(i))
    ctx.strokeStyle='#982a35';ctx.lineWidth=1.4;ctx.stroke()
  }
  ctx.globalAlpha=1;ctx.translate(px,py)
  circle(0,0,136,'#071222')
  for(let i=0;i<660;i++){
    const a=i*2.39996,r=120+11*Math.sin(i*92)
    ctx.beginPath();ctx.moveTo(37*Math.cos(a),37*Math.sin(a));ctx.lineTo(r*Math.cos(a+.065),r*Math.sin(a+.065))
    ctx.strokeStyle='hsl('+(195+16*Math.cos(i))+' 62% '+(22+14*Math.sin(13*i)+35*shine)+'%)'
    ctx.lineWidth=2.4;ctx.stroke()
  }
  circle(0,0,38+32*shine,'#02050b')
  circle(39,-48,15+12*shine,'white');circle(77,-23,7,'#fff')
  ctx.restore()
  if(shine){
    ctx.save();ctx.translate(px+39,py-48)
    const burst=shine*(.52+.48*Math.exp(-(((time-4700)/410)**2)))
    ctx.globalAlpha=burst
    for(const scale of [1,.43]){
      ctx.beginPath();ctx.moveTo(-240*scale,0);ctx.quadraticCurveTo(0,7,0,152*scale);ctx.quadraticCurveTo(5,0,240*scale,0);ctx.quadraticCurveTo(0,-6,0,-152*scale);ctx.quadraticCurveTo(-7,0,-240*scale,0);ctx.fillStyle='#fff';ctx.fill();ctx.rotate(.71)
    }
    ctx.restore()
  }
  if(time<8500)raf=requestAnimationFrame(draw)
}
function begin(){cancelAnimationFrame(raf);start=performance.now();replay.hidden=reduce.matches;draw(start)}
replay.onclick=begin;reduce.addEventListener('change',begin);begin()

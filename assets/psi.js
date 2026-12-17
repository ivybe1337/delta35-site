/* Pzyke living emblem: the psi with its orbiting fibers of possibility.
   Fibers are born at the bottom spike, orbit the central mass clockwise,
   and come apart at the top right, through the gap where space folds. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const base=new URL('.',document.currentScript.src).href;
const W=678,H=434,CX=339,CY=222,RX=330,RY=192,TILT=-8*Math.PI/180;
const BIRTH=62*Math.PI/180,DEATH=306*Math.PI/180,SPAN=DEATH-BIRTH;
const BX=500,BY=398;
const rnd=(a,b)=>a+Math.random()*(b-a);
const imgs={};
const load=src=>imgs[src]||(imgs[src]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=base+src}));
function fibers(n){const f=[];for(let i=0;i<n;i++)f.push({k:rnd(.84,1.08),q:rnd(.62,1.12),t:TILT+rnd(-.2,.2),len:rnd(.5,1.4),dur:rnd(7,13),off:Math.random(),w:rnd(.5,1.5),a:rnd(.35,.9),wob:rnd(0,6.28)});return f}
function pt(f,phi,time){
  const ripple=1+.018*Math.sin(phi*5+time*1.7+f.wob);
  const x=RX*f.k*ripple*Math.cos(phi),y=RY*f.q*f.k*ripple*Math.sin(phi);
  const c=Math.cos(f.t),s=Math.sin(f.t);return[CX+x*c-y*s,CY+x*s+y*c]}
class Mark{
  constructor(el){
    this.el=el;this.src=el.dataset.psi||'emblem.png';this.h=this.src==='logo.png'?502:H;
    this.small=el.clientWidth<90;this.big=el.clientWidth>400;
    this.f=fibers(this.small?7:this.big?42:24);this.p=[];
    const c=this.c=document.createElement('canvas');c.className='pz';c.setAttribute('aria-hidden','true');el.appendChild(c);
    this.x=c.getContext('2d');this.on=true;
    load(this.src).then(i=>{this.img=i;el.classList.add('live');this.size();this.draw(performance.now()/1000)});
    new ResizeObserver(()=>this.size()).observe(el);
    if(!RM)new IntersectionObserver(es=>{this.on=es[0].isIntersecting}).observe(el);
  }
  size(){const w=this.el.clientWidth;if(!w)return;const d=Math.min(devicePixelRatio||1,this.big?1.5:2);
    this.cw=W*1.24;this.ch=this.h+H*.36;const s=w/W;this.u=1/s;
    this.c.width=Math.round(this.cw*s*d);this.c.height=Math.round(this.ch*s*d);this.k=s*d;if(this.img)this.draw(performance.now()/1000)}
  draw(time){const x=this.x;if(!this.img||!this.k)return;
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.c.width,this.c.height);
    x.setTransform(this.k,0,0,this.k,this.k*W*.12,this.k*H*.18);
    this.pass(time,-1);
    x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(this.img,0,0,W,this.h);
    this.pass(time,1);this.parts(time)}
  pass(time,side){const x=this.x;x.globalCompositeOperation='lighter';x.lineCap='round';
    const lw=(this.small?.8:this.big?1:.75)*this.u;
    for(const f of this.f){
      const u=((time/f.dur+f.off)%1);const head=BIRTH+u*(SPAN+f.len)-0;const tail=head-f.len;
      const a0=Math.max(BIRTH,tail),a1=Math.min(DEATH,head);if(a1<=a0)continue;
      const steps=Math.max(4,Math.ceil((a1-a0)/.05));let prev=null;
      for(let j=0;j<=steps;j++){const phi=a0+(a1-a0)*j/steps;const P=pt(f,phi,time);
        const front=Math.sin(phi)>0?1:-1;
        if(prev&&front===side){
          const along=(phi-tail)/f.len;const life=Math.min(1,(phi-BIRTH)/.5)*Math.min(1,(DEATH-phi)/.7);
          const al=f.a*Math.max(0,life)*(.15+.85*along);
          if(al>.01){const dz=Math.max(0,1-(DEATH-phi)/.7);
            x.strokeStyle=`rgba(${225+30*dz|0},${232-60*dz|0},${255-120*dz|0},${al})`;
            x.lineWidth=f.w*lw*(1-.6*dz);
            if(dz>.25&&(j%3===0))continue;
            x.beginPath();x.moveTo(prev[0],prev[1]);x.lineTo(P[0],P[1]);x.stroke()}}
        prev=P}
      if(side===1&&head>DEATH-.6&&head<DEATH+f.len&&Math.random()<(this.small?.1:.6)){const P=pt(f,Math.min(head,DEATH)-rnd(0,.3),time);
        const dx=P[0]-CX,dy=P[1]-CY,m=Math.hypot(dx,dy)||1;this.p.push({x:P[0],y:P[1],vx:dx/m*rnd(10,40)+rnd(-10,10),vy:dy/m*rnd(10,40)-rnd(5,25),l:1,d:rnd(.6,1.4),hot:1})}
    }
    if(side===1&&!this.small)for(let i=0;i<(this.big?4:2);i++){const a=rnd(0,6.28),r=rnd(30,95);
      this.p.push({x:BX+Math.cos(a)*r,y:BY+Math.sin(a)*r*.7,tx:pt(this.f[i%this.f.length],BIRTH,time),l:1,d:rnd(.7,1.3),hot:0})}
  }
  parts(time){const x=this.x,dt=1/60;x.globalCompositeOperation='lighter';
    const keep=[];for(const p of this.p){p.l-=dt/p.d;if(p.l<=0)continue;
      if(p.hot){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=6*dt;x.fillStyle=`rgba(255,${150+80*p.l|0},${110*p.l|0},${.8*p.l})`;const s=(this.small?1.1:1.5)*this.u*p.l;x.fillRect(p.x-s/2,p.y-s/2,s,s)}
      else{p.x+=(p.tx[0]-p.x)*dt*2.2;p.y+=(p.tx[1]-p.y)*dt*2.2;const al=Math.sin(p.l*Math.PI)*.85;x.fillStyle=`rgba(200,225,255,${al})`;const s=1.3*this.u;x.fillRect(p.x-s/2,p.y-s/2,s,s)}
      keep.push(p)}
    this.p=keep.length>900?keep.slice(-900):keep}
}
const marks=[...document.querySelectorAll('.lg[data-psi]')].map(el=>new Mark(el));
let fav=null;const link=document.querySelector('link[rel=icon]');
if(link){const host=document.createElement('span');host.className='lg';host.dataset.psi='emblem-64.png';host.style.cssText='position:fixed;left:-200px;top:0;width:32px;height:20px;';document.body.appendChild(host);fav=new Mark(host);fav.on=true;fav.small=true;fav.f=fibers(6)}
let jm=null;
if(!RM){const jh=document.createElement('span');jh.className='lg';jh.dataset.psi='emblem.png';jh.setAttribute('aria-hidden','true');jh.style.cssText='position:fixed;left:-4000px;top:0;width:440px;height:282px;';document.body.appendChild(jh);jm=new Mark(jh);window.pzJourney={mark:jm,want:false}}
if(RM)return;
let last=0,lf=0;
(function tick(ts){requestAnimationFrame(tick);if(ts-last<1000/50)return;last=ts;const t=ts/1000;
  for(const m of marks)if(m.on)m.draw(t);
  if(jm&&window.pzJourney.want)jm.draw(t);
  if(fav&&ts-lf>140&&fav.img){lf=ts;fav.draw(t);try{link.href=fav.c.toDataURL('image/png')}catch(e){}}
})(0);
})();

/* Pzyke: a viewport onto a distant singularity.
   The emblem leaves the motto at the top of the page, spirals toward the
   event horizon, fights the pull, slingshots around the hole and comes
   home above the wordmark at the bottom of the page. */
(()=>{
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const cv=document.querySelector('.stage .bh');if(!cv)return;
const doc=document.documentElement;doc.classList.add('journey');
const x=cv.getContext('2d');
const base=new URL('.',document.currentScript.src).href;
const EW=678,EH=434;
const psi=document.querySelector('h1 .psi'),land=document.querySelector('.landing .land'),
      contact=document.querySelector('.contact'),layers=document.querySelector('.layers');
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,
      ss=t=>t*t*(3-2*t),TAU=Math.PI*2;

/* emblem and two tinted copies for the colour split near the horizon */
const em=new Image();let tR=null,tC=null;
em.onload=()=>{const mk=c=>{const k=document.createElement('canvas');k.width=340;k.height=218;const g=k.getContext('2d');
  g.drawImage(em,0,0,340,218);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,340,218);return k};
  tR=mk('#ff5a3c');tC=mk('#4cc8ff')};
em.src=base+'emblem.png';

let W=0,H=0,D=1,mob=false,parts=[],yA=1,yB=2,yC=3,maxY=1;
function measure(){
  maxY=Math.max(1,doc.scrollHeight-innerHeight);
  const ct=contact?contact.getBoundingClientRect().top+scrollY:maxY;
  yA=innerHeight*.6;yC=maxY;
  yB=cl(ct-innerHeight*.95,yA+innerHeight*.5,yC-innerHeight*.35);
}
function size(){
  mob=innerWidth<760;D=Math.min(devicePixelRatio||1,mob?1:1.5);W=innerWidth;H=innerHeight;
  cv.width=Math.round(W*D);cv.height=Math.round(H*D);
  const n=mob?520:1800;
  if(parts.length!==n){parts=[];for(let i=0;i<n;i++)parts.push({u:Math.pow(Math.random(),1.6),a:rnd(0,TAU),w:rnd(.85,1.15),b:rnd(.3,1)})}
  measure();
}
addEventListener('resize',size);new ResizeObserver(measure).observe(document.body);size();

/* where the hole sits as the page goes by: smooth, no jumps */
const KD={g:[0,.22,.5,.8,.93,1],x:[.70,.64,.36,.30,.5,.5],y:[.47,.5,.5,.5,.42,.40],s:[1,.96,.9,.88,1,.82],a:[1,.66,.5,.42,.62,.4]};
const KM={g:[0,.22,.5,.8,.93,1],x:[.5,.5,.5,.5,.5,.5],y:[.30,.36,.38,.36,.30,.22],s:[1,.95,.9,.9,1,.7],a:[.62,.46,.4,.4,.45,.2]};
function key(K,f,g){const G=K.g;let i=0;while(i<G.length-2&&g>G[i+1])i++;const t=ss(cl((g-G[i])/(G[i+1]-G[i])));return lerp(K[f][i],K[f][i+1],t)}

/* the logo's path, in coordinates relative to the hole */
function spiral(j,rs,ro,idle,time){
  const TL=.42;let R,ph,s,q;
  const R0=ro*1.55,Rm=rs*1.32;
  if(j<.7){const e=ss(j/.7);R=R0*Math.pow(Rm/R0,Math.pow(e,.9));ph=2.5+TAU*2.6*e;s=lerp(1,.17,Math.pow(e,.8))}
  else if(j<.82){const e=(j-.7)/.12,env=Math.sin(Math.PI*e);R=Rm*(1+env*(.07*Math.sin(time*9)+.04*Math.sin(time*23)));ph=2.5+TAU*2.6+TAU*.55*e;s=.17*(1+env*.12*Math.sin(time*11))}
  else{const e=ss((j-.82)/.18);R=lerp(Rm,ro*1.7,Math.pow(e,1.6));ph=2.5+TAU*3.15+Math.PI*1.05*Math.pow(e,.55);s=lerp(.17,.55,Math.pow(e,1.4))}
  ph+=idle;
  q=cl(1-(R-rs*1.3)/(rs*3.4));
  const px=R*Math.cos(ph),py=R*Math.sin(ph)*TL;
  const tx=-Math.sin(ph),ty=Math.cos(ph)*TL,tm=Math.hypot(tx,ty)||1;
  return{x:px,y:py,s,q,ph,tau:Math.atan2(ty/tm,tx/tm),behind:Math.sin(ph)<0}
}

let ys=scrollY,idle=0,lastT=performance.now(),hist=[],hk=0,fillLast=-1,awayLast=null,landLast=-1;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-lastT)/1000);lastT=now;const time=now/1000;
  const sy=scrollY;ys+=(sy-ys)*(1-Math.exp(-dt*11));if(Math.abs(sy-ys)<.4)ys=sy;
  const g=cl(ys/maxY),K=mob?KM:KD;
  const cx=W*key(K,'x',g),cy=H*key(K,'y',g),sc=key(K,'s',g);
  const rs=Math.min(W,H)*(mob?.1:.075)*sc,ri=rs*1.95,ro=rs*5.2,tilt=.13;

  /* progress through the three acts */
  const t0=cl(ys/yA),j=cl((ys-yA)/(yB-yA)),L=cl((ys-yB)/(yC-yB));
  const wake=Math.sin(Math.PI*j);

  /* ---------- the hole ---------- */
  x.setTransform(D,0,0,D,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,H);
  const A=key(K,'a',g);
  let gl=x.createRadialGradient(cx,cy,rs,cx,cy,ro*1.9);gl.addColorStop(0,'rgba(255,196,140,.16)');gl.addColorStop(.35,'rgba(255,150,90,.05)');gl.addColorStop(1,'rgba(0,0,0,0)');
  x.globalAlpha=A;x.fillStyle=gl;x.fillRect(cx-ro*2,cy-ro*2,ro*4,ro*4);x.globalAlpha=1;
  x.save();x.translate(cx,cy);x.scale(1,tilt*2.2);gl=x.createRadialGradient(0,0,ri*.8,0,0,ro*1.15);gl.addColorStop(0,'rgba(255,210,160,.18)');gl.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gl;x.beginPath();x.arc(0,0,ro*1.15,0,TAU);x.fill();x.restore();

  /* accretion disk streaks, bucketed so each band is one stroke */
  const NB=5,bands=[[255,244,222],[255,205,150],[255,148,78]];
  const P={far:[],lt:[],lb:[],fr:[]};for(const k in P)for(let i=0;i<3*NB;i++)P[k].push(new Path2D());
  const trail=.11;
  for(const p of parts){
    const r=ri+(ro-ri)*p.u,om=1.15*Math.pow(ri/r,1.5)*p.w*(1+.6*wake*cl(1-(r-ri)/(ro-ri)));
    p.a=(p.a+om*dt)%TAU;const a=p.a,a0=a-om*trail;
    const band=p.u<.25?0:p.u<.6?1:2;
    const dop=.62+.38*Math.cos(a+.35);
    const lum=p.b*Math.pow(1-p.u,.55)*dop;const bi=Math.min(NB-1,lum*NB|0),idx=band*NB+bi;
    const s=Math.sin(a);
    if(s>0){const pa=P.fr[idx];pa.moveTo(cx+r*Math.cos(a0),cy+r*Math.sin(a0)*tilt);pa.lineTo(cx+r*Math.cos(a),cy+r*s*tilt)}
    else{
      P.far[idx].moveTo(cx+r*Math.cos(a0),cy+r*Math.sin(a0)*tilt);P.far[idx].lineTo(cx+r*Math.cos(a),cy+r*s*tilt);
      const rl=rs*1.13+(r-ri)*.23;P.lt[idx].moveTo(cx+rl*Math.cos(a0),cy+rl*Math.sin(a0)*.96);P.lt[idx].lineTo(cx+rl*Math.cos(a),cy+rl*s*.96);
      const r2=rs*1.04+(r-ri)*.07;P.lb[idx].moveTo(cx+r2*Math.cos(a0),cy-r2*Math.sin(a0)*.9);P.lb[idx].lineTo(cx+r2*Math.cos(a),cy-r2*s*.9);
    }
  }
  x.lineCap='round';
  const stroke=(set,gain,lw)=>{x.globalCompositeOperation='lighter';for(let b=0;b<3;b++)for(let i=0;i<NB;i++){const c=bands[b];x.strokeStyle=`rgba(${c[0]},${c[1]},${c[2]},${Math.min(1,(i+.6)/NB*gain*A)})`;x.lineWidth=lw*(b===0?1.25:b===1?1:.8);x.stroke(set[b*NB+i])}};
  const band=(r0,r1,sy,half,a0,a1)=>{x.save();x.globalCompositeOperation='lighter';x.translate(cx,cy);x.beginPath();x.rect(-ro*2,half<0?-ro*2:0,ro*4,ro*2);x.clip();x.scale(1,sy);
    const g2=x.createRadialGradient(0,0,r0,0,0,r1);g2.addColorStop(0,`rgba(255,238,210,${a0*A})`);g2.addColorStop(.25,`rgba(255,200,140,${a1*A})`);g2.addColorStop(1,'rgba(255,140,60,0)');
    x.fillStyle=g2;x.beginPath();x.arc(0,0,r1,0,TAU);x.arc(0,0,r0,0,TAU,true);x.fill('evenodd');x.restore()};
  band(ri*.98,ro,tilt,-1,.38,.16);
  stroke(P.far,.9,1.1);
  /* the shadow */
  x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#000';x.beginPath();x.arc(cx,cy,rs,0,TAU);x.fill();
  /* photon ring, brighter while the fight is on */
  const fight=Math.pow(cl((j-.55)/.2)*cl((.95-j)/.13),.8);
  x.globalCompositeOperation='lighter';
  for(const [lw,al] of [[1.3,.85],[4.5,.14],[13,.05]]){x.strokeStyle=`rgba(255,236,208,${Math.min(1,al*A*(1+1.6*fight))})`;x.lineWidth=lw;x.beginPath();x.arc(cx,cy,rs*1.015,0,TAU);x.stroke()}
  band(rs*1.06,rs*1.06+(ro-ri)*.26,.96,-1,.7*(1+.5*fight),.3);band(rs*1.02,rs*1.3,.9,1,.32,.12);band(ri*.98,ro,tilt,1,.5,.2);
  stroke(P.lt,.85,1);stroke(P.lb,.35,.8);stroke(P.fr,1,1.2);

  /* ---------- the emblem ---------- */
  const J=window.pzJourney,mk=J&&J.mark;
  const hidden=ys<.5;
  if(psi){const away=!hidden;if(away!==awayLast){psi.classList.toggle('away',away);awayLast=away}}
  if(J)J.want=!hidden&&L<1;
  idle+=dt*(.18+1.4*wake*wake)*wake;
  const sp=spiral(j,rs,ro,idle,time);
  const wS=Math.min(W,H)*(mob?.44:.28);
  let px,py,w,rot=0,str=1,q=sp.q,tau=sp.tau,al=1;
  if(ys<yA&&psi){
    const r=psi.getBoundingClientRect();const e=ss(t0);
    px=lerp(r.left+r.width/2,cx+sp.x,e);py=lerp(r.top+r.height/2,cy+sp.y,e);
    w=lerp(r.width,wS*sp.s,e);q=sp.q*e;rot=lerp(0,-.35+.25*Math.sin(sp.ph),e);
  }else if(L<=0||!land){
    px=cx+sp.x;py=cy+sp.y;w=wS*sp.s;rot=-.35+.25*Math.sin(sp.ph);
  }else{
    const r=land.getBoundingClientRect(),e=1-Math.pow(1-L,3),sw=ss(L);
    px=lerp(cx+sp.x,r.left+r.width/2,e);py=lerp(cy+sp.y,r.top+r.height/2,e);
    w=lerp(wS*sp.s,r.width,e)*(1+.28*Math.sin(Math.PI*e));rot=lerp(-.35+.25*Math.sin(sp.ph),0,sw)+(1-sw)*.6*Math.sin(Math.PI*L);q=sp.q*(1-e);
  }
  str=1+1.9*q*q;
  /* behind the hole: the direct image dims and a lensed image shows over the top */
  let occ=0;if(sp.behind&&ys>=yA&&L<=0){const d=Math.hypot(px-cx,py-cy);occ=cl(1-(d-rs*.9)/(rs*.9))}
  al=1-occ*.92;
  /* hand the emblem to the page when it lands */
  const lv=L>.965?cl((L-.965)/.035):0;al*=1-lv;
  if(land){const v=Math.round(lv*100)/100;if(v!==landLast){land.style.opacity=v;landLast=v}}

  /* trail history, relative to the hole */
  if(++hk%2===0){hist.unshift({x:px-cx,y:py-cy,w,rot,str,tau,q});if(hist.length>(mob?5:11))hist.pop()}
  const draw=(img,cxp,cyp,ww,a,r_,s_,t_,ofx=0,ofy=0)=>{if(a<.005||!img)return;
    const hh=ww*EH/EW;x.save();x.globalAlpha=Math.min(1,a);x.translate(cxp+ofx,cyp+ofy);
    x.rotate(t_);x.scale(s_,1/Math.sqrt(s_));x.rotate(-t_);x.rotate(r_);
    if(img===mk&&mk.img&&mk.k){x.drawImage(mk.c,-ww*.62,-hh*.68,ww*1.24,ww*EH*1.36/EW)}
    else if(img!==mk){x.drawImage(img,-ww/2,-hh/2,ww,hh)}
    x.restore()};
  const pic=mk&&mk.img&&mk.k?mk:(em.complete?em:null);
  if(!hidden&&L<1&&pic){
    x.globalCompositeOperation='lighter';
    const moving=Math.hypot((hist[0]||{x:0}).x-(hist[hist.length-1]||{x:0}).x,(hist[0]||{y:0}).y-(hist[hist.length-1]||{y:0}).y);
    const tg=cl(moving/(w*.6))*(1-lv);
    for(let k=hist.length-1;k>0;k--){const h=hist[k];const f=1-k/hist.length;draw(em.complete?em:null,cx+h.x,cy+h.y,h.w,.22*f*f*tg*(.5+h.q),h.rot,h.str*(1+.2*k/hist.length),h.tau)}
    if(!mob&&q>.25&&tR){const o=(2+9*q)*(1-lv);const ux=Math.cos(sp.ph),uy=Math.sin(sp.ph);
      draw(tR,px,py,w,.45*q*al,rot,str,tau,ux*o,uy*o);draw(tC,px,py,w,.45*q*al,rot,str,tau,-ux*o,-uy*o)}
    /* Einstein image on the far side of the hole during the fight */
    if(q>.35&&ys>=yA&&L<=0){const vx=px-cx,vy=py-cy,m=Math.hypot(vx,vy)||1,rr=rs*1.16;
      draw(em.complete?em:null,cx-vx/m*rr,cy-vy/m*rr*.9,w*.7,.5*(q-.35)/.65,rot+Math.PI,3.2,Math.atan2(vx,-vy))}
    x.globalCompositeOperation='source-over';
    draw(pic,px,py,w,al,rot,str,tau);
    if(occ>0){const vx=px-cx,vy=py-cy,m=Math.hypot(vx,vy)||1,rr=rs*1.18;x.globalCompositeOperation='lighter';
      draw(em.complete?em:null,cx+vx/m*rr*.6,cy-Math.abs(rr),w*.85,.55*occ,rot,2.6,0)}
  }

  /* the stack's thread line fills as you read down */
  if(layers){const r=layers.getBoundingClientRect();const f=Math.round(cl((H*.55-r.top)/r.height)*500)/500;if(f!==fillLast){layers.style.setProperty('--fill',f);fillLast=f}}
}
requestAnimationFrame(frame);
})();

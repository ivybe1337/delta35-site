import {expedition,step,cell,cargo,won} from './physics.mjs'
const $=id=>document.getElementById(id), pad=[...$('signals').children]
const name=p=>'ABCDEFG'[p%7]+(1+(p/7|0))
let worlds,index,m,s,left,limit,guess,scanned,hits,total,moves,tries
const tiles=Array.from({length:49},(_,i)=>{
  const b=document.createElement('button')
  $('map').append(b)
  b.onclick=()=>{guess=guess===i?null:i;render(guess==null?'Prediction cleared.':'Prediction locked on '+name(i)+'. Choose a signal.')}
  return b
})
function render(note){
  const success=won(m,s),done=success||!left
  tiles.forEach((b,i)=>{
    const [kind,icon]=i===m.goal?['beacon','◎']:i===m.a&&!(cargo(s)&1)||i===m.b&&!(cargo(s)&2)?['crystal','◈']:i===m.vortex?['vortex','◌']:m.rocks.includes(i)?['ridge','▲']:['plain','']
    b.disabled=done||kind==='ridge'
    b.className=kind+(i===cell(s)?' probe':'')+(i===scanned?' scanned':'')
    b.textContent=i===cell(s)?'✦':icon
    b.setAttribute('aria-label',name(i)+' '+kind+(i===cell(s)?' probe':''))
    b.setAttribute('aria-pressed',i===guess)
  })
  $('budget').textContent=left+' / '+limit+' actions'
  $('status').textContent=success?'Docked. Efficiency '+Math.round(100*m.optimal/(limit-left))+'% · '+m.optimal+' moves optimal.':done?'Out of actions. Retry using the flight record.':note
  $('stats').textContent='Crystals '+[0,1,1,2][cargo(s)]+'/2 · Forecasts '+hits+'/'+total+' correct in '+moves+' moves · Attempt '+tries
  pad.forEach(b=>b.disabled=done)
  $('scan').disabled=done
  $('next').hidden=!success
  $('next').textContent=index===2?'Start another expedition':'Next mission →'
}
function start(retry=false){
  m=worlds[index];s=m.start
  limit=left=m.optimal+[10,7,5][index]
  tries=retry?tries+1:1
  total=hits=moves=0
  guess=scanned=null
  $('scan').checked=false
  if(!retry)$('log').replaceChildren()
  $('phase').textContent='0'+(index+1)+' / 03'
  $('mission').textContent=['First contact','False familiarity','Distant orbit'][index]
  render(['The signals are unknown. Map their effects.','The map repeats. The signals have changed.','New terrain. The last signal rules still apply.'][index])
}
function fresh(){worlds=expedition();index=0;start()}
$('new').onclick=fresh
$('reset').onclick=()=>start(true)
$('next').onclick=()=>{if(index===2)fresh();else{index++;start()}}
pad.forEach((b,k)=>b.onclick=()=>{
  const scan=$('scan').checked, old=s, result=step(m,s,k),p=cell(result)
  left--
  scanned=scan?p:null
  let note=(scan?'Scan · ':'')+b.textContent+' '+name(cell(old))+' → '+name(p)
  if((old>=196)!==(result>=196))note+=' · polarity flips'
  if(!scan){
    moves++;s=result
    if(guess!=null){total++;hits+=Number(guess===p);note+=guess===p?' · correct':' · expected '+name(guess)}
  }
  guess=null
  $('scan').checked=false
  const item=document.createElement('li')
  item.textContent=tries+'.'+(limit-left)+'  '+note
  $('log').prepend(item)
  render(note)
})
fresh()

// Practice only. A state encodes cell, two collection bits and vortex polarity.
const vectors = [[1,0],[0,1],[-1,0],[0,-1]]
export const cell = state => state%49
export const cargo = state => (state/49|0)%4
export const won = (m,s) => cargo(s)===3 && cell(s)===m.goal
export function step(m,state,key){
  let p=cell(state), bits=cargo(state), flip=state>=196
  const [direction,length]=m.keys[(key+Number(flip))%3]
  const [dx,dy]=vectors[direction]
  for(let i=0;i<length;i++){
    const x=p%7+dx,y=(p/7|0)+dy
    if(x<0||y<0||x>=7||y>=7||m.rocks.includes(y*7+x))break
    p=y*7+x
    if(p===m.a)bits|=1
    if(p===m.b)bits|=2
    if(p===m.vortex)flip=!flip
  }
  return p+49*bits+196*Number(flip)
}
export function solve(m){
  const queue=[[m.start,[]]], seen=new Set([m.start])
  for(const [state,path] of queue){
    for(let i=0;i<3;i++){
      const s=step(m,state,i)
      if(seen.has(s))continue
      if(won(m,s))return [...path,i]
      seen.add(s)
      queue.push([s,[...path,i]])
    }
  }
}
function shuffle(items){
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
function terrain(keys){
  const [start,a,b,goal,vortex,...rest]=shuffle(Array.from({length:49},(_,i)=>i))
  return {start,a,b,goal,vortex,rocks:rest.slice(0,6),keys}
}
export function expedition(){
  for(let i=0;i<1000;i++){
    const keys=shuffle([0,1,2,3]).slice(0,3).map(d=>[d,1+(Math.random()<.45)])
    const m=terrain(keys)
    const path=solve(m)
    if(!path||path.length<6||path.length>15)continue
    const changed={...m,keys:[keys[1],keys[2],keys[0]]}
    if(path.some((_,i)=>won(changed,path.slice(0,i+1).reduce((s,k)=>step(changed,s,k),m.start))))continue
    for(let j=0;j<80;j++){
      const last=terrain(changed.keys),route=solve(last)
      if(route&&route.length>=8&&route.length<=18)
        return [m,changed,last].map((map,k)=>({...map,optimal:k===2?route.length:path.length}))
    }
  }
  throw Error('Could not generate a flight. Retry the expedition.')
}

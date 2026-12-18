const $=id=>document.getElementById(id)
const random=()=>Math.floor(Math.random()*25)
function board(host,values,editable){
  const box=document.createElement('div')
  box.className='matrix'
  host.append(box)
  for(let i=0;i<25;i++){
    const el=document.createElement(editable?'button':'span')
    el.setAttribute('aria-label','Row '+(1+(i/5|0))+' column '+(i%5+1))
    function show(){el.setAttribute('aria-pressed',values.has(i))}
    if(editable)el.onclick=()=>{if(values.has(i))values.delete(i);else values.add(i);show()}
    show();box.append(el)
  }
}
function setup(){
  $('feedback').textContent=''
  $('pairs').replaceChildren()
  const dir=Math.random()<.5?1:4, n=+$('depth').value
  function transform(i){
    let x=(i%5+dir)%5,y=i/5|0
    if(n>=2)[x,y]=[4-y,x]
    if(n>=3)y=(x+y)%5
    return 5*y+x
  }
  const apply=set=>new Set([...set].map(transform))
  const row=()=>{const box=document.createElement('div');$('pairs').append(box);return box}
  const sample=()=>{const set=new Set();while(set.size<4)set.add(random());return set}
  function example(set){
    const box=row();board(box,set,false);box.append('→');board(box,apply(set),false)
  }
  for(let i=0;i<($('experience').selectedIndex===1?3:1);i++)example(sample())
  const task=row(),target=sample(),result=apply(target),answer=new Set()
  board(task,target,false);task.append('?');board(task,answer,true)
  $('submit').onclick=()=>{$('feedback').textContent=answer.size===result.size&&[...answer].every(i=>result.has(i))?'Exact match. Try another puzzle.':'Different pattern. Check the edges.'}
  let remaining=3
  const btn=$('probe')
  btn.hidden=$('experience').selectedIndex!==2;btn.disabled=false
  btn.onclick=()=>{
    if(!answer.size){$('feedback').textContent='Mark a test input in the editable grid first.';return}
    example(answer);btn.disabled=!--remaining
    $('feedback').textContent=remaining+' experiments left. Example added.'
  }
}
$('new').onclick=$('experience').onchange=$('depth').onchange=setup
setup()

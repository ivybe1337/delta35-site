"use strict";
(() => {
 const phases = [
  {start:[0,1,2],target:[2,1,0],name:"FIELD 01 / BASELINE"},
  {start:[0,1,2],target:[1,1,2],name:"FIELD 02 / RULE SHIFT"}
 ];
 const glyph = ["◈","✳","⬡"], names=["Diamond","Star","Hexagon"];
 const transform=(s,act,phase)=>{
  const [a,b,c]=s;
  if(act===0)return [c,a,b];
  if(act===1)return phase===0?[b,a,c]:[a,b,(c+1)%3];
  if(act===2)return phase===0?[a,b,(c+1)%3]:[b,a,c];
  throw new RangeError("Unrecognized world action");
 };
 const equal=(a,b)=>a.every((v,i)=>v===b[i]);
 const limit=18;
 if(typeof module!=="undefined"&&module.exports){module.exports={phases,transform,equal,limit};return;}
 const $=id=>document.getElementById(id);
 if(!document.querySelector("[data-lab]"))return;
 let phase, state, count, total, won, log;
 function tiles(id, values){
  $(id).replaceChildren(...values.map((v,i)=>{
   const li=document.createElement("li");li.dataset.value=v;li.textContent=glyph[v];li.setAttribute("aria-label",`Position ${i+1}: ${names[v]}`);return li;
  }));
 }
 function render(message){
  tiles("board",state);tiles("target",phases[phase].target);
  $("phase").textContent=phases[phase].name;
  $("budget").textContent=`${String(count).padStart(2,"0")} / ${limit} ACTIONS`;
  $("score").textContent=`${(phase+(won?1:0))} / 2 GOALS`;
  $("status").textContent=message;
  document.querySelectorAll("[data-action]").forEach(b=>{b.disabled=won||count>=limit;});
  $("next").hidden=!(won&&phase===0);
  $("log").replaceChildren(...log.map(x=>{const li=document.createElement("li");li.textContent=x;return li;}));
 }
 function init(){
  phase=0;state=[...phases[0].start];count=0;total=0;won=false;
  log=["Field online. Three actions available."];render("Reach the target in as few actions as you can.");
 }
 function play(action){
  if(won||count>=limit)return;
  state=transform(state,action,phase);count++;total++;
  log.unshift(`${String(count).padStart(2,"0")} · Act 0${action+1} → ${state.map(v=>names[v]).join(" / ")}`);
  won=equal(state,phases[phase].target);
  let message=won?(phase===0?`Goal reached in ${count} actions. A rule will change in the next field.`:`Both fields solved in ${total} actions. Reset to try a shorter sequence.`):(count===limit?"Action budget reached. Reset to try again.":`Act 0${action+1}: ${state.map(v=>names[v]).join(", ")}.`);
  render(message);
  if(won&&phase===0)$("next").focus();
  if((won&&phase===1)||count===limit)$("reset").focus();
 }
 document.querySelectorAll("[data-action]").forEach(btn=>btn.addEventListener("click",()=>play(Number(btn.dataset.action))));
 $("reset").addEventListener("click",init);
 $("next").addEventListener("click",()=>{
  phase=1;state=[...phases[1].start];count=0;won=false;
  log=["New field online. At least one action no longer behaves the same."];
  render("A rule has changed. Probe again before trusting your old plan.");
  document.querySelector("[data-action]").focus();
 });
 init();
})();

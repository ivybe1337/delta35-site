"use strict";
const printButton=document.getElementById("print");
if(printButton)printButton.addEventListener("click",()=>window.print());
const copy=document.getElementById("copy");
if(copy)copy.addEventListener("click",async()=>{
 const citation=document.getElementById("citation"),status=document.getElementById("copy-status");
 const full=citation.textContent+" "+window.location.href.split("#")[0];
 try{await navigator.clipboard.writeText(full);status.textContent="Citation copied.";}
 catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(citation);selection.removeAllRanges();selection.addRange(range);status.textContent="Citation selected. Press your copy shortcut.";}
});

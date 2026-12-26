import {materials} from './materials.js'
const one=s=>document.querySelector(s)
one('.toggle').onclick=e=>e.currentTarget.setAttribute('aria-expanded',one('#menu').classList.toggle('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&one('#menu.open'))one('.toggle').click()})
one('.mode').onclick=()=>{
 const root=document.documentElement
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
 try{localStorage.setItem('theme',root.dataset.theme)}catch{}
}
for(const a of document.querySelectorAll('a[hreflang]')){
 const dest=new URL(a.href)
 if(!location.pathname.includes('account')){
  for(const [k,v] of new URLSearchParams(location.search))if(/^(q|id|spell|quest|demo|book|level|class|spec|build|zone|npc|entrance|recipe|craft|item|profession|skill|from|tab)$/.test(k))dest.searchParams.set(k,v)
  if(/^#[\w-]+$/.test(location.hash))dest.hash=location.hash
 }
 a.href=dest
}
for(const input of document.querySelectorAll('[data-filter]')){
 const rows=[...document.querySelectorAll(input.dataset.filter)]
 input.oninput=()=>{
  const q=input.value.trim().toLowerCase()
  let count=0
  for(const row of rows){
    row.hidden=!(row.textContent+' '+(row.dataset.key||'')).toLowerCase().includes(q)
    if(!row.hidden)count++
  }
  input.nextElementSibling.hidden=!!count
 }
}
function openTarget(){
 const target=document.getElementById(location.hash.slice(1))
 if(target?.tagName==='DETAILS'){target.open=true;target.scrollIntoView()}
}
window.addEventListener('hashchange',openTarget);openTarget()
materials(document)

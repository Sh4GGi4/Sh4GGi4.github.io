import {materials} from './materials.js'
const root=document.querySelector('#lookup'), form=root.querySelector('form'), input=form.elements.q, tabs=root.querySelector('.tabbar'), results=root.querySelector('.results'), counter=root.querySelector('[role=status]'), more=root.querySelector(':scope>button')
const params=new URLSearchParams(location.search), mode=root.dataset.mode
const fetchJson=async u=>{const r=await fetch(u);if(!r.ok)throw Error();return r.json()}
const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/[’']/g,'').replace(/[^a-z0-9а-я]+/gi,' ').trim()
const recipe=params.get('recipe')
if(mode!=='search'&&/^\d+$/.test(recipe||'')){
 const box=document.querySelector('#recipe')
 try{
  const data=await fetchJson('/en/recipes/'+Math.floor(Number(recipe)/1000)+'.json')
  const crafts=params.getAll('craft')
  const matches=data.filter(([id,slug])=>params.getAll('recipe').length===1&&String(id)===recipe&&(!crafts.length||crafts.length===1&&crafts[0]===slug))
  if(!matches.length)throw Error()
  box.innerHTML=matches.map(r=>r[2]).join('')
  materials(box)
 }catch{box.textContent='Recipe not found. Search for the item or profession below.'}
}
input.value=params.get('q')||params.get('spell')||params.get('item')||params.get('quest')||''
try{
 const all=await fetchJson('/en/lookup.json')
 const records=all.filter(([n,type])=>mode!=='items'||['Item','Recipe'].includes(type)).map(([name,type,path,key,file])=>({name,type,path,key,file,full:normalize(name+' '+(key||'')),term:normalize(name)}))
 let kind=params.has('spell')?'Spell':params.has('item')?'Item':params.has('quest')?'Quest':'All',limit=30
 function render(){
  const q=normalize(input.value),words=q.split(' '),num=/^\d+$/.test(q)
  const hits=records.filter(r=>(kind==='All'||kind===r.type)&&(!q||(num?String(r.key).split(' ').includes(q):words.every(w=>r.full.includes(w)))))
  if(q){
    const rank=r=>r.term===q?0:r.term.startsWith(q)?1:r.term.includes(q)?2:3
    hits.sort((a,b)=>rank(a)-rank(b))
  }
  counter.textContent=hits.length?hits.length.toLocaleString('en-US')+(hits.length===1?' result':' results'):'No matches. Check the spelling or try a shorter name.'
  results.replaceChildren()
  for(const {name,type,path,file} of hits.slice(0,limit)){
    const a=document.createElement('a'),small=document.createElement('small')
    a.href='/en'+path
    if(file){const img=document.createElement('img');img.alt='';img.className='icon';img.src=file;img.loading='lazy';a.append(img)}
    small.textContent=' · '+type+(type==='Recipe'?' · '+String(hits.find(h=>h.path===path)?.key||'').replace(/ \d+$/,''):'')
    a.append(name,small);results.append(a)
  }
  results.hidden=!hits.length;more.hidden=hits.length<=limit
  for(const tab of tabs.children)tab.setAttribute('aria-pressed',tab.textContent===kind)
 }
 for(const label of ['All',...new Set(records.map(r=>r.type))]){
  const tab=document.createElement('button');tab.textContent=label
  tab.onclick=()=>{kind=label;limit=30;render()}
  tabs.append(tab)
 }
 input.oninput=()=>{limit=30;render()}
 form.onsubmit=e=>{e.preventDefault();history.replaceState(null,'','?q='+encodeURIComponent(input.value));render()}
 more.onclick=()=>{limit+=50;render()}
 render()
}catch{counter.textContent='Search couldn’t load. Refresh the page to try again.'}
if(mode==='reference'&&/^\d+$/.test(params.get('spell')||'')){
 const id=params.get('spell')
 try{
  const spells=await fetchJson('/en/spellbook.json')
  if(Object.hasOwn(spells,id)){
   const [name,desc,guide]=spells[id]
   const box=document.createElement('div'), h=document.createElement('h3'), note=document.createElement('p')
   box.className='panel';h.textContent=name;note.textContent=desc;box.append(h,note)
   if(guide){const a=document.createElement('a');a.href='/en'+guide;a.textContent='Open guide';box.append(a)}
   root.before(box)
  }
 }catch{counter.textContent='Couldn’t load spell details.'}
}

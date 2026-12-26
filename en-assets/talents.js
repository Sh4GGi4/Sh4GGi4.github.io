import {encodeRanks,decodeRanks,pointsAt} from '/en/calculator.mjs'
const {trees,presets}=JSON.parse(document.getElementById('data').textContent)
const byId=id=>document.getElementById(id)
let ranks={},level=60
const message=byId('message'), preset=byId('preset'), picker=byId('level')
const total=()=>Object.values(ranks).reduce((a,b)=>a+b,0)
function change(n,delta){
 const rank=(ranks[n.id]||0)+delta
 if(rank<0||rank>n.max||total()+delta>level-9)return false
 const next={...ranks,[n.id]:rank}
 if(decodeRanks(trees,encodeRanks(trees,next)).error)return false
 return next
}
function render(update=true){
 picker.value=level
 byId('points').textContent=(level-9-total())+' points left · '+total()+' spent'
 const wrap=byId('trees')
 const focus=document.activeElement?.dataset?.node
 wrap.replaceChildren()
 for(const t of trees){
  const panel=document.createElement('section'),heading=document.createElement('h3'),grid=document.createElement('div')
  panel.className='panel';grid.className='tree'
  heading.textContent=t.name+' · '+t.nodes.reduce((n,a)=>n+(ranks[a.id]||0),0)
  for(const n of t.nodes){
   const b=document.createElement('button'),rank=ranks[n.id]||0
   b.dataset.node=n.id
   b.className=rank?'on':change(n,1)?'':'locked'
   b.style.gridRow=1+n.r;b.style.gridColumn=1+n.c
   const text=document.createElement('strong')
   text.textContent=rank+'/'+n.max
   if(n.img){const img=new Image;img.alt='';img.src=n.img;img.className='icon';b.append(img)}
   b.append(text,n.n)
   const explain=()=>{
    const box=byId('tooltip'),heading=document.createElement('strong')
    const current=ranks[n.id]||0
    heading.textContent=n.n+' · '+current+'/'+n.max
    box.replaceChildren(heading)
    if(current)box.append(' · '+n.ranks[current-1])
    if(current<n.max){const p=document.createElement('p');p.textContent='Next rank · '+n.ranks[current];box.append(p)}
   }
   b.title=n.ranks[Math.min(rank,n.max-1)]
   b.onfocus=explain;b.onmouseenter=explain
   const edit=delta=>{
    explain()
    const next=change(n,delta)
    if(!next){
     const parent=t.edges.find(([,child])=>child===n.id)?.[0]
     const needs=t.nodes.find(r=>r.id===parent)
     message.textContent=delta<0?'Remove the talents that depend on this point first.':rank>=n.max?'This talent is at its highest rank.':total()>=level-9?'No points left at this level.':'Spend '+(n.r*5)+' points in earlier rows of '+t.name+(needs?' and max out '+needs.n:'')+'.'
     return
    }
    ranks=next;preset.value='';byId('note').textContent='';message.textContent=n.n+' · '+(ranks[n.id]||0)+'/'+n.max;render();explain()
   }
   b.onclick=()=>edit(1)
   b.oncontextmenu=e=>{e.preventDefault();edit(-1)}
   grid.append(b)
  }
  panel.append(heading,grid)
  for(const n of t.nodes.filter(n=>ranks[n.id])){
   const minus=document.createElement('button');minus.className='pill';minus.textContent='− '+n.n
   minus.onclick=()=>grid.querySelector('[data-node="'+n.id+'"]').dispatchEvent(new Event('contextmenu'))
   panel.append(minus)
  }
  wrap.append(panel)
 }
 if(focus)wrap.querySelector('[data-node="'+focus+'"]')?.focus({preventScroll:true})
 const hash=encodeRanks(trees,ranks)
 if(update)history.replaceState(null,'',location.pathname+(hash?'#'+hash:''))
 document.querySelector('.language').hash=hash
}
function apply(){
 byId('tooltip').textContent='Select a talent to see the effect of each rank.'
 const b=presets[preset.value]
 if(b){
  level=b.order?Math.min(b.max,Math.max(b.level,level)):60
  ranks=b.order?pointsAt(b.order,level):decodeRanks(trees,b.hash).ranks
 }
 byId('note').textContent=b?.note||''
 message.textContent=''
 render()
}
function load(){
 message.textContent=''
 const hash=location.hash.slice(1),d=decodeRanks(trees,hash)
 if(d.error){message.textContent='This link has an invalid talent allocation. Ask the player to copy it again.';ranks={};render(false);return}
 ranks=d.ranks;level=hash?d.total+9:60
 const match=presets.findIndex(b=>b.hash===hash||b.order&&encodeRanks(trees,pointsAt(b.order,level))===hash)
 preset.value=match<0?'':String(match)
 byId('note').textContent=presets[preset.value]?.note||''
 render(false)
}
preset.onchange=apply
picker.onchange=()=>{
 const value=Math.min(60,Math.max(10,Math.round(Number(picker.value))))
 if(!presets[preset.value]?.order&&value<total()+9){message.textContent='Remove points before lowering your level.';picker.value=level;return}
 level=value;apply()
}
byId('reset').onclick=()=>{ranks={};preset.value='';apply()}
byId('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);message.textContent='Link copied.'}catch{message.textContent=location.href}}
window.addEventListener('hashchange',load)
load()

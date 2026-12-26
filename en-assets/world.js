const {maps,points}=JSON.parse(document.getElementById('data').textContent)
const get=id=>document.getElementById(id)
const zone=get('zone'),kind=get('kind'),faction=get('faction'),map=get('map'),list=get('points'),active=get('active'),query=get('name')
const params=new URLSearchParams(location.search)
const target=params.get('npc')||params.get('entrance')||(params.has('book')?'book-'+params.get('book'):null)
let selected=points.find(p=>p[0]===target)
const byName=(a,b)=>a[1][0].localeCompare(b[1][0])
for(const [id,[name]] of Object.entries(maps).sort(byName))zone.add(new Option(name,id))
for(const k of ['All',...Array.from(new Set(points.map(p=>p[4]))).sort()])kind.add(new Option(k,k))
zone.value=selected?.[2]||((Object.hasOwn(maps,params.get('zone'))&&params.get('zone'))||'947')
if(selected)kind.value=selected[4]
else if(params.has('profession'))query.value=params.get('profession')
else if(zone.value==='947')kind.value='Dungeon'
function select(t){
 selected=t;query.value='';zone.value=t[2]
 const key=t[4]==='Dungeon'?'entrance':t[0].startsWith('book-')?'book':'npc'
 history.replaceState(null,'','?'+key+'='+encodeURIComponent(key==='book'?t[0].slice(5):t[0]))
 render()
}
function render(){
 map.replaceChildren();list.replaceChildren();active.replaceChildren()
 const [name,src]=maps[zone.value],img=new Image
 img.src=src;img.alt=name;map.append(img)
 const q=query.value.trim().toLowerCase()
 const results=points.filter(t=>(kind.value==='All'||kind.value===t[4])&&(Number(faction.value)&(t[5]||3))&&(q?(t[0]+' '+t[1]+' '+(t[7]||'')+' '+maps[t[2]][0]).toLowerCase().includes(q):Number(t[2])===+zone.value||t[3][zone.value]))
 if(selected&&results.includes(selected)){results.splice(results.indexOf(selected),1);results.unshift(selected)}
 if(!results.length)list.textContent='No matching locations. Try a different zone or filter.'
 for(const [i,t] of results.entries()){
  const [key,name,id,pos,k,side,href,description]=t,xy=pos[zone.value]
  const label=name+' · '+maps[id][0]+(pos[id]?' · '+pos[id].map(n=>n.toFixed(1)).join(', '):'')
  const b=document.createElement('button')
  b.textContent=(i+1)+'. '+label;b.onclick=()=>select(t);b.setAttribute('aria-pressed',t===selected);list.append(b)
  if(xy&&xy.every(v=>v>=0&&v<=100)&&(i<130||t===selected)){
   const pin=document.createElement('button')
   pin.textContent=i+1;pin.title=label;pin.setAttribute('aria-label',label);pin.className='pin'+(selected===t?' active':'')
   pin.style.left=xy[0]+'%';pin.style.top=xy[1]+'%';pin.onclick=()=>select(t)
   map.append(pin)
  }
  if(t!==selected)continue
  const h=document.createElement('h3'),p=document.createElement('p')
  h.textContent=label;p.textContent=[k,['','Alliance','Horde','Both factions'][side],description].filter(Boolean).join(' · ')
  active.append(h,p)
  if(href){const a=document.createElement('a');a.href='/en'+href;a.textContent='Open guide →';active.append(a)}
 }
}
for(const el of [zone,kind,faction,query])el.oninput=()=>{selected=null;history.replaceState(null,'','?zone='+zone.value);render()}
render()

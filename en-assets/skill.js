const get=id=>document.getElementById(id)
const skill=get('skill'),current=get('current')
if(skill){
 skill.value=Math.max(1,Math.min(300,Number(new URLSearchParams(location.search).get('skill'))||1))
 current.checked=+skill.value>1
 function paint(){
  const n=Math.max(1,Math.min(300,+skill.value||1))
  for(const el of document.querySelectorAll('[data-range]')){
   const [lo,hi]=el.dataset.range.match(/\d+/g)?.map(Number)||[]
   el.hidden=current.checked&&!!lo&&(n<lo||n>=(hi||301)&&hi!==300)
  }
 }
 current.oninput=paint;skill.oninput=()=>{current.checked=true;paint()};paint()
}
const level=get('dungeonLevel')
if(level){
 const n=Number(new URLSearchParams(location.search).get('level'))
 level.value=n>=1&&n<=60?n:''
 level.oninput=()=>{for(const row of document.querySelectorAll('[data-min]'))row.hidden=level.value!==''&&(+level.value<+row.dataset.min||+level.value>+row.dataset.max)}
 level.oninput()
}
const books=[...document.querySelectorAll('[data-book]')]
if(books.length){
 const count=arr=>new Set(arr.map(row=>row.dataset.book)).size
 const update=()=>get('progress').textContent=count(books.filter(b=>b.checked))+' of '+count(books)+' titles collected'
 for(const el of books)el.onchange=()=>{for(const row of books)if(row.dataset.book===el.dataset.book)row.checked=el.checked;update()}
 update()
}

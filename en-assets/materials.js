export function materials(root){
 for(const group of root.querySelectorAll('[data-batch]')){
  const size=group.querySelector('[data-size]')
  function update(){
   const count=Math.min(9999,Math.max(1,Math.floor(+size.value)))
   for(const label of group.querySelectorAll('[data-qty]')){
    label.textContent=label.dataset.qty.replace(/\d+/g,n=>Number(n)*count)
   }
   for(const input of group.querySelectorAll('[data-stock]')){
    const short=Number(input.dataset.stock)*count-Math.max(0,Math.floor(+input.value))
    input.parentElement.nextElementSibling.textContent=short>0?'Need '+short:'Enough'
   }
  }
  group.oninput=update
  update()
 }
}

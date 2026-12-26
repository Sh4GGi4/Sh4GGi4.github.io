const example=new URLSearchParams(location.search).get('demo')
for(const box of document.querySelectorAll('[data-example]'))box.hidden=box.dataset.example!==(example||'bags')

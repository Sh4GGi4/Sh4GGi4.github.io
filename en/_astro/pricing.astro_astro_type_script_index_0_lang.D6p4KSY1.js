const n=t=>new Intl.NumberFormat("en-US").format(t/100).replace(/(\d)(?=(\d{3})+$)/g,"$1 ")+" ₽",r=t=>n(t.unit),v=t=>({1:"1 month",3:"3 months",6:"6 months",12:"1 year"})[t];function h(t,e=!1){const a=t.unit?n(t.unit)+" × "+t.months+" mo.":"Subscription for "+t.months+" mo.",d=t.saved?`<div class="co-discount"><dt>You save ${n(t.saved)}</dt><dd><del aria-label="If paid monthly">${n(t.regular)}</del></dd></div>`:"";return`<dl class="co-lines">
  <div class="co-item"><dt>${a}</dt><dd data-product>${n(t.base)}</dd></div>
  ${d}
  <div><dt>Additional tax</dt><dd data-tax>${n(t.tax)}</dd></div>
  <div><dt>Payment fee</dt><dd data-fee>${n(t.fee)}</dd></div>
  <div class="co-total"><dt>${e?"Paid":"Total for this term"}</dt><dd data-total>${n(t.amount)}</dd></div>
 </dl>`}const l=document.querySelector("#rate-selector"),p=JSON.parse(l.dataset.catalog),u=Object.fromEntries(p.plans.map(t=>[t.plan,t])),$=p.plans[0].prices.map(t=>t.months);let c="plus",o=p.defaultMonths,s=!1;function m(t,e){const a=u[t],d=a.prices.find(f=>f.months===e);return{...d,base:d.amount,name:a.name,limit:a.limit}}const g=()=>m(c,o),b=t=>t.toLocaleString("en-US").replace("3000","3 000"),k='<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 1.5Q13 11 22.5 12 13 13 12 22.5 11 13 1.5 12 11 11 12 1.5Z"/></svg>';function w(t){return`<section class="co-cover"><h1>MRGL ${t.name}</h1>
  <p class="co-count">${b(t.limit)} cloud answers per month</p>
  <p class="co-amount">${r(t)} <small>/ mo.</small></p>
  <p class="co-full">${n(t.amount)} for ${v(o)} · one payment</p>
  </section>`}function y(){return`<div class="co-example"><div>${k} Example in-game answer</div>
 <h3>What should I pick at level 15 as a Paladin?</h3>
 <p>If you’re leveling as Retribution, take rank 1 of Sanctified Judgement for a chance to get some of your Seal’s mana cost back.</p></div>`}function x(t){const e=m(c,t),a=t===1?"1 month":t===12?"1 year":t+" mo.";return`<button type="button" data-term="${t}" aria-pressed="${o===t}" aria-label="${v(t)} · ${r(e)} / mo. · ${n(e.amount)}">${a}</button>`}function j(){const t=g();return`<div class="co-columns"><div class="co-intro">${w(t)}${y()}</div>
 <section class="co-panel"><h2>Choose a plan</h2>
 <div class="co-plans" role="group" aria-label="Plan">${Object.entries(u).map(([e,a])=>`<button data-plan="${e}" aria-pressed="${c===e}"><span class="co-radio"></span>
 <span><b>${a.name}</b><small>${b(a.limit)} answers per month</small></span><span class="co-rate">${r(m(e,o))}<small>per month</small></span></button>`).join("")}</div>
 <h3>Subscription length</h3>
 <div class="co-terms" role="group" aria-label="Subscription length">${$.map(x).join("")}</div>
 <div class="co-saving" aria-live="polite">${t.saved?`<span>You save ${n(t.saved)}</span><del>${n(t.regular)}</del>`:"<span>One month<\/span>"}<b>${n(t.amount)}</b></div>
 <button type="button" class="co-primary" data-breakdown aria-expanded="${s}" aria-controls="price-lines">${s?"Hide price breakdown":"See price breakdown"}</button>
 <div class="co-invoice" id="price-lines" ${s?"":"hidden"}>${h(t)}</div>
 <p class="co-fine">One payment, no auto-renewal</p></section></div>
 <p class="co-foot">Try the demo for free. <a href="/en/ask/">Open assistant</a></p>`}function i(t){l.innerHTML=j(),t&&l.querySelector(t)?.focus({preventScroll:!0})}l.addEventListener("click",t=>{const e=t.target.closest("button");if(!e)return;const a=e.dataset;Object.hasOwn(u,a.plan)?(c=a.plan,i('[data-plan="'+c+'"]')):$.includes(Number(a.term))?(o=Number(a.term),i('[data-term="'+o+'"]')):e.hasAttribute("data-breakdown")&&(s=!s,i("[data-breakdown]"),s&&l.querySelector("#price-lines").scrollIntoView({block:"nearest"}))});i();

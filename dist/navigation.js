let activePage='national';
function showPage(page){
 activePage=page;
 document.getElementById('nationalPanel').hidden=page!=='national';
 document.getElementById('statePanel').hidden=page==='national';
 document.querySelectorAll('[data-page],[data-mode]').forEach(b=>{let selected=(b.dataset.page||b.dataset.mode)===page;b.classList.toggle('active',selected);if(b.getAttribute('role')==='tab')b.setAttribute('aria-selected',String(selected));});
 if(page==='national'){
  document.getElementById('title').textContent='National CPI';
  document.getElementById('subtitle').textContent='Explore national inflation, basket weights, division trends and detailed CPI subclasses.';
 }else if(page==='cpi'){
  document.getElementById('title').textContent='CPI by state';
  document.getElementById('subtitle').textContent='Track inflation across Malaysia, states and territories.';
 }else{
  document.getElementById('title').textContent='Item price explorer';
  document.getElementById('subtitle').textContent='Compare selected item prices and follow their movement over time.';
 }
 history.replaceState(null,'','#'+page);
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-page],[data-mode]');if(b)showPage(b.dataset.page||b.dataset.mode);});
document.querySelectorAll('[role="tab"]').forEach((b,i,all)=>b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();let j=(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length;all[j].focus();all[j].click();}));
addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==document.getElementById('nationalFrame').contentWindow||e.data?.type!=='national-size')return;let h=Number(e.data.height);if(Number.isFinite(h))document.getElementById('nationalFrame').style.height=Math.min(Math.max(h,800),40000)+'px';});
// app.js finishes data loading asynchronously; reapply the selected shell after
// its initial render instead of allowing that render to reset National CPI.
const shellObserver=new MutationObserver(()=>{if(activePage==='national'&&document.getElementById('title').textContent!=='National CPI')showPage('national');});
shellObserver.observe(document.getElementById('title'),{childList:true});
showPage('national');
fetch('update-status.json').then(r=>r.json()).then(d=>{if(activePage==='national')document.getElementById('status').textContent='DOSM data through '+new Date(d.cpi_latest+'T00:00:00').toLocaleDateString('en-MY',{month:'short',year:'numeric'});}).catch(()=>{});

let activePage='national';
const nationalFrame=document.getElementById('nationalFrame');
function enhanceStateTable(){const document=nationalFrame.contentDocument;if(!document)return;
 const table=document.getElementById('state-cpi-table');
 if(!table||document.getElementById('state-table-theme'))return;
 const card=table.parentElement;card.id='annual-state-card';
 const footer=document.querySelector('.watermark');if(footer)document.body.append(footer);
 const style=document.createElement('style');style.id='state-table-theme';
 style.textContent=`
 #annual-state-card{padding:22px;margin-top:24px!important;overflow:visible!important}
 #annual-state-card .section-title{font:600 18px/1.5 Manrope,sans-serif;color:var(--text);gap:16px}
 #state-year-select{font:14px 'DM Sans',sans-serif!important;background:var(--bg3)!important;color:var(--text)!important;border:1px solid var(--border)!important;padding:8px 12px!important}
 .state-table-help{font:14px/1.6 'DM Sans',sans-serif;color:var(--muted);margin:12px 0}
 .state-table-scroll{overflow:auto;max-height:680px;border:1px solid var(--border);border-radius:6px}
 #state-cpi-table{table-layout:fixed!important;border-collapse:separate!important;border-spacing:2px!important;margin:0!important;min-width:1460px;font:14px/1.5 'DM Sans',sans-serif!important}
 #state-cpi-table th,#state-cpi-table td{border:0!important;padding:9px 7px!important;font-size:14px!important;vertical-align:middle}
 #state-cpi-table thead{position:sticky;top:0;z-index:3}
 #state-cpi-table thead td{background:var(--bg3)!important;color:var(--muted)!important;font-weight:600;font-size:12px!important;width:65px!important;white-space:normal}
 #state-cpi-table td:first-child{position:sticky;left:0;z-index:2;width:320px!important;text-align:left;background:var(--bg2)!important;color:var(--text)!important}
 #state-cpi-table thead td:first-child{z-index:4;background:var(--bg3)!important}
 #state-cpi-table td:first-child>div{padding:0!important;max-width:none!important;overflow:visible!important;white-space:normal!important;color:var(--text)!important}
 #state-cpi-table tr.state-main td:first-child{background:var(--bg3)!important;font-weight:600}
 #state-cpi-table tr[hidden]{display:none!important}
 .state-row-toggle{display:flex;align-items:flex-start;gap:9px;width:100%;border:0;background:transparent;color:var(--text);text-align:left;font:inherit;line-height:1.5;padding:0!important;cursor:pointer}
 .state-row-toggle:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
 .state-row-toggle .state-caret{color:var(--accent);width:14px;flex:none}
 .watermark{margin:32px 0 12px;padding:20px 12px;border-top:1px solid var(--border);color:var(--muted);font:12px/1.8 'DM Sans',sans-serif;text-align:center}
 .watermark span{font-size:12px!important}
 `;document.head.append(style);
 const help=document.createElement('p');help.className='state-table-help';help.textContent='13 main categories shown by default, plus Total. Select a category to show or hide its subgroups. Annual change (%); historical reference through 2025.';table.before(help);
 const scroll=document.createElement('div');scroll.className='state-table-scroll';table.before(scroll);scroll.append(table);
 let rows=[],expanded=new Set();
 function heatColor(v){const opacity=v>5?'.80':v>3?'.55':v>1?'.25':v>0?'.10':v< -1?'.45':v<0?'.20':'.10';const rgb=v>0?'239,68,68':v<0?'16,185,129':'100,116,139';return 'background:rgba('+rgb+','+opacity+');color:var(--text)';}
 const body=table.tBodies[0];
 function visibility(){const ancestors=[];rows.forEach((row,i)=>{let level=Number(row.dataset.level);while(ancestors.length&&ancestors.at(-1).level>=level)ancestors.pop();row.hidden=ancestors.some(a=>!expanded.has(a.i));ancestors.push({i,level});const b=row.querySelector('button');if(b){const open=expanded.has(i);b.setAttribute('aria-expanded',String(open));b.querySelector('.state-caret').textContent=open?'−':'+';}});}
 function decorate(){observer.disconnect();expanded=new Set();rows=[...body.rows];rows.forEach((row,i)=>{const label=row.cells[0].firstElementChild;const level=Math.max(0,Math.round((parseFloat(label.style.paddingLeft)-6)/15));row.dataset.level=level;row.classList.toggle('state-main',level===0);});rows.forEach((row,i)=>{const level=Number(row.dataset.level),label=row.cells[0].firstElementChild,text=label.textContent.trim();label.style.marginLeft=(level*16)+'px';if(rows[i+1]&&Number(rows[i+1].dataset.level)>level){const b=document.createElement('button');b.className='state-row-toggle';b.type='button';b.setAttribute('aria-expanded','false');const c=document.createElement('span');c.className='state-caret';c.setAttribute('aria-hidden','true');c.textContent='+';const t=document.createElement('span');t.textContent=text;b.append(c,t);label.replaceChildren(b);b.onclick=()=>{expanded.has(i)?expanded.delete(i):expanded.add(i);visibility();};}[...row.cells].slice(1).forEach(cell=>{const v=Number(cell.textContent);const valid=cell.textContent.trim()!=='-'&&Number.isFinite(v);cell.style.cssText=(valid?heatColor(v):'background:var(--bg3);color:var(--muted)')+';text-align:center';});});visibility();observer.observe(body,{childList:true});}
 const observer=new MutationObserver(decorate);decorate();
}
nationalFrame.addEventListener('load',enhanceStateTable);
if(nationalFrame.contentDocument?.readyState==='complete')enhanceStateTable();
function showPage(page){activePage=page;document.getElementById('nationalPanel').hidden=page!=='national';document.getElementById('statePanel').hidden=page==='national';document.querySelectorAll('[data-page],[data-mode]').forEach(b=>{let selected=(b.dataset.page||b.dataset.mode)===page;b.classList.toggle('active',selected);if(b.getAttribute('role')==='tab')b.setAttribute('aria-selected',String(selected));});if(page==='national'){document.getElementById('title').textContent='National CPI';document.getElementById('subtitle').textContent='Explore national inflation, basket weights, division trends and detailed CPI subclasses.';}else if(page==='cpi'){document.getElementById('title').textContent='CPI by state';document.getElementById('subtitle').textContent='Track inflation across Malaysia, states and territories.';}else{document.getElementById('title').textContent='Item price explorer';document.getElementById('subtitle').textContent='Compare selected item prices and follow their movement over time.';}history.replaceState(null,'','#'+page);}
document.addEventListener('click',e=>{let b=e.target.closest('[data-page],[data-mode]');if(b)showPage(b.dataset.page||b.dataset.mode);});
document.querySelectorAll('[role="tab"]').forEach((b,i,all)=>b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();let j=(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length;all[j].focus();all[j].click();}));
addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==nationalFrame.contentWindow||e.data?.type!=='national-size')return;let h=Number(e.data.height);if(Number.isFinite(h))nationalFrame.style.height=Math.min(Math.max(h,800),40000)+'px';});
const shellObserver=new MutationObserver(()=>{if(activePage==='national'&&document.getElementById('title').textContent!=='National CPI')showPage('national');});shellObserver.observe(document.getElementById('title'),{childList:true});showPage('national');
fetch('update-status.json').then(r=>r.json()).then(d=>{if(activePage==='national')document.getElementById('status').textContent='DOSM data through '+new Date(d.cpi_latest+'T00:00:00').toLocaleDateString('en-MY',{month:'short',year:'numeric'});}).catch(()=>{});

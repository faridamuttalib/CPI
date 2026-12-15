let activePage='national';
const nationalFrame=document.getElementById('nationalFrame');
function enhanceStateTable(){const document=nationalFrame.contentDocument;if(!document)return;
 const table=document.getElementById('state-cpi-table');
 if(!table||document.getElementById('state-table-theme'))return;
 const card=table.parentElement;card.id='annual-state-card';
 document.querySelector('.watermark')?.remove();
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
 body{padding-bottom:0!important;margin-bottom:0!important}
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
function showPage(page){activePage=page;document.getElementById('nationalPanel').hidden=page!=='national';document.getElementById('statePanel').hidden=page==='national';document.querySelectorAll('[data-page],[data-mode]').forEach(b=>{let selected=(b.dataset.page||b.dataset.mode)===page;b.classList.toggle('active',selected);if(b.getAttribute('role')==='tab')b.setAttribute('aria-selected',String(selected));});if(page==='national'){document.getElementById('title').textContent='National CPI';document.getElementById('subtitle').textContent='Explore national inflation, basket weights, division trends and detailed CPI subclasses.';}else if(page==='cpi'){document.getElementById('title').textContent='CPI by state';document.getElementById('subtitle').textContent='Track inflation across Malaysia, states and territories.';}else{document.getElementById('title').textContent='Price explorer';document.getElementById('subtitle').textContent='Compare selected item prices and follow their movement over time.';}history.replaceState(null,'','#'+page);}
document.addEventListener('click',e=>{let b=e.target.closest('[data-page],[data-mode]');if(b)showPage(b.dataset.page||b.dataset.mode);});
document.querySelectorAll('[role="tab"]').forEach((b,i,all)=>b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();let j=(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length;all[j].focus();all[j].click();}));
// Measure the last card so a previously taller iframe can shrink again.
function fitNationalPage() {
  const card = nationalFrame.contentDocument?.getElementById('annual-state-card');
  if (!card || !nationalFrame.offsetWidth || !card.offsetHeight) return;
  const bottom = card.getBoundingClientRect().bottom + nationalFrame.contentWindow.scrollY;
  const height = Math.ceil(bottom) + 24 + 'px';
  if (nationalFrame.style.height !== height) nationalFrame.style.height = height;
}
const nationalLayout = new ResizeObserver(fitNationalPage);
function watchNationalPage() {
  nationalLayout.disconnect();
  const doc = nationalFrame.contentDocument;
  if (!doc?.body) return;
  nationalLayout.observe(doc.body);
  const card = doc.getElementById('annual-state-card');
  if (card) nationalLayout.observe(card);
  fitNationalPage();
}
nationalFrame.addEventListener('load', watchNationalPage);
watchNationalPage();
addEventListener('message', e => {
  if (e.origin === location.origin && e.source === nationalFrame.contentWindow && e.data?.type === 'national-size') fitNationalPage();
});
const shellObserver=new MutationObserver(()=>{if(activePage==='national'&&document.getElementById('title').textContent!=='National CPI')showPage('national');});shellObserver.observe(document.getElementById('title'),{childList:true});showPage('national');
fetch('update-status.json').then(r=>r.json()).then(d=>{if(activePage==='national')document.getElementById('status').textContent='DOSM data through '+new Date(d.cpi_latest+'T00:00:00').toLocaleDateString('en-MY',{month:'short',year:'numeric'});}).catch(()=>{});

// Annual snapshot uses published DOSM rates directly.
function useOfficialAnnualInflation(){
 const frame=document.getElementById('nationalFrame'),w=frame.contentWindow,d=frame.contentDocument;
 if(!d||d.getElementById('official-annual-note'))return;
 const table=d.getElementById('heatmapTable');if(!table)return;
 const note=d.createElement('p');note.id='official-annual-note';note.style.cssText='font-size:13px;line-height:1.6;color:var(--muted);margin-top:12px';table.parentElement.append(note);
 const series=[['overall','★ Headline CPI (IHP)'],['01','Food & Bev'],['02','Alcohol & Tobacco'],['03','Clothing'],['04','Housing & Utilities'],['05','Furnishings'],['06','Health'],['07','Transport'],['08','Info & Comm'],['09','Recreation'],['10','Education'],['11','Restaurant & Hotel'],['12','Insurance & Finance'],['13','Personal Care & Others']];
 let data=null,years=[],failed=false;
 function render(){
  const head=d.getElementById('heatmapHead'),body=d.getElementById('heatmapBody');head.replaceChildren();body.replaceChildren();
  if(!data){note.textContent=failed?'Official annual inflation data could not be loaded. Please reload; calculated substitutes are not shown.':'Loading official DOSM annual inflation…';return;}
  const hr=d.createElement('tr');['Division',...years].forEach(label=>{const c=d.createElement('th');c.textContent=label;if(label!=='Division')c.style.textAlign='center';hr.append(c);});head.append(hr);
  series.forEach(([code,label])=>{const tr=d.createElement('tr'),name=d.createElement('td');name.textContent=label;name.style.cssText='white-space:nowrap;font-size:10px;color:var(--text)';if(code==='overall'){tr.style.cssText='background:rgba(0,59,113,.06);font-weight:700;border-top:1px solid var(--accent);border-bottom:1px solid var(--accent)';name.style.color='var(--accent)';}tr.append(name);
   years.forEach(year=>{const v=data.get(year+'|'+code),td=d.createElement('td');td.textContent=(v===0?0:v).toFixed(1)+'%';const a=v>5?.8:v>3?.55:v>1?.25:v>0?.1:v< -1?.45:v<0?.2:.1;const rgb=v>0?'239,68,68':v<0?'16,185,129':'100,116,139';td.style.cssText='text-align:center;font-size:10px;color:var(--text);background:rgba('+rgb+','+a+')';tr.append(td);});body.append(tr);
  });
  note.textContent='Source: DOSM annual CPI inflation by division (2-digit). Published annual rates, used directly without recalculation from monthly indices. Coverage: '+years[0]+'–'+years.at(-1)+'.';
 }
 w.renderHeatmap=render;render();
 fetch('cpi_2d_annual_inflation.csv').then(r=>{if(!r.ok)throw Error('Annual inflation download failed');return r.text();}).then(text=>{
  const lines=text.trim().replace(/^\uFEFF/,'').split(/\r?\n/);if(lines.shift()!=='date,division,inflation')throw Error('Unexpected annual inflation schema');
  const values=new Map(),allYears=new Set();for(const line of lines){const [date,code,rate]=line.split(','),year=date?.slice(0,4),v=Number(rate);if(!date||!/^\d{4}-01-01$/.test(date)||rate===''||!Number.isFinite(v))throw Error('Invalid annual inflation observation');const key=year+'|'+code;if(values.has(key))throw Error('Duplicate annual inflation');values.set(key,v);if(Number(year)>=2011&&code==='overall')allYears.add(year);}
  years=[...allYears].sort();if(!years.length)throw Error('Annual inflation missing');for(let y=2011;y<=Number(years.at(-1));y++)for(const [code]of series)if(!values.has(y+'|'+code))throw Error('Annual coverage incomplete');
  data=values;render();
 }).catch(e=>{failed=true;data=null;render();console.error(e);});
}
document.getElementById('nationalFrame').addEventListener('load',useOfficialAnnualInflation);
if(document.getElementById('nationalFrame').contentDocument?.readyState==='complete')useOfficialAnnualInflation();

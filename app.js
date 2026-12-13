'use strict';
const pad=n=>String(n).padStart(2,'0'),dk=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,dim=(y,m)=>new Date(y,m+1,0).getDate();
const r=Math.round,inr=n=>'₹'+r(n).toLocaleString('en-IN'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEF=()=>({abs:{},sandwich:false,start:'10:00',end:'20:00',
 earn:[{id:'basic',name:'Basic',mode:'fixed',value:20000,on:true},{id:'hra',name:'HRA',mode:'percent',value:40,on:true},{id:'conv',name:'Conveyance',mode:'fixed',value:1600,on:true}],
 ded:[{id:'pf',name:'PF',mode:'percent',value:12,base:'basic',limit:0,on:true},{id:'esi',name:'ESI',mode:'percent',value:0.75,base:'gross',limit:21000,on:true},{id:'pt',name:'PT',mode:'fixed',value:200,base:'gross',limit:0,on:true}],loans:[]});
const isAbs=(S,d)=>!!S.abs[dk(d)];
function absDays(S,y,m){let c=0;for(let d=1;d<=dim(y,m);d++){const dt=new Date(y,m,d);
 if(dt.getDay()===0){if(S.sandwich&&isAbs(S,new Date(y,m,d-1))&&isAbs(S,new Date(y,m,d+1)))c++}else if(isAbs(S,dt))c++}return c}
function loanInfo(L,y,m){const idx=y*12+m-(+L.start.slice(0,4)*12+ +L.start.slice(5)-1);let rem=L.amount;const h=[];
 for(let i=0;i<=idx&&rem>0;i++){const d=Math.min(L.monthly,rem);rem-=d;h.push(d)}
 return{ded:idx>=0&&h.length===idx+1?h[idx]:0,paid:L.amount-rem,bal:rem,hist:h}}
function calc(S,y,m){const n=dim(y,m),a=absDays(S,y,m),f=(n-a)/n,E=S.earn.filter(e=>e.on);
 const bE=E.find(e=>e.id==='basic'),basic=bE?bE.value:0;
 const full=E.map(e=>e.mode==='percent'?basic*e.value/100:e.value);
 const earn=E.map((e,i)=>({name:e.name,full:full[i],amt:r(full[i]*f)}));
 const gF=full.reduce((s,x)=>s+x,0),g=earn.reduce((s,x)=>s+x.amt,0),bEarn=basic*f;
 const ded=S.ded.filter(x=>x.on).map(x=>{let amt=0;if(!x.limit||gF<=x.limit)amt=x.mode==='percent'?(x.base==='basic'?bEarn:g)*x.value/100:x.value;return{name:x.name,amt:r(amt)}});
 const ln=S.loans.map(L=>({name:L.name,amt:r(loanInfo(L,y,m).ded)})).filter(x=>x.amt>0);
 const td=ded.reduce((s,x)=>s+x.amt,0),tl=ln.reduce((s,x)=>s+x.amt,0);
 return{n,a,paid:n-a,rate:gF/n,earn,gF,g,cut:r(gF)-g,ded,ln,td,tl,net:g-td-tl}}
if(typeof module!=='undefined')module.exports={DEF,calc,loanInfo,absDays,dim};
if(typeof document!=='undefined'){
const K='att_state_v1',$=s=>document.querySelector(s);
let S;try{S=Object.assign(DEF(),JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){S=DEF()}
const save=()=>localStorage.setItem(K,JSON.stringify(S));
const N=new Date();let V={tab:'home',y:N.getFullYear(),m:N.getMonth(),open:null};
const MN=(y,m)=>new Date(y,m,1).toLocaleString('en-IN',{month:'long',year:'numeric'});
const bar=()=>`<div class="bar"><button data-a="prev">‹</button><b>${MN(V.y,V.m)}</b><button data-a="next">›</button></div>`;
function vHome(){const{y,m}=V,now=new Date(),isCur=now.getFullYear()===y&&now.getMonth()===m,c=calc(S,y,m);let pres=0;
 for(let d=1;d<=c.n;d++){const dt=new Date(y,m,d);if(dt<=now&&dt.getDay()!==0&&!isAbs(S,dt))pres++}
 let tc='';if(isCur){const ab=isAbs(S,now),sun=now.getDay()===0,hm=pad(now.getHours())+':'+pad(now.getMinutes());
  const st=sun?'Sunday – paid holiday':ab?'Absent':hm<S.start?`Auto-present from ${S.start}`:hm<S.end?'Present (on duty)':'Present – duty complete';
  tc=`<div class="card"><div class="mut">Aaj · ${now.toDateString()} · ${S.start}–${S.end}</div><h2>${st}</h2>${sun?'':`<button class="pri" data-a="today">${ab?'Undo absent':'Mark today absent'}</button>`}</div>`}
 let cells='SMTWTFS'.split('').map(x=>`<i class="h">${x}</i>`).join('')+'<i></i>'.repeat(new Date(y,m,1).getDay());
 for(let d=1;d<=c.n;d++){const dt=new Date(y,m,d),k=dk(dt),sun=dt.getDay()===0,ab=!!S.abs[k],fut=dt>now;
  cells+=`<b class="d ${sun?'sun':ab?'abs':fut?'fut':'pre'} ${dk(now)===k?'tod':''}" ${sun?'':`data-d="${k}"`}>${d}</b>`}
 return bar()+tc+`<div class="row3"><div class="card"><div class="mut">Present</div><h2>${pres}</h2></div><div class="card"><div class="mut">Absent</div><h2>${c.a}</h2></div><div class="card"><div class="mut">Net (est.)</div><h2>${inr(c.net)}</h2></div></div>
 <div class="card"><div class="cal">${cells}</div><p class="mut">Tap a date to mark absent / present. Sundays = paid holiday.</p></div>`}
function vSal(){const c=calc(S,V.y,V.m),row=(a,b,cl='')=>`<tr class="${cl}"><td>${esc(a)}</td><td>${b}</td></tr>`;
 return bar()+`<div class="card"><table>${row('Days in month',c.n)}${row('Absent days',c.a)}${row('Paid days',c.paid)}${row('Daily rate',inr(c.rate))}
 <tr><th colspan=2>Earnings</th></tr>${c.earn.map(e=>row(e.name,inr(e.amt))).join('')}${c.cut>0?row('(Absent cut already applied)',inr(c.cut),'mut'):''}${row('Gross',inr(c.g),'tot')}
 <tr><th colspan=2>Deductions</th></tr>${c.ded.map(e=>row(e.name,inr(e.amt))).join('')}${c.ln.map(e=>row(e.name,inr(e.amt))).join('')}${row('Total deductions',inr(c.td+c.tl),'tot')}
 ${row('NET SALARY',inr(c.net),'tot net')}</table></div>`}
function vLoan(){const{y,m}=V;return bar()+S.loans.map((L,i)=>{const t=loanInfo(L,y,m),p=Math.min(100,t.paid/L.amount*100);
 return`<div class="card"><b>${esc(L.name)}</b> <span class="mut">${L.type} · from ${L.start}</span><div class="prog"><div style="width:${p}%"></div></div>
 <div class="row3"><div><div class="mut">Total</div>${inr(L.amount)}</div><div><div class="mut">Paid</div>${inr(t.paid)}</div><div><div class="mut">Balance</div>${inr(t.bal)}</div></div>
 <p class="mut">Monthly ${inr(L.monthly)} · this month: <b>${inr(t.ded)}</b></p>
 <button data-a="hist" data-i="${i}">${V.open===i?'Hide':'Show'} history</button> <button class="del" data-a="delloan" data-i="${i}">Delete</button>
 ${V.open===i?`<table>${t.hist.map((h,j)=>{const s=+L.start.slice(0,4)*12+ +L.start.slice(5)-1+j;return`<tr><td>${MN(Math.floor(s/12),s%12)}</td><td>${inr(h)}</td></tr>`}).join('')||'<tr><td>No deductions yet</td></tr>'}</table>`:''}</div>`}).join('')+
 `<div class="card"><h3>Add advance / loan</h3><input id="ln" placeholder="Name (e.g. Diwali advance)"><select id="lt"><option>advance</option><option>loan</option></select>
 <input id="la" type="number" placeholder="Total amount"><input id="lm" type="number" placeholder="Monthly deduction"><input id="ls" type="month" value="${y}-${pad(m+1)}"><button class="pri" data-a="addloan">Add</button></div>`}
const fld=(l,i,f,v,t='text',x='')=>`<input ${x} type="${t}" value="${esc(v)}" data-l="${l}" data-i="${i}" data-f="${f}">`;
function edit(l){return S[l].map((e,i)=>`<div class="card ed"><div class="r"><input type="checkbox" ${e.on?'checked':''} data-l="${l}" data-i="${i}" data-f="on">${fld(l,i,'name',e.name)}${e.id==='basic'?'':`<button class="del" data-a="del" data-l="${l}" data-i="${i}">✕</button>`}</div>
 <div class="r"><select data-l="${l}" data-i="${i}" data-f="mode" ${e.id==='basic'?'disabled':''}><option value="fixed" ${e.mode==='fixed'?'selected':''}>Fixed ₹</option><option value="percent" ${e.mode==='percent'?'selected':''}>Percent %</option></select>${fld(l,i,'value',e.value,'number','step="any"')}
 ${l==='ded'&&e.mode==='percent'?`<select data-l="ded" data-i="${i}" data-f="base"><option value="basic" ${e.base==='basic'?'selected':''}>of Basic</option><option value="gross" ${e.base==='gross'?'selected':''}>of Gross</option></select>`:''}</div>
 ${l==='ded'?`<div class="r"><span class="mut">Only if gross ≤ (0 = always)</span>${fld(l,i,'limit',e.limit||0,'number')}</div>`:e.mode==='percent'?'<div class="mut">% of Basic</div>':''}</div>`).join('')+`<button data-a="add" data-l="${l}">+ Add ${l==='earn'?'earning':'deduction'}</button>`}
const vSet=()=>`<div class="card"><h3>Duty</h3><div class="r">${fld('g',0,'start',S.start,'time')}${fld('g',0,'end',S.end,'time')}</div>
 <label class="r"><input type="checkbox" ${S.sandwich?'checked':''} data-l="g" data-i="0" data-f="sandwich"> Sunday between two absent days also cut (default OFF)</label></div>
 <h3>Earnings</h3>${edit('earn')}<h3>Deductions</h3>${edit('ded')}
 <div class="card"><h3>Backup</h3><button data-a="exp">Export data</button> <label class="btn">Import<input id="imp" type="file" accept=".json" hidden></label></div>`;
function render(){$('#app').innerHTML=({home:vHome,sal:vSal,loan:vLoan,set:vSet})[V.tab]();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===V.tab))}
const shift=d=>{const t=new Date(V.y,V.m+d,1);V.y=t.getFullYear();V.m=t.getMonth()};
document.addEventListener('click',e=>{const t=e.target.closest('[data-t],[data-a],[data-d]');if(!t)return;const D=t.dataset;
 if(D.t){V.tab=D.t;render();return}
 if(D.d){S.abs[D.d]?delete S.abs[D.d]:S.abs[D.d]=1;save();render();return}
 const a=D.a,i=+D.i;
 if(a==='prev')shift(-1);else if(a==='next')shift(1);
 else if(a==='today'){const k=dk(new Date());S.abs[k]?delete S.abs[k]:S.abs[k]=1;save()}
 else if(a==='add'){S[D.l].push(D.l==='earn'?{id:'e'+Date.now(),name:'New earning',mode:'fixed',value:0,on:true}:{id:'d'+Date.now(),name:'New deduction',mode:'fixed',value:0,base:'gross',limit:0,on:true});save()}
 else if(a==='del'){if(confirm('Delete this field?')){S[D.l].splice(i,1);save()}}
 else if(a==='hist')V.open=V.open===i?null:i;
 else if(a==='delloan'){if(confirm('Delete this entry?')){S.loans.splice(i,1);V.open=null;save()}}
 else if(a==='addloan'){const n=$('#ln').value.trim(),am=+$('#la').value,mo=+$('#lm').value,st=$('#ls').value;
  if(!n||!(am>0)||!(mo>0)||!st){alert('Name, amount, monthly aur month sab bharo');return}
  S.loans.push({name:n,type:$('#lt').value,amount:am,monthly:mo,start:st});save()}
 else if(a==='exp'){const b=new Blob([JSON.stringify(S)],{type:'application/json'}),u=document.createElement('a');u.href=URL.createObjectURL(b);u.download='attendance-backup-'+dk(new Date())+'.json';u.click();return}
 render()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='imp'){const f=t.files[0];if(!f)return;f.text().then(x=>{try{S=Object.assign(DEF(),JSON.parse(x));save();render();alert('Import ho gaya')}catch(_){alert('Invalid file')}});return}
 const D=t.dataset;if(!D.l)return;const o=D.l==='g'?S:S[D.l][+D.i],f=D.f;
 o[f]=t.type==='checkbox'?t.checked:t.type==='number'?(+t.value||0):t.value;save();if(f==='mode')render()});
render();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
}

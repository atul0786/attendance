'use strict';
const pad=n=>String(n).padStart(2,'0'),dk=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,dim=(y,m)=>new Date(y,m+1,0).getDate();
const r=Math.round,inr=n=>'₹'+r(n).toLocaleString('en-IN'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEF=()=>({profile:{},abs:{},sandwich:false,start:'10:00',end:'20:00',
 earn:[{id:'basic',name:'Basic',mode:'fixed',value:20000,on:true},{id:'hra',name:'HRA',mode:'percent',value:40,on:true},{id:'conv',name:'Conveyance',mode:'fixed',value:1600,on:true}],
 ded:[{id:'pf',name:'PF',mode:'percent',value:12,base:'basic',limit:0,on:true},{id:'esi',name:'ESI',mode:'percent',value:0.75,base:'gross',limit:21000,on:true},{id:'pt',name:'PT',mode:'fixed',value:200,base:'gross',limit:0,on:true}],loans:[],ot:{},notes:{},adj:{},otRate:0,pin:'',pinSalt:'',adv:[],bio:'',fixedStat:true});
const isAbs=(S,d)=>S.abs[dk(d)]===1;
function absDays(S,y,m){let c=0;for(let d=1;d<=dim(y,m);d++){const dt=new Date(y,m,d);
 if(dt.getDay()===0){if(S.sandwich&&isAbs(S,new Date(y,m,d-1))&&isAbs(S,new Date(y,m,d+1)))c++}else{const v=S.abs[dk(dt)];if(v===1)c++;else if(v==='H')c+=.5}}return c}
function loanInfo(L,y,m){const idx=y*12+m-(+L.start.slice(0,4)*12+ +L.start.slice(5)-1);let rem=L.amount;const h=[];
 for(let i=0;i<=idx&&rem>0;i++){const d=Math.min(L.monthly,rem);rem-=d;h.push(d)}
 return{ded:idx>=0&&h.length===idx+1?h[idx]:0,paid:L.amount-rem,bal:rem,hist:h}}
function calc(S,y,m){const n=dim(y,m),a=absDays(S,y,m),f=(n-a)/n,E=S.earn.filter(e=>e.on),key=y+'-'+pad(m+1);
 const bE=E.find(e=>e.id==='basic'),basic=bE?bE.value:0,full=E.map(e=>e.mode==='percent'?basic*e.value/100:e.value);
 const earn=E.map((e,i)=>({name:e.name,full:full[i],amt:r(full[i]*f)}));
 const gF=full.reduce((s,x)=>s+x,0),gReg=earn.reduce((s,x)=>s+x.amt,0),bEarn=basic*f;
 let otH=0;for(const k in S.ot||{})if(k.startsWith(key))otH+=+S.ot[k]||0;
 const otPay=r(otH*(S.otRate||0)),adj=(S.adj&&S.adj[key])||[],ex=adj.filter(x=>x.t==='e').map(x=>({name:x.n,amt:r(+x.a||0)})),xd=adj.filter(x=>x.t==='d').map(x=>({name:x.n,amt:r(+x.a||0)}));
 if(otPay>0)earn.push({name:'Overtime ('+otH+' h)',full:otPay,amt:otPay});ex.forEach(x=>earn.push({name:x.name,full:x.amt,amt:x.amt}));
 const plus=Math.max(0,otPay)+ex.reduce((s,x)=>s+x.amt,0),g=gReg+plus;
 const ded=S.ded.filter(x=>x.on).map(x=>{let amt=0;if(!x.limit||gF+plus<=x.limit)amt=x.mode==='percent'?(x.base==='basic'?(S.fixedStat!==false?basic:bEarn):(S.fixedStat!==false?gF+plus:g))*x.value/100:x.value;return{name:x.name,amt:r(amt)}});
 xd.forEach(x=>ded.push(x));
 const ln=S.loans.map(L=>({name:L.name,amt:r(loanInfo(L,y,m).ded)})).filter(x=>x.amt>0).concat((S.adv||[]).filter(a=>a.date.startsWith(key)).map(a=>({name:'Advance · '+(+a.date.slice(8))+' '+new Date(y,m,1).toLocaleString('en-IN',{month:'short'}),amt:r(+a.amount||0)})));
 const td=ded.reduce((s,x)=>s+x.amt,0),tl=ln.reduce((s,x)=>s+x.amt,0);
 return{n,a,paid:n-a,rate:gF/n,earn,gF,g,cut:r(gF)-gReg,ded,ln,td,tl,net:g-td-tl,otH,otPay}}
function migrate(S){S.adv=S.adv||[];S.loans=(S.loans||[]).filter(L=>{if(L.type!=='advance')return true;if(L.monthly>=L.amount){S.adv.push({id:'m'+Math.random().toString(36).slice(2),name:L.name,amount:L.amount,date:L.start+'-01'});return false}L.type='loan';return true});return S}
const norm=j=>migrate(Object.assign(DEF(),j));
function yearSum(S,y){const a=[];for(let m=0;m<12;m++)a.push(calc(S,y,m));return{m:a}}
if(typeof module!=='undefined')module.exports={DEF,calc,loanInfo,absDays,dim,yearSum,migrate,norm};
if(typeof document!=='undefined'){
const K='att_state_v1',$=s=>document.querySelector(s);
let S;try{S=norm(JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){S=DEF()}
const P=()=>S.profile||(S.profile={}),save=()=>{S.updated=Date.now();localStorage.setItem(K,JSON.stringify(S));queueSync()};
const N=new Date();let V={tab:'home',y:N.getFullYear(),m:N.getMonth(),open:null};
const TH=[
{id:'aurora',n:'Aurora',h:'Inter',g:['#4f46e5','#7c3aed','#06b6d4'],ht:'#fff',auto:1},
{id:'sunset',n:'Sunset',h:'Poppins',g:['#f97316','#ec4899','#8b5cf6'],bg:'#150e16',c:'#261728',t:'#fdf2f8',m:'#c9a3bd',ht:'#fff'},
{id:'emerald',n:'Emerald',h:'Outfit',g:['#047857','#10b981','#38bdf8'],bg:'#07130f',c:'#10221b',t:'#ecfdf5',m:'#86b8a6',ht:'#fff'},
{id:'gold',n:'Royal gold',h:'Playfair Display',b:'DM Sans',g:['#d97706','#f59e0b','#fde68a'],bg:'#0b1220',c:'#141d31',t:'#f8f4e8',m:'#a8a48f',ht:'#1c1304'},
{id:'neon',n:'Neon cyber',h:'Space Grotesk',num:'JetBrains Mono',g:['#06b6d4','#22d3ee','#a3e635'],bg:'#05070a',c:'#0e141b',t:'#e8fbff',m:'#7fa1ab',ht:'#04120f'},
{id:'rose',n:'Rose quartz',h:'Plus Jakarta Sans',g:['#fb7185','#f472b6','#c084fc'],bg:'#fff5f7',c:'#ffffff',t:'#2a1620',m:'#8a6674',ht:'#3b0f1d'}];
function applyTheme(){const t=TH.find(x=>x.id===S.theme)||TH[0],st=document.documentElement.style,set=(k,v)=>v?st.setProperty(k,v):st.removeProperty(k);
 t.g.forEach((c,i)=>set('--g'+(i+1),c));set('--ht',t.ht);
 [['bg','--bg'],['c','--c'],['t','--t'],['m','--m']].forEach(([k,v])=>set(v,t.auto?'':t[k]));
 const q=f=>`'${f}',system-ui,sans-serif`;set('--fh',q(t.h));set('--fb',q(t.b||t.h));set('--fn',q(t.num||t.h));
 const mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=t.auto?'#0b0d17':t.bg}
const VER='v4.3',TABS=['home','sal','loan','prof','set'],vib=()=>navigator.vibrate&&navigator.vibrate(10);
const MN=(y,m,s)=>new Date(y,m,1).toLocaleString('en-IN',s?{month:'short'}:{month:'long',year:'numeric'});
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2000)}
const ini=()=>(P().name||'Me').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const av=s=>P().photo?`<img class="av" alt="" src="${P().photo}" style="width:${s}px;height:${s}px">`:`<div class="av" style="width:${s}px;height:${s}px;font-size:${s/2.4}px">${esc(ini())}</div>`;
const ring=(p,txt,sub,sz=120,w=8)=>{const R=45,C=2*Math.PI*R;return`<div class="rw" style="width:${sz}px;height:${sz}px"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--b)" stroke-width="${w}"/><circle class="rg" cx="50" cy="50" r="${R}" fill="none" stroke="url(#g1)" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${C}" style="--c:${C};--o:${C*(1-Math.max(0,Math.min(1,p)))}" transform="rotate(-90 50 50)"/></svg><div class="rc"><b>${txt}</b><span>${sub}</span></div></div>`};
const donut=(segs,c)=>{const T=segs.reduce((s,x)=>s+x[0],0)||1;let o=0;return`<svg viewBox="0 0 100 100" class="dn"><circle cx="50" cy="50" r="38" fill="none" stroke="var(--b)" stroke-width="11"/>${segs.map(([v,col])=>{const p=v/T*100,s=v>0?`<circle class="sg" cx="50" cy="50" r="38" fill="none" stroke="${col}" stroke-width="11" pathLength="100" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${-o}" transform="rotate(-90 50 50)"/>`:'';o+=p;return s}).join('')}<text x="50" y="49" text-anchor="middle" class="dt1">${c[0]}</text><text x="50" y="60" text-anchor="middle" class="dt2">${c[1]}</text></svg>`};
function bars(){const a=[];for(let i=5;i>=0;i--){const t=new Date(V.y,V.m-i,1);a.push([MN(t.getFullYear(),t.getMonth(),1),calc(S,t.getFullYear(),t.getMonth()).net])}
 const mx=Math.max(...a.map(x=>x[1]),1);return`<svg viewBox="0 0 300 140" class="bc">${a.map(([l,v],i)=>{const h=Math.max(2,v/mx*92),x=14+i*48;return`<rect class="br" x="${x}" y="${110-h}" width="32" height="${h}" rx="8" fill="url(#g1)" style="animation-delay:${i*90}ms"/><text x="${x+16}" y="${104-h}" text-anchor="middle" class="bl">${v>=1000?(v/1000).toFixed(1)+'k':r(v)}</text><text x="${x+16}" y="128" text-anchor="middle" class="bm">${l}</text>`}).join('')}</svg>`}
const bar=()=>`<div class="bar"><button data-a="prev">‹</button><b>${MN(V.y,V.m)}</b><button data-a="next">›</button></div>`;
function vHome(){const{y,m}=V,now=new Date(),cur=now.getFullYear()===y&&now.getMonth()===m,c=calc(S,y,m),p=P(),h=now.getHours();let pres=0,wd=0;
 for(let d=1;d<=c.n;d++){const dt=new Date(y,m,d),v=S.abs[dk(dt)];if(dt<=now&&dt.getDay()!==0&&v!=='O'){wd++;if(v!==1)pres+=v==='H'?.5:1}}
 const g=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 let tc='';if(cur){const ab=isAbs(S,now),sun=now.getDay()===0,mins=h*60+now.getMinutes(),[sh,sm]=S.start.split(':').map(Number),[eh,em]=S.end.split(':').map(Number),s0=sh*60+sm,e0=eh*60+em,pc=Math.max(0,Math.min(1,(mins-s0)/((e0-s0)||1)));
  const st=sun?'Sunday · Paid holiday':ab?'Absent today':mins<s0?`Auto-present from ${S.start}`:mins<e0?'Present · On duty':'Present · Duty complete',cl=sun?'hol':ab?'ab':'ok';
  tc=`<div class="card today"><div>${ring(ab||sun?0:pc,sun||ab?'—':r(pc*100)+'%','duty',104)}</div><div class="tx"><span class="pill ${cl}"><i></i>${st}</span><small>${now.toDateString()}<br>Duty ${S.start} – ${S.end}</small>${sun?'':`<button class="pri" data-a="today">${ab?'Undo absent':'Mark today absent'}</button>`}</div></div>`}
 let cells='SMTWTFS'.split('').map(x=>`<i>${x}</i>`).join('')+'<u></u>'.repeat(new Date(y,m,1).getDay());
 for(let d=1;d<=c.n;d++){const dt=new Date(y,m,d),k=dk(dt),sun=dt.getDay()===0,v=S.abs[k],cl=sun?'sun':v===1?'abs':v==='H'?'half':v==='L'?'lv':v==='O'?'ho':dt>now?'fut':'pre',has=(S.notes[k]||+S.ot[k])?' has':'';cells+=`<b class="d ${cl}${has} ${dk(now)===k?'tod':''}" style="--i:${d}" ${sun?'':`data-d="${k}"`}>${d}</b>`}
 return`<div class="hero" data-t="prof">${av(54)}<div class="hi"><span>${g}</span><b>${p.name?esc(p.name):'Set up your profile'}</b><small>${[p.desig,p.office].filter(Boolean).map(esc).join(' · ')||'Tap to add your details'}</small></div><div class="clk" id="clk">${now.toLocaleTimeString('en-IN')}</div></div>`+'<div id="fsh">'+fsHome()+'</div>'+bar()+tc+
 `<div class="card grad"><span>Estimated net salary · ${MN(y,m)}</span><h1 class="cu" data-v="${c.net}" data-p="₹">${inr(c.net)}</h1><small>${c.paid}/${c.n} paid days · Gross ${inr(c.g)} · Deductions ${inr(c.td+c.tl)}</small></div>
 <div class="row3"><div class="card st"><span>Present</span><b class="cu" data-v="${pres}">${pres}</b></div><div class="card st"><span>Absent</span><b class="cu" data-v="${c.a}">${c.a}</b></div><div class="card st">${ring(wd?pres/wd:0,wd?r(pres/wd*100)+'%':'—','attend',74,10)}</div></div>
 <div class="card"><div class="cal">${cells}</div><p class="mut">Date tap karo: present, absent, half day, paid leave, holiday, OT aur note · Sunday = paid holiday</p></div>`}
function vSal(){const c=calc(S,V.y,V.m),p=P(),ded=c.td+c.tl,row=(a,b,cl='')=>`<tr class="${cl}"><td>${esc(a)}</td><td>${b}</td></tr>`;
 const info=[['Name',p.name],['Emp ID',p.emp],['Designation',p.desig],['Office',p.office],['PF A/c',p.pf],['UAN',p.uan],['ESI No.',p.esi]].filter(x=>x[1]).map(x=>`<div><small>${x[0]}</small><b>${esc(x[1])}</b></div>`).join('');
 return bar()+`<div class="card slipH"><b>${esc(p.company||'Salary Slip')}</b><small>Salary slip · ${MN(V.y,V.m)}</small>${info?`<div class="info">${info}</div>`:''}</div>
 <div class="card"><div class="dw">${donut([[c.net,'url(#g1)'],[ded,'#f59e0b'],[c.cut,'#ef4444']],[inr(c.net),'Net pay'])}<ul class="lg"><li><i style="background:#8b5cf6"></i>Net ${inr(c.net)}</li><li><i style="background:#f59e0b"></i>Deductions ${inr(ded)}</li><li><i style="background:#ef4444"></i>Absent cut ${inr(c.cut)}</li></ul></div></div>
 <div class="card noprint"><h3>Last 6 months · net pay</h3>${bars()}</div>
 <div class="card"><table>${row('Days in month',c.n)}${row('Absent days',c.a)}${row('Paid days',c.paid)}${row('Daily rate',inr(c.rate))}<tr><th colspan=2>Earnings</th></tr>${c.earn.map(e=>row(e.name,inr(e.amt))).join('')}${c.cut>0?row('Absent cut already in earnings ('+c.a+' din)',inr(c.cut),'mut'):''}${row('Gross',inr(c.g),'tot')}<tr><th colspan=2>Deductions</th></tr>${c.ded.map(e=>row(e.name,inr(e.amt))).join('')}${c.ln.map(e=>row(e.name,inr(e.amt))).join('')}${row('Total deductions',inr(ded),'tot')}${row('NET SALARY',inr(c.net),'tot net')}</table></div>
 ${adjCard()}${yearCard()}<div class="r noprint"><button class="pri" data-a="print">⎙ Print / PDF</button><button data-a="share">Share slip</button><button data-a="csv">CSV</button></div>`}
function vLoan(){const seg=V.lt||'adv';return bar()+`<div class="seg"><button class="${seg==='adv'?'on':''}" data-a="seg" data-v="adv">Advances</button><button class="${seg==='loan'?'on':''}" data-a="seg" data-v="loan">Loans</button></div>`+(seg==='adv'?vAdv():vLoans())}
function vAdv(){const{y,m}=V,key=y+'-'+pad(m+1),l=S.adv.map((a,i)=>({...a,i})).filter(a=>a.date.startsWith(key)).sort((a,b)=>a.date<b.date?-1:1),tot=l.reduce((s,a)=>s+a.amount,0),first=key+'-01',last=key+'-'+pad(dim(y,m)),td=dk(new Date()),def=td>=first&&td<=last?td:first;
 return`<div class="card grad"><span>Advance · ${MN(y,m)}</span><h1>${inr(tot)}</h1><small>${l.length?l.length+' advance · isi mahine ki salary se katega':'Is mahine koi advance nahi'}</small></div>`+
 l.map(a=>`<div class="card r adj"><span><b>${new Date(a.date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</b> · ${esc(a.name||'Advance')}<br><small>Is mahine ki salary se minus</small></span><b>${inr(a.amount)}</b><button class="del" data-a="deladv" data-i="${a.i}">✕</button></div>`).join('')+
 `<div class="card"><h3>Add advance</h3><input id="vn" placeholder="Note (optional)"><input id="va" type="number" placeholder="Amount ₹"><label class="fl"><small>Kis date ko diya</small><input id="vd" type="date" min="${first}" max="${last}" value="${def}"></label><button class="pri" data-a="addadv">Add advance</button></div>`}
function vLoans(){const{y,m}=V;return(S.loans.length?'':'<div class="card mut">Abhi koi loan nahi hai.</div>')+S.loans.map((L,i)=>{const t=loanInfo(L,y,m),pc=Math.min(100,t.paid/L.amount*100);
 return`<div class="card"><b>${esc(L.name)}</b> <span class="pill ok sm">loan</span><div class="prog"><div style="width:${pc}%"></div></div>
 <div class="row3 flat"><div><small>Total</small>${inr(L.amount)}</div><div><small>Paid</small>${inr(t.paid)}</div><div><small>Balance</small><b>${inr(t.bal)}</b></div></div>
 <p class="mut">Monthly ${inr(L.monthly)} · from ${L.start} · is mahine: <b>${inr(t.ded)}</b></p>
 <button data-a="hist" data-i="${i}">${V.open===i?'Hide':'Show'} history</button> <button class="del" data-a="delloan" data-i="${i}">Delete</button>
 ${V.open===i?`<table>${t.hist.map((h,j)=>{const q=+L.start.slice(0,4)*12+ +L.start.slice(5)-1+j;return`<tr><td>${MN(Math.floor(q/12),q%12)}</td><td>${inr(h)}</td></tr>`}).join('')||'<tr><td>No deductions yet</td></tr>'}</table>`:''}</div>`}).join('')+
 `<div class="card"><h3>Add loan</h3><input id="ln" placeholder="Loan name"><input id="la" type="number" placeholder="Total loan amount"><input id="lm" type="number" placeholder="Monthly EMI"><label class="fl"><small>Pehli EMI kis mahine se</small><input id="ls" type="month" value="${y}-${pad(m+1)}"></label><button class="pri" data-a="addloan">Add loan</button></div>`}
const PF=[['Personal',[['name','Full name'],['emp','Employee ID'],['phone','Contact no.','tel'],['email','Email','email'],['emerg','Emergency contact','tel'],['dob','Date of birth','date']]],['Employment',[['company','Company name'],['desig','Designation'],['dept','Department'],['office','Office / Branch'],['addr','Office address'],['doj','Date of joining','date']]],['Statutory',[['pf','PF account no.'],['uan','UAN'],['esi','ESI number'],['pan','PAN']]],['Bank',[['bank','Bank name'],['acc','Bank account no.'],['ifsc','IFSC code']]]];
function vProf(){const p=P(),all=PF.flatMap(s=>s[1]),pc=all.filter(f=>p[f[0]]).length/all.length;
 return`<div class="card pf0">${av(84)}<div><b>${p.name?esc(p.name):'Your profile'}</b><small>${esc(p.desig||'')} ${p.office?'· '+esc(p.office):''}</small><label class="btn sm">Change photo<input id="ph" type="file" accept="image/*" hidden></label></div>${ring(pc,r(pc*100)+'%','complete',78,10)}</div>`+
 PF.map(([t,fs])=>`<div class="card"><h3>${t}</h3>${fs.map(([k,l,ty])=>`<label class="fl"><small>${l}</small><input type="${ty||'text'}" value="${esc(p[k]||'')}" data-p="${k}" ${/pf|uan|esi|pan|ifsc|acc/.test(k)?'autocapitalize="characters"':''}></label>`).join('')}</div>`).join('')+'<p class="mut">Sab details sirf is phone mein save hoti hain, kahin upload nahi hoti.</p>'}
const fld=(l,i,f,v,t='text',x='')=>`<input ${x} type="${t}" value="${esc(v)}" data-l="${l}" data-i="${i}" data-f="${f}">`;
function edit(l){return S[l].map((e,i)=>`<div class="card ed"><div class="r"><input type="checkbox" ${e.on?'checked':''} data-l="${l}" data-i="${i}" data-f="on">${fld(l,i,'name',e.name)}${e.id==='basic'?'':`<button class="del" data-a="del" data-l="${l}" data-i="${i}">✕</button>`}</div>
 <div class="r"><select data-l="${l}" data-i="${i}" data-f="mode" ${e.id==='basic'?'disabled':''}><option value="fixed" ${e.mode==='fixed'?'selected':''}>Fixed ₹</option><option value="percent" ${e.mode==='percent'?'selected':''}>Percent %</option></select>${fld(l,i,'value',e.value,'number','step="any"')}${l==='ded'&&e.mode==='percent'?`<select data-l="ded" data-i="${i}" data-f="base"><option value="basic" ${e.base==='basic'?'selected':''}>of Basic</option><option value="gross" ${e.base==='gross'?'selected':''}>of Gross</option></select>`:''}</div>
 ${l==='ded'?`<div class="r"><span class="mut">Only if gross ≤ (0 = always)</span>${fld(l,i,'limit',e.limit||0,'number')}</div>`:e.mode==='percent'?'<div class="mut">% of Basic</div>':''}</div>`).join('')+`<button data-a="add" data-l="${l}">+ Add ${l==='earn'?'earning':'deduction'}</button>`}
const vSet=()=>`<div class="card"><h3>Theme</h3><div class="thg">${TH.map(t=>`<div class="thc ${(S.theme||'aurora')===t.id?'on':''}" data-a="theme" data-id="${t.id}"><div class="sw" style="background:linear-gradient(135deg,${t.g[0]},${t.g[1]} 55%,${t.g[2]})"></div><b style="font-family:'${t.h}',sans-serif">${t.n}</b><small>${t.h}</small></div>`).join('')}</div></div><div class="card"><h3>Duty</h3><div class="r">${fld('g',0,'start',S.start,'time')}${fld('g',0,'end',S.end,'time')}</div><label class="r"><input type="checkbox" ${S.sandwich?'checked':''} data-l="g" data-i="0" data-f="sandwich"> Sunday between two absent days also cut (default OFF)</label></div>${otCard()}${lockCard()}<h3>Earnings</h3>${edit('earn')}<h3>Deductions</h3>${edit('ded')}${ruleCard()}<div class="card"><h3>Auto-save folder</h3><div id="fss">${fsSet()}</div></div><div class="card"><h3>Backup</h3><button data-a="exp">Export data</button> <label class="btn">Import<input id="imp" type="file" accept=".json" hidden></label></div><p class="mut" style="text-align:center">App version ${VER} · folder auto-save</p>`;
function countUp(still){document.querySelectorAll('.cu').forEach(el=>{if(still)return;const v=+el.dataset.v,pre=el.dataset.p||'',t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,3);el.textContent=pre+r(v*e).toLocaleString('en-IN');if(k<1)requestAnimationFrame(f)})(t0)})}
function render(still){const a=$('#app');a.className=still?'still':'';a.innerHTML=({home:vHome,sal:vSal,loan:vLoan,prof:vProf,set:vSet})[V.tab]();[...a.children].forEach((c,i)=>c.style.animationDelay=i*55+'ms');
 $('#ind').style.transform=`translateX(${TABS.indexOf(V.tab)*100}%)`;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===V.tab));countUp(still)}
const shift=d=>{const t=new Date(V.y,V.m+d,1);V.y=t.getFullYear();V.m=t.getMonth()};
document.addEventListener('click',e=>{const t=e.target.closest('[data-t],[data-a],[data-d]');if(!t)return;const D=t.dataset;let still=false;
 if(D.t){V.tab=D.t;scrollTo(0,0);vib();render();return}
 if(D.d){openSheet(D.d);return}
 const a=D.a,i=+D.i;still=true;
 if(a==='prev'){shift(-1);still=false}else if(a==='next'){shift(1);still=false}
 else if(a==='today'){const k=dk(new Date());S.abs[k]?delete S.abs[k]:S.abs[k]=1;save();vib();toast(S.abs[k]?'Aaj absent mark kiya':'Aaj present hai ✓')}
 else if(a==='add'){S[D.l].push(D.l==='earn'?{id:'e'+Date.now(),name:'New earning',mode:'fixed',value:0,on:true}:{id:'d'+Date.now(),name:'New deduction',mode:'fixed',value:0,base:'gross',limit:0,on:true});save()}
 else if(a==='del'){if(confirm('Delete this field?')){S[D.l].splice(i,1);save()}}
 else if(a==='hist')V.open=V.open===i?null:i;
 else if(a==='delloan'){if(confirm('Delete this entry?')){S.loans.splice(i,1);V.open=null;save()}}
 else if(a==='addloan'){const n=$('#ln').value.trim(),am=+$('#la').value,mo=+$('#lm').value,st=$('#ls').value;if(!n||!(am>0)||!(mo>0)||!st){alert('Name, amount, monthly aur month sab bharo');return}S.loans.push({name:n,type:'loan',amount:am,monthly:mo,start:st});save();toast('Add ho gaya ✓')}
 else if(a==='fsconnect'){fsConnect();return}else if(a==='fsnow'){syncNow(true);return}else if(a==='fsre'){fsRe();return}else if(a==='fsoff'){fsOff();return}
 else if(a==='theme'){S.theme=D.id;save();applyTheme();vib();toast((TH.find(x=>x.id===D.id)||TH[0]).n+' theme lag gaya ✓')}
 else if(a==='seg'){V.lt=D.v;still=false}
 else if(a==='addadv'){const am=+$('#va').value,dt=$('#vd').value;if(!(am>0)||!dt){alert('Amount aur date daalo');return}S.adv.push({id:'a'+Date.now(),name:$('#vn').value.trim(),amount:am,date:dt});V.y=+dt.slice(0,4);V.m=+dt.slice(5,7)-1;save();toast('Advance add ho gaya ✓')}
 else if(a==='deladv'){if(confirm('Ye advance delete karein?')){S.adv.splice(i,1);save()}}
 else if(a==='bioon'){bioOn();return}else if(a==='biooff'){S.bio='';save();render(true);toast('Fingerprint unlock band');return}else if(a==='bio'){bioUnlock();return}
 else if(a==='st'){setSt(V.sheet,D.v);return}
 else if(a==='sheetx'){closeSheet();render(true);return}
 else if(a==='addadj'){const n=$('#an').value.trim(),am=+$('#aa').value,key=V.y+'-'+pad(V.m+1);if(!n||!(am>0)){alert('Name aur amount daalo');return}(S.adj[key]=S.adj[key]||[]).push({n,a:am,t:$('#at').value});save();toast('Add ho gaya ✓')}
 else if(a==='deladj'){S.adj[V.y+'-'+pad(V.m+1)].splice(i,1);save()}
 else if(a==='share'){shareSlip();return}else if(a==='csv'){csvMonth();return}
 else if(a==='setpin'){setPin();return}else if(a==='rmpin'){rmPin();return}else if(a==='key'){lockKey(D.v);return}
 else if(a==='print'){window.print();return}
 else if(a==='exp'){const b=new Blob([JSON.stringify(S)],{type:'application/json'}),u=document.createElement('a');u.href=URL.createObjectURL(b);u.download='attendance-backup-'+dk(new Date())+'.json';u.click();return}
 render(still)});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset.p;if(t.dataset.o){const q=t.dataset.o,v=+t.value;v>0?S.ot[q]=v:delete S.ot[q];save();render(true);return}if(t.dataset.n){const q=t.dataset.n;t.value.trim()?S.notes[q]=t.value:delete S.notes[q];save();render(true);return}if(!k)return;P()[k]=/pan|ifsc/.test(k)?t.value.toUpperCase():t.value;save()});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='imp'){const f=t.files[0];if(f)f.text().then(x=>{try{S=norm(JSON.parse(x));save();render(true);toast('Import ho gaya ✓')}catch(_){alert('Invalid file')}});return}
 if(t.id==='ph'){const f=t.files[0];if(!f)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;const s=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,160,160);P().photo=c.toDataURL('image/jpeg',.82);save();render(true)};im.src=URL.createObjectURL(f);return}
 const D=t.dataset;if(!D.l)return;const o=D.l==='g'?S:S[D.l][+D.i],f=D.f;o[f]=t.type==='checkbox'?t.checked:t.type==='number'?(+t.value||0):t.value;save();if(f==='mode')render(true)});
let DH=null,tm=0;const FS={st:'off',last:null,err:'',skip:0,auto:false},FSOK='showDirectoryPicker' in window;
const idb=()=>new Promise((ok,no)=>{const q=indexedDB.open('att-fs',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const idbSet=async(k,v)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=ok;t.onerror=()=>no(t.error)})};
const idbGet=async k=>{const d=await idb();return new Promise((ok,no)=>{const q=d.transaction('k').objectStore('k').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})};
const hm=d=>d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
function fsHome(){return FS.st==='need'?'<div class="fsb" data-a="fsre">📁 Folder auto-save ruka hai · tap karke reconnect karo <small>(data phone mein safe hai)</small></div>':FS.st==='err'?`<div class="fsb" data-a="fsnow">⚠ Folder save fail: ${esc(FS.err)} · tap to retry</div>`:''}
function fsSet(){if(!FSOK)return'<p class="mut">Is browser mein folder auto-save supported nahi hai. Latest Android Chrome use karo.</p>';
 if(FS.st==='off')return'<p class="mut">Phone mein nayi folder banao (jaise Documents/AttendanceData), phir yahan se chuno. Har change apne aap <b>attendance-data.json</b> mein save hoga.</p><button class="pri" data-a="fsconnect">📁 Choose folder</button>'+(FS.err?`<p class="mut" style="color:var(--r)">${esc(FS.err)}<br>Folder ke andar ek sub-folder banakar wahi chuno (SD card ka root ya Downloads nahi).</p>`:'');
 return`<p><span class="pill ${FS.st==='ok'?'ok':'ab'}"><i></i>${FS.st==='ok'?'Connected':FS.st==='need'?'Permission chahiye':'Error'}</span></p><p class="mut">Folder: <b>${esc(DH?DH.name:'')}</b>${FS.last?' · last saved '+hm(FS.last):''}${FS.err?'<br>'+esc(FS.err):''}</p>${FS.st==='need'?'<button class="pri" data-a="fsre">Reconnect</button>':'<button data-a="fsnow">Save now</button>'} <button data-a="fsconnect">Change folder</button> <button class="del" data-a="fsoff">Disconnect</button>`}
function fsPaint(){const a=$('#fsh'),b=$('#fss');if(a)a.innerHTML=fsHome();if(b)b.innerHTML=fsSet()}
async function syncNow(m){if(!DH)return;try{if(!S.updated){S.updated=Date.now();localStorage.setItem(K,JSON.stringify(S))}if(await DH.queryPermission({mode:'readwrite'})!=='granted'){FS.st='need';FS.auto=true;fsPaint();return}
 const fh=await DH.getFileHandle('attendance-data.json',{create:true}),w=await fh.createWritable();await w.write(JSON.stringify(S,null,1));await w.close();FS.st='ok';FS.err='';FS.last=new Date();if(m===true)toast('Folder mein save ✓')}catch(e){FS.st='err';FS.err=e.name+': '+e.message}fsPaint()}
function queueSync(){if(!DH)return;clearTimeout(tm);tm=setTimeout(syncNow,700)}
async function pull(){if(!DH)return;try{const f=await(await DH.getFileHandle('attendance-data.json')).getFile(),j=JSON.parse(await f.text());
 if(j.updated>(S.updated||0)&&j.updated!==FS.skip){if(confirm('Folder mein naya data mila ('+new Date(j.updated).toLocaleString('en-IN')+').\nOK = folder wala data load karo\nCancel = phone wala data folder mein save karo')){S=norm(j);localStorage.setItem(K,JSON.stringify(S));render(true);toast('Folder se data load hua ✓')}else FS.skip=j.updated}}catch(e){}}
async function fsConnect(){try{DH=await showDirectoryPicker({mode:'readwrite',id:'attendance'});await idbSet('dir',DH).catch(()=>{});FS.st='ok';FS.err='';await pull();await syncNow(true)}catch(e){if(e.name!=='AbortError'){FS.st=DH?'err':'off';FS.err=e.name+': '+e.message;toast('Folder select nahi hua')}}fsPaint()}
async function fsRe(){try{if(await DH.requestPermission({mode:'readwrite'})==='granted'){FS.st='ok';FS.err='';await pull();await syncNow(true)}else toast('Permission allow karo')}catch(e){FS.st='err';FS.err=e.message}fsPaint()}
async function fsOff(){if(!confirm('Folder disconnect karein? (Folder ki file delete nahi hogi)'))return;DH=null;FS.st='off';await idbSet('dir',null).catch(()=>{});fsPaint()}
(async()=>{if(!FSOK)return;try{const h=await idbGet('dir');if(!h||DH)return;DH=h;FS.st=(await DH.queryPermission({mode:'readwrite'}))==='granted'?'ok':'need';FS.auto=FS.st==='need';if(FS.st==='ok'){await pull();await syncNow()}}catch(e){}fsPaint()})();
document.addEventListener('visibilitychange',async()=>{if(!DH)return;if(document.hidden){if(FS.st==='ok')syncNow();return}
 if(FS.st==='need'){try{if(await DH.queryPermission({mode:'readwrite'})==='granted'){FS.st='ok';fsPaint();await pull();syncNow()}else FS.auto=true}catch(e){}}else if(FS.st==='ok')pull()});
document.addEventListener('click',e=>{if(FS.st==='need'&&FS.auto&&DH&&!$('#lock.on')&&!e.target.closest('[data-a=fsre],[data-a=fsconnect],[data-a=fsoff]')){FS.auto=false;fsRe()}},true);
const dayN=k=>new Date(k+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
function sheetHtml(k){const v=S.abs[k];return`<div class="sh-bg" data-a="sheetx"></div><div class="sh"><div class="grip"></div><b>${dayN(k)}</b><div class="opts">${[['P','Present'],['1','Absent'],['H','Half day'],['L','Paid leave'],['O','Holiday']].map(([c,l])=>`<button class="${(c==='P'&&!v)||String(v)===c?'on':''}" data-a="st" data-v="${c}">${l}</button>`).join('')}</div><label class="fl"><small>Overtime hours</small><input type="number" step="0.5" min="0" value="${S.ot[k]||''}" data-o="${k}" placeholder="0"></label><label class="fl"><small>Note</small><input type="text" value="${esc(S.notes[k]||'')}" data-n="${k}" placeholder="Is din ka note"></label><button class="pri" data-a="sheetx">Done</button></div>`}
function openSheet(k){V.sheet=k;const e=$('#sheetc');e.innerHTML=sheetHtml(k);e.classList.add('open')}
function closeSheet(){V.sheet=null;const e=$('#sheetc');e.classList.remove('open');e.innerHTML=''}
function setSt(k,c){if(c==='P')delete S.abs[k];else S.abs[k]=c==='1'?1:c;save();$('#sheetc').innerHTML=sheetHtml(k);vib();render(true)}
function adjCard(){const key=V.y+'-'+pad(V.m+1),l=S.adj[key]||[];
 return`<div class="card noprint"><h3>Bonus / extra · ${MN(V.y,V.m)}</h3>${l.map((x,i)=>`<div class="r adj"><span>${esc(x.n)} <small>${x.t==='e'?'earning':'deduction'}</small></span><b>${inr(x.a)}</b><button class="del" data-a="deladj" data-i="${i}">✕</button></div>`).join('')||'<p class="mut">Bonus, arrear ya extra deduction yahan jodo (sirf is mahine ke liye).</p>'}<div class="r"><input id="an" placeholder="Name (e.g. Diwali bonus)"><input id="aa" type="number" placeholder="₹"></div><div class="r"><select id="at"><option value="e">Bonus / arrear (+)</option><option value="d">Extra deduction (−)</option></select><button class="pri" data-a="addadj">Add</button></div></div>`}
function yearCard(){const T=new Date(),Y=yearSum(S,V.y),fut=i=>V.y>T.getFullYear()||(V.y===T.getFullYear()&&i>T.getMonth()),up=Y.m.filter((_,i)=>!fut(i)),tot=up.reduce((s,c)=>s+c.net,0),ab=up.reduce((s,c)=>s+c.a,0),mx=Math.max(...Y.m.map(c=>c.net),1),bi=up.length?up.reduce((b,c,i)=>c.net>up[b].net?i:b,0):0;
 return`<div class="card noprint"><h3>Year ${V.y} summary</h3><div class="row3 flat"><div><small>Net (to date)</small><b>${inr(tot)}</b></div><div><small>Avg / month</small>${inr(up.length?tot/up.length:0)}</div><div><small>Absent days</small>${ab}</div></div><svg viewBox="0 0 300 120" class="bc">${Y.m.map((c,i)=>{const h=Math.max(2,c.net/mx*80),x=6+i*24;return`<rect class="br" x="${x}" y="${92-h}" width="16" height="${h}" rx="5" fill="url(#g1)" opacity="${fut(i)?.3:1}" style="animation-delay:${i*50}ms"/><text x="${x+8}" y="108" text-anchor="middle" class="bm">${'JFMAMJJASOND'[i]}</text>`}).join('')}</svg><p class="mut">Best month: ${up.length?MN(V.y,bi,1)+' · '+inr(up[bi].net):'—'} · aane wale mahine halke dikhte hain (estimate)</p></div>`}
function slipText(){const c=calc(S,V.y,V.m),p=P(),L=['Salary slip · '+MN(V.y,V.m)];if(p.name)L.push('Name: '+p.name+(p.emp?' ('+p.emp+')':''));L.push('Paid days: '+c.paid+'/'+c.n,'','Earnings');c.earn.forEach(e=>L.push(' '+e.name+': '+inr(e.amt)));L.push(' Gross: '+inr(c.g),'Deductions');c.ded.concat(c.ln).forEach(e=>L.push(' '+e.name+': '+inr(e.amt)));L.push(' Total: '+inr(c.td+c.tl),'','NET SALARY: '+inr(c.net));return L.join('\n')}
function shareSlip(){const t=slipText();if(navigator.share)navigator.share({title:'Salary slip',text:t}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast('Slip copy ho gayi ✓'))}
function csvMonth(){const n=dim(V.y,V.m),rows=[['Date','Day','Status','OT hours','Note']];for(let d=1;d<=n;d++){const dt=new Date(V.y,V.m,d),k=dk(dt),v=S.abs[k];rows.push([k,dt.toLocaleDateString('en-IN',{weekday:'short'}),dt.getDay()===0?'Sunday':v===1?'Absent':v==='H'?'Half day':v==='L'?'Paid leave':v==='O'?'Holiday':'Present',S.ot[k]||'',S.notes[k]||''])}
 const c=calc(S,V.y,V.m);rows.push([],['Gross',c.g],['Deductions',c.td+c.tl],['Net',c.net]);const csv=rows.map(q=>q.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n'),u=document.createElement('a');u.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));u.download=`attendance-${V.y}-${pad(V.m+1)}.csv`;u.click()}
const ruleCard=()=>`<div class="card"><h3>PF / ESI rule</h3><label class="r"><input type="checkbox" ${S.fixedStat!==false?'checked':''} data-l="g" data-i="0" data-f="fixedStat"> Absent hone par bhi PF/ESI poori Basic par katein. Absent ka paisa salary mein se din ke hisaab se alag katega.</label></div>`;
const otCard=()=>`<div class="card"><h3>Overtime</h3><label class="fl"><small>OT rate per hour (₹) · 0 = off</small>${fld('g',0,'otRate',S.otRate||0,'number')}</label></div>`;
const lockCard=()=>`<div class="card"><h3>App lock</h3><p class="mut">${S.pin?'PIN on hai. App kholne par PIN ya fingerprint poochega.':'4-digit PIN lagao taaki koi aur salary na dekh sake.'}</p><button data-a="setpin">${S.pin?'Change PIN':'Set PIN'}</button>${S.pin?' <button class="del" data-a="rmpin">Remove PIN</button>':''}${S.pin?`<div class="r bioR"><span>👆 Fingerprint unlock<br><small>${S.bio?'On hai':'Off hai'} · PIN backup ke liye rehta hai</small></span><button data-a="${S.bio?'biooff':'bioon'}" class="${S.bio?'del':'pri'}">${S.bio?'Turn off':'Turn on'}</button></div>`:''}</div>`;
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),hashPin=async(p,s)=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s+p)));
async function chkPin(){const o=prompt('Abhi ka PIN daalo');return o!==null&&(await hashPin(o,S.pinSalt))===S.pin}
async function setPin(){if(S.pin&&!(await chkPin())){toast('PIN galat hai');return}const a=prompt('Naya 4-digit PIN daalo');if(a===null)return;if(!/^\d{4}$/.test(a)){toast('PIN sirf 4 digits ka hona chahiye');return}if(prompt('PIN dobara daalo')!==a){toast('PIN match nahi hua');return}
 S.pinSalt=Math.random().toString(36).slice(2);S.pin=await hashPin(a,S.pinSalt);save();render(true);toast('PIN set ✓')}
async function rmPin(){if(!(await chkPin())){toast('PIN galat hai');return}S.pin='';S.pinSalt='';S.bio='';save();render(true);toast('PIN hata diya')}
let LK='';function paintLock(){$('#lock').innerHTML=`<div class="lk"><div class="av" style="width:64px;height:64px;font-size:26px;background:var(--grad);color:var(--ht)">🔒</div><b>Enter PIN</b><div class="dots">${[0,1,2,3].map(i=>`<i class="${i<LK.length?'f':''}"></i>`).join('')}</div><div class="kp">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-a="key" data-v="${k}">${k}</button>`).join('')}</div>${S.bio?'<button class="bio" data-a="bio">👆 Fingerprint se kholo</button>':''}</div>`}
function showLock(){if(!S.pin)return;LK='';$('#lock').classList.add('on');paintLock();if(S.bio)setTimeout(bioUnlock,350)}
async function lockKey(v){if(v==='⌫')LK=LK.slice(0,-1);else if(LK.length<4)LK+=v;paintLock();if(LK.length<4)return;const ok=(await hashPin(LK,S.pinSalt))===S.pin;LK='';if(ok)unlock();else{$('#lock').classList.add('shake');vib();setTimeout(()=>{$('#lock').classList.remove('shake');paintLock()},400)}}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),ub64=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)),rnd=n=>crypto.getRandomValues(new Uint8Array(n));
async function bioOn(){if(!S.pin){toast('Pehle PIN set karo (backup ke liye)');return}
 try{if(!window.PublicKeyCredential||!(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())){toast('Is phone/browser mein fingerprint support nahi');return}
  const c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'My Attendance'},user:{id:rnd(16),name:'me',displayName:'Me'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});
  S.bio=b64(c.rawId);save();render(true);toast('Fingerprint unlock on ✓')}catch(e){toast('Fingerprint on nahi hua ('+(e.name||'error')+')')}}
async function bioCheck(){try{await navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:ub64(S.bio),transports:['internal']}],userVerification:'required',timeout:60000}});return true}catch(e){return false}}
function unlock(){$('#lock').classList.remove('on');$('#lock').innerHTML=''}
async function bioUnlock(){if(S.bio&&(await bioCheck()))unlock();else if(S.bio)toast('Fingerprint match nahi hua, PIN daalo')}
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(S.pin&&hid&&Date.now()-hid>30000)showLock()});
setInterval(()=>{const e=$('#clk');if(e)e.textContent=new Date().toLocaleTimeString('en-IN')},1000);
applyTheme();showLock();render();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
}

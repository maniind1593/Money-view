/* ======================= Batch 3: bills, reminders, charts, remittance, voice, app lock ======================= */
Object.assign(I18N.en,{secApp:'Appearance',secBk:'Backup & Export',secRem:'Reminders & voice',secSec:'Security',secUpd:'App update',ntT:'Bill reminders',ntS:'A notification on the due day of each recurring bill (Plan tab)',ntTimeT:'Reminder time',lockT:'App lock',lockAfterT:'Auto-lock',lockAfterS:'Ask for the PIN after leaving the app for',bioT:'Fingerprint',bioS:'Unlock with your fingerprint instead of typing the PIN',pinChgT:'Change PIN',pinChgB:'Change',cbSum:'Set category limits',trendT:'Last 6 months',qcT:'Quick convert',rmT:'Remittance log',rmS:'Track money sent from Saudi: the rate you got and the fee you paid.',rmDate:'Date',rmSar:'SAR sent',rmRate:'Rate got (₹ per SAR)',rmFee:'Fee (SAR)',rmInc:'Also add the ₹ received as an income entry',rmAdd:'Save remittance',scrT:'Protect screen',scrS:'Blocks screenshots and hides the app in recent apps. Turn it off if you need a screenshot.',secPriv:'Privacy',privTxt:'Your entries stay on this phone. There is no account, no ads and no tracking. The app goes online only to get the SAR rate and to check GitHub for updates.'});
Object.assign(I18N.ta,{secApp:'தோற்றம்',secBk:'காப்பு & ஏற்றுமதி',secRem:'நினைவூட்டல் & குரல்',secSec:'பாதுகாப்பு',secUpd:'ஆப் புதுப்பிப்பு',ntT:'பில் நினைவூட்டல்',ntS:'ஒவ்வொரு தொடர் பில்லின் தேதியிலும் அறிவிப்பு (Plan டேப்)',ntTimeT:'நினைவூட்டல் நேரம்',lockT:'ஆப் லாக்',lockAfterT:'தானியங்கி லாக்',lockAfterS:'ஆப்பை விட்டு சென்ற பின் PIN கேட்கும் நேரம்',bioT:'கைரேகை',bioS:'PIN க்கு பதிலாக கைரேகையால் திற',pinChgT:'PIN மாற்று',pinChgB:'மாற்று',cbSum:'வகை வரம்புகளை அமை',trendT:'கடந்த 6 மாதங்கள்',qcT:'விரைவு மாற்றம்',rmT:'பணம் அனுப்பிய பதிவு',rmS:'சவுதியிலிருந்து அனுப்பிய பணம்: கிடைத்த விகிதம் மற்றும் கட்டணம்.',rmDate:'தேதி',rmSar:'அனுப்பிய SAR',rmRate:'கிடைத்த விகிதம் (₹/SAR)',rmFee:'கட்டணம் (SAR)',rmInc:'பெற்ற ₹ ஐ வரவாகவும் சேர்',rmAdd:'பதிவு சேமி',scrT:'திரை பாதுகாப்பு',scrS:'திரைப்பிடிப்பை தடுக்கும், சமீபத்திய ஆப்ஸ் பட்டியலில் உள்ளடக்கத்தை மறைக்கும். தேவைப்பட்டால் அணைக்கவும்.',secPriv:'தனியுரிமை',privTxt:'உங்கள் பதிவுகள் இந்த போனிலேயே இருக்கும். கணக்கு, விளம்பரம், கண்காணிப்பு எதுவும் இல்லை. SAR விகிதம் பெறவும், GitHub இல் புதுப்பிப்பு பார்க்கவும் மட்டுமே இணையம் பயன்படுத்தப்படும்.'});

const LT=(en,ta)=>S.ui==='ta'?ta:en;
const monKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const fmtD=s=>{const p=String(s||'').split('-');return p.length===3?(+p[2])+' '+MN[(+p[1]||1)-1]+' '+p[0]:''};
const goTab=n=>{try{showTab(n)}catch(_){}};
let lockGraceUntil=0,toastT=null;
function toast(msg){const t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},2600)}
const short=n=>{n=+n||0;return n>=1e5?(n/1e5).toFixed(n>=1e6?0:1)+'L':n>=1e3?(n/1e3).toFixed(n>=1e4?0:1)+'k':String(Math.round(n))};
const PAL=['#D99A1E','#1F7A5C','#3B82F6','#B3382C','#8B5CF6','#0EA5A4','#F97316','#64748B','#EC4899','#84CC16'];
const catColor=id=>PAL[Math.max(0,CATS.findIndex(c=>c[0]===id))%PAL.length];
const markBackup=()=>{S.lastBk=ds(new Date());save();try{renderSettings()}catch(_){}};

/* ---------- recurring bills: due dates, auto-log ---------- */
const dim=(y,m)=>new Date(y,m+1,0).getDate();
const dueDateFor=(r,base)=>{const y=base.getFullYear(),m=base.getMonth();return new Date(y,m,Math.min(Math.max(1,+r.day||1),dim(y,m)))};
function billState(now){
  const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),key=monKey(t0),due=[],up=[];
  S.rec.forEach((r,i)=>{
    const dd=dueDateFor(r,t0);
    if(r.lm!==key){
      if(dd<=t0)due.push({i,r,date:dd});
      else up.push({i,r,date:dd,days:Math.round((dd-t0)/864e5)});
    }else{
      const nd=dueDateFor(r,new Date(t0.getFullYear(),t0.getMonth()+1,1));
      up.push({i,r,date:nd,days:Math.round((nd-t0)/864e5)});
    }
  });
  up.sort((a,b)=>a.days-b.days);
  return{due,up};
}
function logBill(i,date){
  const r=S.rec[i];if(!r)return false;
  S.e.push({id:Date.now()+i,d:ds(date),t:'exp',a:+r.amt,o:+r.amt,u:'INR',c:'bill',n:String(r.name||'').slice(0,160)});
  r.lm=monKey(date);return true;
}
function autoLogBills(){
  const names=[];
  billState(new Date()).due.forEach(x=>{if(x.r.auto&&logBill(x.i,x.date))names.push(x.r.name)});
  if(names.length){save();toast(LT('Auto-logged: ','தானாக பதிவு: ')+names.join(', '))}
  return names.length;
}

/* ---------- Today tab: due bills, coming up, this week ---------- */
function renderToday2(){
  const st=billState(new Date()),dueL=st.due.filter(x=>!x.r.auto);
  $('dueCard').innerHTML=dueL.length?`<div class="card" style="border-color:var(--brass)"><b>${LT('Bills due','செலுத்த வேண்டிய பில்கள்')}</b>`+dueL.map(x=>`<div class="due"><div><b>${esc(x.r.name)}</b><br><span class="mu">${inr(x.r.amt)} · ${x.date.getDate()} ${MN[x.date.getMonth()]}</span></div><div style="display:flex;gap:6px"><button type="button" class="chip" data-dlog="${x.i}">${LT('Log','பதிவு')}</button><button type="button" class="chip" data-dskip="${x.i}">${LT('Skip','தவிர்')}</button></div></div>`).join('')+`</div>`:'';
  let h='';
  if(!S.rec.length){
    h=`<div class="card empty"><span class="em">🔔</span><b>${LT('No bills added yet','பில்கள் எதுவும் இல்லை')}</b>${LT('Add rent, EMI or recharge in the Plan tab and get a reminder on the due day.','Plan டேபில் வாடகை, EMI சேர்த்தால் தேதியில் நினைவூட்டல் வரும்.')}<br><button type="button" class="chip" id="goPlan">${LT('Add a bill','பில் சேர்')}</button></div>`;
  }else{
    const up=st.up.filter(x=>x.days<=14).slice(0,4);
    if(up.length)h+=`<div class="card"><b>${LT('Coming up','வரவிருப்பவை')}</b>`+up.map(x=>`<div class="due"><div><b>${esc(x.r.name)}</b> <span class="mu">${inr(x.r.amt)}</span></div><span class="tag${x.days<=3?' soon':''}">${x.days===0?LT('today','இன்று'):x.days===1?LT('tomorrow','நாளை'):LT('in '+x.days+' days',x.days+' நாட்களில்')}</span></div>`).join('')+`</div>`;
  }
  const w=[],dn=['S','M','T','W','T','F','S'];let wt=0;
  for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const v=sum(S.e.filter(x=>x.d===ds(d)&&x.t!=='inc'));wt+=v;w.push([dn[d.getDay()],v])}
  const wm=Math.max(1,...w.map(x=>x[1]));
  h+=`<div class="card"><div class="nav"><b>${LT('This week','இந்த வாரம்')}</b><span class="mu">${inr(wt)}</span></div><div class="wk" style="height:84px">${w.map(x=>`<div><i style="height:${Math.round(x[1]/wm*56)}px"></i>${x[0]}</div>`).join('')}</div></div>`;
  $('upCard').innerHTML=h;
}
$('dueCard').onclick=e=>{
  const l=e.target.closest('[data-dlog]'),k=e.target.closest('[data-dskip]');
  if(l){const i=+l.dataset.dlog,r=S.rec[i];if(r&&logBill(i,dueDateFor(r,new Date()))){save();today();month();toast(LT('Logged ','பதிவு: ')+inr(r.amt)+' · '+r.name)}}
  if(k){const r=S.rec[+k.dataset.dskip];if(r){r.lm=monKey(new Date());save();today()}}
};
$('upCard').onclick=e=>{if(e.target.closest('#goPlan'))goTab('plan')};

/* ---------- Month tab: donut, category limits, 6-month trend ---------- */
function donutSvg(parts,tot){
  const R=15.9155;let off=0;
  return `<svg viewBox="0 0 42 42" role="img" aria-label="Spending by category"><circle cx="21" cy="21" r="${R}" fill="none" stroke="var(--ln)" stroke-width="6"/>`+
    parts.map(p=>{const len=p.v/tot*100,s=`<circle cx="21" cy="21" r="${R}" fill="none" stroke="${p.color}" stroke-width="6" stroke-dasharray="${len.toFixed(3)} ${(100-len).toFixed(3)}" stroke-dashoffset="${(25-off).toFixed(3)}"/>`;off+=len;return s}).join('')+
    `<text x="21" y="22.6" text-anchor="middle" font-size="5.2" font-weight="700" fill="var(--ink)">₹${short(tot)}</text></svg>`;
}
function renderCats(by,mx,total){
  const keys=CATS.filter(c=>by[c[0]]>0).sort((a,b)=>by[b[0]]-by[a[0]]);
  if(!keys.length){
    $('donut').innerHTML='';
    $('cats').innerHTML=`<div class="empty"><span class="em">📊</span><b>${LT('Nothing spent yet','இன்னும் செலவு இல்லை')}</b>${LT('Your category chart appears here once you add an expense.','செலவு சேர்த்ததும் வகை வாரியான வரைபடம் இங்கே தெரியும்.')}<br><button type="button" class="chip" id="goToday">${LT('Add an entry','பதிவு சேர்')}</button></div>`;
    return;
  }
  $('donut').innerHTML=`<div class="donut">${donutSvg(keys.map(c=>({v:by[c[0]],color:catColor(c[0])})),total)}<div class="legend">`+keys.slice(0,6).map(c=>`<div><i style="background:${catColor(c[0])}"></i><span>${c[1]} ${cname(c)}</span><b>${Math.round(by[c[0]]/total*100)}%</b></div>`).join('')+(keys.length>6?`<div><span class="mu">+${keys.length-6} ${LT('more','மேலும்')}</span></div>`:'')+`</div></div>`;
  $('cats').innerHTML=keys.map(c=>{
    const v=by[c[0]],lim=S.cb[c[0]],pct=lim?v/lim*100:v/mx*100,col=lim?(pct>100?'var(--rose)':pct>=80?'var(--brass)':'var(--jade)'):'';
    return `<div class="cr"><span>${c[1]} ${cname(c)}</span><div class="bar"><i style="width:${Math.min(100,pct)}%${col?';background:'+col:''}"></i></div><b>${inr(v)}</b></div>`+
      (lim?`<div class="mu" style="margin:-4px 0 6px;font-size:11px">${v>lim?LT('Over by','மிகை')+' '+inr(v-lim):inr(lim-v)+' '+LT('left of','மீதம், வரம்பு')+' '+inr(lim)}</div>`:'');
  }).join('');
}
function renderCbBox(){
  $('cbBox').innerHTML=CATS.filter(c=>c[0]!=='sal').map(c=>`<label class="cr" style="display:flex"><span style="width:132px;white-space:nowrap">${c[1]} ${cname(c)}</span><input type="number" inputmode="numeric" min="0" data-cb="${c[0]}" value="${S.cb[c[0]]||''}" placeholder="₹ / ${LT('month','மாதம்')}"></label>`).join('')+`<div class="mu" style="margin-top:6px">${LT('Leave empty for no limit. Bars turn amber at 80% and red when over.','காலியாக விட்டால் வரம்பு இல்லை. 80% ஆனால் மஞ்சள், மிகையானால் சிவப்பு.')}</div>`;
}
$('cbBox').onchange=e=>{
  const i=e.target.closest('[data-cb]');if(!i)return;
  const v=parseFloat(i.value);
  if(v>0&&Number.isFinite(v))S.cb[i.dataset.cb]=v;else delete S.cb[i.dataset.cb];
  save();month();
};
function renderTrend(){
  const out=[];
  for(let i=5;i>=0;i--){const d=new Date(mon.getFullYear(),mon.getMonth()-i,1),p=monKey(d),Lm=S.e.filter(x=>x.d.startsWith(p));out.push([MN[d.getMonth()],sum(Lm.filter(x=>x.t==='inc')),sum(Lm.filter(x=>x.t!=='inc'))])}
  const mx=Math.max(1,...out.map(o=>Math.max(o[1],o[2])));
  $('trend').innerHTML=out.some(o=>o[1]||o[2])?out.map(o=>`<div><div class="pr"><i class="i-inc" style="height:${Math.round(o[1]/mx*80)}px"></i><i class="i-exp" style="height:${Math.round(o[2]/mx*80)}px"></i></div>${o[0]}</div>`).join(''):`<div class="mu" style="margin:auto">${LT('Your 6-month trend will appear here.','6 மாத போக்கு இங்கே தெரியும்.')}</div>`;
  $('trendLeg').innerHTML=`<span style="color:var(--jade)">■</span> ${LT('Income','வரவு')} &nbsp; <span style="color:var(--brass)">■</span> ${LT('Expense','செலவு')}`;
}
$('cats').onclick=e=>{if(e.target.closest('#goToday'))goTab('today')};

/* ---------- Plan tab: recurring bills ---------- */
function renderRec(){
  $('rpre').innerHTML=[['🏠','Rent','வாடகை'],['🏦','EMI','EMI'],['💡','Electricity','மின் கட்டணம்'],['📱','Mobile','மொபைல்'],['🌐','Internet','இணையம்'],['🛡️','Insurance','காப்பீடு']].map(a=>`<button type="button" class="chip" data-rp="${esc(LT(a[1],a[2]))}">${a[0]} ${LT(a[1],a[2])}</button>`).join('');
  $('rlist').innerHTML=S.rec.length?S.rec.map((r,idx)=>`<div style="padding:8px 0;border-bottom:1px solid var(--ln);font-size:13px"><div style="display:flex;justify-content:space-between;align-items:center"><div><b>${esc(r.name)}</b> <span class="mu">(${LT('Day','தேதி')} ${Number(r.day)||18})</span><br><b>${inr(r.amt)}</b></div><div style="display:flex;gap:6px"><button type="button" class="chip" data-rpost="${idx}">+ ${LT('Log','பதிவு')}</button><button type="button" class="x" data-rdel="${idx}">✕</button></div></div><label class="mu" style="display:block;margin-top:4px"><input type="checkbox" data-rauto="${idx}" ${r.auto?'checked':''}> ${LT('Auto-log on the due day','தேதியில் தானாக பதிவு')}</label></div>`).join(''):`<div class="empty"><span class="em">🏠</span><b>${LT('No recurring bills yet','பில்கள் இல்லை')}</b>${LT('Tap a preset above, enter the amount and day, then Add.','மேலே ஒன்றை தட்டி, தொகை மற்றும் தேதி உள்ளிட்டு சேர்க்கவும்.')}</div>`;
}
$('rpre').onclick=e=>{const b=e.target.closest('[data-rp]');if(!b)return;$('rname').value=b.dataset.rp;$('ramt').focus()};
$('radd').onclick=()=>{
  const name=$('rname').value.trim().slice(0,80),amt=parseFloat($('ramt').value),d=Math.min(31,Math.max(1,parseInt($('rday').value,10)||18));
  if(!name||!(amt>0&&Number.isFinite(amt)))return;
  const now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const r={name,amt,day:d,auto:false,lm:''};
  if(dueDateFor(r,t0)<t0)r.lm=monKey(t0); // already past this month: start tracking from next month
  S.rec.push(r);save();$('rname').value='';$('ramt').value='';$('rday').value='';plan();today();syncReminders();
};
$('rlist').onclick=e=>{
  const del=e.target.closest('[data-rdel]');
  if(del){S.rec.splice(+del.dataset.rdel,1);save();plan();today();syncReminders();return;}
  const post=e.target.closest('[data-rpost]');
  if(post){
    const i=+post.dataset.rpost,r=S.rec[i];if(!r)return;
    if(logBill(i,new Date(day))){save();today();month();toast(LT('Logged ','பதிவு: ')+inr(r.amt)+' · '+r.name)}
  }
};
$('rlist').onchange=e=>{
  const a=e.target.closest('[data-rauto]');if(!a)return;
  const r=S.rec[+a.dataset.rauto];if(!r)return;
  r.auto=!!a.checked;save();
  if(r.auto&&autoLogBills()){today();month();plan()}
};

/* ---------- SAR/INR tab: quick convert and remittance log ---------- */
function renderQconv(){
  $('qconv').innerHTML=[10,50,100,500,1000,5000].map(n=>`<div class="qc"><span>SAR ${n.toLocaleString('en-IN')}</span><b>₹${Math.round(n*S.fx).toLocaleString('en-IN')}</b></div>`).join('');
}
function rmPrev(){
  const a=parseFloat($('rmsar').value)||0,rate=parseFloat($('rmrate').value)||S.fx,fee=parseFloat($('rmfee').value)||0;
  $('rmprev').textContent=a>0?LT('You receive','கிடைக்கும்')+' ₹'+Math.round(a*rate).toLocaleString('en-IN')+' · '+LT('total cost','மொத்த செலவு')+' SAR '+(a+fee).toFixed(2)+' · '+LT('effective','பயனுள்ள')+' ₹'+(a*rate/(a+fee)).toFixed(2)+'/SAR':'';
}
function renderRemit(){
  if(!$('rmd').value)$('rmd').value=ds(new Date());
  $('rmrate').placeholder=String(S.fx);
  const R=S.rm;
  if(!R.length){
    $('rmSub').textContent='';
    $('rmSum').innerHTML=`<div class="empty" style="padding:10px 0"><span class="em">✈️</span>${LT('No remittances yet. Save your first one below.','இன்னும் பதிவுகள் இல்லை. கீழே முதலாவதை சேமிக்கவும்.')}</div>`;
    $('rmlist').innerHTML='';return;
  }
  const tS=R.reduce((s,x)=>s+ +x.sar,0),tF=R.reduce((s,x)=>s+(+x.fee||0),0),tI=R.reduce((s,x)=>s+ +x.inr,0);
  const avg=tI/tS,best=R.reduce((b,x)=>+x.rate>+b.rate?x:b,R[0]),diff=avg-S.fx;
  $('rmSub').textContent=R.length+' '+LT('sent','பதிவுகள்');
  $('rmSum').innerHTML=`<div class="g2"><div class="qc" style="display:block"><span class="mu">${LT('Total sent','மொத்தம் அனுப்பியது')}</span><br><b>SAR ${tS.toFixed(2)}</b></div><div class="qc" style="display:block"><span class="mu">${LT('Received','பெற்றது')}</span><br><b>₹${Math.round(tI).toLocaleString('en-IN')}</b></div><div class="qc" style="display:block"><span class="mu">${LT('Average rate','சராசரி விகிதம்')}</span><br><b>₹${avg.toFixed(2)}</b> <span class="mu">(${diff>=0?'+':''}${diff.toFixed(2)} ${LT('vs now','இப்போது')})</span></div><div class="qc" style="display:block"><span class="mu">${LT('Fees paid','கட்டணம்')}</span><br><b>SAR ${tF.toFixed(2)}</b></div></div><div class="mu" style="margin-top:6px">${LT('Best rate','சிறந்த விகிதம்')}: ₹${(+best.rate).toFixed(2)} · ${fmtD(best.d)}</div>`;
  $('rmlist').innerHTML=R.slice().reverse().slice(0,10).map(x=>`<div class="due"><div><b>SAR ${(+x.sar).toFixed(2)}</b> → <b>₹${Math.round(x.inr).toLocaleString('en-IN')}</b><br><span class="mu">${fmtD(x.d)} · ₹${(+x.rate).toFixed(2)}${+x.fee?' · '+LT('fee','கட்டணம்')+' SAR '+(+x.fee).toFixed(2):''}${x.n?' · '+esc(x.n):''}</span></div><button type="button" class="x" data-rmdel="${esc(String(x.id).replace(/[^0-9]/g,''))}">✕</button></div>`).join('');
}
['rmsar','rmrate','rmfee'].forEach(id=>{$(id).oninput=rmPrev});
$('rmadd').onclick=()=>{
  const a=parseFloat($('rmsar').value),rate=parseFloat($('rmrate').value)||S.fx,fee=parseFloat($('rmfee').value)||0;
  if(!(a>0&&Number.isFinite(a))){$('rmsar').focus();return}
  if(!(rate>0&&rate<10000)||!(fee>=0))return;
  const d=$('rmd').value||ds(new Date()),n=$('rmn').value.trim().slice(0,60),got=+(a*rate).toFixed(2);
  let id=Date.now();while(S.rm.some(x=>+x.id===id)||S.e.some(x=>+x.id===id+1))id+=2;
  S.rm.push({id,d,sar:a,rate,fee,inr:got,n});
  S.rm.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:x.id-y.id);
  if($('rminc').checked)S.e.push({id:id+1,d,t:'inc',a:got,o:got,u:'INR',c:'other',n:('Remittance'+(n?': '+n:'')).slice(0,160)});
  save();
  ['rmsar','rmrate','rmfee','rmn'].forEach(k=>{$(k).value=''});$('rminc').checked=false;
  renderRemit();rmPrev();today();month();
  toast(LT('Saved: SAR ','சேமிக்கப்பட்டது: SAR ')+a.toFixed(2)+' → ₹'+Math.round(got).toLocaleString('en-IN'));
};
$('rmlist').onclick=e=>{
  const b=e.target.closest('[data-rmdel]');if(!b)return;
  if(!confirm(LT('Delete this remittance?','இந்த பதிவை நீக்கவா?')))return;
  S.rm=S.rm.filter(x=>String(x.id).replace(/[^0-9]/g,'')!==b.dataset.rmdel);save();renderRemit();
};

/* ---------- bill reminders (Android local notifications) ---------- */
async function ensureNotifPerm(){
  const p=capPlugin('LocalNotifications');if(!p)return false;
  lockGraceUntil=Date.now()+120000;
  let r=await p.checkPermissions();
  if(!r||r.display!=='granted')r=await p.requestPermissions();
  return !!r&&r.display==='granted';
}
async function syncReminders(){
  const p=capPlugin('LocalNotifications');if(!p)return;
  try{
    const want=[];
    if(S.r18)want.push({id:1,title:'Pocket Money',body:LT('Monthly reminder: update your entries and check your bills.','மாதாந்திர நினைவூட்டல்: பதிவுகளையும் பில்களையும் பாருங்கள்.'),schedule:{on:{day:18,hour:19,minute:0,second:0},allowWhileIdle:true}});
    if(S.nt.on)S.rec.slice(0,99).forEach((r,i)=>want.push({id:1000+i,title:LT('Bill due today','இன்று பில் தேதி'),body:r.name+' · '+inr(r.amt),schedule:{on:{day:Math.min(28,Math.max(1,+r.day||1)),hour:S.nt.h,minute:S.nt.m,second:0},allowWhileIdle:true}}));
    const pend=await p.getPending();
    const mine=((pend&&pend.notifications)||[]).filter(n=>n.id===1||(n.id>=1000&&n.id<1100)).map(n=>({id:n.id}));
    if(mine.length)await p.cancel({notifications:mine});
    if(!want.length)return;
    const perm=await p.checkPermissions();
    if(!perm||perm.display!=='granted')return;
    try{await p.deleteChannel({id:'bills'})}catch(_){} // older public channel
    try{await p.createChannel({id:'bills_v2',name:'Bill reminders',description:'Due-day reminders. Details are hidden on the lock screen.',importance:4,visibility:0})}catch(_){}
    want.forEach(n=>{n.channelId='bills_v2'});
    await p.schedule({notifications:want});
  }catch(_){}
}
const permMsg=()=>LT('Notifications are off. Allow them in Android Settings > Apps > Pocket Money > Notifications.','அறிவிப்புகள் அணைக்கப்பட்டுள்ளன. Android Settings > Apps > Pocket Money > Notifications இல் அனுமதிக்கவும்.');
const noNative=()=>LT('Reminders work in the Android app.','நினைவூட்டல்கள் ஆண்ட்ராய்டு ஆப்பில் மட்டும் வேலை செய்யும்.');
$('ntOn').onchange=async()=>{
  if(!capPlugin('LocalNotifications')){$('ntOn').checked=false;alert(noNative());return}
  if($('ntOn').checked){let ok=false;try{ok=await ensureNotifPerm()}catch(_){}if(!ok){$('ntOn').checked=false;alert(permMsg());return}}
  S.nt.on=!!$('ntOn').checked;save();syncReminders();
  toast(S.nt.on?LT('Bill reminders on','பில் நினைவூட்டல் இயக்கப்பட்டது'):LT('Bill reminders off','பில் நினைவூட்டல் நிறுத்தப்பட்டது'));
};
$('ntTime').onchange=()=>{const m=/^(\d{1,2}):(\d{2})$/.exec($('ntTime').value||'');if(!m)return;S.nt.h=Math.min(23,+m[1]);S.nt.m=Math.min(59,+m[2]);save();syncReminders()};
$('rem').onchange=async()=>{
  if(capPlugin('LocalNotifications')){
    if($('rem').checked){let ok=false;try{ok=await ensureNotifPerm()}catch(_){}if(!ok){$('rem').checked=false;alert(permMsg());return}}
    S.r18=!!$('rem').checked;save();syncReminders();return;
  }
  if(window.Android&&typeof Android.setReminder==='function'){try{Android.setReminder(!!$('rem').checked);return;}catch(_){}}
  $('rem').checked=false;alert(noNative());
};
window.onRem=on=>{$('rem').checked=!!on};

/* ---------- voice input ---------- */
$('mic').onclick=async()=>{
  const SR=capPlugin('SpeechRecognition');
  if(SR){
    lockGraceUntil=Date.now()+120000;
    try{
      const av=await SR.available();
      if(av&&av.available===false){alert(LT('Speech recognition is not available on this phone.','இந்த போனில் குரல் அறிதல் இல்லை.'));return}
      let pm=await SR.checkPermissions();
      if(!pm||pm.speechRecognition!=='granted')pm=await SR.requestPermissions();
      if(!pm||pm.speechRecognition!=='granted'){alert(LT('Microphone permission is off. Allow it in Android Settings > Apps > Pocket Money > Permissions.','மைக் அனுமதி இல்லை. Android Settings > Apps > Pocket Money > Permissions இல் அனுமதிக்கவும்.'));return}
      const r=await SR.start({language:S.lang,maxResults:1,prompt:LT('Say the amount and what it was for','தொகையையும் எதற்கு என்பதையும் சொல்லுங்கள்'),popup:true,partialResults:false});
      const t=r&&r.matches&&r.matches[0];
      if(t)window.onVoice(t);else toast(LT('Did not catch that. Try again.','புரியவில்லை. மீண்டும் முயற்சிக்கவும்.'));
    }catch(e){
      const m=String((e&&e.message)||e||'');
      if(m==='0'||isCancel(e))return;
      if(/^\d+$/.test(m))toast(LT('Did not catch that. Try again.','புரியவில்லை. மீண்டும் முயற்சிக்கவும்.'));
      else alert(LT('Voice input failed: ','குரல் உள்ளீடு தோல்வி: ')+m);
    }
    return;
  }
  if(window.Android&&typeof Android.listen==='function'){try{Android.listen(S.lang);return;}catch(_){}}
  alert(LT('Voice input works in the Android app.','குரல் உள்ளீடு ஆண்ட்ராய்டு ஆப்பில் மட்டும் வேலை செய்யும்.'));
};
// Words that mean "money" in a spoken entry. They must not end up in the note.
const CUR_RE='(?<![a-zA-Z])(?:₹|rs\\.?|inr|rupees?|riyals?|saudi\\s+riyals?|sar|ரூபாய்|ரூ\\.?|ரியால்)(?![a-zA-Z])';
function parseVoice(raw){
  const txt=String(raw||'').slice(0,160).replace(/(\d),(\d{3})/g,'$1$2'),NUM='(\\d+(?:\\.\\d+)?)';
  // the amount is the number next to a currency word ("20 riyal", "Rs 500"), otherwise the first number
  let m=new RegExp(NUM+'\\s*'+CUR_RE,'i').exec(txt)||new RegExp(CUR_RE+'\\s*'+NUM,'i').exec(txt),amt=null,rest=txt;
  if(m){amt=m[1];rest=txt.replace(m[0],' ')}
  else{const f=/\d+(?:\.\d+)?/.exec(txt);if(f){amt=f[0];rest=txt.replace(f[0],' ')}}
  rest=rest.replace(new RegExp(CUR_RE,'gi'),' ').replace(/(?<![a-zA-Z])(?:spent|paid|for|on)(?![a-zA-Z])/gi,' ');
  let note=rest.replace(/\s+/g,' ').replace(/^[\s,.:;\-]+|[\s,.:;\-]+$/g,'');
  note=note.charAt(0).toUpperCase()+note.slice(1);
  return{amt,note,sar:/riyal|(?<![a-zA-Z])sar(?![a-zA-Z])|ரியால்/i.test(txt),txt};
}
window.onVoice=t=>{
  const v=parseVoice(t);
  if(v.amt!==null)$('amt').value=v.amt;
  cur=v.sar?'SAR':'INR';$('cu').textContent=cur==='INR'?'₹':'SAR';
  let found=null;for(const k of Object.keys(KW))if(KW[k].test(v.txt)){found=k;break}
  if(found){cat=found;etype=found==='sal'?'inc':'exp'}
  $('type-exp').classList.toggle('on',etype==='exp');$('type-inc').classList.toggle('on',etype==='inc');
  $('note').value=v.note;updateAddBtn();today();
};
$('say').onclick=async()=>{
  const L2=S.e.filter(x=>x.d===ds(new Date())&&x.t!=='inc'),t=Math.round(sum(L2)),n=L2.length;
  const en='Today you spent '+t+' rupees in '+n+' entries.',ta='இன்னைக்கு மொத்த செலவு '+t+' ரூபாய். '+n+' பதிவுகள்.';
  let text=S.lang==='ta-IN'?ta:en,lang=S.lang;
  const TT=capPlugin('TextToSpeech');
  if(TT){ // the phone's own speech engine (Android WebView has none of its own)
    try{
      let sup=await TT.isLanguageSupported({lang});
      if(!(sup&&sup.supported)){
        if(lang!=='en-IN'&&confirm(LT('Tamil voice is not installed on this phone. Open the voice install screen? (Cancel reads it in English)','இந்த போனில் தமிழ் குரல் இல்லை. குரல் நிறுவும் திரையை திறக்கவா? (ரத்து செய்தால் ஆங்கிலத்தில் படிக்கும்)'))){try{await TT.openInstall()}catch(_){}return}
        text=en;lang='en-IN';sup=await TT.isLanguageSupported({lang});
        if(!(sup&&sup.supported)){alert(text);return}
      }
      toast(text);
      await TT.speak({text,lang,rate:1,pitch:1,volume:1,category:'ambient'});
    }catch(e){toast(LT('Could not read aloud: ','படிக்க முடியவில்லை: ')+String((e&&e.message)||e||''))}
    return;
  }
  if(window.Android&&typeof Android.speak==='function'){try{Android.speak(text,lang);return;}catch(_){}}
  if('speechSynthesis' in window&&window.SpeechSynthesisUtterance){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;speechSynthesis.speak(u);return;}catch(_){}}
  alert(text);
};

/* ---------- app lock: 4-digit PIN, optional fingerprint ---------- */
const LK='mm_lock',root=document.documentElement;
const lockCfg=()=>{try{const o=JSON.parse(localStorage.getItem(LK)||'null');return(o&&o.h&&o.s)?o:null}catch(_){return null}};
const lockSave=o=>{try{if(o)localStorage.setItem(LK,JSON.stringify(o));else localStorage.removeItem(LK)}catch(_){}};
const toHex=b=>Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
function rndSalt(){const a=new Uint8Array(16);crypto.getRandomValues(a);return toHex(a)} // throws when WebCrypto is missing, so a weak salt is never used
async function pinHash(pin,salt,mode){
  if(mode==='f'){ // legacy hash, only used to check locks created by older builds; never created any more
    let h=0x811c9dc5>>>0;const t=salt+':'+pin;
    for(let r=0;r<3000;r++)for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
    return{m:'f',h:h.toString(16)};
  }
  if(!(window.crypto&&crypto.subtle&&window.TextEncoder))throw new Error('no-webcrypto');
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  return{m:'p',h:toHex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256))};
}
let pinBuf='',lkMode='unlock',lkFirst='',lkCb=null,authBusy=false,hiddenAt=0,fails=0,coolUntil=0,lkBusy=false;
// wrong-PIN counter and cool-down survive closing the app, so restarting it does not give fresh tries
const LKF='mm_lock_f';
const lkLoadFails=()=>{try{const o=JSON.parse(localStorage.getItem(LKF)||'{}');fails=Math.max(0,+o.f||0);coolUntil=Math.max(0,+o.c||0)}catch(_){}};
const lkSaveFails=()=>{try{if(fails||coolUntil>Date.now())localStorage.setItem(LKF,JSON.stringify({f:fails,c:coolUntil}));else localStorage.removeItem(LKF)}catch(_){}};
const lkDraw=()=>{[...$('lkDots').children].forEach((d,i)=>d.classList.toggle('on',i<pinBuf.length))};
const lkText=(t,s)=>{$('lkT').textContent=t;$('lkS').textContent=s||''};
const lkShake=()=>{const d=$('lkDots');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake')};
// live countdown while the PIN pad is locked after too many wrong tries; it ticks by itself and resets the text when time is up
let lkTimer=null;
function lkCoolTick(){
  const left=Math.ceil((coolUntil-Date.now())/1000);
  if(left>0){lkText(LT('Too many tries','அதிக முயற்சிகள்'),LT('Try again in ','மீண்டும் முயற்சிக்கவும்: ')+left+' s');return}
  clearInterval(lkTimer);lkTimer=null;
  if(lkMode==='unlock'||lkMode==='verify')lkText(lkMode==='verify'?LT('Enter current PIN','தற்போதைய PIN'):LT('Enter PIN','PIN உள்ளிடவும்'),lkMode==='unlock'?'Pocket Money':'');
}
function lkStartCool(){clearInterval(lkTimer);lkTimer=null;if(coolUntil<=Date.now())return;lkCoolTick();lkTimer=setInterval(lkCoolTick,500)}
function showLock(mode,cb){
  lkMode=mode;lkCb=cb||null;pinBuf='';lkFirst='';lkDraw();
  const cfg=lockCfg(),T={
    unlock:[LT('Enter PIN','PIN உள்ளிடவும்'),'Pocket Money'],
    new:[LT('Set a PIN','PIN அமைக்கவும்'),LT('Choose 4 digits','4 இலக்கங்களை தேர்வு செய்யவும்')],
    confirm:[LT('Confirm PIN','PIN உறுதி செய்யவும்'),LT('Enter the same PIN again','அதே PIN ஐ மீண்டும் உள்ளிடவும்')],
    verify:[LT('Enter current PIN','தற்போதைய PIN'),'']}[mode];
  lkText(T[0],T[1]);
  $('lkCancel').hidden=(mode==='unlock');
  $('lkFp').hidden=!(mode==='unlock'&&cfg&&cfg.bio&&capPlugin('NativeBiometric'));
  $('lkFp').textContent=LT('Use fingerprint','கைரேகை பயன்படுத்து');
  $('lkForgot').hidden=(mode!=='unlock');$('lkForgot').textContent=LT('Forgot PIN?','PIN மறந்துவிட்டதா?');
  if(mode==='unlock'||mode==='verify')lkStartCool();else{clearInterval(lkTimer);lkTimer=null}
  root.classList.add('locked');
}
const hideLock=()=>{clearInterval(lkTimer);lkTimer=null;root.classList.remove('locked');pinBuf='';lkDraw()};
async function lkSubmit(pin){
  const cfg=lockCfg();
  if(lkMode==='unlock'||lkMode==='verify'){
    const r=await pinHash(pin,cfg.s,cfg.m);
    if(r.h===cfg.h){fails=0;coolUntil=0;lkSaveFails();const cb=lkCb;hideLock();if(cb)cb();return}
    fails++;pinBuf='';lkDraw();lkShake();
    if(fails%5===0){coolUntil=Date.now()+Math.min(900,30*2**(fails/5-1))*1000;lkSaveFails();lkStartCool()}
    else{lkSaveFails();lkText(lkMode==='unlock'?LT('Enter PIN','PIN உள்ளிடவும்'):LT('Enter current PIN','தற்போதைய PIN'),LT('Wrong PIN','தவறான PIN'))}
    return;
  }
  if(lkMode==='new'){lkFirst=pin;pinBuf='';lkMode='confirm';lkDraw();lkText(LT('Confirm PIN','PIN உறுதி செய்யவும்'),LT('Enter the same PIN again','அதே PIN ஐ மீண்டும் உள்ளிடவும்'));return}
  if(lkMode==='confirm'){
    if(pin!==lkFirst){lkMode='new';pinBuf='';lkFirst='';lkDraw();lkShake();lkText(LT('Set a PIN','PIN அமைக்கவும்'),LT('The two PINs did not match. Try again.','இரண்டு PIN களும் பொருந்தவில்லை. மீண்டும் முயற்சிக்கவும்.'));return}
    const salt=rndSalt(),r=await pinHash(pin,salt),old=lockCfg();
    lockSave({v:1,s:salt,m:r.m,h:r.h,bio:old?old.bio:0,t:old&&old.t!=null?old.t:30});
    const cb=lkCb;hideLock();renderSettings();toast(LT('App lock is on','ஆப் லாக் இயக்கப்பட்டது'));if(cb)cb();
  }
}
$('lkPad').onclick=async e=>{
  const b=e.target.closest('[data-k]');if(!b||lkBusy)return;
  if(Date.now()<coolUntil){lkCoolTick();lkShake();return}
  const k=b.dataset.k;
  if(k==='del'){pinBuf=pinBuf.slice(0,-1);lkDraw();return}
  if(pinBuf.length>=4)return;
  pinBuf+=k;lkDraw();
  if(pinBuf.length<4)return;
  lkBusy=true;
  try{await lkSubmit(pinBuf)}
  catch(e){
    pinBuf='';lkDraw();
    if(lkMode==='new'||lkMode==='confirm'){hideLock();alert(LT('This phone cannot store the PIN securely, so app lock was not turned on.','இந்த போனில் PIN ஐ பாதுகாப்பாக சேமிக்க முடியாது, அதனால் ஆப் லாக் இயக்கப்படவில்லை.'))}
    else lkText(LT('Something went wrong','ஏதோ தவறு நடந்தது'),LT('Try again','மீண்டும் முயற்சிக்கவும்'));
  }
  finally{lkBusy=false}
};
$('lkCancel').onclick=()=>hideLock();
async function bioUnlock(){
  const NB=capPlugin('NativeBiometric'),cfg=lockCfg();
  if(!NB||!cfg||!cfg.bio||authBusy||!root.classList.contains('locked')||lkMode!=='unlock')return;
  authBusy=true;
  try{await NB.verifyIdentity({title:LT('Unlock Pocket Money','Pocket Money திற'),subtitle:LT('Use your fingerprint','கைரேகையை பயன்படுத்தவும்'),negativeButtonText:LT('Use PIN','PIN பயன்படுத்து'),useFallback:false,maxAttempts:3});fails=0;coolUntil=0;lkSaveFails();hideLock()}
  catch(_){}
  finally{setTimeout(()=>{authBusy=false},700)}
}
$('lkFp').onclick=bioUnlock;
$('lkForgot').onclick=()=>{
  if(!confirm(LT('Reset the app lock? This erases ALL data in the app (entries, plans, settings). You can restore from a backup file afterwards.','ஆப் லாக்கை மீட்டமைக்கவா? இது ஆப்பில் உள்ள அனைத்து தரவையும் அழிக்கும். பிறகு காப்பு கோப்பிலிருந்து மீட்டெடுக்கலாம்.')))return;
  try{localStorage.removeItem('mm');localStorage.removeItem(LK);localStorage.removeItem(LKF)}catch(_){}
  handoffReload({wipe:true});
};
$('lockBtn').onclick=()=>{
  if(!lockCfg()){showLock('new');return}
  showLock('verify',()=>{lockSave(null);try{localStorage.removeItem(LKF)}catch(_){}fails=0;coolUntil=0;renderSettings();toast(LT('App lock is off','ஆப் லாக் நிறுத்தப்பட்டது'))});
};
$('pinChg').onclick=()=>showLock('verify',()=>showLock('new'));
$('lockAfter').onchange=()=>{const c=lockCfg();if(c){c.t=+$('lockAfter').value;lockSave(c)}};
$('bioOn').onchange=async()=>{
  const NB=capPlugin('NativeBiometric'),c=lockCfg();
  if(!NB||!c){$('bioOn').checked=false;return}
  if($('bioOn').checked){
    authBusy=true;
    try{await NB.verifyIdentity({title:LT('Turn on fingerprint','கைரேகையை இயக்கு'),negativeButtonText:LT('Cancel','ரத்து'),useFallback:false,maxAttempts:3});c.bio=1;lockSave(c)}
    catch(_){$('bioOn').checked=false;toast(LT('Fingerprint was not confirmed','கைரேகை உறுதியாகவில்லை'))}
    finally{setTimeout(()=>{authBusy=false},700)}
  }else{c.bio=0;lockSave(c)}
};
async function cleanSharedCache(){ // backup/CSV files made for the share sheet should not linger in the cache
  const FS=capPlugin('Filesystem');if(!FS)return;
  try{
    const r=await FS.readdir({path:'shared',directory:'CACHE'}),now=Date.now();
    for(const x of (r&&r.files)||[]){
      if(!x||!x.name)continue;
      const m=+x.mtime||0,ms=m&&m<1e12?m*1000:m;
      if(!ms||now-ms>600000){try{await FS.deleteFile({path:'shared/'+x.name,directory:'CACHE'})}catch(_){}}
    }
  }catch(_){}
}
async function applyScreenProtection(){ // blocks screenshots and hides the app preview in recent apps
  const P=capPlugin('PrivacyScreen');if(!P)return;
  try{if(S.scr!==false)await P.enable();else await P.disable()}catch(_){}
}
$('scrOn').onchange=()=>{S.scr=!!$('scrOn').checked;save();applyScreenProtection();toast(S.scr?LT('Screen protection on','திரை பாதுகாப்பு இயக்கப்பட்டது'):LT('Screen protection off','திரை பாதுகாப்பு நிறுத்தப்பட்டது'))};
const readStore=k=>{try{const o=JSON.parse(localStorage.getItem(k)||'null');return o&&typeof o==='object'&&typeof o.raw==='string'?o:null}catch(_){return null}};
function snapSummary(o){try{const d=JSON.parse(o.raw),n=k=>Array.isArray(d[k])?d[k].length:0;return n('e')+' '+LT('entries','பதிவுகள்')+(n('goals')?', '+n('goals')+' '+LT('goals','இலக்குகள்'):'')+(n('rm')?', '+n('rm')+' '+LT('remittances','பரிமாற்றங்கள்'):'')}catch(_){return ''}}
function renderSnap(){
  const sn=readStore('mm_snap'),cr=readStore('mm_corrupt');
  $('snapBox').hidden=!sn;
  if(sn){
    const why=sn.why==='restore'?LT('before the last restore','கடைசி மீட்பிற்கு முன்'):sn.why==='swap'?LT('before you went back','திரும்பும் முன்'):LT('before the update','update-க்கு முன்')+(sn.ver&&sn.ver!=='older'?' (v'+String(sn.ver).slice(0,12)+')':'');
    $('snapTxt').textContent=LT('Safety copy of your data ','உங்கள் தரவின் safety copy ')+why+': '+fmtD(ds(new Date(sn.at)))+' · '+snapSummary(sn);
  }
  $('corruptBox').hidden=!cr;
  if(cr)$('corruptTxt').textContent=LT('Your saved data could not be read on ','சேமித்த தரவை படிக்க முடியவில்லை: ')+fmtD(ds(new Date(cr.at)))+LT('. An untouched copy is kept.','. மாற்றப்படாத நகல் வைக்கப்பட்டுள்ளது.');
}
const shareRaw=async(name,raw)=>{
  try{if(await shareTextFile(name,raw,LT('Save or send the file','கோப்பை சேமிக்கவும் அல்லது அனுப்பவும்')))return}catch(e){if(isCancel(e))return}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(raw).then(()=>alert(LT('Copied to the clipboard.','Clipboard-க்கு நகலெடுக்கப்பட்டது.')));
};
$('snapRestore').onclick=()=>{
  const sn=readStore('mm_snap');if(!sn)return;
  if(!confirm(LT('Go back to the safety copy? Your current data is kept as a safety copy, so you can come back.','Safety copy-க்குத் திரும்பவா? இப்போதுள்ள தரவு safety copy ஆக வைக்கப்படும், மீண்டும் திரும்பலாம்.')+'\n\n'+snapSummary(sn)))return;
  try{
    const o=JSON.parse(sn.raw);o.av=APP_VER;
    const swap={at:Date.now(),ver:APP_VER,why:'swap',raw:localStorage.getItem('mm')||JSON.stringify(S)};
    localStorage.setItem('mm_snap',JSON.stringify(swap));
    localStorage.setItem('mm',JSON.stringify(o));handoffReload({s:o,snap:swap});
  }catch(_){alert(LT('The safety copy could not be restored.','Safety copy-ஐ மீட்டெடுக்க முடியவில்லை.'))}
};
$('snapShare').onclick=()=>{const sn=readStore('mm_snap');if(sn)shareRaw('PocketMoney-safety-copy-'+ds(new Date())+'.json',sn.raw)};
$('corruptShare').onclick=()=>{const cr=readStore('mm_corrupt');if(cr)shareRaw('PocketMoney-unreadable-data-'+ds(new Date())+'.txt',cr.raw)};
function renderSettings(){
  renderSnap();
  $('scrRow').hidden=!capPlugin('PrivacyScreen');$('scrOn').checked=S.scr!==false;
  $('bkLast').textContent=LT('Last backup','கடைசி காப்பு')+': '+(S.lastBk?fmtD(S.lastBk)+(S.lastBk===ds(new Date())?' ('+LT('today','இன்று')+')':''):LT('never','இல்லை'));
  $('ntOn').checked=!!S.nt.on;$('ntTime').value=pad(S.nt.h)+':'+pad(S.nt.m);$('rem').checked=!!S.r18;$('lang').value=S.lang;
  const c=lockCfg();
  $('lockBtn').textContent=c?LT('Turn off','நிறுத்து'):LT('Set up','அமை');
  $('lockSub').textContent=c?LT('On · asks for a 4-digit PIN','இயக்கத்தில் · 4 இலக்க PIN'):LT('Ask for a PIN when the app opens','ஆப் திறக்கும்போது PIN கேட்கும்');
  $('lockOpts').hidden=!c;
  if(c){$('lockAfter').value=String(c.t==null?30:c.t);$('bioOn').checked=!!c.bio}
  const NB=capPlugin('NativeBiometric');
  $('bioRow').hidden=!NB;
  if(NB&&c){try{NB.isAvailable().then(r=>{$('bioRow').hidden=!(r&&r.isAvailable)}).catch(()=>{$('bioRow').hidden=true})}catch(_){}}
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();return}
  const c=lockCfg();
  if(c&&!authBusy&&!root.classList.contains('locked')&&Date.now()>lockGraceUntil&&(Date.now()-hiddenAt)/1000>=(c.t==null?30:c.t)){showLock('unlock');setTimeout(bioUnlock,250)}
  try{if(autoLogBills())month();today()}catch(_){}
  syncReminders();
});
lkLoadFails();
if(lockCfg()){showLock('unlock');setTimeout(bioUnlock,350)}
if(window.__mmCorrupt){try{alert(LT('Your saved data could not be read. An untouched copy was kept. Open Settings > Backup and Export to share it.','சேமித்த தரவை படிக்க முடியவில்லை. மாற்றப்படாத நகல் வைக்கப்பட்டுள்ளது. Settings > Backup & Export-ல் பகிரலாம்.'))}catch(_){}}
window.__mmB=true;

const $=id=>document.getElementById(id);
const APP_VER='1.5.1';
const GITHUB_REPO='maniind1593/Money-view';
$('appVer').textContent='v'+APP_VER;

const CATS=[
  ['food','🍛','Food','உணவு'],
  ['tea','☕','Tea','டீ/காபி'],
  ['move','🚌','Travel','பயணம்'],
  ['fuel','⛽','Fuel','பெட்ரோல்'],
  ['shop','🛒','Groceries','மளிகை'],
  ['bill','💡','Bills','பில்'],
  ['buy','🛍️','Shopping','ஷாப்பிங்'],
  ['care','💊','Health','மருத்துவம்'],
  ['sal','💰','Salary/Inc','சம்பளம்'],
  ['other','🧾','Other','மற்றவை']
];

const DEFAULT_QUICK=[
  {a:15,u:'INR',c:'tea',n:'Tea'},
  {a:100,u:'INR',c:'food',n:'Lunch'},
  {a:500,u:'INR',c:'fuel',n:'Petrol'},
  {a:10,u:'SAR',c:'food',n:'Meal'},
  {a:2,u:'SAR',c:'tea',n:'Karak Chai'}
];

const I18N={
  en:{expense:'Expense (-)',income:'Income (+)',addBtn:'Add expense',addInc:'Add income',updBtn:'Update entry',incLbl:'Income',expLbl:'Expense',balLbl:'Balance',monBud:'Monthly budget ₹',byCat:'By category',last7:'Last 7 days',searchTitle:'Search entries this month',planTitle:'SIP and SBI loan plan',monSip:'Monthly SIP ₹',loanAmt:'Loan amount ₹',expRet:'Expected return % a year',loanTenure:'Loan tenure (Months)',recTitle:'Monthly Recurring Bills / Commitments',addRec:'Add recurring',chkRate:'Check live rate',goldTitle:'Live Gold Rate (Per Gram)',goldGrams:'Grams',goldKarat:'Karat',setTitle:'Settings',themeTitle:'Dark Mode',themeSub:'Switch between Light and Dark theme',uiLangTitle:'App Language',uiLangSub:'Choose English or Tamil interface',updTitle:'App Update',updSub:'Checks GitHub release directly and lets you download & install.',chkUpd:'Check for updates',remVoice:'Reminder and voice',remTxt:'Remind me on the 18th at 7 pm every month',vLang:'Voice language',readAloud:"Read today's total aloud",backupTitle:'Backup & Export',backupSub:'Save a backup file, export Excel CSV, or restore from a file or pasted text.',restoreFile:'Restore from file',shareBk:'Share backup',restoreBtn:'Restore from text',navToday:'Today',navMon:'Month',navPlan:'Plan'},
  ta:{expense:'செலவு (-)',income:'வரவு (+)',addBtn:'செலவு சேர்',addInc:'வரவு சேர்',updBtn:'மாற்றுக',incLbl:'வரவு',expLbl:'செலவு',balLbl:'மீதம்',monBud:'மாத பட்ஜெட் ₹',byCat:'வகை வாரியாக',last7:'கடந்த 7 நாட்கள்',searchTitle:'இந்த மாத பதிவுகளைத் தேடு',planTitle:'SIP & SBI கடன் திட்டம்',monSip:'மாத SIP ₹',loanAmt:'கடன் தொகை ₹',expRet:'எதிர்பார்க்கும் வட்டி %',loanTenure:'கடன் காலம் (மாதங்கள்)',recTitle:'மாதாந்திர தொடர் செலவுகள் / பில்கள்',addRec:'தொடர் செலவு சேர்',chkRate:'நேரடி மதிப்பு பார்',goldTitle:'நேரடி தங்க விலை (1 கிராம்)',goldGrams:'கிராம்',goldKarat:'கேரட்',setTitle:'அமைப்புகள்',themeTitle:'டார்க் மோட்',themeSub:'Light மற்றும் Dark தீம் மாற்றவும்',uiLangTitle:'செயலி மொழி',uiLangSub:'English அல்லது Tamil மொழி தேர்வு',updTitle:'ஆப் அப்டேட்',updSub:'GitHub release-ல் புதிய APK உள்ளதா என நேரடியாக சரிபார்க்கும்.',chkUpd:'அப்டேட் இருக்கா பார்',remVoice:'நினைவூட்டல் & குரல்',remTxt:'மாதம் 18-ம் தேதி இரவு 7 மணிக்கு நினைவூட்டு',vLang:'குரல் மொழி',readAloud:'இன்றைய மொத்தத்தை வாசி',backupTitle:'பேக்கப் & எக்செல்',backupSub:'தரவை கோப்பாக சேமிக்கவும், CSV ஏற்றுமதி செய்யவும், கோப்பு அல்லது உரையிலிருந்து மீட்டெடுக்கவும்.',restoreFile:'கோப்பிலிருந்து மீட்டெடு',shareBk:'பேக்கப் பகிர்',restoreBtn:'மீட்டெடு',navToday:'இன்று',navMon:'மாதம்',navPlan:'திட்டம்'}
};

const KW={tea:/tea|chai|coffee|டீ|தேநீர்|காபி/i,fuel:/petrol|fuel|diesel|பெட்ரோல்|டீசல்/i,move:/\bbus\b|auto|taxi|metro|train|travel|ticket|பஸ்|ஆட்டோ|டிக்கெட்/i,shop:/grocer|vegetable|milk|மளிகை|காய்கறி|பால்|அரிசி/i,bill:/bill|recharge|rent|electric|water|wifi|பில்|ரீசார்ஜ்|வாடகை/i,care:/medic|doctor|hospital|pharmacy|மருந்து|மருத்துவ/i,buy:/dress|shirt|shoe|shopping|துணி|ஆடை/i,sal:/salary|bonus|income|சம்பளம்|வரவு/i,food:/food|meal|lunch|dinner|breakfast|biryani|tiffin|hotel|சாப்பாடு|உணவு|பிரியாணி|டிபன்|ஹோட்டல்/i};
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// A restore, "go back to the safety copy" or a wipe hands its data to the next page through window.name,
// because the browser storage can still return the older value for a moment after a reload.
let handoff=null;
try{if(typeof window.name==='string'&&window.name.indexOf('mmApply:')===0)handoff=JSON.parse(window.name.slice(8))}catch(_){}
try{window.name=''}catch(_){}
let S={},rawStored=null,prevVer=null;
try{
  if(handoff&&handoff.wipe){['mm','mm_lock','mm_lock_f'].forEach(k=>localStorage.removeItem(k));document.documentElement.classList.remove('locked')}
  rawStored=(handoff&&handoff.s&&typeof handoff.s==='object')?JSON.stringify(handoff.s):localStorage.getItem('mm');
  if(handoff&&handoff.s&&rawStored){
    try{localStorage.setItem('mm',rawStored);if(handoff.snap)localStorage.setItem('mm_snap',JSON.stringify(handoff.snap))}catch(_){}
  }
  if(rawStored){
    try{
      const raw=JSON.parse(rawStored);
      if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('shape');
      S=raw;prevVer=typeof S.av==='string'?S.av.slice(0,20):'older';
    }catch(_){
      // the saved data cannot be read: keep an untouched copy before anything can overwrite it
      try{localStorage.setItem('mm_corrupt',JSON.stringify({at:Date.now(),raw:rawStored}))}catch(__){}
      window.__mmCorrupt=true;S={};rawStored=null;
    }
  }
}catch(_){}
S.e=Array.isArray(S.e)?S.e.filter(x=>x&&typeof x==='object'&&Number.isFinite(+x.a)&&+x.a>=0&&typeof x.d==='string'):[];
S.fx=(Number.isFinite(+S.fx)&&+S.fx>0&&+S.fx<10000)?+S.fx:24.69;
S.bud=(Number.isFinite(+S.bud)&&+S.bud>=0)?+S.bud:0;
S.lang=S.lang==='en-IN'?'en-IN':'ta-IN';
S.ui=S.ui==='ta'?'ta':'en';
S.dark=!!S.dark;
S.quick=Array.isArray(S.quick)&&S.quick.length?S.quick.slice(0,12):DEFAULT_QUICK.slice();
S.rec=(Array.isArray(S.rec)?S.rec:[]).filter(r=>r&&typeof r==='object'&&r.name!=null&&Number.isFinite(+r.amt)&&+r.amt>0).slice(0,50).map(r=>({name:String(r.name).slice(0,80),amt:+r.amt,day:Math.min(31,Math.max(1,parseInt(r.day,10)||18)),auto:!!r.auto,lm:typeof r.lm==='string'?r.lm.slice(0,7):''}));
S.p=(S.p&&typeof S.p==='object')?S.p:{sip:5500,tgt:88000,r:12,ten:12,m:{}};
if(!S.p.ten||+S.p.ten<1)S.p.ten=12;
if(!S.p.m||typeof S.p.m!=='object')S.p.m={};
S.gold=(S.gold&&typeof S.gold==='object')?S.gold:{g24sar:435.57,g24inr:12535,upd:'02 Dec 2026'};
S.cb=(S.cb&&typeof S.cb==='object'&&!Array.isArray(S.cb))?S.cb:{};
Object.keys(S.cb).forEach(k=>{const v=+S.cb[k];if(!CATS.some(c=>c[0]===k)||!(v>0)||!Number.isFinite(v))delete S.cb[k];else S.cb[k]=v});
S.rm=(Array.isArray(S.rm)?S.rm:[]).filter(x=>x&&typeof x==='object'&&typeof x.d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.d)&&Number.isFinite(+x.sar)&&+x.sar>0&&Number.isFinite(+x.rate)&&+x.rate>0&&Number.isFinite(+x.inr)).slice(-500).map(x=>({id:Number.isFinite(+x.id)?+x.id:Date.now(),d:x.d,sar:+x.sar,rate:+x.rate,fee:Number.isFinite(+x.fee)&&+x.fee>=0?+x.fee:0,inr:+x.inr,n:String(x.n||'').slice(0,60)}));
S.nt=(S.nt&&typeof S.nt==='object')?{on:!!S.nt.on,h:Math.min(23,Math.max(0,parseInt(S.nt.h,10)||0)),m:Math.min(59,Math.max(0,parseInt(S.nt.m,10)||0))}:{on:false,h:9,m:0};
S.r18=!!S.r18;
S.scr=S.scr!==false;
S.pOff=!!S.pOff;
S.goals=(Array.isArray(S.goals)?S.goals:[]).filter(g=>g&&typeof g==='object').slice(0,20).map(g=>{
  const paid={},kinds={bike:1,car:1,flat:1,land:1,other:1},now=new Date(),cm=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0'),clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,Number.isFinite(+v)?+v:0));
  if(g.paid&&typeof g.paid==='object')Object.keys(g.paid).slice(0,700).forEach(m=>{const v=+g.paid[m];if(/^\d{4}-\d{2}$/.test(m)&&Number.isFinite(v)&&v>=0&&v<1e10)paid[m]=v});
  return{id:Number.isFinite(+g.id)?+g.id:Date.now(),type:kinds[g.type]?g.type:'other',name:String(g.name||'').slice(0,40),price:clamp(g.price,0,1e10),mode:g.mode==='loan'?'loan':'save',by:g.by==='mon'?'mon':'dur',months:Math.round(clamp(g.months||1,1,600)),mon:clamp(g.mon,0,1e10),ret:clamp(g.ret,0,100),loan:clamp(g.loan,0,1e10),rate:clamp(g.rate,0,100),kind:g.kind==='simple'?'simple':'compound',start:/^\d{4}-\d{2}$/.test(String(g.start||''))?g.start:cm,paid};
});
{const seen=new Set();S.goals.forEach(g=>{while(seen.has(g.id))g.id++;seen.add(g.id)})}
S.lastBk=/^\d{4}-\d{2}-\d{2}$/.test(String(S.lastBk||''))?S.lastBk:'';

// A write followed by an immediate reload can race: the new page may still read the older value.
// Waiting a moment lets the write land first, so a restore can never quietly revert.
let reloading=false;
function reloadSoon(){
  if(reloading)return;reloading=true;
  try{toast(LT('Saving... the app will restart','சேமிக்கிறது... app மீண்டும் தொடங்கும்'))}catch(_){}
  setTimeout(()=>location.reload(),600);
}
function handoffReload(p){try{window.name='mmApply:'+JSON.stringify(p)}catch(_){}reloadSoon()}
let saveWarned=false;
const save=()=>{
  try{localStorage.setItem('mm',JSON.stringify(S))}
  catch(_){
    if(saveWarned)return;saveWarned=true;
    try{alert(typeof LT==='function'?LT('Could not save your data. The phone storage may be full. Share a backup now so nothing is lost.','தரவை சேமிக்க முடியவில்லை. போன் சேமிப்பிடம் நிரம்பியிருக்கலாம். இழப்பு ஏற்படாமல் இருக்க இப்போதே backup பகிரவும்.'):'Could not save your data. Share a backup now.')}catch(__){}
  }
};
// Data safety net: the first time a new version opens, keep an untouched copy of the data it found
(function(){
  try{
    if(rawStored&&prevVer!==APP_VER)localStorage.setItem('mm_snap',JSON.stringify({at:Date.now(),ver:prevVer,why:'update',raw:rawStored}));
  }catch(_){}
  if(S.av!==APP_VER){S.av=APP_VER;save()}
})();
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const inr=n=>'₹'+Math.round(Number.isFinite(+n)?+n:0).toLocaleString('en-IN');
const sar=n=>'SAR '+((Number.isFinite(+n)?+n:0)/S.fx).toFixed(2);
const sum=a=>a.reduce((s,x)=>s+(Number.isFinite(+x.a)?+x.a:0),0);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cname=c=>S.ui==='ta'?c[3]:c[2];
const safeHttpsUrl=u=>{
  try{
    const parsed=new URL(String(u||''));
    return parsed.protocol==='https:'?parsed.toString():null;
  }catch(_){return null;}
};
// APK links are accepted only when they point at this repo's GitHub release downloads
const safeApkUrl=u=>{
  const s=safeHttpsUrl(u);if(!s)return null;
  try{const x=new URL(s);return(x.hostname.toLowerCase()==='github.com'&&x.pathname.toLowerCase().startsWith('/'+GITHUB_REPO.toLowerCase()+'/releases/download/'))?s:null}catch(_){return null}
};
const csvCell=v=>{
  const s=String(v==null?'':v).replace(/"/g,'""');
  const guarded=/^[=+\-@\t\r]/.test(s)?"'"+s:s;
  return '"'+guarded+'"';
};

let day=new Date(),mon=new Date(),cur='INR',cat='food',etype='exp',editId=null,latestApk=null;mon.setDate(1);

function cmpVer(a,b){
  const pa=String(a||'0').replace(/^v/i,'').split('.').map(n=>parseInt(n,10)||0);
  const pb=String(b||'0').replace(/^v/i,'').split('.').map(n=>parseInt(n,10)||0);
  for(let i=0;i<3;i++){const x=pa[i]||0,y=pb[i]||0;if(x>y)return 1;if(x<y)return -1;}
  return 0;
}

function applyTheme(){
  document.body.classList.toggle('dark',!!S.dark);
  $('setThemeBtn').textContent=S.dark?'☀️ Light':'🌙 Dark';
}

function applyI18n(){
  const d=I18N[S.ui]||I18N.en;
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const k=el.dataset.i18n;if(d[k])el.textContent=d[k];
  });
  $('setLangBtn').textContent=S.ui==='en'?'தமிழ்':'EN';
  updateAddBtn();
}
function updateAddBtn(){
  const d=I18N[S.ui]||I18N.en;
  if(editId){$('add').textContent=d.updBtn;$('cancelEdit').hidden=false;}
  else{$('add').textContent=etype==='inc'?d.addInc:d.addBtn;$('cancelEdit').hidden=true;}
}

function today(){
  const k=ds(day),L=S.e.filter(x=>x.d===k);
  const expL=L.filter(x=>x.t!=='inc'),incL=L.filter(x=>x.t==='inc');
  const t=sum(expL),ti=sum(incL);
  $('dlab').textContent=(k===ds(new Date())?(S.ui==='ta'?'இன்று, ':'Today, '):'')+day.getDate()+' '+MN[day.getMonth()]+' '+day.getFullYear();
  $('dtot').textContent=inr(t);
  $('dsar').textContent=sar(t)+' at ₹'+S.fx+' per SAR'+(ti>0?' • +'+inr(ti)+' inc':'');
  // month-to-date stats in the hero
  const mkey=k.slice(0,7),nowD=new Date(),curKey=monKey(nowD),mSp=sum(S.e.filter(x=>x.d.startsWith(mkey)&&x.t!=='inc'));
  const dIM=new Date(day.getFullYear(),day.getMonth()+1,0).getDate(),elapsed=mkey===curKey?nowD.getDate():(mkey<curKey?dIM:1);
  let s2,s3;
  if(S.bud>0){
    const left=S.bud-mSp;s2=[LT('Budget left','மீதம்'),(left<0?'-':'')+inr(Math.abs(left))];
    s3=(mkey===curKey&&left>0)?[LT('Left / day','நாளுக்கு'),inr(left/Math.max(1,dIM-nowD.getDate()+1))]:[LT('Avg / day','சராசரி/நாள்'),inr(mSp/Math.max(1,elapsed))];
  }else{s2=[LT('Budget','பட்ஜெட்'),LT('Not set','இல்லை')];s3=[LT('Avg / day','சராசரி/நாள்'),inr(mSp/Math.max(1,elapsed))]}
  $('tstats').innerHTML=[[LT('This month','இந்த மாதம்'),inr(mSp)],s2,s3].map(a=>`<div class="stat"><span>${a[0]}</span><b>${a[1]}</b></div>`).join('');

  $('qchips').innerHTML=S.quick.map((q,i)=>`<button type="button" class="qchip" data-q="${i}">+${q.u==='SAR'?'SAR ':'₹'}${Number(q.a)||0} ${esc(q.n)}</button>`).join('')+`<button type="button" class="qadd" id="saveQuick">+ Save preset</button>`;
  $('chips').innerHTML=CATS.filter(c=>etype==='inc'?c[0]==='sal'||c[0]==='other':c[0]!=='sal').map(c=>`<button type="button" class="chip${c[0]===cat?' on':''}" data-c="${c[0]}">${c[1]} ${cname(c)}</button>`).join('');

  $('list').innerHTML=L.length?L.slice().reverse().map(x=>{
    const c=CATS.find(y=>y[0]===x.c)||CATS[9];
    const isInc=x.t==='inc';
    const safeId=String(x.id).replace(/[^a-zA-Z0-9_-]/g,'');
    return `<div class="item${isInc?' inc':''}"><span>${c[1]}</span><div class="t"><b style="color:${isInc?'var(--jade)':'var(--ink)'}">${isInc?'+':''}${inr(x.a)}</b>${x.u==='SAR'?' <span class="mu">(SAR '+esc(x.o)+')</span>':''}<br><span class="mu">${cname(c)}${x.n?': '+esc(x.n):''}</span></div><div class="act"><button type="button" class="ed" data-ed="${safeId}">✎</button><button type="button" class="x" data-del="${safeId}">✕</button></div></div>`;
  }).join(''):`<div class="card empty"><span class="em">🧾</span><b>${LT('No entries on this day','இந்த நாளில் பதிவுகள் இல்லை')}</b>${LT('Tap a preset above, type an amount, or use the mic 🎤.','மேலே உள்ள ப்ரீசெட்டை தட்டவும், தொகை உள்ளிடவும் அல்லது மைக் 🎤 பயன்படுத்தவும்.')}</div>`;
  renderToday2();
}

function month(){
  const p=mon.getFullYear()+'-'+pad(mon.getMonth()+1),L=S.e.filter(x=>x.d.startsWith(p));
  const prevD=new Date(mon.getFullYear(),mon.getMonth()-1,1);
  const pp=prevD.getFullYear()+'-'+pad(prevD.getMonth()+1);
  const prevExp=sum(S.e.filter(x=>x.d.startsWith(pp)&&x.t!=='inc'));

  const expL=L.filter(x=>x.t!=='inc'),incL=L.filter(x=>x.t==='inc');
  const t=sum(expL),ti=sum(incL),bal=ti-t;
  $('mlab').textContent=MN[mon.getMonth()]+' '+mon.getFullYear();
  $('mtot').textContent=inr(t);$('msar').textContent=sar(t);
  $('minc').textContent=inr(ti);$('mexp').textContent=inr(t);
  $('mbal').textContent=(bal>=0?'':'-')+inr(Math.abs(bal));
  $('mbal').style.color=bal>=0?'#8CE99A':'#FFA8A8';

  const diff=t-prevExp;
  $('mcmp').textContent=prevExp>0?(diff<=0?`vs ${MN[prevD.getMonth()]}: ${inr(Math.abs(diff))} less spent`:`vs ${MN[prevD.getMonth()]}: ${inr(diff)} more spent`):'';

  $('bud').value=S.bud||'';
  $('bbar').style.width=(S.bud>0?Math.min(100,t/S.bud*100):0)+'%';
  $('bbar').style.background=S.bud>0&&t>S.bud?'var(--rose)':'var(--jade)';
  $('bnote').textContent=S.bud>0?(t>S.bud?inr(t-S.bud)+' over budget':inr(S.bud-t)+' left this month'):'Set a budget to track it.';

  const by={};expL.forEach(x=>by[x.c]=(by[x.c]||0)+(+x.a||0));const mx=Math.max(1,...Object.values(by));
  renderCats(by,mx,t);

  const w=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);w.push([d.getDate(),sum(S.e.filter(x=>x.d===ds(d)&&x.t!=='inc'))])}
  const wm=Math.max(1,...w.map(x=>x[1]));$('wk').innerHTML=w.map(x=>`<div><i style="height:${Math.round(x[1]/wm*70)}px"></i>${x[0]}</div>`).join('');renderTrend();

  const curF=$('fcat').value||'all';
  $('fcat').innerHTML=`<option value="all">All</option>`+CATS.map(c=>`<option value="${c[0]}"${curF===c[0]?' selected':''}>${c[1]} ${cname(c)}</option>`).join('');
  renderSearch(L);
}

function renderSearch(L){
  const q=($('qsearch').value||'').toLowerCase().trim(),fc=$('fcat').value||'all';
  const res=L.filter(x=>(fc==='all'||x.c===fc)&&(!q||(x.n||'').toLowerCase().includes(q)||x.d.includes(q)));
  $('slist').innerHTML=res.length?res.slice().reverse().slice(0,25).map(x=>{
    const c=CATS.find(y=>y[0]===x.c)||CATS[9];
    return `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--ln);font-size:13px"><span>${esc(x.d.slice(5))} • ${c[1]} ${esc(x.n||cname(c))}</span><b style="color:${x.t==='inc'?'var(--jade)':'var(--ink)'}">${x.t==='inc'?'+':''}${inr(x.a)}</b></div>`;
  }).join(''):'<div class="mu">No matching records.</div>';
}

const fv=n=>{const r=(+S.p.r||0)/1200,s=+S.p.sip||0;return r?s*((Math.pow(1+r,n)-1)/r)*(1+r):s*n};
const need=()=>{const tgt=+S.p.tgt||0;if(tgt<=0)return 12;for(let n=1;n<=120;n++)if(fv(n)>=tgt)return n;return 120};
const pk=i=>{const d=new Date(2026,11+i,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const pl=i=>{const d=new Date(2026,11+i,1);return MN[d.getMonth()]+' '+d.getFullYear()};

function plan(){
  const n=need(),M=S.p.m,paid=Object.keys(M).filter(k=>M[k]&&M[k].p).length;
  const pct=n>0?Math.min(100,Math.round(paid/n*100)):0;
  $('pst').textContent=paid+' of '+n+' SIPs paid ('+pct+'%)';
  $('pbar').style.width=pct+'%';$('lpct').textContent=pct+'%';
  $('psub').textContent=inr(S.p.sip)+' a month, about '+sar(S.p.sip)+' each. Last SIP in '+pl(n-1)+'.';
  $('psip').value=S.p.sip;$('ptgt').value=S.p.tgt;$('pret').value=S.p.r;$('pten').value=S.p.ten;

  const lr=10.5/1200,tm=Math.max(1,+S.p.ten||12),P=Math.max(0,+S.p.tgt||0);
  const emi=P>0?(P*lr*Math.pow(1+lr,tm))/(Math.pow(1+lr,tm)-1):0;
  $('emiBox').innerHTML=`<b>SBI Loan EMI Estimator (@ 10.5% p.a.)</b><div class="g2" style="margin-top:6px"><div><span class="mu">Monthly EMI</span><br><b>${inr(emi)}</b> <span class="mu">(${sar(emi)})</span></div><div><span class="mu">Total Payable (${tm}m)</span><br><b>${inr(emi*tm)}</b></div></div>`;

  renderRec();renderGoals();

  let h='';
  for(let i=0;i<Math.min(n,48);i++){
    const k=pk(i),m=M[k]||{},rate=(+m.r>0)?+m.r:S.fx;
    h+=`<div class="card"><div class="nav"><b>${pl(i)}</b><label class="mu"><input type="checkbox" ${m.p?'checked':''} data-k="${k}" data-f="p"> SIP paid</label></div><div class="g2" style="margin-top:8px"><label class="f">₹ per SAR that day<input type="number" step="0.01" min="0.01" value="${+m.r||''}" data-k="${k}" data-f="r"></label><div><span class="mu">SAR cost</span><br><b>SAR ${((+S.p.sip||0)/rate).toFixed(2)}</b></div><label class="f">My portfolio ₹<input type="number" min="0" value="${+m.v||''}" data-k="${k}" data-f="v"></label><label class="f">CIBIL score<input type="number" min="300" max="900" value="${+m.c||''}" data-k="${k}" data-f="c"></label></div></div>`;
  }
  $('plist').innerHTML=h;
}

function goldView(){
  const g24s=(+S.gold.g24sar>0)?+S.gold.g24sar:435.57;
  const g24i=(+S.gold.g24inr>0)?+S.gold.g24inr:12535;
  const mults={24:1,22:22/24,18:18/24};
  $('g24sar').value=g24s;$('g24inr').value=g24i;
  $('goldMeta').textContent=esc(S.gold.upd||'02 Dec 2026');

  $('goldRates').innerHTML=[24,22,18].map(k=>{
    const sRate=(g24s*mults[k]).toFixed(2);
    const iRate=Math.round(g24i*mults[k]);
    return `<div class="gr-row"><b>${k}K / 1g</b><span>SAR ${sRate}</span><b>${inr(iRate)}</b></div>`;
  }).join('');

  const gm=Math.max(0,parseFloat($('ggrams').value)||0);
  const kr=[24,22,18].includes(+$('gkarat').value)?+$('gkarat').value:22;
  const sTot=(g24s*mults[kr]*gm).toFixed(2);
  const iTot=Math.round(g24i*mults[kr]*gm);
  $('gcalc').textContent=`${gm}g (${kr}K) ≈ SAR ${sTot}  |  ${inr(iTot)}`;
}

async function fetchLiveSarRate(){
  $('fxs').textContent='Checking live SAR rate...';
  if(window.Android&&typeof Android.fetchRate==='function'){
    try{Android.fetchRate();return;}catch(_){}
  }
  const endpoints=[
    async()=>{
      const ctrl=new AbortController();
      const t=setTimeout(()=>ctrl.abort(),7000);
      try{
        const r=await fetch('https://open.er-api.com/v6/latest/SAR',{signal:ctrl.signal});
        if(!r.ok)throw new Error('er-api');
        const d=await r.json();
        return d&&d.rates&&Number.isFinite(+d.rates.INR)?{rate:+d.rates.INR,src:'open.er-api.com'}:null;
      }finally{clearTimeout(t);}
    },
    async()=>{
      const ctrl=new AbortController();
      const t=setTimeout(()=>ctrl.abort(),7000);
      try{
        const r=await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/sar.json',{signal:ctrl.signal});
        if(!r.ok)throw new Error('fawaz-cdn');
        const d=await r.json();
        return d&&d.sar&&Number.isFinite(+d.sar.inr)?{rate:+d.sar.inr,src:'currency-api'}:null;
      }finally{clearTimeout(t);}
    }
  ];
  for(const fn of endpoints){
    try{
      const out=await fn();
      if(out&&out.rate>0&&out.rate<10000){
        window.onRate(out.rate,out.src);
        return;
      }
    }catch(_){}
  }
  $('fxs').innerHTML='Live API unavailable right now. Enter rate manually above (~24.69) <span class="badge">v1.5</span>';
}

function fxr(){try{renderQconv()}catch(_){}
  $('fxv').textContent='₹'+S.fx+' per SAR';$('fx').value=S.fx;
  $('csar').value='100';$('cinr').value=(100*S.fx).toFixed(2);
  if(S.fxs)$('fxs').innerHTML='Live rate from '+esc(S.fxs)+', checked '+esc(S.fxd||'')+' <span class="badge">v1.5</span>';
  goldView();
}

function showUpdateAvailable(info){
  const safeUrl=safeApkUrl(info.apkUrl);
  latestApk=safeUrl?{...info,apkUrl:safeUrl}:null;
  $('updDot').hidden=false;
  $('updBox').hidden=!safeUrl;
  $('updVer').textContent='New version available: v'+String(info.version||'')+' (Current: v'+APP_VER+')';
  $('updNotes').textContent=String(info.notes||'New release available on GitHub.').slice(0,300);
  if(safeUrl){
    $('updDlLink').href=safeUrl;
    $('updStatus').textContent='Update ready to download & install.';
  }else{
    $('updStatus').textContent='Release found, but no valid HTTPS APK URL was attached.';
  }
}

async function checkForUpdate(){
  $('updBox').hidden=true;$('updDot').hidden=true;latestApk=null;
  if(!GITHUB_REPO||GITHUB_REPO.includes('YOUR_GITHUB_USER')){
    $('updStatus').textContent='Set GITHUB_REPO in code first (e.g. yourname/mani-money).';
    return;
  }
  $('updStatus').textContent='Checking GitHub releases...';
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),8000);
  try{
    const parts=GITHUB_REPO.split('/');
    const res=await fetch('https://api.github.com/repos/'+encodeURIComponent(parts[0])+'/'+encodeURIComponent(parts[1]||'')+'/releases/latest',{
      headers:{Accept:'application/vnd.github+json'},
      cache:'no-store',
      signal:ctrl.signal
    });
    if(res.status===404){
      $('updStatus').textContent='No GitHub release published yet. You are on v'+APP_VER+'.';
      return;
    }
    if(!res.ok)throw new Error('HTTP '+res.status);
    const rel=await res.json();
    const tagVer=String(rel.tag_name||'').replace(/^v/i,'').trim();
    const apkAsset=(Array.isArray(rel.assets)?rel.assets:[]).find(a=>a&&typeof a.name==='string'&&/\.apk$/i.test(a.name)&&safeApkUrl(a.browser_download_url));
    const apkUrl=apkAsset?safeApkUrl(apkAsset.browser_download_url):null;
    if(tagVer&&cmpVer(tagVer,APP_VER)>0){
      showUpdateAvailable({version:tagVer,apkUrl,notes:rel.body||rel.name||''});
    }else{
      $('updStatus').textContent='You are already on the latest version (v'+APP_VER+').';
    }
  }catch(_){
    $('updStatus').textContent='Could not reach GitHub right now. Check internet and try again.';
  }finally{clearTimeout(timer);}
}

const all=()=>{applyTheme();applyI18n();today();month();plan();fxr();renderRemit();renderCbBox();renderSettings();rmPrev()};

$('gearBtn').onclick=()=>{renderSettings();$('setSheet').hidden=false};
$('closeSet').onclick=()=>{$('setSheet').hidden=true};
$('setSheet').onclick=e=>{if(e.target===$('setSheet'))$('setSheet').hidden=true};
$('setThemeBtn').onclick=()=>{S.dark=!S.dark;save();applyTheme()};
$('setLangBtn').onclick=()=>{S.ui=S.ui==='en'?'ta':'en';save();all()};
$('chkUpdBtn').onclick=checkForUpdate;
$('updInstallBtn').onclick=()=>{
  const safe=latestApk&&safeApkUrl(latestApk.apkUrl);
  if(!safe)return;
  if(window.Android&&typeof Android.downloadAndInstall==='function'){
    try{Android.downloadAndInstall(safe,'PocketMoney-v'+String(latestApk.version||'latest').replace(/[^a-zA-Z0-9._-]/g,'')+'.apk');return;}catch(_){}
  }
  window.open(safe,'_blank','noopener,noreferrer');
};

$('type-exp').onclick=()=>{etype='exp';cat='food';$('type-exp').classList.add('on');$('type-inc').classList.remove('on');updateAddBtn();today()};
$('type-inc').onclick=()=>{etype='inc';cat='sal';$('type-inc').classList.add('on');$('type-exp').classList.remove('on');updateAddBtn();today()};

$('qchips').onclick=e=>{
  if(e.target.id==='saveQuick'){
    const v=parseFloat($('amt').value);if(!(v>0&&Number.isFinite(v))){alert('Enter an amount first to save as preset.');$('amt').focus();return}
    const n=($('note').value.trim()||cname(CATS.find(c=>c[0]===cat)||CATS[9])).slice(0,40);
    S.quick.push({a:v,u:cur,c:cat,n});if(S.quick.length>10)S.quick.shift();
    save();today();return;
  }
  const b=e.target.closest('[data-q]');if(!b)return;
  const q=S.quick[+b.dataset.q];if(!q)return;
  etype='exp';$('type-exp').classList.add('on');$('type-inc').classList.remove('on');
  cur=q.u==='SAR'?'SAR':'INR';$('cu').textContent=cur==='INR'?'₹':'SAR';
  cat=CATS.some(c=>c[0]===q.c)?q.c:'other';
  $('amt').value=Number(q.a)||'';$('note').value=String(q.n||'').slice(0,160);
  updateAddBtn();today();
};

$('chips').onclick=e=>{const b=e.target.closest('[data-c]');if(b&&CATS.some(c=>c[0]===b.dataset.c)){cat=b.dataset.c;today()}};
$('list').onclick=e=>{
  const del=e.target.closest('[data-del]');
  if(del&&confirm('Delete this entry?')){S.e=S.e.filter(x=>String(x.id)!==del.dataset.del);save();today();month();return;}
  const ed=e.target.closest('[data-ed]');
  if(ed){
    const item=S.e.find(x=>String(x.id)===ed.dataset.ed);if(!item)return;
    editId=item.id;etype=item.t==='inc'?'inc':'exp';cur=item.u==='SAR'?'SAR':'INR';
    cat=CATS.some(c=>c[0]===item.c)?item.c:'other';
    $('type-exp').classList.toggle('on',etype==='exp');
    $('type-inc').classList.toggle('on',etype==='inc');
    $('cu').textContent=cur==='INR'?'₹':'SAR';
    $('amt').value=item.o;$('note').value=item.n||'';
    updateAddBtn();today();scrollTo(0,0);
  }
};
$('cancelEdit').onclick=()=>{editId=null;$('amt').value='';$('note').value='';updateAddBtn()};
$('cu').onclick=()=>{cur=cur==='INR'?'SAR':'INR';$('cu').textContent=cur==='INR'?'₹':'SAR'};
$('add').onclick=()=>{
  const v=parseFloat($('amt').value);if(!(v>0&&Number.isFinite(v))){$('amt').focus();return}
  const obj={id:editId||Date.now(),d:ds(day),t:etype,a:cur==='SAR'?v*S.fx:v,o:v,u:cur,c:cat,n:$('note').value.trim().slice(0,160)};
  if(editId){const idx=S.e.findIndex(x=>x.id===editId);if(idx>-1)S.e[idx]=obj;editId=null;}
  else S.e.push(obj);
  save();$('amt').value='';$('note').value='';updateAddBtn();today();month();
};

$('pd').onclick=()=>{day.setDate(day.getDate()-1);today()};
$('nd').onclick=()=>{day.setDate(day.getDate()+1);today()};
$('mprev').onclick=()=>{mon.setMonth(mon.getMonth()-1);month()};
$('mnext').onclick=()=>{mon.setMonth(mon.getMonth()+1);month()};
$('bud').onchange=()=>{const b=parseFloat($('bud').value);S.bud=(Number.isFinite(b)&&b>=0)?b:0;save();month()};
$('qsearch').oninput=()=>month();
$('fcat').onchange=()=>month();

$('psip').onchange=()=>{const v=parseFloat($('psip').value);if(Number.isFinite(v)&&v>=0){S.p.sip=v;save();plan();}};
$('ptgt').onchange=()=>{const v=parseFloat($('ptgt').value);if(Number.isFinite(v)&&v>=0){S.p.tgt=v;save();plan();}};
$('pret').onchange=()=>{const v=parseFloat($('pret').value);if(Number.isFinite(v)&&v>=0&&v<=100){S.p.r=v;save();plan();}};
$('pten').onchange=()=>{const v=parseInt($('pten').value,10);if(Number.isFinite(v)&&v>=1&&v<=360){S.p.ten=v;save();plan();}};
$('plist').onchange=e=>{
  const t=e.target,k=t.dataset.k;
  if(!k||!/^\d{4}-\d{2}$/.test(k))return;
  const m=S.p.m[k]=S.p.m[k]||{};
  if(t.dataset.f==='p')m.p=!!t.checked;
  else if(['r','v','c'].includes(t.dataset.f)){
    const num=parseFloat(t.value);
    m[t.dataset.f]=Number.isFinite(num)&&num>=0?num:'';
  }
  save();plan();
};

$('fx').onchange=()=>{const v=parseFloat($('fx').value);if(Number.isFinite(v)&&v>0&&v<10000){S.fx=+v.toFixed(4);save();all();}};
$('csar').oninput=e=>{$('cinr').value=((parseFloat(e.target.value)||0)*S.fx).toFixed(2)};
$('cinr').oninput=e=>{$('csar').value=((parseFloat(e.target.value)||0)/S.fx).toFixed(2)};
$('live').onclick=fetchLiveSarRate;
window.onRate=(r,src)=>{
  const num=+r;
  if(Number.isFinite(num)&&num>0&&num<10000){
    S.fx=+num.toFixed(2);
    S.fxs=String(src||'Live').slice(0,60);
    S.fxd=new Date().toLocaleString();
    save();all();
  }else{
    $('fxs').textContent='Could not reach the rate service. Check your internet and try again.';
  }
};

$('g24sar').onchange=()=>{const v=parseFloat($('g24sar').value);if(Number.isFinite(v)&&v>0){S.gold.g24sar=v;S.gold.upd=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});save();goldView();}};
$('g24inr').onchange=()=>{const v=parseFloat($('g24inr').value);if(Number.isFinite(v)&&v>0){S.gold.g24inr=v;S.gold.upd=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});save();goldView();}};
$('ggrams').oninput=goldView;
$('gkarat').onchange=goldView;

$('lang').value=S.lang;$('lang').onchange=()=>{S.lang=$('lang').value==='en-IN'?'en-IN':'ta-IN';save()};
/* ---------- Backup, CSV export and restore ---------- */
// In the Android app (Capacitor) the native layer injects Capacitor.Plugins.Filesystem / .Share.
// In a normal browser they do not exist, and the older fallbacks below are used.
const capPlugin=n=>{
  try{
    const c=window.Capacitor;
    if(c&&typeof c.isNativePlatform==='function'&&c.isNativePlatform()&&c.Plugins&&c.Plugins[n])return c.Plugins[n];
  }catch(_){}
  return null;
};
const isCancel=e=>/cancel/i.test(String((e&&e.message)||e||''));
// Writes a text file to cache/shared/ (the only cache folder the app's FileProvider exposes)
// and opens the Android share sheet. Returns false when not running inside the Android app.
async function shareTextFile(name,text,title){
  const FS=capPlugin('Filesystem'),SH=capPlugin('Share');
  if(!FS||!SH)return false;
  lockGraceUntil=Date.now()+120000;
  try{ // remove files from earlier exports so old finance data does not pile up in cache
    const old=await FS.readdir({path:'shared',directory:'CACHE'});
    for(const x of (old&&old.files)||[]){
      if(x&&x.name&&x.name!==name){try{await FS.deleteFile({path:'shared/'+x.name,directory:'CACHE'});}catch(_){}}
    }
  }catch(_){}
  const w=await FS.writeFile({path:'shared/'+name,data:text,directory:'CACHE',encoding:'utf8',recursive:true});
  await SH.share({title:name,files:[w.uri],dialogTitle:title});
  return true;
}
function backupPayload(){
  return Object.assign({},S,{_meta:{app:'Pocket Money',fmt:1,ver:APP_VER,at:new Date().toISOString(),n:{e:S.e.length,rec:S.rec.length,rm:S.rm.length,goals:S.goals.length}}});
}
$('exp').onclick=async()=>{
  const j=JSON.stringify(backupPayload());
  try{
    if(await shareTextFile('PocketMoney-backup-'+ds(new Date())+'.json',j,'Save or send your backup')){markBackup();return;}
  }catch(e){
    if(isCancel(e))return;
  }
  if(window.Android&&typeof Android.share==='function'){
    try{Android.share(j);markBackup();return;}catch(_){}
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(j).then(()=>{markBackup();alert('Backup copied to clipboard!')}).catch(()=>alert('Copy failed.'));
  }else{
    alert('Could not create a backup on this device.');
  }
};
$('csv').onclick=async()=>{
  const rows=[[csvCell('Date'),csvCell('Type'),csvCell('Category'),csvCell('Original_Amount'),csvCell('Currency'),csvCell('INR_Amount'),csvCell('Note')]];
  S.e.forEach(x=>rows.push([csvCell(x.d),csvCell(x.t==='inc'?'Income':'Expense'),csvCell(x.c),csvCell(x.o),csvCell(x.u),csvCell((+x.a||0).toFixed(2)),csvCell(x.n||'')]));
  const text='\uFEFF'+rows.map(r=>r.join(',')).join('\n');
  const name='PocketMoney_'+ds(new Date())+'.csv';
  try{
    if(await shareTextFile(name,text,'Save or send your CSV'))return;
  }catch(e){
    if(isCancel(e))return;
    alert('Could not export the CSV: '+((e&&e.message)||e));
    return;
  }
  const blob=new Blob([text],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
};
function restoreFromText(txt){
  let o;
  try{
    o=JSON.parse(String(txt||'').replace(/^\uFEFF/,''));
    if(!o||typeof o!=='object'||Array.isArray(o)||!Array.isArray(o.e)||!o.p||typeof o.p!=='object')throw new Error('invalid');
  }catch(_){alert('That backup is not valid.');return}
  const m=o._meta&&typeof o._meta==='object'?o._meta:null,len=k=>Array.isArray(o[k])?o[k].length:0;
  if(m&&m.n&&typeof m.n==='object'){ // the counts written at backup time must match what is inside, otherwise the file is incomplete or was edited
    const cnt={e:len('e'),rec:len('rec'),rm:len('rm'),goals:len('goals')};
    if(Object.keys(m.n).some(k=>k in cnt&&+m.n[k]!==cnt[k])){alert(LT('This backup looks incomplete or was changed, so it was not restored.','இந்த backup முழுமையாக இல்லை அல்லது மாற்றப்பட்டுள்ளது, அதனால் மீட்டெடுக்கவில்லை.'));return}
  }
  if(m&&+m.fmt>1&&!confirm(LT('This backup was made by a newer version of the app. Some things may be missing. Continue?','இந்த backup புதிய version-ல் உருவாக்கப்பட்டது. சில விஷயங்கள் விடுபடலாம். தொடரவா?')))return;
  const info=LT('Backup','Backup')+': '+len('e')+' entries, '+len('goals')+' goals, '+len('rec')+' bills, '+len('rm')+' remittances'+(m&&m.ver?' (v'+String(m.ver).slice(0,12)+')':''),
        now=LT('Now','இப்போது')+': '+S.e.length+' entries, '+S.goals.length+' goals, '+S.rec.length+' bills, '+S.rm.length+' remittances';
  if(!confirm(LT('Restore this backup? It replaces everything now in the app. A safety copy of the current data is kept.','இந்த backup-ஐ மீட்டெடுக்கவா? இப்போதுள்ளது எல்லாம் மாற்றப்படும். தற்போதைய தரவின் safety copy வைக்கப்படும்.')+'\n\n'+info+'\n'+now))return;
  const snap={at:Date.now(),ver:APP_VER,why:'restore',raw:localStorage.getItem('mm')||JSON.stringify(S)};
  try{localStorage.setItem('mm_snap',JSON.stringify(snap))}catch(_){}
  delete o._meta;o.av=APP_VER;S=o;save();handoffReload({s:o,snap});
}
$('imp').onclick=()=>restoreFromText($('impt').value);
$('impf').onclick=()=>{lockGraceUntil=Date.now()+120000;$('impfile').click()};
$('impfile').onchange=()=>{
  const inp=$('impfile'),f=inp.files&&inp.files[0];
  if(!f)return;
  if(f.size>10*1024*1024){alert('That file is too big to be a backup.');inp.value='';return;}
  const r=new FileReader();
  r.onload=()=>{const t=String(r.result||'');inp.value='';restoreFromText(t);};
  r.onerror=()=>{inp.value='';alert('Could not read that file.');};
  r.readAsText(f);
};
window.__mmA=true;

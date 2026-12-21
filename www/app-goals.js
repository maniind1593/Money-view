/* ======================= Goals (Plan tab): save-up and loan goals ======================= */
Object.assign(I18N.en,{goalsTitle:'Goals',goalAdd:'+ Add a goal',legacyHide:'Hide this plan',legacyShow:'Show the SIP and SBI loan plan'});
Object.assign(I18N.ta,{goalsTitle:'இலக்குகள்',goalAdd:'+ இலக்கு சேர்',legacyHide:'இந்த திட்டத்தை மறை',legacyShow:'SIP மற்றும் SBI கடன் திட்டத்தை காட்டு'});
const GTYPES={bike:['🏍️','Bike','பைக்'],car:['🚗','Car','கார்'],flat:['🏠','Flat','பிளாட்'],land:['🏞️','Land','நிலம்'],other:['⭐','Other','மற்றவை']};
/*CALC-START*/
// Pure maths for a goal. Save-up: monthly saving (end of month) with an optional yearly return. Loan: simple (flat) or compound (reducing-balance EMI).
function goalCalc(g){
  const price=Math.max(0,+g.price||0);
  if(g.mode==='loan'){
    const L=Math.max(0,+g.loan||0),n=Math.min(600,Math.max(1,Math.round(+g.months||1))),r=Math.max(0,+g.rate||0);
    let interest,payable,monthly;
    if(g.kind==='simple'){interest=L*r/100*(n/12);payable=L+interest;monthly=payable/n}
    else{const i=r/1200;monthly=i?L*i*Math.pow(1+i,n)/(Math.pow(1+i,n)-1):L/n;payable=monthly*n;interest=payable-L}
    return{mode:'loan',n,monthly,planned:payable,price,loan:L,interest,payable,down:Math.max(0,price-L),over:false};
  }
  const i=Math.max(0,+g.ret||0)/1200;let n,monthly,over=false;
  if(g.by==='mon'){
    monthly=Math.max(0,+g.mon||0);
    if(monthly<=0||price<=0)n=0;
    else n=i?Math.ceil(Math.log(1+price*i/monthly)/Math.log(1+i)-0.01):Math.ceil(price/monthly-0.01); // a shortfall of a few paise is not a whole extra month
    if(n>600){n=600;over=true}
  }else{
    n=Math.min(600,Math.max(1,Math.round(+g.months||1)));
    monthly=i?price*i/(Math.pow(1+i,n)-1):price/n;
  }
  return{mode:'save',n,monthly,planned:monthly*n,price,over};
}
/*CALC-END*/
const gOpen=new Set(),gAll=new Set();let gd=null;
const gMonths=(v,u)=>Math.min(600,Math.max(1,Math.round((+v||0)*(u==='y'?12:1))));
const addM=(key,i)=>{const p=String(key).split('-'),d=new Date(+p[0],(+p[1]||1)-1+i,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const fmtM=key=>{const p=String(key).split('-');return MN[(+p[1]||1)-1]+' '+p[0]};
const durTxt=n=>{const y=Math.floor(n/12),m=n%12;return n+' '+LT('months','மாதங்கள்')+(y?' ('+y+' '+LT('yr','ஆ')+(m?' '+m+' '+LT('mo','மா'):'')+')':'')};
const gLabel=t=>LT((GTYPES[t]||GTYPES.other)[1],(GTYPES[t]||GTYPES.other)[2]);
function goalStat(g){
  const c=goalCalc(g),saved=Object.values(g.paid||{}).reduce((s,v)=>s+(+v||0),0);
  return{c,saved,pct:c.planned>0?Math.min(100,Math.round(saved/c.planned*100)):0,left:Math.max(0,c.planned-saved),done:c.planned>0&&saved>=c.planned-0.5};
}
function goalCard(g){
  const st=goalStat(g),open=gOpen.has(String(g.id));
  return `<div class="card goal"><button type="button" class="gsum" data-gt="${g.id}" aria-expanded="${open}"><span class="gico">${(GTYPES[g.type]||GTYPES.other)[0]}</span><span class="gname">${esc(g.name)}</span><span class="gpct">${st.pct}%</span></button><div class="gbar"><i style="width:${st.pct}%"></i></div><div class="mu gline">${inr(st.saved)} ${LT('of','/')} ${inr(st.c.planned)}${st.done?' · 🎉':''}</div>${open?goalDetails(g,st):''}</div>`;
}
function goalDetails(g,st){
  const c=st.c,loan=c.mode==='loan',key=monKey(new Date()),thisM=+(g.paid||{})[key]||0;
  const P=(a,b)=>`<div><span class="mu">${a}</span><br><b>${b}</b></div>`,per=inr(c.monthly)+' <span class="mu">('+sar(c.monthly)+')</span>',p=[];
  if(loan){
    p.push(P(LT('Plan','திட்டம்'),LT('Loan','கடன்')+' · '+(g.kind==='simple'?LT('Simple interest','எளிய வட்டி'):LT('Compound interest','கூட்டு வட்டி'))+' '+(+g.rate||0)+'%'));
    p.push(P(LT('Price','விலை'),inr(c.price)));p.push(P(LT('Loan amount','கடன் தொகை'),inr(c.loan)));p.push(P(LT('Down payment','முன்பணம்'),inr(c.down)));
    p.push(P(LT('Monthly payment','மாத தவணை'),per));p.push(P(LT('Duration','காலம்'),durTxt(c.n)));
    p.push(P(LT('Total interest','மொத்த வட்டி'),inr(c.interest)));p.push(P(LT('Total payable','மொத்தம் செலுத்த'),inr(c.payable)));
  }else{
    p.push(P(LT('Plan','திட்டம்'),LT('Save up','சேமிப்பு')+((+g.ret>0)?' · '+g.ret+'% '+LT('return','வருவாய்'):'')));
    p.push(P(LT('Price','விலை'),inr(c.price)));p.push(P(LT('Monthly target','மாத இலக்கு'),per));p.push(P(LT('Duration','காலம்'),c.n?durTxt(c.n):'-'));
  }
  p.push(P(LT('Period','காலகட்டம்'),c.n?fmtM(g.start)+' - '+fmtM(addM(g.start,c.n-1)):'-'));
  p.push(P(loan?LT('Paid so far','இதுவரை செலுத்தியது'):LT('Saved so far','இதுவரை சேமித்தது'),inr(st.saved)));
  p.push(P(LT('Remaining','மீதம்'),inr(st.left)));p.push(P(LT('This month','இந்த மாதம்'),inr(thisM)+' / '+inr(c.monthly)));
  let h=`<div class="gdet"><div class="g2">${p.join('')}</div>`;
  if(c.over)h+=`<div class="gwarn" style="margin-top:6px">${LT('This takes more than 50 years. Raise the monthly amount.','இது 50 ஆண்டுகளுக்கு மேல் ஆகும். மாத தொகையை உயர்த்தவும்.')}</div>`;
  if(c.n>0){
    h+=`<div class="row" style="margin-top:10px"><input type="number" inputmode="decimal" min="0" value="${Math.round(c.monthly)}" data-gq="${g.id}" aria-label="amount"><button type="button" class="primary jade" data-gadd="${g.id}" style="margin-top:0">+ ${LT('Add to this month','இந்த மாதத்தில் சேர்')}</button></div>`;
    const paid=g.paid||{},sp=String(g.start).split('-'),cp=key.split('-');
    const cur=Math.min(c.n-1,Math.max(0,(+cp[0]-+sp[0])*12+(+cp[1]-+sp[1]))); // this month's place in the plan, so the list stays put while you tick months
    const all=gAll.has(String(g.id)),from=all?0:Math.max(0,Math.min(cur-2,c.n-12)),to=all?c.n:Math.min(c.n,from+12);
    h+='<div class="glog" style="margin-top:8px">';
    for(let i=from;i<to;i++){
      const k=addM(g.start,i),v=+paid[k]||0,full=v>=c.monthly-0.5,tag=full?`<span class="tag soon">✓</span>`:v>0?`<span class="tag">${LT('part','பகுதி')}</span>`:(k<key?`<span class="tag warn">${LT('missed','தவறியது')}</span>`:'');
      h+=`<div class="due" data-gm="${g.id}|${k}"><span>${fmtM(k)}</span><span class="mu">${inr(v)} / ${inr(c.monthly)}</span>${tag||'<span></span>'}</div>`;
    }
    h+='</div>';
    if(c.n>12)h+=`<button type="button" class="chip" data-gall="${g.id}" style="margin-top:6px">${all?LT('Show fewer months','குறைவாக காட்டு'):LT('Show all '+c.n+' months',c.n+' மாதங்களையும் காட்டு')}</button>`;
  }
  return h+`<div class="g2" style="margin-top:10px"><button type="button" class="chip" data-ge="${g.id}">${LT('Edit','திருத்து')}</button><button type="button" class="chip" data-gdel="${g.id}" style="color:var(--rose)">${LT('Delete','நீக்கு')}</button></div></div>`;
}
function renderGoals(){
  $('glist').innerHTML=S.goals.map(goalCard).join('');
  $('legacyCard').hidden=!!S.pOff;$('legacyShow').hidden=!S.pOff;$('legacyBody').hidden=!gOpen.has('legacy');
  const G=S.goals.map(g=>({g,st:goalStat(g)})),key=monKey(new Date());
  const planned=G.reduce((s,x)=>s+x.st.c.planned,0),saved=G.reduce((s,x)=>s+x.st.saved,0),pct=planned>0?Math.min(100,Math.round(saved/planned*100)):0;
  const monthly=G.filter(x=>!x.st.done).reduce((s,x)=>s+x.st.c.monthly,0),thisM=G.reduce((s,x)=>s+(+(x.g.paid||{})[key]||0),0);
  $('gbig').textContent=G.length?G.length+' '+(G.length===1?LT('goal','இலக்கு'):LT('goals','இலக்குகள்')):LT('No goals yet','இலக்குகள் இல்லை');
  $('gsub').textContent=G.length?LT('Overall ','மொத்தம் ')+pct+'% · '+LT('This month ','இந்த மாதம் ')+inr(thisM)+' / '+inr(monthly):LT('Add your first goal: bike, car, flat or land.','முதல் இலக்கை சேர்க்கவும்: பைக், கார், பிளாட் அல்லது நிலம்.');
  $('gbar').style.width=pct+'%';
}
$('glist').onclick=e=>{
  const t=e.target,id=x=>String(x.dataset[Object.keys(x.dataset)[0]]);
  const el=s=>t.closest(s),find=v=>S.goals.find(g=>String(g.id)===String(v));
  let b;
  if((b=el('[data-gadd]'))){
    const g=find(b.dataset.gadd),inp=$('glist').querySelector('[data-gq="'+b.dataset.gadd+'"]'),amt=parseFloat(inp&&inp.value);
    if(g&&amt>0&&Number.isFinite(amt)&&amt<1e10){g.paid=g.paid||{};const k=monKey(new Date());g.paid[k]=+((+g.paid[k]||0)+amt).toFixed(2);save();renderGoals();toast(LT('Added ','சேர்க்கப்பட்டது: ')+inr(amt)+' · '+g.name)}
    return;
  }
  if((b=el('[data-gm]'))){
    const parts=b.dataset.gm.split('|'),g=find(parts[0]);
    if(g&&/^\d{4}-\d{2}$/.test(parts[1])){const c=goalCalc(g);g.paid=g.paid||{};if((+g.paid[parts[1]]||0)>=c.monthly-0.5)delete g.paid[parts[1]];else g.paid[parts[1]]=+c.monthly.toFixed(2);save();renderGoals()}
    return;
  }
  if((b=el('[data-gall]'))){const k=String(b.dataset.gall);gAll.has(k)?gAll.delete(k):gAll.add(k);renderGoals();return}
  if((b=el('[data-ge]'))){gfOpen(b.dataset.ge);return}
  if((b=el('[data-gdel]'))){
    const g=find(b.dataset.gdel);
    if(g&&confirm(LT('Delete this goal and its savings record?','இந்த இலக்கையும் சேமிப்பு பதிவையும் நீக்கவா?'))){S.goals=S.goals.filter(x=>x!==g);gOpen.delete(String(g.id));save();renderGoals()}
    return;
  }
  if((b=el('[data-gt]'))){const k=String(b.dataset.gt);gOpen.has(k)?gOpen.delete(k):gOpen.add(k);renderGoals()}
};
$('legacyCard').onclick=e=>{
  if(e.target.closest('#legacyHide')){
    if(confirm(LT('Hide the SIP and SBI loan plan? Your entries are kept and you can show it again.','SIP மற்றும் SBI கடன் திட்டத்தை மறைக்கவா? உங்கள் பதிவுகள் அப்படியே இருக்கும், மீண்டும் காட்டலாம்.'))){S.pOff=true;gOpen.delete('legacy');save();renderGoals()}
    return;
  }
  if(e.target.closest('[data-gt="legacy"]')){gOpen.has('legacy')?gOpen.delete('legacy'):gOpen.add('legacy');renderGoals()}
};
$('legacyShow').onclick=()=>{S.pOff=false;save();renderGoals()};

/* ---- goal form ---- */
function gfOpen(id){
  const g=id?S.goals.find(x=>String(x.id)===String(id)):null,cm=monKey(new Date()),yrs=n=>n%12===0?[n/12,'y']:[n,'m'];
  gd={id:null,type:'bike',name:'',price:'',mode:'save',by:'dur',dur:'',unit:'y',mon:'',ret:'',loan:'',rate:'',kind:'compound',ldur:'',lunit:'y',start:cm};
  if(g){
    const [v,u]=yrs(g.months||12);
    Object.assign(gd,{id:g.id,type:g.type,name:g.name,price:g.price,mode:g.mode,start:g.start});
    if(g.mode==='loan')Object.assign(gd,{loan:g.loan,rate:g.rate,kind:g.kind,ldur:v,lunit:u});
    else Object.assign(gd,{by:g.by||'dur',dur:v,unit:u,mon:g.by==='mon'?g.mon:'',ret:g.ret||''});
  }
  gfRender();
}
function gfHtml(){
  const ch=(attr,val,on,label)=>`<button type="button" class="chip${on?' on':''}" ${attr}="${val}">${label}</button>`;
  const types=Object.keys(GTYPES).map(k=>ch('data-gft',k,gd.type===k,GTYPES[k][0]+' '+gLabel(k))).join('');
  const unit=(id,v)=>`<select id="${id}"><option value="m"${v==='m'?' selected':''}>${LT('Months','மாதங்கள்')}</option><option value="y"${v==='y'?' selected':''}>${LT('Years','ஆண்டுகள்')}</option></select>`;
  const num=(id,v,ph,st)=>`<input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${esc(v)}" placeholder="${esc(ph||'')}"${st?' style="'+st+'"':''}>`;
  return `<div class="nav"><b>${gd.id?LT('Edit goal','இலக்கை திருத்து'):LT('New goal','புதிய இலக்கு')}</b></div>
<div class="chips" id="gftype">${types}</div>
<label class="f">${LT('Name','பெயர்')}<input id="gfname" maxlength="40" value="${esc(gd.name)}" placeholder="${esc(gLabel(gd.type))}"></label>
<label class="f" style="margin-top:8px">${LT('Price ₹','விலை ₹')}${num('gfprice',gd.price,'e.g. 150000')}</label>
<div class="chips" id="gfmode">${ch('data-gfm','save',gd.mode==='save',LT('Save up','சேமிப்பு'))}${ch('data-gfm','loan',gd.mode==='loan',LT('Loan','கடன்'))}</div>
<div id="gfsave">
  <div class="chips" id="gfby">${ch('data-gfby','dur',gd.by==='dur',LT('I know the time','காலம் தெரியும்'))}${ch('data-gfby','mon',gd.by==='mon',LT('I know the monthly amount','மாத தொகை தெரியும்'))}</div>
  <div id="gfdurbox" class="g2"><label class="f">${LT('Duration','காலம்')}${num('gfdur',gd.dur,'e.g. 2')}</label><label class="f">${LT('Unit','அலகு')}${unit('gfunit',gd.unit)}</label></div>
  <label class="f" id="gfmonbox">${LT('Monthly saving ₹','மாத சேமிப்பு ₹')}${num('gfmon',gd.mon,'e.g. 5000')}</label>
  <label class="f" style="margin-top:8px">${LT('Expected return % a year (optional)','எதிர்பார்க்கும் வருவாய் % (விருப்பம்)')}${num('gfret',gd.ret,'0')}</label>
</div>
<div id="gfloan">
  <label class="f">${LT('Loan amount ₹','கடன் தொகை ₹')}${num('gfloanamt',gd.loan,'e.g. 100000')}</label>
  <div class="g2" style="margin-top:8px"><label class="f">${LT('Interest % a year','வட்டி % ஆண்டுக்கு')}${num('gfrate',gd.rate,'e.g. 10')}</label><label class="f">${LT('Interest type','வட்டி வகை')}<select id="gfkind"><option value="simple"${gd.kind==='simple'?' selected':''}>${LT('Simple interest','எளிய வட்டி')}</option><option value="compound"${gd.kind==='compound'?' selected':''}>${LT('Compound interest (EMI)','கூட்டு வட்டி (EMI)')}</option></select></label></div>
  <div class="g2" style="margin-top:8px"><label class="f">${LT('Tenure','காலம்')}${num('gfldur',gd.ldur,'e.g. 3')}</label><label class="f">${LT('Unit','அலகு')}${unit('gflunit',gd.lunit)}</label></div>
</div>
<label class="f" style="margin-top:8px">${LT('Start month','தொடக்க மாதம்')}<input id="gfstart" type="month" value="${esc(gd.start)}"></label>
<div class="gprev" id="gfprev"></div>
<div class="g2"><button type="button" class="primary" id="gfsavebtn">${LT('Save goal','இலக்கை சேமி')}</button><button type="button" class="primary dark-btn" id="gfcancel">${LT('Cancel','ரத்து')}</button></div>`;
}
function gfRender(){const f=$('gform');f.innerHTML=gfHtml();f.hidden=false;gfSync();try{f.scrollIntoView({behavior:'smooth',block:'start'})}catch(_){}}
function gfRead(){
  const v=id=>{const e=$(id);return e?e.value:''};
  gd.name=v('gfname');gd.price=v('gfprice');gd.dur=v('gfdur');gd.unit=v('gfunit')||gd.unit;gd.mon=v('gfmon');gd.ret=v('gfret');
  gd.loan=v('gfloanamt');gd.rate=v('gfrate');gd.kind=v('gfkind')||gd.kind;gd.ldur=v('gfldur');gd.lunit=v('gflunit')||gd.lunit;gd.start=v('gfstart')||gd.start;
}
function gdGoal(){
  const g={type:gd.type,mode:gd.mode,price:+gd.price||0,start:/^\d{4}-\d{2}$/.test(gd.start)?gd.start:monKey(new Date()),paid:{}};
  if(gd.mode==='loan'){g.loan=+gd.loan||0;g.rate=+gd.rate||0;g.kind=gd.kind==='simple'?'simple':'compound';g.months=gMonths(gd.ldur,gd.lunit);if(!g.price)g.price=g.loan}
  else{g.by=gd.by==='mon'?'mon':'dur';g.ret=Math.min(100,Math.max(0,+gd.ret||0));g.mon=+gd.mon||0;g.months=gMonths(gd.dur,gd.unit)}
  return g;
}
function gdError(g){
  if(g.mode==='loan'){
    if(!(g.loan>0))return LT('Enter the loan amount.','கடன் தொகையை உள்ளிடவும்.');
    if(!(+gd.ldur>0))return LT('Enter the loan tenure.','கடன் காலத்தை உள்ளிடவும்.');
    if(g.rate<0||g.rate>100)return LT('Interest must be between 0 and 100.','வட்டி 0 முதல் 100 வரை இருக்கவேண்டும்.');
    if(+gd.price>0&&g.loan>g.price)return LT('The loan cannot be more than the price.','கடன் தொகை விலையை விட அதிகமாக இருக்கக்கூடாது.');
    return '';
  }
  if(!(g.price>0))return LT('Enter the price.','விலையை உள்ளிடவும்.');
  if(g.by==='mon'&&!(g.mon>0))return LT('Enter the monthly saving.','மாத சேமிப்பை உள்ளிடவும்.');
  if(g.by==='dur'&&!(+gd.dur>0))return LT('Enter the duration.','காலத்தை உள்ளிடவும்.');
  return '';
}
function gfSync(){
  const q=s=>$('gform').querySelector(s);
  $('gfsave').hidden=gd.mode!=='save';$('gfloan').hidden=gd.mode!=='loan';
  $('gfdurbox').hidden=gd.by!=='dur';$('gfmonbox').hidden=gd.by!=='mon';
  $('gform').querySelectorAll('[data-gft]').forEach(b=>b.classList.toggle('on',b.dataset.gft===gd.type));
  $('gform').querySelectorAll('[data-gfm]').forEach(b=>b.classList.toggle('on',b.dataset.gfm===gd.mode));
  $('gform').querySelectorAll('[data-gfby]').forEach(b=>b.classList.toggle('on',b.dataset.gfby===gd.by));
  $('gfname').placeholder=gLabel(gd.type);
  const g=gdGoal(),err=gdError(g),c=goalCalc(g);
  if(err){$('gfprev').innerHTML=`<span class="gwarn">${esc(err)}</span>`;return}
  let h='';
  if(c.mode==='loan'){
    h=`<b>${LT('Monthly payment','மாத தவணை')}: ${inr(c.monthly)}</b> <span class="mu">(${sar(c.monthly)})</span><br><span class="mu">${LT('Interest','வட்டி')} ${inr(c.interest)} · ${LT('Total payable','மொத்தம்')} ${inr(c.payable)} · ${durTxt(c.n)}${c.down>0?' · '+LT('Down payment','முன்பணம்')+' '+inr(c.down):''}</span>`;
  }else{
    h=`<b>${LT('Monthly target','மாத இலக்கு')}: ${inr(c.monthly)}</b> <span class="mu">(${sar(c.monthly)})</span><br><span class="mu">${durTxt(c.n)} · ${LT('you put in','நீங்கள் செலுத்துவது')} ${inr(c.planned)}${g.ret>0?' · '+LT('to reach','அடைய')+' '+inr(c.price):''}</span>`;
    if(c.over)h+=`<br><span class="gwarn">${LT('More than 50 years. Raise the monthly amount.','50 ஆண்டுகளுக்கு மேல். மாத தொகையை உயர்த்தவும்.')}</span>`;
  }
  $('gfprev').innerHTML=h;
}
function gfSave(){
  gfRead();const g=gdGoal(),err=gdError(g);
  if(err){toast(err);gfSync();return}
  if(!gd.id&&S.goals.length>=20){toast(LT('You can keep up to 20 goals.','அதிகபட்சம் 20 இலக்குகள்.'));return}
  g.name=(String(gd.name||'').trim()||gLabel(g.type)).slice(0,40);
  if(g.mode==='save'&&g.by==='mon')g.months=goalCalc(g).n||g.months;
  if(gd.id){const i=S.goals.findIndex(x=>String(x.id)===String(gd.id));if(i>=0){g.id=S.goals[i].id;g.paid=S.goals[i].paid||{};S.goals[i]=g}}
  else{let id=Date.now();while(S.goals.some(x=>+x.id===id))id++;g.id=id;S.goals.push(g)}
  gd=null;$('gform').hidden=true;$('gform').innerHTML='';save();renderGoals();toast(LT('Goal saved','இலக்கு சேமிக்கப்பட்டது'));
}
$('gadd').onclick=()=>gfOpen(null);
$('gform').onclick=e=>{
  const t=e.target;let b;
  if(!gd)return;
  if((b=t.closest('[data-gft]'))){gfRead();gd.type=b.dataset.gft;gfSync();return}
  if((b=t.closest('[data-gfm]'))){gfRead();gd.mode=b.dataset.gfm;gfSync();return}
  if((b=t.closest('[data-gfby]'))){gfRead();gd.by=b.dataset.gfby;gfSync();return}
  if(t.closest('#gfsavebtn')){gfSave();return}
  if(t.closest('#gfcancel')){gd=null;$('gform').hidden=true;$('gform').innerHTML=''}
};
$('gform').oninput=()=>{if(gd){gfRead();gfSync()}};
$('gform').onchange=()=>{if(gd){gfRead();gfSync()}};

document.querySelectorAll('.tb button').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
try{autoLogBills();}catch(_){}
try{all();}catch(err){
  try{
    var eb=document.createElement('div');
    eb.style.cssText='position:fixed;left:8px;right:8px;bottom:68px;z-index:99;background:#7f1d1d;color:#fff;padding:10px;border-radius:10px;font-size:12px;';
    eb.textContent='Startup error: '+(err&&err.message?err.message:err);
    document.body.appendChild(eb);
  }catch(_){}
}
try{syncReminders()}catch(_){}
try{applyScreenProtection();cleanSharedCache()}catch(_){}
window.__mmReady=!!(window.__mmA&&window.__mmB); // all three files ran to the end: the watchdog in index.html stays quiet

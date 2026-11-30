const {useState,useEffect,useCallback}=React, html=htm.bind(React.createElement);
const api=async(u,o)=>{const r=await fetch(u,o);if(r.status===401){location.href='/auth/login';throw new Error('login')}const j=await r.json();if(!r.ok)throw new Error(t(j.error||'Error')+(j.detail?' ('+j.detail+')':''));return j};
const post=(u,b)=>api(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
const fmt=n=>'₹'+Math.abs(n).toLocaleString('en-IN');

// ---------- Language: gu = ગુજરાતી, gl = Gujlish, en = English ----------
const LANGS=[['gu','ગુજરાતી'],['gl','Gujlish'],['en','English']];
const TX={
 newCustomer:['+ નવો ગ્રાહક','+ Navo customer','+ New customer'],
 search:['ગ્રાહક શોધો','Customer shodho','Search customer'],
 backup:['બેકઅપ','Backup','Backup'],
 restore:['રિસ્ટોર','Restore','Restore'],
 toGet:['લેવાના','Leva na','To receive'],
 toGive:['આપવાના','Aapva na','To give'],
 pick:['ડાબી બાજુથી ગ્રાહક પસંદ કરો અથવા નવો બનાવો.','Left side thi customer pasand karo ke navo banavo.','Pick a customer on the left or create a new one.'],
 newCustTitle:['નવો ગ્રાહક','Navo customer','New customer'],
 name:['નામ','Naam','Name'],
 mobile:['મોબાઇલ','Mobile','Mobile'],
 address:['સરનામું','Address','Address'],
 save:['સેવ કરો','Save karo','Save'],
 cancel:['રદ કરો','Cancel','Cancel'],
 amount:['રકમ ₹','Amount ₹','Amount ₹'],
 logout:['લૉગઆઉટ','Logout','Logout'],
 locked:['બહુ વધુ ખોટા પ્રયાસ. થોડી વાર પછી ફરી કરો','Bahu vadhu khota prayas. Thodi var pachhi fari karo','Too many wrong attempts. Try again shortly'],
 bad_login:['યુઝરનેમ કે પાસવર્ડ ખોટો છે','Username ke password khotu che','Wrong username or password'],
 login_required:['ફરી લૉગિન કરો','Fari login karo','Please log in again'],
 total:['કુલ','Kul','Total'],
 prev:['પાછળ','Prev','Prev'],
 next:['આગળ','Next','Next'],
 mode:['રીત','Rit','Mode'],
 modeCash:['કેશ','Cash','Cash'],
 modeCheque:['ચેક','Cheque','Cheque'],
 modeGpay:['GPay','GPay','GPay'],
 notePh:['નોંધ / ચેક નં.','Note / Check no.','Note / Cheque no.'],
 chequePhoto:['ચેકનો ફોટો','Check photo','Cheque photo'],
 debitBtn:['ડેબિટ (ઉધાર આપ્યું)','Debit (Udhar aapyu)','Debit (Gave on credit)'],
 creditBtn:['ક્રેડિટ (પૈસા આવ્યા)','Credit (Paisa aavya)','Credit (Money received)'],
 saved:['સેવ થયું','Save thayu','Saved'],
 delCust:['ગ્રાહક ડિલીટ','Customer delete','Delete customer'],
 date:['તારીખ','Date','Date'],
 note:['નોંધ','Note','Note'],
 photo:['ફોટો','Photo','Photo'],
 debit:['ડેબિટ','Debit','Debit'],
 credit:['ક્રેડિટ','Credit','Credit'],
 noEntries:['હજુ કોઈ એન્ટ્રી નથી. ઉપર રકમ નાખી ડેબિટ કે ક્રેડિટ દબાવો.','Haju koi entry nathi. Upar amount nakhi Debit ke Credit dabavo.','No entries yet. Enter an amount above and press Debit or Credit.'],
 confirmDelTx:['આ એન્ટ્રી ડિલીટ કરવી? (ડિલીટ પહેલાં બેકઅપ આપોઆપ બનશે)','Aa entry delete karvi? (Delete pehla backup aapoaap banse)','Delete this entry? (A backup is made automatically before deleting)'],
 confirmDelCust:['{n} અને તેના બધા હિસાબ ડિલીટ કરવા? (ડિલીટ પહેલાં બેકઅપ આપોઆપ બનશે)','{n} ane tena badha hisab delete karvana? (Delete pehla backup aapoaap banse)','Delete {n} and all their records? (A backup is made automatically before deleting)'],
 deletedBk:['ડિલીટ થયું, બેકઅપ બન્યું','Delete thayu, backup bani','Deleted, backup created'],
 confirmRestore:['હાલનો ડેટા બદલાઈ જશે (પહેલાં આપોઆપ બેકઅપ બનશે). ચાલુ રાખવું?','Current data replace thase (pehla auto-backup banse). Chalu rakhvu?','Current data will be replaced (an auto-backup is made first). Continue?'],
 restored:['રિસ્ટોર થયું','Restore thayu','Restored'],
 // backup page
 bkTitle:['બેકઅપ','Backup','Backup'],
 bkSub:['બધો ડેટા (ગ્રાહકો + એન્ટ્રી + ચેક ફોટા) એક zip માં','Badho data (customers + entries + check photos) ek zip ma','All data (customers + entries + cheque photos) in one zip'],
 bkMake:['બેકઅપ zip બનાવો','Backup zip banavo','Create backup zip'],
 bkBusy:['zip બની રહી છે...','Zip bani rahi che...','Creating zip...'],
 bkMade:['બેકઅપ zip બની: ','Backup zip bani: ','Backup zip created: '],
 today:['આજ','Aaj','Today'],
 thisWeek:['આ અઠવાડિયું','Aa athvadiyu','This week'],
 thisYear:['આ વર્ષ','Aa varsh','This year'],
 entries:['એન્ટ્રી','entry','entries'],
 tabDay:['દિવસ','Din','Day'],
 tabWeek:['અઠવાડિયું','Week','Week'],
 tabYear:['વર્ષ','Year','Year'],
 hDay:['દિવસ','Divas','Day'],
 hWeek:['અઠવાડિયું (સોમવારથી)','Athvadiyu (Monday thi)','Week (from Monday)'],
 hYear:['વર્ષ','Varsh','Year'],
 cEntry:['એન્ટ્રી','Entry','Entries'],
 pickDate:['તારીખ પસંદ કરો','Tarikh pasand karo','Pick a date'],
 dFrom:['થી','From','From'],
 dTo:['સુધી','To','To'],
 rangeAll:['બધી તારીખ','Badhi tarikh','All dates'],
 clearDate:['બધું બતાવો','Badhu batavo','Show all'],
 noDayData:['આ તારીખે કોઈ એન્ટ્રી નથી.','Aa tarikh e koi entry nathi.','No entries on this date.'],
 invalid_date:['માન્ય તારીખ નથી','Valid tarikh nathi','Invalid date'],
 noData:['હજુ કોઈ ડેટા નથી.','Haju koi data nathi.','No data yet.'],
 bkList:['બનાવેલા બેકઅપ zip','Banela backup zip','Created backup zips'],
 file:['ફાઇલ','File','File'],
 dateTime:['તારીખ / સમય','Date / time','Date / time'],
 size:['સાઇઝ','Size','Size'],
 download:['ડાઉનલોડ','Download','Download'],
 noBackup:['હજુ કોઈ બેકઅપ નથી.','Haju koi backup nathi.','No backups yet.'],
 bkFolder:['બેકઅપ ફાઇલ એપની backups ફોલ્ડરમાં પણ સેવ થાય છે.','Backup file app ni backups folder ma pan save thay che.','Backup files are also saved in the app\'s backups folder.'],
 kindDelete:['ડિલીટ પહેલાનું','Delete pehla nu','Before delete'],
 kindManual:['મેન્યુઅલ / ઓટો','Manual / Auto','Manual / Auto'],
 type:['પ્રકાર','Type','Type'],
 bkSubCust:['આ ગ્રાહકની દરેક એન્ટ્રી વખતે બેકઅપ આપોઆપ બને છે','Aa customer ni darek entry vakhte backup aapoaap bane che','A backup is saved automatically on every entry of this customer'],
 pickPlace:['ગામ / શહેર પસંદ કરો','Gam / Shahar pasand karo','Select village / city'],
 grpCity:['શહેર','Shahar','City'],
 grpVillage:['ગામ','Gam','Village'],
 placeOther:['બીજું (લખો)','Biju (lakho)','Other (type)'],
 editBtn:['ફેરફાર','Edit','Edit'],
 editCustTitle:['ગ્રાહકમાં ફેરફાર','Customer edit karo','Edit customer'],
 savedEdit:['ફેરફાર સેવ થયો','Edit save thayu','Changes saved'],
 r_customer_edit:['ગ્રાહક ફેરફાર (પહેલાં)','Customer edit (pehla)','Before customer edit'],
 editEntry:['એન્ટ્રીમાં ફેરફાર','Entry edit karo','Edit entry'],
 r_txn_edit:['એન્ટ્રી ફેરફાર (પહેલાં)','Entry edit (pehla)','Before entry edit'],
 bkAll:['બધા (પૂરું બેકઅપ)','Badha (puru backup)','All (full backup)'],
 selCust:['ગ્રાહક','Customer','Customer'],
 custBackup:['આ ગ્રાહકનું બેકઅપ બનાવો','Aa customer nu backup banavo','Backup this customer'],
 custBkMade:['ગ્રાહકનું બેકઅપ બન્યું','Customer nu backup banyu','Customer backup created'],
 savedBk:['સેવ થયું, ગ્રાહકનું બેકઅપ બન્યું','Save thayu, customer nu backup banyu','Saved, customer backup created'],
 custBkTitle:['ગ્રાહકના બેકઅપ','Customer na backup','Customer backups'],
 r_txn_add:['એન્ટ્રી ઉમેરી','Entry umeri','Entry added'],
 r_txn_delete:['એન્ટ્રી ડિલીટ (પહેલાં)','Entry delete (pehla)','Before entry delete'],
 r_customer_delete:['ગ્રાહક ડિલીટ (પહેલાં)','Customer delete (pehla)','Before customer delete'],
 r_manual:['મેન્યુઅલ','Manual','Manual'],
 reason:['કારણ','Karan','Reason'],
 balance:['બાકી','Baki','Balance'],
 view:['જુઓ','Juo','View'],
 hide:['બંધ કરો','Band karo','Hide'],
 pdf:['PDF','PDF','PDF'],
 pdfSaved:['PDF સેવ થઈ: ','PDF save thayi: ','PDF saved: '],
 pdf_failed:['PDF બની નહીં','PDF bani nahi','PDF failed'],
 pdfCust:['આ ગ્રાહકની PDF (આજ સુધી)','Aa customer ni PDF (atyar sudhi)','This customer PDF (up to now)'],
 pdfAll:['બધા ગ્રાહકોની PDF (નામ સાથે)','Badha customer ni PDF (naam sathe)','All customers PDF (with names)'],
 pdf_missing:['PDF માટે: pip install fpdf2 uharfbuzz ચલાવો','PDF mate: pip install fpdf2 uharfbuzz chalavo','For PDF run: pip install fpdf2 uharfbuzz'],
 deletedTag:['(ડિલીટ થયેલ)','(delete thayel)','(deleted)'],
 noCustBk:['આ ગ્રાહકનું હજુ કોઈ બેકઅપ નથી.','Aa customer nu haju koi backup nathi.','No backups for this customer yet.'],
 cDebit:['ઉધાર','Udhar','Debit'],
 cCredit:['જમા','Jama','Credit'],
 // server errors
 name_required:['નામ લખો','Naam lakho','Enter a name'],
 amount_invalid:['રકમ સાચી નાખો','Amount sahi nakho','Enter a valid amount'],
 file_required:['બેકઅપ ફાઇલ પસંદ કરો','Backup file select karo','Select a backup file'],
 invalid_backup:['આ માન્ય બેકઅપ નથી','Aa valid backup nathi','This is not a valid backup'],
 backup_failed:['બેકઅપ બન્યું નહીં, એટલે ડિલીટ થયું નથી','Backup na bani, etle delete nathi thayu','Backup failed, so nothing was deleted'],
 fltSearch:['નોંધ / ચેક નં. શોધો','Note / Cheque no. shodho','Search note / cheque no.'],
 fltMode:['બધી રીત','Badhi rit','All modes'],
 fltType:['ડેબિટ + ક્રેડિટ','Debit + Credit','Debit + Credit'],
 fltPhoto:['ફક્ત ફોટા વાળા','Fakt photo vala','With photo only'],
 fltClear:['ફિલ્ટર સાફ કરો','Filter saaf karo','Clear filter'],
 fltShown:['{a} / {b} એન્ટ્રી','{a} / {b} entry','{a} of {b} entries'],
 fltNone:['ફિલ્ટર મુજબ કોઈ એન્ટ્રી નથી.','Filter mujab koi entry nathi.','No entries match the filter.'],
 askDelTitle:['ડિલીટ કરવું છે?','Delete karvu che?','Delete this?'],
 askRestoreTitle:['રિસ્ટોર કરવું છે?','Restore karvu che?','Restore data?'],
 yesDelete:['હા, ડિલીટ કરો','Ha, delete karo','Yes, delete'],
 yesRestore:['હા, રિસ્ટોર કરો','Ha, restore karo','Yes, restore'],
 leftToGet:['લેવાના','leva na','to receive'],
 leftToGive:['આપવાના','aapva na','to give'],
};
let LANG='gl';try{LANG=localStorage.getItem('khata_lang')||'gl'}catch(e){}
const LI=()=>Math.max(0,['gu','gl','en'].indexOf(LANG));
const t=(k,v)=>{const r=TX[k];let s=r?r[LI()]:k;if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return s};
const LK={gu:'gu',gl:'gl',en:'en'};
const placeLabel=v=>{const p=(typeof PLACES!=='undefined'?PLACES:[]).find(p=>[p.gl,p.gu,p.en].includes(v));return p?p[LK[LANG]]:v};
const savePdf = async (kind, id, toast) => {
  try {
    const r = await post('/api/pdf-save', { kind, id, lang: LANG });
    toast(t('pdfSaved') + r.path, 9000);
    // Also trigger direct browser download so it works seamlessly on Ubuntu browsers
    const dlUrl = kind === 'backup'
      ? `/api/cust-backups/${id}/pdf?lang=${LANG}`
      : kind === 'customer'
        ? `/api/customers/${id}/pdf?lang=${LANG}`
        : `/api/all-pdf?lang=${LANG}`;
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = r.name || 'khata.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch (e) {
    toast(e.message, 9000);
  }
};
const MODES=['cash','cheque','gpay'];
const modeLabel=m=>t('mode'+(m==='cheque'?'Cheque':m==='gpay'?'Gpay':'Cash'));
const ModeSelect=({value,onChange})=>html`<select aria-label=${t('mode')} value=${value||'cash'} onChange=${onChange}>${MODES.map(m=>html`<option key=${m} value=${m}>${modeLabel(m)}</option>`)}</select>`;
const fd=s=>{s=String(s||'');return /^\d{4}-\d{2}-\d{2}/.test(s)?s.slice(8,10)+'-'+s.slice(5,7)+'-'+s.slice(0,4)+s.slice(10):s};   // 2026-11-23 -> 23-11-2026
const PER5=5;   // backup page: day/week/year ane backup zip ma ek page ma 5 entry
const PER=10;   // ek page ma 10 customer; vadhare thay to page aapoaap vadhe
function Pager({page,pages,go}){
  if(pages<=1)return null;
  const set=new Set([1,pages,page-1,page,page+1]),nums=[...set].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b),out=[];
  nums.forEach((n,i)=>{if(i&&n-nums[i-1]>1)out.push('…');out.push(n)});
  return html`<div class="pgwrap"><div class="pager"><button disabled=${page<=1} onClick=${()=>go(page-1)}>${t('prev')}</button>
    ${out.map((n,i)=>n==='…'?html`<span key=${'e'+i}>…</span>`:html`<button key=${n} class=${n===page?'on':''} onClick=${()=>go(n)}>${n}</button>`)}
    <button disabled=${page>=pages} onClick=${()=>go(page+1)}>${t('next')}</button></div></div>`}
let ASK=null;
const ask=(msg,kind)=>new Promise(res=>{if(ASK)ASK({msg,kind,res});else res(false)});
function ConfirmDlg({d,close}){
  useEffect(()=>{const k=e=>{if(e.key==='Escape')close(false);if(e.key==='Enter')close(true)};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[]);
  const del=d.kind==='del';
  return html`<div class="ov" onClick=${()=>close(false)}><div class=${'cdlg '+(del?'danger':'safe')} role="alertdialog" onClick=${e=>e.stopPropagation()}>
    <div class="cico">${del?'🗑':'♻'}</div>
    <h3>${del?t('askDelTitle'):t('askRestoreTitle')}</h3>
    <p>${d.msg}</p>
    <div class="cbtns"><button class="ghost" onClick=${()=>close(false)}>${t('cancel')}</button><button class="cok" onClick=${()=>close(true)} autoFocus>${del?t('yesDelete'):t('yesRestore')}</button></div></div></div>`}
const today=()=>new Date().toISOString().slice(0,10);

const FLT0={q:'',mode:'',type:'',photo:false};
const fltOn=v=>!!(v.q||v.mode||v.type||v.photo);
const applyFlt=(list,v)=>{const q=v.q.trim().toLowerCase();return list.filter(x=>(!q||String(x.note||'').toLowerCase().includes(q))&&(!v.mode||(x.mode||'cash')===v.mode)&&(!v.type||x.type===v.type)&&(!v.photo||x.photo))};
function TxFilter({v,set,shown,total,photo=true}){
  const u=k=>e=>set({...v,[k]:e.target.value});
  return html`<div class="dfilter tfilter">
    <input class="fsearch" type="search" placeholder=${t('fltSearch')} value=${v.q} onInput=${u('q')}/>
    <select aria-label=${t('mode')} value=${v.mode} onChange=${u('mode')}><option value="">${t('fltMode')}</option>${MODES.map(m=>html`<option key=${m} value=${m}>${modeLabel(m)}</option>`)}</select>
    <select aria-label=${t('type')} value=${v.type} onChange=${u('type')}><option value="">${t('fltType')}</option><option value="debit">${t('debit')}</option><option value="credit">${t('credit')}</option></select>
    ${photo&&html`<label class="fchk"><input type="checkbox" checked=${v.photo} onChange=${e=>set({...v,photo:e.target.checked})}/>${t('fltPhoto')}</label>`}
    ${fltOn(v)&&html`<button class="ghost" onClick=${()=>set(FLT0)}>${t('fltClear')}</button>`}
    <span class="fcount">${t('fltShown',{a:shown,b:total})}</span></div>`}

function Balance({v,big}){return html`<span class="num ${v>0?'dr':v<0?'cr':''} ${big?'bal':''}">${fmt(v)} ${v>0?t('leftToGet'):v<0?t('leftToGive'):''}</span>`}

function AddCustomer({done,close,init}){
  const P=typeof PLACES!=='undefined'?PLACES:[];
  const m=init&&P.find(p=>[p.gl,p.gu,p.en].includes(init.address));
  const [f,setF]=useState({name:init?init.name:'',phone:init?init.phone||'':'',address:init?(m?m.gl:init.address||''):''}),[other,setOther]=useState(!!(init&&init.address&&!m));const s=k=>e=>setF({...f,[k]:e.target.value});
  const pick=e=>{const v=e.target.value;if(v==='__other'){setOther(true);setF({...f,address:''})}else{setOther(false);setF({...f,address:v})}};
  const grp=(type,label)=>html`<optgroup label=${label}>${P.filter(p=>p.type===type).map(p=>html`<option key=${p.gl} value=${p.gl}>${p[LK[LANG]]}</option>`)}</optgroup>`;
  return html`<div class="ov" onClick=${close}><div class="modal" onClick=${e=>e.stopPropagation()}>
    <div class="mhead"><h3>${init?t('editCustTitle'):t('newCustTitle')}</h3><button class="mx" aria-label="Close" onClick=${close}>✕</button></div>
    <input placeholder=${t('name')} value=${f.name} onInput=${s('name')} autoFocus/>
    <input placeholder=${t('mobile')} value=${f.phone} onInput=${s('phone')}/>
    <select aria-label=${t('address')} value=${other?'__other':f.address} onChange=${pick}>
      <option value="">${t('pickPlace')}</option>${grp('city',t('grpCity'))}${grp('village',t('grpVillage'))}<option value="__other">${t('placeOther')}</option></select>
    ${other&&html`<input placeholder=${t('address')} value=${f.address} onInput=${s('address')}/>`}
    <div style=${{display:'flex',gap:8}}><button onClick=${()=>done(f)}>${t('save')}</button><button class="ghost" onClick=${close}>${t('cancel')}</button></div></div></div>`}

function EditTxn({tx,done,close}){
  const [f,setF]=useState({type:tx.type,amount:tx.amount,mode:tx.mode||'cash',note:tx.note||'',date:tx.date}),[file,setFile]=useState(null);const s=k=>e=>setF({...f,[k]:e.target.value});
  return html`<div class="ov" onClick=${close}><div class="modal" onClick=${e=>e.stopPropagation()}>
    <div class="mhead"><h3>${t('editEntry')}</h3><button class="mx" aria-label="Close" onClick=${close}>✕</button></div>
    <select value=${f.type} onChange=${s('type')}><option value="debit">${t('debitBtn')}</option><option value="credit">${t('creditBtn')}</option></select>
    <input type="number" placeholder=${t('amount')} value=${f.amount} onInput=${s('amount')} autoFocus/>
    <${ModeSelect} value=${f.mode} onChange=${s('mode')}/>
    <input type="date" value=${f.date} onInput=${s('date')}/>
    <input placeholder=${t('notePh')} value=${f.note} onInput=${s('note')}/>
    <div style=${{display:'flex',gap:8,alignItems:'center'}}>${tx.photo&&html`<img class="thumb" src=${'/uploads/'+tx.photo}/>`}<input type="file" accept="image/*" title=${t('chequePhoto')} onChange=${e=>setFile(e.target.files[0])}/></div>
    <div style=${{display:'flex',gap:8}}><button onClick=${()=>done(f,file)}>${t('save')}</button><button class="ghost" onClick=${close}>${t('cancel')}</button></div></div></div>`}

function Detail({c,reload,toast,gone,openBk,onEdit}){
  const [tx,setTx]=useState([]),[f,setF]=useState({type:'debit',amount:'',mode:'cash',note:'',date:today()}),[file,setFile]=useState(null),[img,setImg]=useState(null),[eTx,setETx]=useState(null),[pg,setPg]=useState(1),[flt,setFlt]=useState(FLT0);
  const load=useCallback(()=>api(`/api/customers/${c.id}/txns`).then(setTx),[c.id]);
  const focusAmt=()=>setTimeout(()=>{const e=document.getElementById('amt');if(e)e.focus()},30);
  useEffect(()=>{load();setFile(null);setPg(1);setFlt(FLT0);focusAmt()},[c.id]);
  const ftx=applyFlt(tx,flt),fDr=ftx.filter(x=>x.type==='debit').reduce((a,x)=>a+x.amount,0),fCr=ftx.filter(x=>x.type==='credit').reduce((a,x)=>a+x.amount,0);
  const pages=Math.max(1,Math.ceil(ftx.length/PER)),cp=Math.min(pg,pages),rows=ftx.slice((cp-1)*PER,cp*PER);
  const save=async type=>{
    if(!(parseFloat(f.amount)>0)){focusAmt();toast(t('amount_invalid'));return}   // amount khali hoy to cursor amount ma jay
    const fd=new FormData();Object.entries({...f,type}).forEach(([k,v])=>fd.append(k,v));if(file)fd.append('photo',file);
    try{await api(`/api/customers/${c.id}/txns`,{method:'POST',body:fd});setF({...f,amount:'',note:''});setFile(null);document.getElementById('ph').value='';setPg(1);load();reload();toast(t('savedBk'));focusAmt()}catch(e){toast(e.message)}};
  const saveTx=async(v,file)=>{const fd=new FormData();Object.entries(v).forEach(([k,x])=>fd.append(k,x));if(file)fd.append('photo',file);
    try{await api('/api/txns/'+eTx.id,{method:'PUT',body:fd});setETx(null);load();reload();toast(t('savedEdit'))}catch(e){toast(e.message)}};
  const delTx=async id=>{if(await ask(t('confirmDelTx'),'del')){try{await api('/api/txns/'+id,{method:'DELETE'});load();reload();toast(t('deletedBk'))}catch(e){toast(e.message)}}};
  const delC=async()=>{if(await ask(t('confirmDelCust',{n:c.name}),'del')){try{await api('/api/customers/'+c.id,{method:'DELETE'});gone();toast(t('deletedBk'))}catch(e){toast(e.message)}}};
  const s=k=>e=>setF({...f,[k]:e.target.value});
  const bk=async()=>{try{await api(`/api/customers/${c.id}/backup`,{method:'POST'});toast(t('custBkMade'));openBk(c.id)}catch(e){toast(e.message)}};
  return html`<div>
    <div class="head"><div><h2>${c.name}</h2><div style=${{color:'var(--mut)'}}>${c.phone} ${c.address&&'· '+placeLabel(c.address)}</div></div>
      <div style=${{textAlign:'right'}}><${Balance} v=${c.balance} big/><div style=${{display:'flex',gap:8,justifyContent:'flex-end'}}><button class="ghost" onClick=${bk}>${t('backup')}</button><button class="ghost g-edit" onClick=${onEdit}>${t('editBtn')}</button><button class="ghost g-del" onClick=${delC}>${t('delCust')}</button></div></div></div>
    <div class="form">
      <input id="amt" type="number" placeholder=${t('amount')} value=${f.amount} onInput=${s('amount')}/>
      <${ModeSelect} value=${f.mode} onChange=${s('mode')}/>
      <input type="date" value=${f.date} onInput=${s('date')}/>
      <input placeholder=${t('notePh')} value=${f.note} onInput=${s('note')}/>
      <input id="ph" type="file" accept="image/*" onChange=${e=>setFile(e.target.files[0])} title=${t('chequePhoto')}/>
      <button class="dr" onClick=${()=>save('debit')}>${t('debitBtn')}</button>
      <button class="cr" onClick=${()=>save('credit')}>${t('creditBtn')}</button></div>
    ${tx.length?html`<${TxFilter} v=${flt} set=${v=>{setFlt(v);setPg(1)}} shown=${ftx.length} total=${tx.length}/>
      ${fltOn(flt)&&html`<div class="tbar" style=${{fontSize:14}}><span class="dr">${t('debit')} ${fmt(fDr)}</span><span class="cr">${t('credit')} ${fmt(fCr)}</span></div>`}
      <div class="tbar"><div>${t('total')}: <${Balance} v=${c.balance}/></div><${Pager} page=${cp} pages=${pages} go=${setPg}/></div>
      ${ftx.length?html`<table><thead><tr><th>${t('date')}</th><th>${t('mode')}</th><th>${t('note')}</th><th>${t('photo')}</th><th class="r">${t('debit')}</th><th class="r">${t('credit')}</th><th></th></tr></thead><tbody>
      ${rows.map(t=>html`<tr key=${t.id}><td>${fd(t.date)}</td><td>${modeLabel(t.mode)}</td><td>${t.note}</td>
        <td>${t.photo&&html`<img class="thumb" src=${'/uploads/'+t.photo} onClick=${()=>setImg(t.photo)}/>`}</td>
        <td class="r num dr">${t.type==='debit'?fmt(t.amount):''}</td><td class="r num cr">${t.type==='credit'?fmt(t.amount):''}</td>
        <td style=${{whiteSpace:'nowrap'}}><button class="ghost g-edit" onClick=${()=>setETx(t)} aria-label="Edit" title=${TX.editBtn[LI()]}>✎</button> <button class="ghost g-del" onClick=${()=>delTx(t.id)} aria-label="Delete">✕</button></td></tr>`)}</tbody></table>`:html`<p class="empty" style=${{margin:'30px 0'}}>${t('fltNone')}</p>`}`
      :html`<p class="empty" style=${{marginTop:40}}>${t('noEntries')}</p>`}
    ${eTx&&html`<${EditTxn} tx=${eTx} close=${()=>setETx(null)} done=${saveTx}/>`}
    ${img&&html`<div class="ov" onClick=${()=>setImg(null)}><img src=${'/uploads/'+img}/></div>`}</div>`}

function Summary({cid}){
  const [tab,setTab]=useState('day'),[sum,setSum]=useState(null),[pg,setPg]=useState(1),[fr,setFr]=useState(''),[to,setTo]=useState(''),[dd,setDd]=useState(null),[fl,setFl]=useState(FLT0);
  const dt=fr||to,clr=()=>{setFr('');setTo('')};
  useEffect(()=>{setPg(1);if(!dt){setDd(null);return}api('/api/backup-day?from='+fr+'&to='+to+(cid?'&customer_id='+cid:'')).then(setDd).catch(()=>setDd(null))},[fr,to,cid]);
  useEffect(()=>{api('/api/backup-summary'+(cid?'?customer_id='+cid:'')).then(setSum)},[cid]);
  const heads={day:t('hDay'),week:t('hWeek'),year:t('hYear')},tabs={day:t('tabDay'),week:t('tabWeek'),year:t('tabYear')};
  const cards=[['day',t('today')],['week',t('thisWeek')],['year',t('thisYear')]];
  const list=sum?sum[tab]:[],pages=Math.max(1,Math.ceil(list.length/PER5)),cp=Math.min(pg,pages),rows=list.slice((cp-1)*PER5,cp*PER5);
  return html`<div><div class="cards">${cards.map(([k,l])=>{const v=sum&&sum.current[k];return html`<div key=${k} class="card" onClick=${()=>{setTab(k);setPg(1);clr()}}>
      <small>${l}</small><b>${v?v.n:0} ${t('entries')}</b><span class="dr">${t('debit')} ${fmt(v?v.debit:0)}</span><span class="cr">${t('credit')} ${fmt(v?v.credit:0)}</span></div>`})}</div>
    <div class="dfilter"><span class="dtitle">${t('pickDate')}</span>
      <label>${t('dFrom')}<input type="date" value=${fr} max=${to||today()} onInput=${e=>setFr(e.target.value)}/></label>
      <label>${t('dTo')}<input type="date" value=${to} min=${fr} max=${today()} onInput=${e=>setTo(e.target.value)}/></label>
      ${dt&&html`<button class="ghost" onClick=${clr}>${t('clearDate')}</button>`}</div>
    ${dt?(()=>{const A=dd?dd.txns:[],L=applyFlt(A,fl),lDr=L.filter(x=>x.type==='debit').reduce((a,x)=>a+x.amount,0),lCr=L.filter(x=>x.type==='credit').reduce((a,x)=>a+x.amount,0),on=fltOn(fl),np=Math.max(1,Math.ceil(L.length/PER5)),c2=Math.min(pg,np),R=L.slice((c2-1)*PER5,c2*PER5);
      return html`<div><div class="tbar" style=${{marginBottom:8}}><h3 style=${{margin:0}}>${fr&&to&&fr!==to?fd(fr)+' → '+fd(to):fr&&to?fd(fr):fr?t('dFrom')+' '+fd(fr):t('dTo')+' '+fd(to)} · ${on?L.length:(dd?dd.n:0)} ${t('entries')} · <span class="dr">${t('debit')} ${fmt(on?lDr:(dd?dd.debit:0))}</span> · <span class="cr">${t('credit')} ${fmt(on?lCr:(dd?dd.credit:0))}</span></h3><${Pager} page=${c2} pages=${np} go=${setPg}/></div>
        <${TxFilter} v=${fl} set=${v=>{setFl(v);setPg(1)}} shown=${L.length} total=${A.length} photo=${false}/>
        ${L.length?html`<table><thead><tr><th>${t('date')}</th><th>${t('selCust')}</th><th>${t('mode')}</th><th>${t('note')}</th><th class="r">${t('debit')}</th><th class="r">${t('credit')}</th></tr></thead><tbody>
          ${R.map(x=>html`<tr key=${x.id}><td>${fd(x.date)}</td><td>${x.customer}</td><td>${modeLabel(x.mode)}</td><td>${x.note}</td><td class="r num dr">${x.type==='debit'?fmt(x.amount):''}</td><td class="r num cr">${x.type==='credit'?fmt(x.amount):''}</td></tr>`)}</tbody></table>`
          :html`<p class="empty" style=${{margin:'30px 0'}}>${t('noDayData')}</p>`}</div>`})()
    :html`<div><div class="tbar" style=${{marginBottom:12}}><div class="tabs" style=${{margin:0}}>${Object.keys(tabs).map(k=>html`<button key=${k} class=${tab===k?'':'ghost'} onClick=${()=>{setTab(k);setPg(1)}}>${tabs[k]}</button>`)}</div><${Pager} page=${cp} pages=${pages} go=${setPg}/></div>
    ${list.length?html`<table><thead><tr><th>${heads[tab]}</th><th class="r">${t('cEntry')}</th><th class="r">${t('debit')}</th><th class="r">${t('credit')}</th></tr></thead><tbody>
      ${rows.map(r=>html`<tr key=${r.period}><td>${tab==='year'?r.period:fd(r.period)}</td><td class="r">${r.n}</td><td class="r num dr">${fmt(r.debit)}</td><td class="r num cr">${fmt(r.credit)}</td></tr>`)}</tbody></table>`
      :html`<p class="empty" style=${{margin:'30px 0'}}>${t('noData')}</p>`}</div>`}</div>`}

function CustBackups({cid,toast}){
  const [list,setList]=useState([]),[open,setOpen]=useState(null),[det,setDet]=useState(null),[img,setImg]=useState(null),[bp,setBp]=useState(1),[dp,setDp]=useState(1);
  const load=useCallback(()=>api('/api/cust-backups?customer_id='+cid).then(setList),[cid]);
  useEffect(()=>{setOpen(null);setBp(1);load()},[cid]);
  const show=async id=>{if(open===id){setOpen(null);return}try{setDet(await api('/api/cust-backups/'+id));setDp(1);setOpen(id)}catch(e){toast(e.message)}};
  const bpages=Math.max(1,Math.ceil(list.length/PER5)),bcp=Math.min(bp,bpages),brows=list.slice((bcp-1)*PER5,bcp*PER5);
  const dtx=det?det.data.txns:[],dpages=Math.max(1,Math.ceil(dtx.length/PER5)),dcp=Math.min(dp,dpages),drows=dtx.slice((dcp-1)*PER5,dcp*PER5);
  const detail=d=>{const x=(d||'').split(' ');return d?(x[0]==='debit'?t('cDebit'):t('cCredit'))+' '+fmt(+x[1]):''};
  return html`<div><div class="tbar" style=${{marginTop:28,marginBottom:8}}><h3 style=${{margin:0}}>${t('custBkTitle')}</h3><${Pager} page=${bcp} pages=${bpages} go=${setBp}/></div>
    ${list.length?html`<table><thead><tr><th>${t('dateTime')}</th><th>${t('reason')}</th><th class="r">${t('cEntry')}</th><th class="r">${t('balance')}</th><th></th></tr></thead><tbody>
      ${brows.map(b=>html`<${React.Fragment} key=${b.id}><tr><td>${fd(b.created)}</td><td>${t('r_'+b.reason)}${b.detail&&html`<small style=${{color:'var(--mut)'}}> · ${detail(b.detail)}</small>`}</td>
        <td class="r">${b.n}</td><td class="r num">${fmt(b.balance)}</td>
        <td class="r"><button class="ghost" onClick=${()=>show(b.id)}>${open===b.id?t('hide'):t('view')}</button> <button class="ghost" onClick=${()=>savePdf('backup',b.id,toast)}>${t('pdf')}</button></td></tr>
        ${open===b.id&&det&&html`<tr><td colSpan="5" style=${{background:'#f6f8fa'}}>${det.data.txns.length?html`<div style=${{marginBottom:8}}><${Pager} page=${dcp} pages=${dpages} go=${setDp}/></div><table><thead><tr><th>${t('date')}</th><th>${t('mode')}</th><th>${t('note')}</th><th>${t('photo')}</th><th class="r">${t('debit')}</th><th class="r">${t('credit')}</th></tr></thead><tbody>
          ${drows.map(x=>html`<tr key=${x.id}><td>${fd(x.date)}</td><td>${modeLabel(x.mode)}</td><td>${x.note}</td><td>${x.photo&&html`<img class="thumb" src=${'/api/backup-photos/'+x.photo} onClick=${()=>setImg(x.photo)}/>`}</td><td class="r num dr">${x.type==='debit'?fmt(x.amount):''}</td><td class="r num cr">${x.type==='credit'?fmt(x.amount):''}</td></tr>`)}</tbody></table>`:t('noEntries')}</td></tr>`}<//>`)}</tbody></table>`
      :html`<p class="empty" style=${{margin:'30px 0'}}>${t('noCustBk')}</p>`}
    ${img&&html`<div class="ov" onClick=${()=>setImg(null)}><img src=${'/api/backup-photos/'+img}/></div>`}</div>`}

function BackupPage({toast,cust,setCust}){
  const [list,setList]=useState([]),[busy,setBusy]=useState(false),[users,setUsers]=useState([]),[k,setK]=useState(0),[zp,setZp]=useState(1);
  const load=useCallback(()=>{api('/api/backups').then(setList);api('/api/cust-backup-customers').then(setUsers);setK(x=>x+1)},[]);
  useEffect(()=>{load()},[]);
  const make=async()=>{setBusy(true);try{const r=await api('/api/backup',{method:'POST'});toast(t('bkMade')+r.name);setZp(1);load()}catch(e){toast(e.message)}setBusy(false)};
  const makeC=async()=>{try{await api(`/api/customers/${cust}/backup`,{method:'POST'});toast(t('custBkMade'));load()}catch(e){toast(e.message)}};
  const kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
  const sel=users.find(u=>u.id===cust);
  const zpages=Math.max(1,Math.ceil(list.length/PER5)),zcp=Math.min(zp,zpages),zrows=list.slice((zcp-1)*PER5,zcp*PER5);
  return html`<div>
    <div class="head"><div><h2>${t('bkTitle')}</h2><div style=${{color:'var(--mut)'}}>${cust?t('bkSubCust'):t('bkSub')}</div></div>
      <div style=${{display:'flex',gap:8,flexWrap:'wrap'}}>
        <select aria-label=${t('selCust')} value=${cust||''} onChange=${e=>setCust(e.target.value?+e.target.value:null)}>
          <option value="">${t('bkAll')}</option>
          ${users.map(u=>html`<option key=${u.id} value=${u.id}>${u.name} ${u.deleted?t('deletedTag'):''} · ${u.backups}</option>`)}</select>
        ${cust?html`${sel&&!sel.deleted&&html`<button class="ghost" onClick=${()=>savePdf('customer',cust,toast)}>${t('pdfCust')}</button>`}${sel&&!sel.deleted&&html`<button onClick=${makeC}>${t('custBackup')}</button>`}`
          :html`<button class="ghost" onClick=${()=>savePdf('all',0,toast)}>${t('pdfAll')}</button><button onClick=${make} disabled=${busy}>${busy?t('bkBusy'):t('bkMake')}</button>`}</div></div>
    <${Summary} cid=${cust} key=${'s'+cust+'-'+k}/>
    ${cust?html`<${CustBackups} cid=${cust} toast=${toast} key=${'c'+cust+'-'+k}/>`:html`<div>
    <div class="tbar" style=${{marginTop:28,marginBottom:8}}><h3 style=${{margin:0}}>${t('bkList')}</h3><${Pager} page=${zcp} pages=${zpages} go=${setZp}/></div>
    ${list.length?html`<table><thead><tr><th>${t('file')}</th><th>${t('type')}</th><th>${t('dateTime')}</th><th class="r">${t('size')}</th><th></th></tr></thead><tbody>
      ${zrows.map(b=>html`<tr key=${b.name}><td>${b.name}</td><td>${b.kind==='delete'?t('kindDelete'):t('kindManual')}</td><td>${fd(b.time)}</td><td class="r">${kb(b.size)}</td>
        <td class="r"><a class="btn" href=${'/api/backups/'+encodeURIComponent(b.name)} download=${b.name}>${t('download')}</a></td></tr>`)}</tbody></table>`
      :html`<p class="empty" style=${{margin:'30px 0'}}>${t('noBackup')}</p>`}
    <p style=${{color:'var(--mut)'}}>${t('bkFolder')}</p></div>`}</div>`}

function App(){
  const [cs,setCs]=useState([]),[sel,setSel]=useState(null),[q,setQ]=useState(''),[add,setAdd]=useState(false),[msg,setMsg]=useState(''),[view,setView]=useState(null),[bkCust,setBkCust]=useState(null),[edit,setEdit]=useState(false),[lang,setLangS]=useState(LANG),[cpg,setCpg]=useState(1),[cf,setCf]=useState(null);
  useEffect(()=>{ASK=setCf;return()=>{ASK=null}},[]);
  const setLang=l=>{LANG=l;try{localStorage.setItem('khata_lang',l)}catch(e){}setLangS(l)};
  useEffect(()=>{document.documentElement.lang=lang==='gu'?'gu':'en'},[lang]);
  const logout=async()=>{try{await fetch('/auth/logout',{method:'POST'})}catch(e){}location.href='/auth/login'};
  const toast=(m,ms=3500)=>{setMsg(m);setTimeout(()=>setMsg(''),ms)};
  const reload=useCallback(()=>api('/api/customers').then(setCs),[]);useEffect(()=>{reload()},[]);
  const cur=cs.find(c=>c.id===sel);const list=cs.filter(c=>(c.name+c.phone).toLowerCase().includes(q.toLowerCase()));
  const lpages=Math.max(1,Math.ceil(list.length/PER)),lcp=Math.min(cpg,lpages),lrows=list.slice((lcp-1)*PER,lcp*PER);
  const toGet=cs.reduce((a,c)=>a+Math.max(c.balance,0),0),toGive=cs.reduce((a,c)=>a+Math.max(-c.balance,0),0);
    const restore=async e=>{const file=e.target.files[0];if(!file||!(await ask(t('confirmRestore'),'restore'))){e.target.value='';return}
    const fd=new FormData();fd.append('file',file);try{await api('/api/restore',{method:'POST',body:fd});reload();setSel(null);setView(null);toast(t('restored'))}catch(x){toast(x.message)}};
  return html`<div class="app"><aside class="side"><div class="brand"><h1>KhataDesk</h1><select class="lang" aria-label="Language" value=${lang} onChange=${e=>setLang(e.target.value)}>${LANGS.map(([k,n])=>html`<option key=${k} value=${k}>${n}</option>`)}</select></div>
    <div class="tools"><input placeholder=${t('search')} value=${q} onInput=${e=>{setQ(e.target.value);setCpg(1)}}/>
      <button onClick=${()=>setAdd(true)}>${t('newCustomer')}</button>
      <div style=${{display:'flex',gap:8}}><button class="ghost" style=${{flex:1}} onClick=${()=>{setSel(null);setBkCust(null);setView('backup')}}>${t('backup')}</button>
        <label class="ghost" style=${{flex:1}}><input type="file" accept=".zip" hidden onChange=${restore}/><button class="ghost" style=${{width:'100%'}} onClick=${e=>e.currentTarget.previousSibling.click()}>${t('restore')}</button></label></div>
      <button class="ghost" onClick=${logout}>${t('logout')}</button>
      <small>${t('toGet')}: <b class="dr">${fmt(toGet)}</b> · ${t('toGive')}: <b class="cr">${fmt(toGive)}</b></small></div>
    ${lpages>1&&html`<div class="sidepg"><${Pager} page=${lcp} pages=${lpages} go=${setCpg}/></div>`}
    <div class="list">${lrows.map(c=>html`<div key=${c.id} class="row ${c.id===sel?'on':''}" onClick=${()=>{setView(null);setSel(c.id)}}>
      <div>${c.name}<small>${c.phone}</small></div><${Balance} v=${c.balance}/></div>`)}</div></aside>
    <main class="main">${view==='backup'?html`<${BackupPage} toast=${toast} cust=${bkCust} setCust=${setBkCust}/>`:cur?html`<${Detail} c=${cur} reload=${reload} toast=${toast} onEdit=${()=>setEdit(true)} openBk=${id=>{setBkCust(id);setSel(null);setView('backup')}} gone=${()=>{setSel(null);reload()}}/>`:html`<p class="empty">${t('pick')}</p>`}</main>
    ${add&&html`<${AddCustomer} close=${()=>setAdd(false)} done=${async f=>{try{const r=await post('/api/customers',f);setAdd(false);await reload();setSel(r.id)}catch(e){toast(e.message)}}}/>`}
    ${edit&&cur&&html`<${AddCustomer} init=${cur} close=${()=>setEdit(false)} done=${async f=>{try{await api('/api/customers/'+cur.id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)});setEdit(false);await reload();toast(t('savedEdit'))}catch(e){toast(e.message)}}}/>`}
    ${cf&&html`<${ConfirmDlg} d=${cf} close=${v=>{cf.res(v);setCf(null)}}/>`}
    ${msg&&html`<div class="toast">${msg}</div>`}</div>`}
{const y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear()}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);

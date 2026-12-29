const release11=pilotLabel.split(' · ').at(-1)
let pending11=[],timer11,owner11,started11=Date.now(),last11=Date.now()
function track11(feature,outcome='ok',n=1,ms=0){
 if(!uid||!settings11().analytics)return
 if(owner11!==uid){pending11=[];owner11=uid}
 pending11.push([feature,outcome,n,Math.round(ms)])
 if(pending11.length>=45)flush11()
 else timer11??=setTimeout(flush11,1800)
}
let sending11=Promise.resolve()
function flush11(){sending11=sending11.then(send11).catch(()=>{})}
async function send11(){
 clearTimeout(timer11);timer11=null
 const data=pending11.splice(0,50);if(pending11.length)timer11=setTimeout(flush11,500)
 if(!data.length||!uid||owner11!==uid||!settings11().analytics)return
 try{
  const {error}=await db.rpc('ko11',{op:'track',payload:{version:release11,consent:'small-v1',data}})
  if(!error)localStorage['sent11:'+uid]=new Date().toISOString().slice(0,10)
 }catch{}
}
function snapshot11(){
 if(!uid||!settings11().analytics)return
 const b=books.filter(x=>!x.nook),count=f=>b.filter(f).length
 const entries={fiction:count(x=>genres989(x).length>0),print:count(x=>!['audio','ebook'].includes(x.format)),borrowed:count(x=>x.acquisition==='library'),books:b.length,shelves:rooms.length,decor:books.length-b.length,read:count(x=>x.read),audio:count(x=>x.format==='audio'),ebook:count(x=>x.format==='ebook'),owned:count(x=>copiesOf(x)>0),lean:count(x=>x.lean),rating:count(x=>+x.rating>0),isbn:count(x=>photoISBN(x.isbn)),pages:b.reduce((n,x)=>n+(x.read?+x.pages||0:0),0),storage:b.reduce((n,x)=>n+(x.cover?.length||0)+(x.back?.length||0),0)}
 for(const [key,n] of Object.entries(entries))track11(key,'count',key==='storage'?Math.round(n*.75/1024):n)
}
function visit11(){
 if(!uid||!settings11().analytics)return
 const ua=navigator.userAgent
 track11('visit');if(performance.now()<120000)track11('load','ok',1,performance.now())
 track11('device',innerWidth<600?'mobile':innerWidth<1024?'tablet':'desktop')
 track11('browser',/SamsungBrowser/.test(ua)?'samsung':/Edg/.test(ua)?'edge':/Chrome|CriOS/.test(ua)?'chrome':/Firefox|FxiOS/.test(ua)?'firefox':/Safari/.test(ua)?'safari':'other')
 track11('os',/Android/.test(ua)?'android':/iPhone|iPad/.test(ua)?'ios':/Windows/.test(ua)?'windows':/Mac/.test(ua)?'mac':'other')
 track11('currency',cur11());track11('language',en?'en':'fi');track11('unit',imperial11()?'imperial':'metric')
 snapshot11();flush11()
}
setInterval(()=>{
 if(!document.hidden&&Date.now()-last11<60000&&uid&&settings11().analytics)track11('session','ok')
},60000)
window.addEventListener('error',()=>track11('error','error'))
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush11()})
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-a]')?.dataset.a
 if(Date.now()-last11>1800000||new Date(last11).getUTCDate()!==new Date().getUTCDate())visit11()
 last11=Date.now()
 if(a&&'add edit journal inventory cvBatch cvSingle grImport stats spines covers rooms help98 feedback series scan fill97'.split(' ').includes(a))track11(a,'started')
},true)
function report11(){
 if(!uid||!pilotAdmin)return
 const owner=uid
 modal(t('Raportointi','Reports'),'<p>'+t('Valinnaisen analytiikan koosteet. Kooste voi koskea yhtä käyttäjää. Käsittele tietoja luottamuksellisesti. Puuttuva luku ei tarkoita nollaa. Aktiivisuus lasketaan käynneistä, pysyvyys ensimmäisestä osallistumisesta.','Opt-in aggregates. Totals may represent one user. Treat as confidential. Missing does not mean zero. Activity counts visits, retention starts at opt-in.')+'</p><select id="period11">'+[7,30,90].map(n=>'<option '+(n===30?'selected':'')+' value="'+n+'">'+n+t(' päivää',' days')+'</option>').join('')+'</select><select id="version11"><option value="">'+t('Kaikki versiot','All versions')+'</option><option>'+release11+'</option></select><p id="msg11" role="status"></p><div id="body11"></div><details><summary>'+t('Kuukausikulut euroina','Monthly costs in EUR')+'</summary><form id="cost11"><input required type="month" name="month" value="'+today().slice(0,7)+'"><select name="category">'+['db','storage','api','ai','mail','other'].map((k,i)=>'<option value="'+k+'">'+t(['Tietokanta','Tallennus','Rajapinnat','Tekoäly','Sähköposti','Muut'][i],k)+'</option>').join('')+'</select><label><input type="checkbox" name="estimate">'+t('Arvio','Estimate')+'</label><input required name="amount" type="number" step=".01" min="0" max="99999999" placeholder="EUR"><button>'+t('Korvaa kuukauden kulurivi','Replace monthly cost entry')+'</button></form></details>')
 const body=$('#body11'),msg=$('#msg11'),period=$('#period11'),version=$('#version11')
 let seq=0
 const call=async(op,payload)=>{
  const {data,error}=await db.rpc('ko11',{op,payload})
  if(error)throw error
  return data
 }
 async function load(){
  const current=++seq
  msg.textContent=t('Haetaan…','Loading…');body.replaceChildren()
  try{
   const args={days:+period.value,version:version.value}
   const [r,prev]=await Promise.all([call('report',args),args.days<=45?call('report',{...args,previous:'yes'}):null])
   if(!body.isConnected||current!==seq||owner!==uid)return
   for(const v of r.versions||[])if(!Array.from(version.options).some(o=>o.value===v))version.add(new Option(v,v))
   msg.textContent=t('Jakso päättyy ','Period ends ')+r.end
   const csv=[],line=(...values)=>{csv.push(values);const p=document.createElement('p');p.textContent=values.join(' · ');body.append(p)}
   const heading=name=>{const h=document.createElement('h3');h.textContent=name;body.append(h)}
   line(t('Osallistujia nyt / uusia jaksolla (kaikki versiot)','Participants now / new in period (all versions)'),r.accounts??'–',r.new??'–')
   for(const a of r.active||[])line(a.k+t(' pv aktiivisia',' day active'),a.users)
   for(const a of r.retention||[])line('D'+a.k,a.retained+'/'+a.cohort,Math.round(100*a.retained/a.cohort)+' %')
   if(r.trend?.length){heading(t('Päivittäin aktiiviset','Daily active'));for(const a of r.trend)line(a.day,a.users)}
   const labels={session:'Aktiivisia minuutteja (arvio)',fiction:'Genre tiedossa',borrowed:'Kirjastolainat',print:'Painetut',books:'Kirjat',shelves:'Hyllyt',read:'Luetut',audio:'Äänikirjat',ebook:'E-kirjat',owned:'Omat',decor:'Koristeet',lean:'Nojaavat',pages:'Luettujen kirjojen sivut',rating:'Arvioidut',storage:'Kuvadata, arvio (KiB)',visit:'Käynnit',device:'Näyttö',cover:'Kansi',spine:'Selkämys',feedback:'Palaute',language:'Kieli',currency:'Valuutta',browser:'Selain',load:'Avaus',lookup:'Kansihaku',cvBatch:'Kansien massahaku',cvSingle:'Käsihaku',journal:'Lukupäiväkirja',saved:'Tallennus',error:'Virhe',help98:'Ohjeet',unit:'Mitat',rooms:'Hyllyvalikko',grImport:'Goodreads-tuonti'}
   heading(t('Käyttö ja kokoelmat','Usage and collections'))
   line(t('Toiminto / tulos · käyttäjät · määrä · edellinen jakso · keskim. ms','Feature / outcome · users · count · previous period · avg ms'))
   for(const a of r.rows||[]){
    const old=prev?.rows?.find(x=>x.feature===a.feature&&x.outcome===a.outcome)
    line(t(labels[a.feature]||a.feature,a.feature)+' / '+a.outcome,a.users,a.uses,old?.uses??'–',a.latency||'–')
   }
   heading(t('Kulut jakson viimeiseltä kuukaudelta','Costs for last month of period'))
   for(const estimate of [false,true]){
    const rows=r.costs?.filter(c=>c.estimate===estimate)||[]
    const sum=rows.reduce((s,c)=>s+Number(c.amount),0)
    line(estimate?t('Arvio','Estimate'):t('Toteutunut','Actual'),rows.length?price11(sum,'EUR'):'–')
    for(const c of rows)line(c.category,price11(c.amount,'EUR'))
   }
   const dl=document.createElement('button');dl.textContent=t('Vie kooste CSV:nä','Export summary CSV')
   dl.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv.map(r=>r.join(';')).join('\n')],{type:'text/csv'}));a.download='Kokoaite-'+r.end+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
   body.append(dl)
  }catch{msg.textContent=t('Raportti ei ole käytettävissä. Tarkista käyttöoikeus ja SQL-päivitys.','Reports unavailable. Check access and migration.')}
 }
 period.onchange=version.onchange=load
 $('#cost11').onsubmit=async e=>{e.preventDefault();const f=e.target;try{await call('cost',{...Object.fromEntries(new FormData(f)),estimate:f.elements.estimate.checked});load()}catch{msg.textContent=t('Tallennus epäonnistui','Save failed')}}
 load()
}

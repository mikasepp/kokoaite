const currencies11='EUR USD GBP SEK NOK DKK CAD AUD NZD CHF JPY PLN'.split(' ')
const regionKey11=()=> 'ko11:'+(uid||'demo')
function settings11(){const p=JSON.parse(localStorage[regionKey11()]||'{}');return p.analytics&&!p.smallConsent?{...p,analytics:false,retry:true}:p}
const imperial11=()=>settings11().imperial
const cur11=()=>settings11().currency||'EUR'
const measure11=v=>imperial11()?(v/25.4).toLocaleString(en?'en':'fi',{maximumFractionDigits:3})+' in':v+' mm'
const rates11=()=>JSON.parse(localStorage.koRates11||'{"rates":{"EUR":1}}')
function exchange11(n,from){
 if(from===cur11())return n
 const {rates}=rates11()
 return n*rates[cur11()]/rates[from]
}
function price11(n,c){
 return Number(n).toLocaleString(en?'en-IE':'fi-FI',{style:'currency',currency:c||'EUR'})
}
function region11(){
 const pref=settings11(),key=regionKey11()
 modal(t('Alue ja analytiikka','Region and analytics'),'<form id="region11"><label>'+t('Valuutta','Currency')+'<select name="currency">'+currencies11.map(c=>'<option '+(cur11()===c?'selected':'')+'>'+c+'</option>').join('')+'</select></label><p>'+t('Alkuperäiset hinnat säilyvät. Tilastojen viitekurssit haetaan Frankfurterista tallennettaessa.','Original prices are kept. Saving fetches reference rates from Frankfurter for totals.')+'</p><label><input type="checkbox" name="imperial" '+(pref.imperial?'checked':'')+'> '+t('Tuumat ja jalat (oletus mm ja m)','Inches and feet (default mm and m)')+'</label><label><input type="checkbox" name="analytics" '+(pref.analytics?'checked':'')+'> '+t('Osallistun vapaaehtoiseen käyttöanalytiikkaan','Opt in to usage analytics')+'</label><p>'+t('Laitekohtainen valinta. Käyttökerrat, toimintojen tulokset, laiteluokka, kieli, valuutta ja kokoelman määrät yhdistetään satunnaiseen tilikohtaiseen tunnisteeseen enintään 90 päiväksi. Vain ylläpito näkee koosteet jo yhdestä osallistujasta. Pienessä ryhmässä sinut voi tunnistaa toiminnastasi. Aiempi suostumus ei riitä. Ei kuvia, hakusanoja tai kirjojen nimiä. Poista rasti ja tallenna lopettaaksesi tällä laitteella ja poistaaksesi tilin analytiikkatiedot.','Device preference. Usage, outcomes, device class, language, currency and collection counts use a random account alias for up to 90 days. Only admins see reports, starting with one participant. Your activity may identify you in a small group. Renew consent to participate. No photos, queries or titles. Uncheck and save to stop on this device and erase account metrics.')+'</p><button class="primary wide">'+t('Tallenna','Save')+'</button><p role="status"></p></form>')
 const f=$('#region11')
 f.onsubmit=async e=>{
  e.preventDefault()
  const next={smallConsent:true,currency:f.elements.currency.value,imperial:f.elements.imperial.checked,analytics:!!uid&&f.elements.analytics.checked}
  f.querySelector('button').disabled=true
  if((pref.analytics||pref.retry)&&!next.analytics){
   localStorage[key]=JSON.stringify({...pref,analytics:false,retry:true});pending11=[];await sending11
   const {error}=await db.rpc('ko11',{op:'erase'})
   if(error){f.querySelector('[role]').textContent=t('Keräys pysäytetty. Poisto epäonnistui, yritä uudelleen.','Stopped. Erasure failed, retry.');f.querySelector('button').disabled=false;return}
  }
  let failed=false
  if(next.currency!=='EUR'||rates11().date||books.some(b=>[b.paidCurrency,b.manualCurrency].some(c=>c&&c!=='EUR')))try{
   const r=await (await fetch('https://api.frankfurter.dev/v1/latest',{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7000)})).json()
   if(r.base!=='EUR'||!/^\d{4}-\d\d-\d\d$/.test(r.date)||!currencies11.slice(1).every(c=>Number.isFinite(r.rates[c])&&r.rates[c]>0))throw Error()
   localStorage.koRates11=JSON.stringify({...r,rates:{...r.rates,EUR:1}})
  }catch{failed=true}
  if(key!==regionKey11())return
  localStorage[key]=JSON.stringify(next)
  dialog.close();draw();if(next.analytics)visit11()
  if(failed)notice101(t('Kurssihaku epäonnistui. Käytetään viimeksi saatavilla olleita kursseja.','Rate lookup failed. Using cached rates where available.'))
 }
}
function units11(form,b){
 for(const [k,c] of [['manualPrice','manualCurrency'],['paid','paidCurrency']]){
  const el=form.elements[k],currency=hasPrice987(b[k])?b[c]||'EUR':cur11()
  el.parentNode.firstChild.textContent=el.parentNode.firstChild.textContent.replace('€',currency)
  const select=document.createElement('select')
  select.name=c;select.setAttribute('aria-label',t('Valuutta','Currency'))
  currencies11.forEach(x=>select.add(new Option(x,x,false,x===currency)))
  select.onchange=()=>el.parentNode.firstChild.textContent=el.parentNode.firstChild.textContent.replace(/[A-Z]{3}$/,select.value)
  el.after(select)
 }
 if(!imperial11())return
 for(const k of ['w','h','d']){
  const mm=form.elements[k],inch=mm.cloneNode()
  inch.name='inch'+k;inch.min='0.039';inch.max='23.623';inch.step='any'
  inch.value=(mm.value/25.4).toFixed(3)
  mm.parentNode.firstChild.textContent=mm.parentNode.firstChild.textContent.replace(' mm',' in')
  mm.type='hidden';mm.after(inch)
  inch.oninput=()=>{mm.value=String(Math.round(inch.value*25.4));mm.dispatchEvent(new Event('input',{bubbles:true}))}
 }
}

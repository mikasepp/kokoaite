// A draft never writes to the collection. Only the reviewed report is synced.
const invKey=()=> 'koInventory98:'+(uid||'demo')
const invName=b=>[b.placeRoom,b.placeCase,b.placeLevel].filter(Boolean).join(' · ')
const invEligible=b=>!b.wish&&!b.nook&&!b.decor&&!b.decoration&&!['audio','ebook'].includes(b.format)&&copiesOf(b)>0
const invButton=(id,label,primary=false)=>'<button type="button" class="wide '+(primary?'primary':'')+'" id="'+id+'">'+label+'</button>'
function invDraft(){
 try{return JSON.parse(localStorage.getItem(invKey()))}catch{return null}
}
function invStore(d){
 try{localStorage.setItem(invKey(),JSON.stringify(d));return true}
 catch{alert(t('Luonnosta ei voitu tallentaa tähän selaimeen.','Unable to store this draft in your browser.'));return false}
}
function inventory(){
 const draft=invDraft(),reports=rooms[0].inventories||[]
 const choices=[['',t('Kaikki hyllyt','All shelves')],...rooms.map(r=>[r.id,roomName(r)]),...Object.entries(smartShelves()).filter(([k])=>['@read','@unread','@print'].includes(k))]
 modal(t('Inventointi','Inventory'),'<p>'+t('Tarkista omat painetut kirjat. Mukana ovat myös kirjat, joiden muotoa ei ole merkitty. Keskeneräinen tarkistus säilyy tässä selaimessa.','Check owned print books, including unspecified formats. Progress stays in this browser.')+'</p>'+
 (draft?'<b>'+esc(draft.name)+' · '+esc(draft.date)+'</b>'+invButton('iResume',t('Jatka inventointia','Resume inventory'),true)+invButton('iDiscard',t('Hylkää luonnos','Discard draft')):
 '<label>'+t('Kirjahylly','Shelf')+'<select id="iScope">'+choices.map(([id,n])=>'<option value="'+esc(id)+'">'+esc(n)+'</option>').join('')+'</select></label>'+invButton('iStart','',true))+
 '<h3>'+t('Inventointihistoria','Inventory history')+'</h3><section id="iHistory"></section>')
 if(draft){
  $('#iResume').onclick=()=>invRun(draft)
  $('#iDiscard').onclick=()=>{if(confirm(t('Hylätäänkö keskeneräinen tarkistus?','Discard unfinished check?'))){localStorage.removeItem(invKey());inventory()}}
 }else{
  const scope=$('#iScope'),start=$('#iStart')
  scope.value=choices.some(([id])=>id===room)?room:''
  const items=()=>books.filter(b=>invEligible(b)&&(!scope.value||onShelf(b,scope.value)))
  scope.onchange=()=>{const n=items().reduce((s,b)=>s+Number(copiesOf(b)),0);start.textContent=t('Aloita','Start')+' · '+n;start.disabled=!n}
  scope.onchange()
  start.onclick=()=>{
   const d={date:today(),name:scope.selectedOptions[0].textContent,scope:scope.value,extra:[],rows:items().map(b=>({id:b.id,title:b.title,author:b.author,code:photoISBN(b.isbn),total:Number(copiesOf(b)),loan:b.loan?1:0,n:0}))}
   if(invStore(d))invRun(d)
  }
 }
 for(const r of reports){
  const button=document.createElement('button')
  button.className='wide';button.textContent=r.date+' · '+r.name+' · '+r.found+'/'+r.total
  button.onclick=()=>invReport(r)
  $('#iHistory').append(button)
 }
 if(!reports.length)$('#iHistory').textContent=t('Ei vielä raportteja.','No reports yet.')
}
const invLeft=r=>r.total-r.loan-r.n
function invRun(d){
 const owner=uid
 modal(t('Inventointi','Inventory'),'<div id="iPanel"><b>'+esc(d.name)+'</b><p id="iCount"></p><progress style="width:100%" id="iProgress"></progress>'+
 '<div class="row">'+invButton('iCam',t('Skannaa','Scan'))+invButton('iPhoto',t('Hyllykuva β','Shelf photo β'))+'</div><div id="iMedia"></div>'+
 '<form class="row" id="iForm"><input aria-label="ISBN" placeholder="ISBN" required><button>'+t('Kuittaa','Check')+'</button></form><p id="iMsg" role="status"></p>'+
 '<details><summary>'+t('Fyysinen sijainti (valinnainen)','Physical location (optional)')+'</summary><small>'+t('Sijainti ehdotetaan seuraaville kuitatuille kirjoille. Yksi sijainti painosta kohti.','Suggested for subsequent checks. One location per edition.')+'</small><div id="iPlace">'+['placeRoom','placeCase','placeLevel'].map((k,i)=>field(k,[t('Huone','Room'),t('Hylly','Bookcase'),t('Taso','Level')][i],d.place?.[k]||'','text','maxlength="80"')).join('')+'</div></details>'+
 invButton('iReview',t('Tarkista raportti','Review report'),true)+invButton('iPause',t('Keskeytä ja jatka myöhemmin','Pause and resume later'))+
 '<div id="iExtra"></div><input id="iFilter" type="search" placeholder="'+t('Hae nimellä tai tekijällä','Filter by title or author')+'"><label><input id="iVisual" style="width:auto" type="checkbox"> '+t('Näytä kirjahyllynä','Show as shelf')+'</label><div id="iList"></div></div>')
 const panel=$('#iPanel'),media=$('#iMedia'),msg=$('#iMsg'),list=$('#iList'),filter=$('#iFilter'),extra=$('#iExtra'),cam=$('#iCam')
 const live=()=>panel.isConnected&&dialog.open&&owner===uid
 const current=new Map(books.map(b=>[b.id,b]))
 const controls=new Map()
 const button=(label,fn)=>{const el=document.createElement('button');el.textContent=label;el.onclick=fn;return el}
 $('#iPlace').oninput=()=>{d.place=Object.fromEntries([...$('#iPlace').querySelectorAll('input')].map(e=>[e.name,e.value.trim()]));invStore(d)}
 const visual=$('#iVisual')
 visual.onchange=()=>{
  list.style.cssText=visual.checked?'display:grid;grid-template-columns:repeat(auto-fit,minmax(98px,1fr));gap:8px':''
  paint()
 }
 function paint(){
  const total=d.rows.reduce((s,r)=>s+r.total,0),left=d.rows.reduce((s,r)=>s+invLeft(r),0),loan=d.rows.reduce((s,r)=>s+r.loan,0)
  $('#iProgress').max=total;$('#iProgress').value=total-left
  $('#iCount').textContent=t('Löytyi ','Found ')+(total-left-loan)+' / '+total+' · '+t('Lainassa ','On loan ')+loan+' · '+t('Tarkistamatta ','Unchecked ')+left
  for(const [r,{row,plus,minus}] of controls){
   const b=current.get(r.id)
   row.hidden=!coverNorm([r.title,r.author,r.code].join(' ')).includes(coverNorm(filter.value))
   row.style.display=row.hidden?'none':visual.checked?'grid':'flex'
   row.style.alignContent='end'
   plus.disabled=!invLeft(r);minus.disabled=!r.n
   const caption=[invLeft(r)?'○':'✓',r.title,r.author,r.code,r.n+'/'+r.total,r.loan?t('Lainassa','On loan'):'',invName(r.place||b||{})].filter(Boolean).join(' · ')
   if(visual.checked&&b){
    if(!plus.querySelector('.book')){
     const wrap=document.createElement('div')
     wrap.innerHTML=book(b,Math.min(68/b.w,100/b.h),false)
     const face=document.createElement('span')
     face.className='book';face.style.cssText=wrap.firstChild.style.cssText+';display:block;margin:0 auto 6px'
     face.append(...wrap.firstChild.childNodes)
     plus.replaceChildren(face,document.createElement('span'))
    }
    plus.lastChild.textContent=caption
   }else if(plus.textContent!==caption||plus.children.length)plus.textContent=caption
   plus.className=invLeft(r)?'':r.loan?'':'on'
   plus.style.cssText='flex:1;text-align:left;overflow-wrap:anywhere;min-width:0;'+(visual.checked?'font-size:12px;padding:6px;text-align:center;':'')+(r.loan?'border-color:#518ec2':invLeft(r)?'border-left:4px solid #c39633':'')
  }
  extra.replaceChildren()
  for(const x of d.extra){
   const el=button('× '+x.code+' · '+x.reason,()=>{d.extra.splice(d.extra.indexOf(x),1);invStore(d);paint()})
   el.className='wide';extra.append(el)
  }
 }
 function change(r,delta){
  if(!live()||delta>0&&!invLeft(r)||delta<0&&!r.n)return
  r.n+=delta
  if(delta>0&&invName(d.place||{}))r.place={...d.place}
  if(!r.n)delete r.place
  msg.textContent=(delta>0?'✓ ':'↶ ')+r.title+' · '+r.n+'/'+r.total
  invStore(d);paint()
 }
 for(const r of d.rows){
  const row=document.createElement('div'),plus=button('',()=>change(r,1)),minus=button('−',()=>change(r,-1))
  minus.setAttribute('aria-label',t('Peru kuittaus ','Undo ')+r.title)
  row.className='row';row.style.margin='6px 0';minus.style.minWidth='42px'
  row.append(plus,minus);list.append(row);controls.set(r,{row,plus,minus})
 }
 filter.oninput=paint
 function check(raw){
  if(!live())return
  const code=photoISBN(raw)
  if(!code){msg.textContent=t('Tarkista ISBN.','Check ISBN.');return}
  const matches=d.rows.filter(r=>r.code===code),r=matches.find(invLeft)
  if(r){change(r,1);return}
  const existing=books.find(b=>photoISBN(b.isbn)===code)
  const reason=matches.length?t('Jo kuitattu tai lainassa','Checked or on loan'):existing?t('Muu hylly tai omistus','Outside scope'):t('Uusi ISBN','New ISBN')
  msg.textContent=code+' · '+reason
  if(!d.extra.some(x=>x.code===code)){
   const record=()=>{if(!live()||d.extra.some(x=>x.code===code))return;d.extra.push({code,reason});invStore(d);paint();msg.textContent=reason+' · '+code}
   if(matches.length)msg.append(button(t('Merkitse ylimääräiseksi','Record extra'),record))
   else record()
  }
 }
 $('#iForm').onsubmit=e=>{e.preventDefault();const input=e.target.querySelector('input');check(input.value);input.value=''}
 function shutdown(){stop();media.replaceChildren();cam.textContent=t('Skannaa','Scan')}
 cam.onclick=()=>{
  const running=media.querySelector('video');shutdown()
  if(running)return
  cam.textContent=t('Sulje kamera','Stop camera')
  media.innerHTML='<video playsinline muted style="width:100%;max-height:200px"></video><small></small>'
  const v=media.firstChild
  let last=''
  scan(v,code=>{if(v.isConnected&&live()&&code!==last){last=code;check(code)}},media.lastChild)
 }
 $('#iPhoto').onclick=()=>{shutdown();invPhoto(media,d.rows,r=>change(r,1))}
 $('#iPause').onclick=()=>{if(invStore(d))inventory()}
 $('#iReview').onclick=()=>invReport(d,true)
 paint()
}
function invReport(d,review=false){
 const total=d.rows.reduce((s,r)=>s+r.total,0),found=d.rows.reduce((s,r)=>s+r.n,0),loan=d.rows.reduce((s,r)=>s+r.loan,0)
 const missing=total-found-loan
 const section=(title,rows,n)=>'<details '+(n&&title===t('Puuttuu','Missing')?'open':'')+'><summary style="padding:10px 0;font-weight:bold">'+title+' · '+n+'</summary>'+rows.map(s=>'<p>'+esc(s)+'</p>').join('')+'</details>'
 const lines=f=>d.rows.filter(f).map(r=>r.title+' × '+f(r))
 const places=d.rows.filter(r=>r.place&&r.n)
 modal(t('Inventointiraportti','Inventory report'),'<p>'+esc(d.name)+' · '+esc(d.date)+' · '+total+'</p>'+
 section(t('Löytyi','Found'),lines(r=>r.n),found)+section(t('Lainassa','On loan'),lines(r=>r.loan),loan)+section(t('Puuttuu','Missing'),lines(invLeft),missing)+
 section(t('Muut havainnot','Other scans'),d.extra.map(x=>x.code+' · '+x.reason),d.extra.length)+
 section(t('Sijainnit','Locations'),places.map(r=>r.title+' · '+invName(r.place)),places.length)+
 (review?'<p>'+t('Kuittaamattomat näkyvät puuttuvina. Kirjoja ei poisteta.','Unchecked copies are marked missing. No books will be removed.')+'</p>'+
 (places.length?'<label><input id="iLocations" type="checkbox" style="width:auto"> '+t('Päivitä yllä näkyvät sijainnit kirjoihin','Apply the locations above to books')+'</label>':'')+invButton('iFinish',t('Tallenna raportti','Save report'),true):'')+
 invButton('iBack',review?t('Jatka tarkistusta','Continue checking'):t('Takaisin','Back'))+'<div id="iNew"></div>')
 $('#iBack').onclick=()=>review?invRun(d):inventory()
 for(const x of d.extra){
  const el=document.createElement('button');el.className='wide';el.textContent=t('Hae ja lisää · ','Search and add · ')+x.code
  el.onclick=()=>{add();$('#lookup input').value=x.code;lookup(x.code)}
  $('#iNew').append(el)
 }
 if(review)$('#iFinish').onclick=async e=>{
  if(JSON.stringify(invDraft())!==JSON.stringify(d))return alert(t('Luonnos muuttui. Avaa inventointi uudelleen.','Draft changed. Reopen inventory.'))
  const update=$('#iLocations')?.checked
  const patches=new Map(places.map(r=>[r.id,r]))
  const next=update?books.map(b=>{
   const r=patches.get(b.id)
   return r&&r.title===b.title&&photoISBN(b.isbn)===r.code?{...b,...Object.fromEntries(Object.entries(r.place).filter(([,v])=>v))}:b
  }):books
  const report={date:today(),name:d.name,total,found,extra:d.extra,rows:d.rows.map(({title,n,total,loan,place})=>({title,n,total,loan,place}))}
  const set=rooms.map((r,i)=>i?r:{...r,inventories:[report,...(r.inventories||[])]})
  e.target.disabled=true
  if(await save(next,page,set)){localStorage.removeItem(invKey());invReport(report)}
  else e.target.disabled=false
 }
}
async function invReadPhoto(file,live,paragraph=false){
 if(!window.Tesseract)await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js')
 if(!live())return ''
 const image=await createImageBitmap(file)
 let worker
 try{
  worker=await Tesseract.createWorker('fin+eng',1,{corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1'})
  await worker.setParameters({tessedit_pageseg_mode:paragraph==='crop'?'6':paragraph?'3':'11'})
  const canvas=document.createElement('canvas'),scale=Math.min(1,2200/Math.max(image.width,image.height))
  const w=Math.max(1,Math.round(image.width*scale)),h=Math.max(1,Math.round(image.height*scale))
  let text=''
  for(const angle of (paragraph?[0]:[0,1,-1])){
   if(!live())break
   canvas.width=angle?h:w;canvas.height=angle?w:h
   const ctx=canvas.getContext('2d')
   ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(angle*Math.PI/2)
   ctx.drawImage(image,-w/2,-h/2,w,h)
   const data=(await worker.recognize(canvas)).data
   if(paragraph){
    const all=data.text?.trim()||data.lines?.map(l=>l.text).join('\n').trim()||''
    if(!live()||paragraph==='crop'||all.length>=120)return all
    await worker.setParameters({tessedit_pageseg_mode:'11'})
    const alt=(await worker.recognize(canvas)).data.text?.trim()||''
    return alt.replace(/[^\p{L}]/gu,'').length>all.replace(/[^\p{L}]/gu,'').length?alt:all
   }
   text+=' '+data.text
  }
  return text
 }finally{image.close();await worker?.terminate()}
}
function invPhoto(media,rows,accept){
 media.innerHTML='<p>'+t('Kuvaa pieni ryhmä selkämyksiä hyvässä valossa. Tekstintunnistus toimii laitteellasi. Selain lataa tunnistusohjelman ja kielimallit jsDelivristä. Tarkista ehdotukset.','Photograph a small group of well-lit spines. Recognition runs locally with software and models loaded from jsDelivr. Check each suggestion.')+'</p><input type="file" accept="image/*"><p role="status"></p><div></div>'
 const input=media.querySelector('input'),status=input.nextElementSibling,out=status.nextElementSibling
 const live=()=>dialog.open&&input.isConnected
 input.onchange=async()=>{
  if(!input.files.length)return
  input.disabled=true;out.replaceChildren()
  status.textContent=t('Tunnistetaan tekstiä…','Recognizing text…')
  try{
   const text=await invReadPhoto(input.files[0],live)
   if(!live())return
   const words=' '+normSeries(text)+' '
   for(const r of rows){
    const title=normSeries(r.title)
    if(!invLeft(r)||title.length<4||!words.includes(' '+title+' '))continue
    const el=document.createElement('button')
    el.className='wide';el.textContent='✓ '+r.title+' · '+(r.author||r.code)
    el.onclick=()=>{accept(r);el.remove()}
    out.append(el)
   }
   status.textContent=out.children.length?t('Napauta vain kuvassa näkyviä kirjoja.','Tap only books visible in the photo.'):t('Ei osumia. Kokeile lähempää tai kuittaa käsin.','No matches. Try a closer photo or check manually.')
  }catch{status.textContent=t('Tunnistus epäonnistui. Kokeile JPEG-kuvaa tai kuittaa käsin.','Recognition failed. Try a JPEG or check manually.')}
  finally{input.disabled=false;input.value=''}
 }
}

let thumbTimer12,thumbRun12=0
function queue12(){
 clearTimeout(thumbTimer12)
 thumbTimer12=setTimeout(sync12,800)
}
async function sync12(){
 clearTimeout(thumbTimer12)
 if(!uid)return
 const owner=uid,rev=version,run=++thumbRun12
 const live=()=>uid===owner&&version===rev&&run===thumbRun12
 function status(fi,eng){const el=$('#sync12');if(el&&live())el.textContent=t(fi,eng)}
 async function send(uploads=[]){
  if(!live())throw Error()
  const {data,error}=await db.rpc('ko_thumbnails',{rev,uploads})
  if(error||!live()||!Array.isArray(data))throw Error()
  return data
 }
 try{
  status('Päivitetään kuvia…','Updating photos…')
  let jobs=await send()
  const byId=new Map(books.map(b=>[String(b.id),b]))
  for(let pass=0;jobs.length&&pass<2;pass++){
  if(pass)await new Promise(r=>setTimeout(r,600))
  for(let i=0;i<jobs.length;i+=10){
   const el=$('#sync12')
   if(el&&live()){
    el.textContent=(pass?t('Uudelleenyritys','Retry'):t('Pienoiskuvat','Thumbnails'))+' · '+i+' / '+jobs.length
    const bar=document.createElement('progress');bar.max=jobs.length;bar.value=i;el.append(bar)
   }
   const batch=[]
   for(const {bid,face} of jobs.slice(i,i+10)){
    const book=byId.get(bid)
    if(!live()||!book||!['cover','back'].includes(face))continue
    if(!book[face]&&book[face+'Path']){
     const temp={[face+'Path']:book[face+'Path']}
     await restoreImages([temp])
     if(live()&&temp[face])book[face]=temp[face]
    }
    const src=book[face]
    if(!live())return
    if(!['cover','back'].includes(face)||!src?.startsWith('data:image/'))continue
    try{
     const img=new Image();img.src=src;await img.decode()
     const c=document.createElement('canvas'),s=Math.min(1,300/img.width,460/img.height)
     c.width=Math.max(1,img.width*s);c.height=Math.max(1,img.height*s)
     c.getContext('2d').drawImage(img,0,0,c.width,c.height)
     for(const quality of [.78,.56,.35]){
      const jpeg=c.toDataURL('image/jpeg',quality).split(',')[1]
      if(jpeg.startsWith("/9j/")&&jpeg.length<=65536){batch.push({bid,face,jpeg});break}
     }
    }catch{}
   }
   if(batch.length)try{await send(batch)}catch{if(!live())return}
  }
  jobs=await send()
  }
  if(jobs.length){
   const names=jobs.map(x=>(byId.get(x.bid)?.title||x.bid)+' · '+(x.face==='back'?t('selkämys','spine'):t('kansi','cover'))).join(', ')
   status('Lähetys epäonnistui – '+names,'Upload failed – '+names)
  }else status('Omien pienoiskuvien lähetysjono on tyhjä. Verkkokannet tarkistetaan esikatselussa.','No pending thumbnails. Preview checks online covers.')
  if(live())$('#viewer101')?.refresh13?.()
 }catch{status('Kuvien päivitys kesken. Tarkista yhteys ja kuvien lataus ja yritä uudelleen.','Photos incomplete. Check your connection and image downloads and retry.')}
}
async function inbox12(action_name='count',ids=null){
 const owner=uid
 if(!owner)return
 const {data,error}=await db.rpc('ko_inbox',{action_name,ids})
 if(error||uid!==owner)throw Error()
 return data
}
async function bell12(){
 if(!uid||document.hidden)return
 const mast=$('.mast')
 if(!mast)return
 try{
  const n=await inbox12()
  if(!Number.isInteger(n)||!mast.isConnected)return
  const b=mast.querySelector('#bell12')||document.createElement('button')
  b.id='bell12';b.style.cssText='position:absolute;left:0;z-index:6;display:flex;padding:5px;font-size:13px'
  b.textContent='🔔'+(n||'');b.setAttribute('aria-label',t('Ilmoitukset','Notifications')+' '+n)
  b.onclick=()=>{modal(t('Ilmoitukset','Notifications'),'<section id="inbox12"></section>');messages12()}
  if(!b.isConnected)mast.prepend(b)
 }catch{}
}
async function messages12(ids){
 const root=$('#inbox12')
 if(!root)return
 try{
  const items=await inbox12(ids?'read':'list',ids)
  if(!root.isConnected)return
  root.replaceChildren()
  const unread=items.filter(x=>!x.seen).map(x=>x.id)
  if(!items.length)root.textContent=t('Ei ilmoituksia.','No notifications.')
  if(unread.length)control101(root,t('Merkitse kaikki luetuiksi','Mark all read'),()=>messages12(unread))
  for(const x of items)control101(root,x.handle+' · '+(x.event==='request'?t('Kaveripyyntö','Friend request'):t('Hyväksyi pyyntösi','Accepted your request'))+' · '+new Date(x.at).toLocaleDateString(en?'en':'fi'),async()=>{
   if(!x.seen)await inbox12('read',[x.id])
   if(root.isConnected){bell12();social10('friends')}
  },!x.seen)
  bell12()
 }catch{root.textContent=error101()}
}
setInterval(bell12,60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bell12()})
async function loadCards12(cards,args,op,side,live){
 let pending=cards
 for(let pass=0;pass<2&&pending.length&&live();pass++){
 const retry=[]
 if(pass)await new Promise(r=>setTimeout(r,500))
 for(let i=0;i<pending.length&&live();i+=12){
  const batch=pending.slice(i,i+12)
  const data=await share101(op,{...args,tokens:batch.map(x=>x.token)}).catch(()=>({}))
  if(!live())return
  for(const entry of batch){
   const {token,card}=entry
   const jpeg=data[token]
   if(!/^\/9j\/[a-z0-9+/]+=*$/i.test(jpeg)){retry.push(entry);continue}
   const img=new Image();img.src="data:image/jpeg;base64,"+jpeg
   try{await img.decode()}catch{retry.push(entry);continue}
   if(!live())return
   card.querySelectorAll('img,.face,.back').forEach(x=>x.remove())
   card.style.backgroundImage='url(data:image/jpeg;base64,'+jpeg+')'
   card.style.backgroundSize=side?'100% 100%':'contain'
   card.style.backgroundRepeat='no-repeat';card.style.backgroundPosition='center'
  }
 }
 pending=retry
 }
 return pending
}
function seriesSizes12(origin,list){
 modal(t('Yhtenäistä mitat','Match dimensions'),'<section id="sizes12"></section>')
 const root=$('#sizes12'),source=document.createElement('select')
 root.append(t('Kopioi mitat kirjasta','Copy dimensions from'),source)
 for(const b of list)source.add(new Option(b.title+' · '+b.w+' × '+b.h+' mm',b.id,false,b.id===origin.id))
 const h=check101(root,t('Korkeus','Height'),true),w=check101(root,t('Leveys','Width'),false)
 root.append(t('Valitse kohteet. Paksuus säilyy.','Select targets. Thickness stays unchanged.'))
 const targets=list.map(b=>[b,check101(root,b.title+' · '+b.w+' × '+b.h+' × '+b.d+' mm',false)])
 source.onchange=()=>targets.forEach(([b,x])=>{if(x.disabled=String(b.id)===source.value)x.checked=false})
 source.onchange()
 control101(root,t('Tallenna','Save'),async()=>{
  const base=list[source.selectedIndex],dest=new Set(targets.filter(([,x])=>x.checked).map(([b])=>b))
  if(!dest.size||!h.checked&&!w.checked)return notice101(t('Valitse mitta ja kohdekirja.','Select a dimension and target.'))
  if(!await confirm101(t('Korvataanko valitut mitat?','Replace selected measurements?')))return
  await save(books.map(b=>{
   if(!dest.has(b))return b
   const next={...b,sizeSource:'manual',measurements:{...b.measurements},sources:{...b.sources}}
   for(const k of [...(h.checked?['h']:[]),...(w.checked?['w']:[])]){
    next[k]=+base[k];next.measurements[k]={value:+base[k],source:t('Käsin','Manual')};delete next.sources[k]
   }
   return next
  }))
 },true)
}
function flow12(s){
 return s.trim().replace(/\r\n?/g,'\n').split(/\n\s*\n/).map(p=>p.replace(/(\p{Ll})[-\u00ad][ \t]*\n[ \t]*(?!ja\b|tai\b|or\b|and\b)(?=\p{Ll})/gu,(m,c,i)=>/[aeiouyäö]/i.test(c)&&p[i+m.length]===c?c+'-':c).replace(/[ \t]*\n[ \t]*/g,' ')).join('\n\n')
}
async function scan(video,onCode,message){
 stop()
 const el=message||$('section')
 if(!video)el.innerHTML='<video playsinline muted></video>'
 const v=video||el.querySelector('video'),ui=document.createElement('div'),status=document.createElement('small')
 const frameBox=document.createElement('div')
 frameBox.style.cssText='position:relative;overflow:hidden'
 v.before(frameBox);frameBox.append(v)
 const guide=document.createElement('div')
 guide.style.cssText='position:absolute;inset:30% 6%;border:1px solid #ffffffab;border-radius:8px;pointer-events:none'
 frameBox.append(guide)
 frameBox.after(ui);ui.append(status);status.style.display='block';status.role='status'
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
 let detector,zx,seq=0,timer,last='',at=0,zoom=1,frame=0
 const session=reader={stop(){seq++;clearTimeout(timer);v.srcObject=null;v.onclick=null;v.style.transform='';v.style.clipPath='';frameBox.replaceWith(v);ui.remove()}}
 const live=()=>reader===session&&dialog.open&&ui.isConnected
 try{detector=new BarcodeDetector({formats:['ean_13']})}catch{}
 const library=(window.ZXingBrowser?Promise.resolve():loadScript('https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js')).then(()=>{
  zx=new ZXingBrowser.BrowserMultiFormatReader(new Map([[2,[7]]]))
 }).catch(()=>{if(!detector&&live())status.textContent=t('Lukija ei latautunut. Syötä ISBN.','Reader unavailable. Enter ISBN.')})
 async function decode(src,w,h,crop,mag){
  if(!w||!h)return
  const sw=w/mag,sh=Math.min(h/mag,crop?sw*.48:h),scale=Math.min(1,1750/sw)
  canvas.width=sw*scale;canvas.height=sh*scale
  ctx.drawImage(src,(w-sw)/2,(h-sh)/2,sw,sh,0,0,canvas.width,canvas.height)
  let code
  if(detector)try{code=(await detector.detect(canvas)).map(x=>photoISBN(x.rawValue)).find(Boolean)}catch{detector=null}
  if(!code&&zx)try{code=photoISBN(zx.decodeFromCanvas(canvas).getText())}catch{}
  return code
 }
 function take(code){
  if(!live()||!code||last===code&&Date.now()-at<1600)return
  last=code;at=Date.now();track11('scan');navigator.vibrate?.(40)
  if(onCode)onCode(code)
  else{$('#lookup input').value=code;lookup(code)}
 }
 const file=document.createElement('input')
 file.type='file';file.accept='image/*';file.hidden=true;ui.append(file)
 control101(ui,t('Lue viivakoodi kuvasta','Scan from image'),()=>file.click())
 let reading=false
 file.onchange=async()=>{
  const f=file.files[0];file.value='';if(!f)return
  reading=true
  const img=new Image(),url=URL.createObjectURL(f)
  try{
   img.src=url;await img.decode();await library
   const code=await decode(img,img.width,img.height,false,1)
   if(!code)throw Error()
   take(code)
  }catch{status.textContent=t('Viivakoodia ei löytynyt.','No barcode found.')}
  finally{URL.revokeObjectURL(url);reading=false}
 }
 const controls=document.createElement('div'),cams=document.createElement('select')
 controls.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:8px 0';status.after(controls)
 async function start(id){
  const n=++seq
  clearTimeout(timer);stream?.getTracks().forEach(x=>x.stop());controls.replaceChildren()
  zoom=1;v.style.transform='';v.hidden=false;v.style.clipPath=''
  try{
   const acquired=await navigator.mediaDevices.getUserMedia({video:{...(id?{deviceId:{exact:id}}:{facingMode:{ideal:'environment'}}),width:{ideal:1920},height:{ideal:1080}}})
   if(!live()||seq!==n){acquired.getTracks().forEach(x=>x.stop());return}
   stream=acquired;v.srcObject=stream;v.muted=true;v.playsInline=true;await v.play()
   if(!live()||seq!==n)return
   const track=acquired.getVideoTracks()[0],cap=track.getCapabilities?.()||{}
   const set=async a=>{try{await track.applyConstraints({advanced:[a]})}catch{}}
   const focus=()=>cap.focusMode?.includes('continuous')?set({focusMode:'continuous'}):null
   focus();v.onclick=async()=>{if(cap.focusMode?.includes('single-shot'))await set({focusMode:'single-shot'});focus()}
   status.textContent=t('Pidä koko viivakoodi kuvan keskellä.','Centre the entire barcode.')
   function button(label,fn){const b=control101(controls,label,fn);b.className='';b.style.flex='1';return b}
   v.style.clipPath='inset(0)'
   for(const z of [1,2,3])button(z+'×',async()=>{
    if(cap.zoom)await set({zoom:Math.min(cap.zoom.max,Math.max(cap.zoom.min,z))})
    zoom=Math.max(1,z/(track.getSettings().zoom||1))
    v.style.transform='scale('+zoom+')';v.style.clipPath='inset('+(50-50/zoom)+'%)'
   })
   if(cap.torch)button(t('Valo','Light'),()=>set({torch:!track.getSettings().torch}))
   navigator.mediaDevices.enumerateDevices().then(devices=>{
    const list=devices.filter(x=>x.kind==='videoinput')
    if(!live()||n!==seq||list.length<2)return
    cams.replaceChildren();list.forEach((x,i)=>cams.add(new Option(x.label||t('Kamera ','Camera ')+(i+1),x.deviceId)))
    cams.value=track.getSettings().deviceId;cams.onchange=()=>start(cams.value);controls.append(cams)
   }).catch(()=>{})
   async function tick(){
    if(!live()||n!==seq)return
    if(!reading&&!document.hidden&&v.readyState>=2){
     try{const code=await decode(v,v.videoWidth,v.videoHeight,++frame%4!==0,zoom);if(n===seq&&!reading)take(code)}catch{}
    }
    if(live()&&n===seq)timer=setTimeout(tick,130)
   }
   tick()
  }catch{
   if(!live()||n!==seq)return
   stream?.getTracks().forEach(x=>x.stop());v.hidden=true
   status.textContent=t('Kamera ei käynnistynyt. Valitse kuva tai syötä ISBN.','Camera unavailable. Select a photo or enter ISBN.')
  }
 }
 await start()
}
async function spineRatio12(b){
 if(!auto97(b)||b.measurements?.d||b.undo993?.back||b.imageRatio993?.back||b.sources?.back||!b.back?.startsWith('data:image/'))return
 try{
  const image=new Image();image.src=b.back;await image.decode()
  const ratio=image.width/image.height
  if(ratio>=.015&&ratio<=.55&&ratio*b.h<=140){
   b.imageRatio993={...b.imageRatio993,back:ratio}
   b.d=Math.round(b.h*ratio)
  }
 }catch{}
}
function checkSpine12(b){
 const root=dialog.querySelector('.details')
 if(!root||!b.back||!b.h||!b.d)return
 const img=new Image()
 img.onload=()=>{
  if(root.isConnected&&Math.abs(img.width/img.height*b.h/b.d-1)>.15){
   const note=document.createElement('p')
   note.textContent=t('Selkämyskuvan mittasuhde poikkeaa kirjan mitoista. Tarkista korkeus, paksuus ja kuvan rajaus kohdasta Muokkaa.','Spine proportions differ from book dimensions. Check height, thickness and cropping in Edit.')
   root.append(note)
  }
 }
 img.src=b.back
}

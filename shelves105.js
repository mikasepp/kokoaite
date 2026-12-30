// Display order is separate from the storage order: rooms[0] owns library settings.
const palette105=['#204c40','#7d4537','#35546c','#674859','#795c29','#505b36']
const photo105=v=>typeof v==='string'&&v.length<35000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v)
function shelfList105(){
 const list=[...rooms.map(r=>({id:r.id,label:roomName(r),r})),...Object.entries(smartShelves()).map(([id,label])=>({id,label}))]
 const prefs=rooms[0].shelves105||{}
 const ranks=new Map((prefs.order||[]).map((id,i)=>[id,i]))
 const pins=new Set(prefs.pins||[]),hidden=new Set(hiddenShelves())
 for(const x of list){x.pin=pins.has(x.id);x.hidden=hidden.has(x.id)}
 return list.sort((a,b)=>(ranks.get(a.id)??Infinity)-(ranks.get(b.id)??Infinity))
}
function snapshot105(){
 const index=new Map()
 for(const b of books992()){
  for(const id of new Set([roomOf(b),...(b.shelfIds||[])])){
   if(!index.has(id))index.set(id,[])
   index.get(id).push(b)
  }
 }
 return id=>id.startsWith('@')?books992().filter(b=>onShelf(b,id)):index.get(id)||[]
}
function shelfArt105(el,r,items){
 const art=document.createElement('span')
 art.className='art105'
 art.style.backgroundColor=palette105.includes(r?.accent105)?r.accent105:palette105[0]
 art.setAttribute('aria-hidden','true')
 const chosen=items.find(b=>b.id===r?.book105)
 const covers=photo105(r?.picture105)?[{cover:r.picture105}]:chosen?[chosen]:[...items.filter(b=>b.cover||b.coverUrl).slice(0,3)]
 if(!covers.length)covers.push(...items.slice(0,3))
 if(!covers.length)art.innerHTML=svg104('library')
 for(const b of covers){
  const spine=document.createElement('span')
  spine.textContent=Array.from(b.title||'')[0]||''
  if(Number.isInteger(b.art)&&b.art>=0&&b.art<=11){
   spine.textContent=''
   spine.style.backgroundImage='url(art.webp)'
   spine.style.backgroundSize='400% 300%'
   spine.style.backgroundPosition=b.art%4*100/3+'% '+Math.floor(b.art/4)*50+'%'
  }
  if(/^#[a-f0-9]{6}$/i.test(b.color))spine.style.backgroundColor=b.color
  const src=b.cover||b.coverUrl
  if(src&&(/^data:image\/(jpeg|webp|png);base64,/.test(src)||onlineCover(src))){
   const img=new Image();img.loading='lazy';img.alt='';img.referrerPolicy='no-referrer'
   img.onerror=()=>img.remove();img.src=src;spine.append(img)
  }
  art.append(spine)
 }
 el.append(art)
}
function shelves105(admin=false){
 const all=t('Kaikki hyllyt','All shelves'),entries=shelfList105(),members=snapshot105()
 modal(admin?t('Hallitse hyllyjä','Manage shelves'):t('Valitse hylly','Choose shelf'),
 '<section id="s105"><div class="top105"></div><input type="search" aria-label="'+t('Hae hyllyä','Search shelves')+'" placeholder="'+t('Hae hyllyä','Search shelves')+'"><div class="cards105"></div></section>')
 const root=$('#s105'),top=root.firstChild,q=root.querySelector('input'),body=root.lastChild
 function add(){
  return newShelf105()
 }
 if(!admin)button104(top,all,()=>selectRoom(''),room?'':'primary','library')
 button104(top,t('Uusi hylly','New shelf'),add,admin?'primary':'','book')
 button104(top,t('Uusi älyhylly','New smart shelf'),()=>smartEditor51(),'','filter')
 if(admin)button104(top,t('Järjestä ja kiinnitä','Order and pin'),organize105,'','filter')
 else button104(top,t('Hallitse hyllyjä','Manage shelves'),()=>shelves105(true),'','filter')
 function card(node,x){
  const items=members(x.id),read=items.filter(b=>stateOf(b)==='read').length
  const wrap=document.createElement('article')
  const go=document.createElement('button');go.type='button';go.className='open105'
  if(room===x.id)go.setAttribute('aria-current','true')
  shelfArt105(go,x.r,items)
  const info=document.createElement('span')
  info.innerHTML='<strong>'+esc(x.label)+'</strong>'+(x.r?.note105?'<small>'+esc(x.r.note105)+'</small>':'')+'<small>'+items.length+(items.length===1?t(' kirja',' book'):t(' kirjaa',' books'))+' · '+t('Luettu ','Read ')+read+(x.hidden?t(' · Piilotettu',' · Hidden'):'')+'</small><progress aria-label="'+t('Luettu','Read')+'" value="'+read+'" max="'+Math.max(items.length,1)+'"></progress>'
  go.append(info);go.onclick=()=>x.hidden?organize105():selectRoom(x.id)
  wrap.append(go)
  if(admin&&x.r)button104(wrap,t('Muokkaa','Edit'),()=>manage(x.id),'edit105')
  if(admin&&smartId51(x.id))button104(wrap,t('Muokkaa','Edit'),()=>smartEditor51(x.id),'edit105')
  node.append(wrap)
 }
 function render(){
  const query=norm104(q.value)
  const shown=entries.filter(x=>(admin||!x.hidden)&&(!query||norm104(x.label+' '+(x.r?.note105||'')).includes(query)))
  body.replaceChildren()
  if(!shown.length){body.textContent=t('Ei näkyviä hyllyjä','No visible shelves');return}
  if(query){for(const x of shown)card(body,x);return}
  const pins=shown.filter(x=>x.pin&&!x.hidden)
  if(pins.length){
   const h=document.createElement('h3');h.textContent=t('Kiinnitetyt','Pinned');body.append(h)
   for(const x of pins)card(body,x)
  }
  function section(title,list,open){
   if(!list.length)return
   const d=document.createElement('details'),head=document.createElement('summary')
   head.textContent=title+' · '+list.length;d.append(head);body.append(d)
   const fill=()=>{if(d.open&&d.childElementCount===1)for(const x of list)card(d,x)}
   d.ontoggle=fill;d.open=open;fill()
  }
  const rest=shown.filter(x=>!x.pin||x.hidden)
  section(t('Omat hyllyt','My shelves'),rest.filter(x=>x.r),rest.filter(x=>x.r).length<=(admin?8:3)&&(admin||!pins.length))
  section(t('Omat älyhyllyt','My smart shelves'),rest.filter(x=>smartId51(x.id)),admin)
  section(t('Älykkäät hyllyt','Smart shelves'),rest.filter(x=>!x.r&&!smartId51(x.id)),false)
 }
 if(uid&&admin)button104(root,t('Hyllyjen jakaminen','Shelf sharing'),sharing101,'wide')
 root.refresh51=render;q.oninput=render;render();updateScores51()
}
async function newShelf105(){
 const owner=uid,base=rooms
 const name=(await input101(t('Uuden hyllyn nimi','New shelf name')))?.trim().slice(0,45)
 if(!name||owner!==uid||base!==rooms)return
 const id=crypto.randomUUID()
 if(await save(books,'home',[...rooms,{id,name}])){
  selectRoom(id)
  if(books992().some(b=>!b.wish))picker985()
  else manage(id)
 }
}
function organize105(){
 const list=shelfList105()
 modal(t('Järjestä ja kiinnitä','Order and pin'),'<form id="order105"><p>'+t('Siirrä hyllyjä nuolilla. Kiinnitetyt näkyvät ensimmäisinä. Piilottaminen ei poista kirjoja.','Move shelves with the arrows. Pinned shelves appear first. Hiding keeps your books.')+'</p><div></div><button class="wide primary">'+t('Tallenna','Save')+'</button></form>')
 const form=$('#order105'),body=form.querySelector('div')
 function render(){
  body.replaceChildren()
  for(const [i,x] of list.entries()){
   const row=document.createElement('div')
   const title=document.createElement('strong');title.textContent=x.label
   row.append(title);body.append(row)
   for(const dir of [-1,1]){
    const label=(dir<0?t('Siirrä ylös','Move up'):t('Siirrä alas','Move down'))+' · '+x.label
    const btn=button104(row,label,()=>{const j=i+dir;list[i]=list[j];list[j]=x;dirty985=true;render();body.children[j].querySelectorAll('button')[dir===1?1:0].focus()},'step105')
    btn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(dir<0?'M5 15l7-7 7 7':'M5 9l7 7 7-7')+'"/></svg>'
    btn.disabled=!list[i+dir]
   }
   const opts=document.createElement('div');row.append(opts)
   const pin=check101(opts,t('Kiinnitä','Pin'),x.pin&&!x.hidden),show=check101(opts,t('Näytä','Show'),!x.hidden)
   pin.onchange=()=>{x.pin=pin.checked;if(x.pin){show.checked=true;x.hidden=false}}
   show.onchange=()=>{x.hidden=!show.checked;if(x.hidden)pin.checked=x.pin=false}
  }
 }
 render()
 form.onsubmit=async e=>{
  e.preventDefault()
  const shelves105={order:list.map(x=>x.id),pins:list.filter(x=>x.pin&&!x.hidden).map(x=>x.id)}
  const hiddenShelves=list.filter(x=>x.hidden).map(x=>x.id)
  await save(books,page,rooms.map((r,i)=>i?r:{...r,shelves105,hiddenShelves}))
 }
}
function membership105(b){
 const owner=uid,base=books,set=rooms.slice(),existing=rooms
 const extras=new Set((b.shelfIds||[]).filter(id=>id!==roomOf(b)))
 modal(t('Kirjan hyllyt','Book shelves'),'<form id="member105"><strong>'+esc(b.title)+'</strong><label>'+t('Päähylly','Primary shelf')+'<select id="targetRoom">'+roomOpts(roomOf(b))+'</select></label><p>'+t('Lisähyllyt eivät muuta kirjan sijaintia tai kappalemäärää.','Additional shelves keep the location and copy count unchanged.')+'</p><div id="checks105"></div><button type="button" class="wide" id="create105">'+t('Uusi hylly','New shelf')+'</button><details><summary>'+t('Automaattiset hyllyt','Automatic shelves')+'</summary><p>'+esc(Object.entries(smartShelves()).filter(([id])=>onShelf(b,id)).map(([,label])=>label).join(' · ')||t('Ei osumia','No matches'))+'</p></details><button class="wide primary">'+t('Tallenna','Save')+'</button></form>')
 const form=$('#member105'),target=$('#targetRoom'),list=$('#checks105')
 const search=document.createElement('input')
 search.type='search';search.placeholder=t('Hae lisähyllyä','Find additional shelf')
 search.setAttribute('aria-label',search.placeholder);list.before(search)
 search.oninput=render
 const live=()=>form.isConnected&&dialog.open&&owner===uid&&base===books&&existing===rooms
 function render(){
  list.replaceChildren()
  search.hidden=set.length<6
  const filter=norm104(search.value)
  for(const r of set){
   if(r.id===target.value||!norm104(roomName(r)).includes(filter))continue
   const x=check101(list,roomName(r),extras.has(r.id))
   x.value=r.id;x.onchange=()=>x.checked?extras.add(r.id):extras.delete(r.id)
  }
 }
 target.onchange=render;render()
 $('#create105').onclick=async()=>{
  const name=(await input101(t('Uuden hyllyn nimi','New shelf name')))?.trim().slice(0,45)
  if(!name||!live())return
  const id=crypto.randomUUID()
  set.push({id,name});extras.add(id);target.add(new Option(name,id));search.value='';dirty985=true;render();list.lastChild?.scrollIntoView({block:'nearest'})
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!live()||saving)return
  const submit=form.querySelector('button.primary')
  if(submit.disabled)return
  submit.disabled=true
  try{
   const room=target.value,shelfIds=set.filter(r=>r.id!==room&&extras.has(r.id)).map(r=>r.id)
   const added=existing.filter(r=>!onShelf(b,r.id)&&(room===r.id||shelfIds.includes(r.id)))
   if(uid&&added.length&&!b.wish){
    const settings=await share101('settings')
    const shared=added.filter(r=>settings.rooms?.[r.id]&&settings.rooms[r.id].mode!=='private')
    if(shared.length&&!await confirm101(t('Lisätäänkö kirja jaetuille hyllyille? ','Add book to shared shelves? ')+shared.map(roomName).join(', ')))return
   }
   if(!live())return
   if(await save(base.map(x=>x===b?{...x,room,shelfIds}:x),page,set))toast993(t('Hyllyt tallennettu','Shelves saved'))
  }catch{if(live())notice101(error101())}finally{submit.disabled=false}
 }
}
function appearance105(r){
 const form=$('#roomForm'),submit=form.querySelector('button.primary')
 const members=books992().filter(b=>onShelf(b,r.id))
 const panel=document.createElement('div')
 panel.innerHTML='<label>'+t('Kuvaus','Description')+'<textarea id="note105" maxlength="160" rows="2">'+esc(r.note105||'')+'</textarea></label><label>'+t('Tunnusväri','Colour')+'<select id="accent105">'+options(Object.fromEntries(palette105.map((c,i)=>[c,(en?['Pine','Clay','Ocean','Plum','Ochre','Moss']:['Mänty','Savi','Meri','Luumu','Okra','Sammal'])[i]])),r.accent105)+'</select></label><label>'+t('Hyllyn kansi','Shelf cover')+'<select id="art105"></select></label><input id="upload105" type="file" accept="image/*" aria-label="'+t('Valitse kuva','Choose photo')+'"><div id="preview105"></div>'
 submit.before(panel)
 const art=$('#art105'),file=$('#upload105'),preview=$('#preview105'),accent=$('#accent105')
 let picture=photo105(r.picture105)?r.picture105:'',seq=0
 art.add(new Option(t('Automaattinen sommitelma','Automatic collage'),'auto'))
 art.add(new Option(t('Oma kuva','Upload image'),'custom'))
 for(const b of members)art.add(new Option(b.title,String(b.id)))
 art.value=picture?'custom':members.some(b=>b.id===r.book105)?String(r.book105):'auto'
 const note=panel.querySelector('#note105')
 const data=()=>({note105:note.value.trim(),accent105:accent.value,book105:Number(art.value)||undefined,picture105:art.value==='custom'?picture:undefined})
 function showArt(){
  file.hidden=art.value!=='custom';file.required=!file.hidden&&!picture
  preview.replaceChildren();shelfArt105(preview,data(),members)
 }
 art.onchange=accent.onchange=showArt;showArt()
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return
  const token=++seq,url=URL.createObjectURL(f);submit.disabled=true
  try{const img=await resizeImage(url,'shelf105');if(seq===token)picture=img}
  catch{file.value='';notice101(t('Kuvan lukeminen epäonnistui.','Image could not be read.'))}
  finally{URL.revokeObjectURL(url);if(seq===token&&form.isConnected){showArt();submit.disabled=false}}
 }
 return data
}
async function removeShelf105(id){
 const initial=rooms,owner=uid
 let message=t('Poistetaanko hylly? Kaikki kirjat säilyvät.','Remove this shelf? All books will be kept.')
 if(books.some(b=>roomOf(b)===id)){
  message+=' '+t('Uusi päähylly on ','New primary shelf is ')+roomName(rooms[0])+'.'
  if(uid){
   try{
    const setting=(await share101('settings')).rooms?.base
    if(setting&&setting.mode!=='private')message+=' '+t('Huomaa, että tämä hylly on jaettu. Siirtyvät kirjat voivat näkyä myös muille.','This shelf is shared. Moved books may be visible to others.')
   }catch{notice101(error101());return false}
  }
 }
 if(!await confirm101(message)||initial!==rooms||owner!==uid)return false
 const prefs=rooms[0].shelves105||{}
 const clean=v=>(v||[]).filter(x=>x!==id)
 const set=rooms.filter(r=>r.id!==id)
 set[0]={...set[0],hiddenShelves:clean(hiddenShelves()),orders:orders().filter(o=>o.scope!==id),shelves105:{pins:clean(prefs.pins),order:clean(prefs.order)}}
 const next=books.map(b=>{
  if(!onShelf(b,id))return b
  const room=roomOf(b)===id?'base':roomOf(b)
  return {...b,room,shelfIds:clean(b.shelfIds).filter(x=>x!==room)}
 })
 return save(next,'home',set)
}

const seriesGuides=[
 {name:'Lordi Kultainen',complete:true,titles:['Narrin matka','Narrin palvelija','Narrin kohtalo'],source:'https://www.risingshadow.fi/book/1764-narrin-palvelija'},
 {name:'Sadekorven kronikat',titles:['Lohikäärmeenvartija','Lohikäärmepiilo'],release:'2027-05-03',source:'https://otava.fi/kirjat/lohikaarmepiilo/'}
]
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
let en=localStorage.koLang?localStorage.koLang==='en':!navigator.language.startsWith('fi')
const t=(fi,eng)=>en?eng:fi, esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const colors=['#142d46','#803823','#175750','#794020','#203658','#344427','#661e27','#015365','#173f2c','#885917','#3f495a','#64442a']
const titles=['Salamurhaajan oppipoika','Kuninkaan salamurhaaja','Salamurhaajan taival','Dyyni','Dyynin messias','Hobitti','Taikuuden laiva','Hullu laiva','Kohtalon laiva','Taru sormusten herrasta','Majakka','Book Nook']
function seed(){return [0,1,2,3,11,4,6,7,8,5,9].map(i=>({id:i+1,art:i,nook:i===11,title:titles[i],color:colors[i],author:i===11?'':i===5||i===9?'J. R. R. Tolkien':i===3||i===4?'Frank Herbert':'Robin Hobb',series:i<3?'Näkijän taru':i<5?'Dyyni':i>=6&&i<=8?'Elolaivat':'',part:[1,2,3,1,2,'',1,2,3][i],genre:[3,4].includes(i)?'Sci-fi':'Fantasia',read:i<3,added:new Date().toISOString().slice(0,10),w:[144,147,150,155,121,129,148,148,148,158,145,98][i],h:[217,220,223,230,188,195,220,220,220,239,213,209][i],d:[34,42,52,48,21,24,44,47,51,64,32,89][i]}))}
let books=config.url?[]:JSON.parse(localStorage.koDemo||'null')||seed(), spine=localStorage.koView==='1',sort=localStorage.koSort||'manual',page='home',term='',db,uid,version=0,stream,reader
const paths=['M3 21V4h4v17z M10 21V3h4v18z M16 5l4-1 3 16-4 1z','M12 21L3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z','M12 2V22M2 12H22','M3 7H21L16 2M21 17H3L8 22','M4 20V10M12 20V3M20 20V6']
function icon(i){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'}
const btn=(a,b,c='')=>'<button class="'+c+'" data-a="'+a+'">'+b+'</button>'
function modal(title,html){route985(true);stop();dialog.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+'<button class="plain" data-a="close" aria-label="'+t('Sulje','Close')+'">'+svg104('close')+'</button>'+'</div>'+html;dialog.showModal();dialog.scrollTop=0;heading985()}
function stop(){if(typeof closeWorld==="function")closeWorld();stream?.getTracks().forEach(x=>x.stop());reader?.stop();reader=null;stream=null}
dialog.onclose=()=>{if(!dialog.open)stop()};dialog.oncancel=e=>{
 // File inputs also dispatch a bubbling cancel event. Only dismiss the dialog itself.
 if(e.target!==dialog)return
 e.preventDefault();if(routes985[pos985]?.dialog)history.back();else dialog.close()}
function options(obj,val){return Object.entries(obj).map(([k,v])=>'<option value="'+k+'" '+(val===k?'selected':'')+'>'+v+'</option>').join('')}
let readFilter='',searchOpen=false
function shelfIcon(path){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
}
let rooms=[{id:'base',name:''}],room='',arranging=false
const roomOf=b=>b.room||'base'
const roomName=r=>r.name||t('Kirjahylly','Bookshelf')
const roomOpts=val=>options(Object.fromEntries(rooms.map(r=>[r.id,esc(roomName(r))])),val)
const pack=(items,set)=>[...items,{_kokoaite:6,rooms:set}]
function unpack(items){
 const meta=items.find(b=>b._kokoaite===6)
 if(meta)rooms=meta.rooms.map(r=>['gr-owned','gr-history'].includes(r.id)&&/^Goodreads · (Omistetut|Owned|Lukulista|Reading list)$/.test(r.name)?{...r,name:grShelfName(r.id==='gr-owned')}:r)
 room=localStorage['koRoom:'+(uid||'demo')]||''
 if(!Object.hasOwn(smartShelves(),room)&&!rooms.some(r=>r.id===room))room=''
 return items.filter(b=>!b._kokoaite).map(b=>b.goodreads&&!Array.isArray(b.shelfIds)?grAssign(b,rooms):b).map(grNormalize).map(grStars).map(b=>grTags(b)).map(size97).map(splitPrice987)
}
function selectRoom(id){
 room=localStorage['koRoom:'+(uid||'demo')]=id
 page='home';term='';tagFilter=languageFilter=readFilter='';arranging=false;dialog.close();draw()
}
const skin=document.createElement('style')
skin.textContent=`
dialog button.sagaLink{display:block;text-align:left;background:none;border:0;padding:5px 0;min-height:36px;font-size:15px;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px;overflow-wrap:anywhere}
.sagaShelf{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:18px 0;margin-top:16px}
.sagaTile{min-width:0;text-align:center}
.sagaTile>div{height:128px;display:flex;align-items:end;justify-content:center;border-bottom:6px solid #bc996e;background:linear-gradient(#99744915,#bd995620);box-shadow:0 3px 4px #39230c26}
.sagaTile.wished .book{opacity:.55}
dialog .sagaGhost{width:74px;height:110px;border:2px dashed currentColor;border-radius:3px 6px 2px 3px;background:#8881;display:grid;align-content:center;gap:8px;opacity:.76}
.sagaGhost b{font:30px Georgia,serif}
dialog .sagaCaption{display:grid;width:100%;padding:10px 4px 2px;gap:3px;font-size:13px;border:0;background:none;overflow-wrap:anywhere}
.sagaCaption span{font-weight:400}
.sagaCaption small{font-size:12px}

.library main[data-leaf="none"]:before,.library main[data-leaf="none"] .hero:before{display:none}
.library main[data-leaf="right"]:before{left:auto;right:0;transform:scaleX(-1);width:14vw;max-width:92px;height:120px}
.library main[data-leaf="right"] .mast>div{z-index:5;background:#faf5ebee;border-radius:20px}
main[data-light="warm"] #rack{filter:sepia(.20) saturate(1.13)}
main[data-light="night"] #rack{filter:brightness(.77) saturate(.9)}
main[data-light="cool"] #rack{filter:brightness(1.06) saturate(.7)}
.library .roomBar{display:flex;gap:6px;max-width:570px;margin:9px auto 0;padding-left:4%;justify-content:center}
.roomBar button,.roomBar select{font-size:13px;min-width:0;padding:7px 10px;height:auto;min-height:36px}
.roomBar select{flex:1}
#rack.dragging .book{touch-action:none;user-select:none;-webkit-touch-callout:none;cursor:grab}
.dragging .book.mark{outline:3px solid #d5ab59}
.ghost{position:fixed!important;z-index:20;pointer-events:none;transform:rotate(4deg);opacity:.88}
#rack .book[data-group]:after{content:attr(data-group);position:absolute;inset:auto 0 0;background:#12392ff2;color:white;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:11px/20px system-ui;z-index:3}
.nooks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.nooks button{padding:6px;font-size:13px}
.nooks i{display:block;width:100%;aspect-ratio:1/3;background-size:300% 100%;margin-bottom:8px}
`
document.head.append(skin)
function hiddenShelves(){return rooms[0].hiddenShelves||[]}
function orders(){return rooms[0].orders||[]}
function manualList(list,scope=room){
 const ids=orders().find(o=>o.scope===scope&&!o.name)?.ids
 if(!ids)return list
 const rank=new Map(ids.map((id,i)=>[id,i]))
 return list.slice().sort((a,b)=>(rank.get(a.id)??ids.length)-(rank.get(b.id)??ids.length))
}
function shelfItems(){return manualList(books.filter(b=>room?onShelf(b,room):!b.wish))}
function persistOrders(orders){
 return save(books,'home',rooms.map((r,i)=>i?r:{...r,orders}),null,true)
}
function applyOrder(ids){
 sort=localStorage.koSort='manual';tagFilter=languageFilter=readFilter=term=''
 return persistOrders([...orders().filter(o=>o.scope!==room||o.name),{scope:room,name:'',ids}])
}
function layouts(){
 const saved=orders().filter(o=>o.scope===room&&o.name)
 const title=smartShelves()[room]||rooms.filter(r=>r.id===room).map(roomName)[0]||t('Kaikki hyllyt','All shelves')
 modal(t('Järjestykset','Layouts'),'<b>'+esc(title)+'</b><p>'+t('Järjestä kohteet Siirrä-painikkeella. Tallennus sisältää koko hyllyn oman järjestyksen koristeineen.','Use Arrange first. Saving includes the entire manual order and decorations.')+'</p>'+
 '<button class="wide primary" id="newOrder">'+t('Tallenna nimellä','Save as')+'</button>'+
 saved.map(o=>'<section style="margin-top:16px;overflow-wrap:anywhere"><strong>'+esc(o.name)+'</strong><div style="display:flex;flex-wrap:wrap;gap:5px">'+[t('Käytä','Apply'),t('Päivitä','Update'),t('Nimeä','Rename'),t('Poista','Delete')].map(label=>'<button>'+label+'</button>').join('')+'</div></section>').join(''))
 const ask=async o=>{
  const name=(await input101(t('Järjestyksen nimi','Layout name'),o?.name||''))?.trim().slice(0,60)
  if(name&&saved.some(x=>x!==o&&x.name===name))return notice101(t('Nimi on jo käytössä','Name already in use'))
  return name
 }
 const snapshot=()=>shelfItems().map(b=>b.id)
 $('#newOrder').onclick=async ()=>{const name=(await ask());if(name)persistOrders([...orders(),{name,scope:room,ids:snapshot()}])}
 dialog.querySelectorAll('section').forEach((section,i)=>{
  const o=saved[i], [use,update,rename,remove]=section.querySelectorAll('button')
  const change=values=>persistOrders(orders().map(x=>x===o?{...o,...values}:x))
  use.onclick=()=>{arranging=false;applyOrder(o.ids)}
  update.onclick=async ()=>{if((await confirm101(t('Korvataanko järjestys?','Replace layout?'))))change({ids:snapshot()})}
  rename.onclick=async ()=>{const name=(await ask(o));if(name)change({name})}
  remove.onclick=async ()=>{if((await confirm101(t('Poistetaanko järjestys?','Delete layout?'))))persistOrders(orders().filter(x=>x!==o))}
 })
}
function restoreLayouts(data,items,ids){
 const remap=new Map(data.items.map((b,i)=>[b.id,items[i].id]))
 const result=orders().slice()
 for(const o of data.rooms[0].orders||[]){
  const scope=ids.get(o.scope)??o.scope
  if(!Array.isArray(o.ids)||(!ids.has(o.scope)&&scope!==''&&!Object.hasOwn(smartShelves(),scope)))continue
  let name=String(o.name||'').slice(0,60)
  if(!ids.has(o.scope))name=(name||t('Oma järjestys','Manual'))+t(' · kopio',' · copy')
  while(result.some(x=>x.scope===scope&&x.name===name))name+=' +'
  result.push({scope,name,ids:o.ids.map(id=>remap.get(id)).filter(id=>id!=null)})
 }
 return result
}
function roomBar(){
 const r=rooms.find(x=>x.id===room)||rooms[0]
 main.dataset.light=r.light||'';main.dataset.leaf=r.leaf||''
 if(page!=='home'){arranging=false;if(['wish','loans'].includes(page))$('.tools')?.insertAdjacentHTML('afterend',btn('select52',t('Valitse','Select'),'plain'));return}
 const selected=smartShelves()[room]||(room?roomName(r):t('Kaikki hyllyt','All shelves'))
 $('.tools').insertAdjacentHTML('afterend','<div class="roomBar"><button id="rooms" aria-haspopup="dialog"><span>'+esc(selected)+'</span></button>'+btn('rooms',t('Hallitse','Manage'))+btn('drag',arranging?t('Valmis','Done'):t('Siirrä','Arrange'),arranging?'on':'')+'</div>')
 $('#rooms').onclick=()=>shelves105()
 $('.roomBar').insertAdjacentHTML('afterend','<div style="text-align:center;margin-top:6px">'+(!arranging?btn('overview53',t('Tilastot','Stats'),'plain')+btn('select52',t('Valitse','Select'),'plain'):'')+btn('layouts',t('Järjestykset','Layouts'),'plain')+(smartId51(room)?btn('editSmart51',t('Muokkaa ehtoja','Edit rules'),'plain'):'')+(room==='@unread'?btn('unread1031',t('Rajaa hyllyä','Filter shelf'),'plain'):'')+'</div>')
 $('#rack').classList.toggle('dragging',arranging)
 $('#sort').disabled=arranging
 if(arranging){bindDrag();$(".roomBar").insertAdjacentHTML('afterend','<small style="display:block;text-align:center;margin-top:8px">'+t('Vedä kirja haluamasi kirjan paikalle.','Drag a book onto another to move it.')+'</small>')}
}
function manage(id=room||'base'){
 if(id.startsWith('@'))id='base'
 let r=rooms.find(x=>x.id===id)
 modal(t('Omat hyllyt','My shelves'),btn('visibleShelves',t('Näkyvät hyllyt','Visible shelves'),'wide')+'<select id="manage">'+roomOpts(id)+'</select><form id="roomForm"><label>'+t('Nimi','Name')+'<input required maxlength="45" id="rname" value="'+esc(roomName(r))+'"></label><label>'+t('Valaistus','Lighting')+'<select id="light">'+options({day:t('Päivänvalo','Daylight'),warm:t('Lämmin','Warm'),cool:t('Viileä','Cool'),night:t('Hämärä','Dusk')},r.light)+'</select></label><label>'+t('Köynnös','Vine')+'<select id="leaf">'+options({left:t('Vasemmalla','Left'),right:t('Oikealla','Right'),none:t('Ei kasvia','No plant')},r.leaf)+'</select></label><button class="primary wide">'+t('Tallenna','Save')+'</button></form>'+btn('newRoom',t('+ Uusi hylly','+ New shelf'),'wide')+(id==='base'?'':btn('dropRoom',t('Poista hylly','Remove shelf'),'wide danger')))
 const appearance=appearance105(r)
 $('#manage').onchange=async e=>{if(await safe985())manage(e.target.value);else e.target.value=id}
 const add=button104(dialog,t('Lisää omasta kirjastosta','Add from library'),async()=>{if(await safe985()){selectRoom(id);picker985()}},'wide')
 $('#roomForm').after(add)
 $('#roomForm').onsubmit=async e=>{
  e.preventDefault()
  const name=$('#rname').value.trim()
  if(!name||$('#roomForm button.primary').disabled)return
  const set=rooms.map(x=>x===r?{...x,...appearance(),id,name,light:$('#light').value,leaf:$('#leaf').value}:x)
  if(await save(books,'home',set))selectRoom(id)
 }
 $('[data-a=newRoom]').onclick=async()=>{if(await safe985())await newShelf105()}
 if(id!=='base')$('[data-a=dropRoom]').onclick=async()=>{
  if(await removeShelf105(id))selectRoom('base')
 }
}
function bindDrag(){
 const rack=$('#rack')
 rack.onpointerdown=e=>{
  const src=e.target.closest('.book')
  if(!src||!e.isPrimary||saving)return
  const rect=src.getBoundingClientRect()
  let ghost,dest,frame,y=e.clientY,x=e.clientX
  src.setPointerCapture(e.pointerId)
  function track(){
   if(y<90||y>innerHeight-115)scrollBy(0,y<90?-7:7)
   dest?.classList.remove('mark')
   dest=document.elementFromPoint(x,y)?.closest('#rack .book')
   dest?.classList.add('mark')
   frame=requestAnimationFrame(track)
  }
  src.onpointermove=p=>{
   x=p.clientX;y=p.clientY
   if(!ghost){
    if(Math.hypot(x-e.clientX,y-e.clientY)<6)return
    ghost=src.cloneNode(true);ghost.classList.add('ghost');document.body.append(ghost);track()
   }
   ghost.style.left=x-rect.width/2+'px';ghost.style.top=y-rect.height/2+'px'
  }
  src.onpointercancel=src.onpointerup=p=>{
   src.onpointermove=src.onpointercancel=src.onpointerup=null
   cancelAnimationFrame(frame);ghost?.remove();dest?.classList.remove('mark')
   if(!ghost||p.type==='pointercancel')return
   dest=document.elementFromPoint(p.clientX,p.clientY)?.closest('#rack .book')
   if(!dest||src===dest)return
   const arr=shelfItems(),pos=node=>arr.findIndex(b=>'show'+b.id===node.dataset.a)
   const from=pos(src),to=pos(dest)
   if(from>=0&&to>=0){arr.splice(to,0,arr.splice(from,1)[0]);applyOrder(arr.map(b=>b.id))}
  }
 }
}
const nookNames=()=>[t('Kirjasto','Library'),t('Taikametsä','Fairy forest'),t('Talvikuja','Winter lane')]
function nookPicker(){
 modal('Book Nook','<div class="nooks">'+nookNames().map((n,i)=>btn('place'+i,'<i style="background-image:url('+nookSheet+');background-position:'+i*50+'% 0"></i>'+n)).join('')+'</div>')
}
function backup(){
 if(imageStats(books).missing)return notice101(t('Lataa puuttuvat kuvat ensin uudelleen.','Retry missing images first.'))
 const blob=new Blob([JSON.stringify({kokoaite:6,rooms,items:books.map(({coverPath,backPath,...b})=>b)})],{type:'application/json'})
 const a=document.createElement('a');a.download='Kokoaite-'+new Date().toISOString().slice(0,10)+'.json';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function restoreDialog(){
 modal(t('Palauta kopio','Restore copy'),'<p>'+t('Kopio lisätään uusiin hyllyihin. Myös toiveet ja lainat kopioidaan. Samat kirjat voivat näkyä kahdesti.','Adds separate shelves, including wishes and loans. Duplicate books may appear.')+'</p><input type="file" id="restore" accept=".json,application/json"><p id="info" role="status"></p>')
 $('#restore').onchange=async e=>{
  const file=e.target.files[0],info=$('#info')
  if(!file)return
  try{
   e.target.disabled=true
   info.textContent=t('Tarkistetaan…','Checking…')
   const data=JSON.parse(await file.text())
   if(data.kokoaite!==6||!Array.isArray(data.items)||!data.rooms.length)throw Error()
   const restoreBase=books.reduce((n,b)=>Math.max(n,b.id+1),Date.now())
   const ids=new Map()
   const set=data.rooms.map(r=>{
    const id=crypto.randomUUID();ids.set(r.id,id)
    return {id,note105:String(r.note105||'').slice(0,160),accent105:palette105.includes(r.accent105)?r.accent105:undefined,picture105:photo105(r.picture105)?r.picture105:undefined,name:(String(r.name||t('Kirjahylly','Bookshelf')).slice(0,35)+t(' · kopio',' · copy')),light:['cool','night','warm'].includes(r.light)?r.light:'day',leaf:['right','none'].includes(r.leaf)?r.leaf:'left'}
   })
   const items=[]
   for(const b of data.items){
    if(typeof b.title!=='string'||!b.title||!ids.has(roomOf(b)))throw Error()
    const out={id:restoreBase+items.length,room:ids.get(roomOf(b)),color:colors[0]}
    for(const k of 'paidCurrency manualCurrency acquisition paid manualPrice estimate priceSource priceDate title author series part isbn genre year description binding pages loan acquired published added rating status started position review notes'.split(' '))if(['number','string'].includes(typeof b[k]))out[k]=b[k]
    for(const k of ['read','wish','nook','colorManual'])out[k]=!!b[k]
    for(const k of ['w','h','d']){if(!(Number(b[k])>0&&Number(b[k])<=3000))throw Error();out[k]=Number(b[k])}
    for(const k of ['tone','color'])if(/^#[a-f0-9]{6}$/i.test(b[k]))out[k]=String(b[k])
    if(Number.isInteger(b.art)&&b.art>=0&&b.art<=11)out.art=b.art
    if([0,1,2].includes(b.scene))out.scene=b.scene
    if(typeof b.coverUrl==='string'&&b.coverUrl.startsWith('https://'))out.coverUrl=b.coverUrl
    if(['manual','estimate','Open Library','verified'].includes(b.sizeSource)){out.sizeSource=b.sizeSource;if(b.measurements)out.measurements=b.measurements}
    if(b.sources&&typeof b.sources==='object')out.sources=b.sources
    for(const k of ['cover','back']){
     const meta=b.photo993?.[k],ratio=Number(meta?.ratio)
     if(!['camera','gallery','community','search','unknown'].includes(meta?.origin))continue
     ;(out.photo993??={})[k]={origin:meta.origin}
     if(meta.origin==='camera'&&ratio>0&&ratio<=5&&!b.sources?.[k]){
      out.photo993[k].ratio=ratio;(out.imageRatio993??={})[k]=ratio
      if(b.undo993?.[k])(out.undo993??={})[k]={}
     }
    }
    for(const k of ['cover','back'])if(b[k]){
     if(!/^data:image\/(jpeg|webp|png);base64,[a-z0-9+/]+=*$/i.test(b[k]))throw Error()
     const im=new Image();im.src=b[k];await im.decode()
     const [w,h,n]=limits[k]
     out[k]=b[k].startsWith('data:image/jpeg;')&&im.width<=w&&im.height<=h&&b[k].length*.75<n?b[k]:compressImage(im,k)
     out[k+'Fmt']=1
    }
    if(typeof b.goodreads?.['Book Id']==='string')out.goodreads=Object.fromEntries(Object.entries(b.goodreads).filter(([,v])=>typeof v==='string'))
    for(const k of ['format','publisher','language','originalLanguage','contributors','edition','originalYear','work','placeRoom','placeCase','placeLevel'])if(typeof b[k]==='string')out[k]=b[k]
    if(['left','right'].includes(b.lean))out.lean=b.lean
    if(Number.isSafeInteger(b.copies)&&b.copies>=0)out.copies=b.copies
    if(Array.isArray(b.shelfIds))out.shelfIds=b.shelfIds.map(x=>ids.get(x)).filter(Boolean)
    if(Array.isArray(b.tags))out.tags=parseTags(b.tags.join(','))
    out.sessions=logs(b);out.reviews103=records103(b);if(b.favorite1031===true)out.favorite1031=true;if(typeof b.originalTitle==="string")out.originalTitle=b.originalTitle
    out.entries992=entries992(b)
    if(Array.isArray(b.activity99))out.activity99=b.activity99.filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.day)&&[x.pages,x.minutes,x.audio].every(n=>Number.isSafeInteger(n)&&n>=0))
    out.holding=holdingOf(out)
    if(Number.isSafeInteger(b.listened)&&b.listened>=0)out.listened=b.listened
    if(Number.isFinite(b.percent)&&b.percent>=0&&b.percent<=100)out.percent=b.percent
    if(typeof b.grId==='string'&&/^\d+$/.test(b.grId))out.grId=b.grId
    if(out.grId&&b.grSource&&typeof b.grSource==='object'&&!Array.isArray(b.grSource))out.grSource=b.grSource
    if(typeof b.sgId==='string'&&b.sgSource&&typeof b.sgSource==='object'&&!Array.isArray(b.sgSource)){out.sgId=b.sgId;out.sgSource=b.sgSource}
    if(typeof b.asin==='string'&&/^B[A-Z0-9]{9}$/.test(b.asin))out.asin=b.asin
    if(b.grTagsChecked===true)out.grTagsChecked=true
    if(b.grStarsChecked===true)out.grStarsChecked=true
    if(b.spoiler===true)out.spoiler=true
    if(b.isbn10&&grIsbn(b.isbn10))out.isbn10=grIsbn(b.isbn10)
    if(b.shelfPositions&&typeof b.shelfPositions==='object')out.shelfPositions=Object.fromEntries(Object.entries(b.shelfPositions).filter(([,n])=>Number.isSafeInteger(n)))
    items.push(grTags(grStars(grNormalize(out))))
   }
   const restoredIds=new Map(data.items.map((b,i)=>[b.id,items[i].id]))
   data.rooms.forEach((r,i)=>{if(r.book105&&restoredIds.has(r.book105))set[i].book105=restoredIds.get(r.book105)})
   const restoredSmart=restoreSmart51(data.rooms,ids)
   const shelfPrefs=rooms[0].shelves105||{}
   const mapped105=k=>[...(shelfPrefs[k]||[]),...(data.rooms[0].shelves105?.[k]||[]).map(id=>ids.get(id)).filter(Boolean)]
   if(!info.isConnected||!dialog.open)return
   if((await confirm101(t('Lisätäänkö kohteita ','Add items ')+items.length+t(' ja hyllyjä ',' and shelves ')+ (set.length+restoredSmart.length)+'?'))){
    info.textContent=t('Tallennetaan…','Saving…')
    if(await save([...books,...items],'home',[...rooms.map((r,i)=>i?r:{...r,smart1051:[...saved51(),...restoredSmart],shelves105:{pins:mapped105("pins"),order:mapped105("order")},orders:restoreLayouts(data,items,ids),hiddenShelves:[...hiddenShelves(),...(data.rooms[0].hiddenShelves||[]).map(id=>ids.get(id)).filter(Boolean)],budgets992:{...data.rooms[0]?.budgets992,...r.budgets992},goals:{...data.rooms[0]?.goals,...r.goals}}),...set]))selectRoom(set[0].id)
   }
   info.textContent=''
  }catch{info.textContent=t('Kopio ei kelpaa tai se on liian suuri laitteelle.','Invalid backup or too large for this device.')}
  finally{e.target.disabled=false}
 }
}

const nookSheet='data:image/webp;base64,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'
// Browser overlays are outside the DOM. Keep the centre clear throughout scrolling.
const samsung46=/Samsung(?:Browser| Internet)/i.test(navigator.userAgent)||
 (navigator.userAgentData?.brands||[]).some(x=>/Samsung/i.test(x.brand))
function layout46(){
 const nav=$('nav'),mode=localStorage.koNav46||'auto'
 const y=Math.max(window.scrollY||0,document.documentElement.scrollTop,document.body.scrollTop,window.visualViewport?.pageTop||0)
 const shift=mode==='always'||(mode==='auto'&&samsung46&&y>0)
 if(nav.classList.contains('edge45')===shift)return
 const animate=nav.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 const items=animate?Array.from(nav.children):[]
 const centers=()=>items.map(x=>x.offsetLeft+x.offsetWidth/2)
 const before=centers()
 nav.classList.toggle('edge45',shift)
 const after=centers()
 items.forEach((el,i)=>el.animate([{transform:'translateX('+(before[i]-after[i])+'px)'},{transform:'translateX(0)'}],{duration:150,easing:'ease-out'}))
}
function navSettings46(){
 modal(t('Alavalikko','Bottom navigation'),'<label>'+t('Jätä keskelle tilaa selaimen nuolelle','Leave room for the browser scroll button')+'<select id="nav46">'+options({auto:t('Automaattisesti','Automatic'),always:t('Aina','Always'),never:t('Ei koskaan','Never')},localStorage.koNav46||'auto')+'</select></label><p>'+t('Automaattinen väistö on käytössä Samsung Internetissä sivua vieritettäessä. Valitse Aina, jos nuoli peittää pluspainikkeen. Valinta koskee tätä selainta.','Automatic spacing is active while scrolling in Samsung Internet. Choose Always if the arrow covers the plus button. This setting applies to this browser.')+'</p>')
 $('#nav46').onchange=e=>{localStorage.koNav46=e.target.value;layout46()}
}
if(samsung46){
 let frame46=0
 const schedule46=()=>{if(!frame46)frame46=requestAnimationFrame(()=>{frame46=0;layout46()})}
 for(const event of ['scroll','resize','pageshow'])window.addEventListener(event,schedule46,{passive:true})
 window.visualViewport?.addEventListener('scroll',schedule46,{passive:true})
 window.visualViewport?.addEventListener('resize',schedule46,{passive:true})
}

function draw(){
 if(bulk52&&!valid52(bulk52))exit52()
 const previousY=scrollY
 const sameShelf=(page==='home'||page==='wish')&&main.dataset.shelf994===JSON.stringify([uid,page,room])
 if(room&&hiddenShelves().includes(room))room=localStorage['koRoom:'+(uid||'demo')]=''
 main.dataset.shelf994=JSON.stringify([uid,page,room])
 document.body.classList.add('library');route985()
 document.documentElement.lang=en?'en':'fi';$('#lang').textContent=en?'FI':'EN'
 let labels=[t('Kirjahylly','Bookshelf'),t('Toiveet','Wishlist'),t('Lisää','Add'),t('Lainat','Loans'),t('Tilastot','Stats')]
 const tabs=[['stats',t('Koti','Home'),shelfIcon('M2 11L12 2L22 11V22H15V14H9V22H2Z')],['home',t('Hyllyt','Shelves'),icon(0)],['add','',icon(2)],['wish',labels[1],icon(1)],['more',t('Lisää','More'),shelfIcon('M4 12h.2M12 12h.2M20 12h.2')]]
 $('nav').innerHTML=tabs.map(([a,l,i])=>btn(a,i+l,a==='add'?'plus':a===page?'current':'')).join('')
 layout46()
 $('nav .plus').setAttribute('aria-label',t('Lisää kirja','Add book'))
 let all=books.filter(b=>!b.nook&&!b.wish),count=all.filter(b=>b.read).length
 let title=labels[['home','wish','add','loans','stats'].indexOf(page)]
 main.innerHTML='<div class="pad">'+mast104(title)+
 (page==='stats'?'<h2>'+count+' / '+all.length+' '+t('luettu','read')+'</h2><progress style="width:100%" value="'+count+'" max="'+(all.length||1)+'"></progress><p>'+t('Hyllytilaa','Shelf space')+' ≈ '+(all.reduce((a,b)=>a+((b.format||'print')==='print'?copiesOf(b)*Number(b.d):0),0)/(imperial11()?304.8:1000)).toLocaleString(en?'en':'fi',{maximumFractionDigits:2})+(imperial11()?' ft':' m')+'</p><p>'+t('Omia kappaleita','Owned copies')+' · '+all.reduce((n,b)=>n+copiesOf(b),0)+'</p>'+journalStats(all)+btn('authors',t('Kirjailijat','Authors'),'wide')+btn('series',t('Kirjasarjat','Series'),'wide'):
 '<input type="search" id="search" placeholder="'+t('Hae kirjaa, kirjailijaa tai sarjaa…','Search books, authors or series…')+'" value="'+esc(term)+'"><div class="tools"><div class="switch">'+btn('covers',t('Kannet','Covers'),spine?'':'on')+btn('spines',t('Selkämykset','Spines'),spine?'on':'')+'</div><select id="sort" style="min-width:0" aria-label="'+t('Lajittelu','Sort')+'">'+options({manual:t('Oma järjestys','Custom order'),author:t('Kirjailija','Author'),title:'A–Ö',genre:t('Genre','Genre'),series:t('Sarja','Series'),color:t('Väri','Colour'),added:t('Uusimmat','Newest'),read:t('Lukemattomat ensin','Unread first'),
 finishedAsc:t('Luettu ↑','Date read ↑'),finishedDesc:t('Luettu ↓','Date read ↓'),
 acquiredAsc:t('Hankittu ↑','Acquired ↑'),acquiredDesc:t('Hankittu ↓','Acquired ↓'),
 publishedAsc:t('Julkaistu ↑','Published ↑'),publishedDesc:t('Julkaistu ↓','Published ↓')},sort)+'</select></div>')+'</div><div id="rack"></div>'
 roomBar();bindMast104();bell12();updateScores51()
 main.onchange=e=>{if(e.target.id==='readingYear'){year989=+e.target.value;$('#tracking').outerHTML=journalStats(all,year989)}}
 if($('#search')){
 if(!arranging)shelfZoom1132.attach($('#rack'),'own',racks)
 $('#search').hidden=!searchOpen&&!term
 $('#search').setAttribute('aria-label',t('Hae hyllystä','Search this shelf'))
 $('[data-a=filters]').setAttribute('aria-label',t('Suodata','Filter'))
 $('#search').oninput=e=>{term=e.target.value;racks()};$('#sort').onchange=e=>{sort=localStorage.koSort=e.target.value;racks()};racks()}
 if(sameShelf)scrollTo(0,previousY)
}
// Keep photo-derived sizes local to this book and this image. Never write on view.
const coverSizes25=new WeakMap()
function coverEstimate25(b,ratio){
 if(!auto97(b)||b.measurements?.w||b.undo993?.cover||!(ratio>=.3&&ratio<=1.8))return b
 const w=Math.round(b.h*ratio)
 return w>=40&&w<=550?{...b,w,sizeSource:'estimate',imageRatio993:{...b.imageRatio993,cover:ratio}}:b
}
function sized25(b){
 const saved=coverSizes25.get(b)
 return saved&&saved.src===(b.cover||b.coverUrl)?coverEstimate25(b,saved.ratio):b
}
// A legacy photo may have been rectified to a placeholder width.
// A corrected crop takes precedence over that file's pixel dimensions.
function frontHint26(b){
 const physical=b.w/b.h,meta=b.photo993?.cover
 const corrected=Number(b.imageRatio993?.cover||meta?.ratio)
 if(b.undo993?.cover&&corrected>=.2&&corrected<=2)return corrected
 if(b.sizeSource==='manual'||b.sizeSource==='verified'||b.sizeSource==='Open Library'||(b.measurements?.w&&b.measurements?.h))return physical
 if(!b.cover||b.coverUrl||b.sources?.cover||['search','gallery','community'].includes(meta?.origin))return 0
 if(b.binding==='soft'||(!b.binding&&b.h<=200&&!meta?.origin)){
  // Negative hints are fallbacks for unusually broad paperback scans only.
  return -(physical>=.45&&physical<=.7?physical:129/198)
 }
 return 0
}
function frontRatio26(hint,raw){
 return hint>0?hint:hint<0&&raw>.76&&raw<.95&&raw>-hint*1.14?-hint:raw
}
function fitFront25(card,img){
 if(!card||card.dataset.solid!=='1'||!img.naturalHeight)return
 const raw=img.naturalWidth/img.naturalHeight
 const ratio=frontRatio26(Number(card.dataset.frontHint),raw)
 if(!(ratio>0&&Number.isFinite(ratio)))return
 if(img.parentElement===card)img.style.objectFit=ratio===raw?'contain':'fill'
 else if(ratio!==raw)card.style.backgroundSize='100% 100%' 
 const initial=card.front25??={w:parseFloat(card.style.width),h:parseFloat(card.style.height)}
 const hero=card.closest('.hero'),row=card.closest('.rack')
 const max=hero?Math.min(200,hero.clientWidth||200):row?Infinity:initial.w
 const height=Math.min(initial.h,max/ratio)
 initial.width=height*ratio
 initial.height=height
 if(row){
  // Reserve the original spaces for decorations and books without a loaded cover.
  const cards=Array.from(row.children).filter(el=>el.classList.contains('book'))
  const total=cards.reduce((sum,c)=>sum+(c.front25?.width??parseFloat(c.style.width))+3,0)
  const fixed=cards.reduce((sum,c)=>sum+(c.front25?0:parseFloat(c.style.width))+3,0)
  const factor=row.clientWidth&&total>fixed?Math.max(.01,Math.min(1,(row.clientWidth*.96-fixed)/(total-fixed))):1
  for(const c of cards)if(c.front25){
   c.style.width=c.front25.width*factor+'px'
   c.style.height=c.front25.height*factor+'px'
  }
 }else{
  card.style.width=initial.width+'px'
  card.style.height=height+'px'
 }
 if(hero&&hero.parentNode===dialog&&active&&card.dataset.a==='show'+active.id){
  coverSizes25.set(active,{src:active.cover||active.coverUrl,ratio})
  const facts=dialog.querySelector('#facts25')
  if(facts)facts.innerHTML=bookFacts(sized25(active))
 }
}
function frontLoaded25(img){fitFront25(img.parentElement,img)}
function book(b,scale,side){
 let w=(side?b.d:b.w)*scale,h=b.h*scale,i=b.art,photo=side?b.back:b.cover
 let bg=b.scene!=null?'background-image:url('+nookSheet+');background-size:300% 100%;background-position:'+b.scene*50+'% 0':photo&&(side||b.nook)?'background-image:url('+photo+');background-size:'+(side||b.undo993?.[side?'back':'cover']?'100% 100%':'contain')+';background-position:center;background-repeat:no-repeat':!photo&&(!side||b.nook)&&i!=null?'background-image:url(art.webp);background-size:400% 300%;background-position:'+i%4*100/3+'% '+Math.floor(i/4)*50+'%':''
 return '<button data-front-hint="'+(side||b.nook?0:frontHint26(b))+'" data-angle="'+leanAngle(b)+'" data-solid="'+(+(!b.nook&&!b.decor&&!b.decoration))+'" '+(sort==='series' &&b.series&&!b.nook?'data-group="'+esc(side?b.part||'◆':b.series+(b.part?' · '+b.part:''))+'" ':'')+'aria-label="'+esc(b.title)+'" data-a="show'+b.id+'" class="book '+(b.nook?'nook':'')+'" style="width:'+w+'px;height:'+h+'px;background-color:'+(side&&b.tone?b.tone:b.color)+';'+bg+'">'+(!side&&!photo&&/^https:\/\/((?:www\.)?gutenberg\.org|otava\.kauppakv\.fi|kirjat\.finlit\.fi|siltala\.fi|is[0-9]+\.mzstatic\.com|books\.google\.com|covers\.openlibrary\.org|api\.finna\.fi)\//.test(b.coverUrl)?'<img alt="" referrerpolicy="no-referrer" src="'+esc(b.coverUrl)+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:1" onload="frontLoaded25(this)" onerror="this.hidden=true">':'')+(side&&!photo&&!b.nook&&!b.tone&&(b.cover||/^https:\/\/((?:www\.)?gutenberg\.org|otava\.kauppakv\.fi|kirjat\.finlit\.fi|siltala\.fi|is[0-9]+\.mzstatic\.com|books\.google\.com|covers\.openlibrary\.org|api\.finna\.fi)\//.test(b.coverUrl))?'<img class="tint" alt="" referrerpolicy="no-referrer" src="'+esc(b.cover||b.coverUrl)+'" onerror="this.hidden=true">':'')+(!side&&photo&&!b.nook?'<img style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:1" alt="" onerror="this.hidden=true" onload="frontLoaded25(this)" src="'+esc(photo)+'">':'')+(photo||b.nook?'':side?'<span class="back" >✦<span>'+esc(b.title)+'</span><b>'+esc(b.part||'◆')+'</b></span>':'<span class="face">'+esc(String(b.author||'').replace(/^([^,;]+),\s*([^,;]+)$/,'$2 $1'))+'<strong style="font-size:'+Math.min(12.5,145/Math.max(...String(b.title).split(/\s+/).map(w=>w.length),1))+'cqw">'+esc(b.title)+'</strong></span>')+'</button>'
}
// Allocate horizontal space before wrapping. Only upright neighbours can carry weight.
function leanAngle(b){
 return !b.nook&&!b.decor&&!b.decoration?(b.lean==='left'?-1:b.lean==='right'?1:0)*.14:0
}
function supportRow(row){
 const nodes=[...row.children],dirs=nodes.map(n=>Number(n.dataset.angle)||0),fixed=new Set()
 row.style.paddingInline='3%'
 row.style.justifyContent='flex-start'
 nodes.forEach((node,i)=>{
  const angle=dirs[i],right=angle>0,j=i+Math.sign(angle),support=nodes[j]
  if(!angle||fixed.has(i)||support&&(support.dataset.solid!=='1'||support.dataset.tilted))return
  const height=parseFloat(getComputedStyle(node).height)
  const reach=Math.min(height*Math.sin(.14),support?parseFloat(getComputedStyle(support).height)*Math.tan(.14):Infinity)
  if(!reach||support&&height*Math.sin(.14)-reach>parseFloat(getComputedStyle(support).width))return
  if(support){fixed.add(j);support.style.transform='none'}
  else if(right)node.style.marginLeft='auto'
  node.style[right?'marginRight':'marginLeft']=Math.ceil(reach)+'px'
  node.style.transition='none'
  node.style.transformOrigin=right?'right bottom':'left bottom'
  node.style.transform='rotate('+angle+'rad)'
  node.dataset.tilted='1'
 })
}
function racks(){
 let el=$('#rack');if(!el||page==='stats')return
 const named=new Map()
 for(const b of books)if(!b.nook&&String(b.author||'').includes(','))named.set(byline(b.author).toLowerCase(),authorParts(b.author))
 const partsFor=b=>named.get(byline(b.author).toLowerCase())||authorParts(b.author)
 const query32=term.normalize('NFC').trim().replace(/\s+/gu,' ').toLowerCase()
 let list=books.filter(b=>(page!=="home"||!room||onShelf(b,room))&&(page==='loans'?b.loan:page==='wish'?b.wish:!b.wish||!!room)&&(!query32||[b.title,b.originalTitle,authorTerms(b.author,partsFor(b)),b.series,b.genre,b.isbn,b.loan,b.contributors,b.publisher,b.language,b.work,b.isbn10,...(b.tags||[]),typeof rooms==='undefined'?'':rooms.filter(r=>onShelf(b,r.id)).map(roomName).join(' ')].join(' ').toLowerCase().includes(query32)))
 if(typeof tagFilter!=='undefined'&&tagFilter)list=list.filter(b=>b.tags?.some(x=>x.toLowerCase()===tagFilter))
 if(typeof languageFilter!=='undefined'&&languageFilter)list=list.filter(b=>!b.nook&&(langCode(b.language)||'?')===languageFilter)
 if(typeof readFilter!=='undefined'&&readFilter)list=list.filter(b=>!b.nook&&(readFilter==='loan'?b.loan:stateOf(b)===readFilter))
 if(page==='home'&&sort==='manual'&&typeof manualList==='function')list=manualList(list)
 if(sort!=='manual'){
 const order=/^(finished|acquired|published)(Asc|Desc)$/.exec(sort)
 const sorted=list.filter(b=>!b.nook)
 if(sort==='author'){
  const compare=compareAuthors(),keys=new Map(sorted.map(b=>[b,partsFor(b)]))
  sorted.sort((a,b)=>compare(keys.get(a),keys.get(b))||a.title.localeCompare(b.title,en?'en':'fi',{numeric:true}))
 }else if(order){
  const direction=order[2]==='Asc'?1:-1
  const valid=value=>{
   const d=String(value||'').trim()
   return /^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d)?d:''
  }
  function dateKey(b){
   if(order[1]==='acquired')return valid(b.acquired)
   if(order[1]==='finished')return (Array.isArray(b.sessions)?b.sessions:[]).reduce((last,x)=>{
    const end=valid(x?.end)
    return end>last?end:last
   },'')
   return valid(b.published)||(/^\d{4}$/.test(String(b.year||'').trim())?String(b.year).trim():'')
  }
  const dates=new Map(sorted.map(b=>[b,dateKey(b)]))
  sorted.sort((a,b)=>{
   const x=dates.get(a),y=dates.get(b)
   if(!x||!y)return Number(!x)-Number(!y)
   const year=Number(x.slice(0,4))-Number(y.slice(0,4))
   if(year)return direction*year
   if(x.length!==y.length)return y.length-x.length
   return direction*x.localeCompare(y)
  })
 }else if(sort==='color')sortColours1178(sorted)
 else sorted.sort((a,b)=>String(a[sort]||'').localeCompare(String(b[sort]||''),en?'en':'fi',{numeric:true})*(sort==='added'?-1:1)||(a.series&&a.series===b.series?a.part-b.part:0))
 list=list.map(b=>b.nook?b:sorted.shift())
 }
 el.items53=list
 const zoom=typeof shelfZoom1132==="undefined"?1:shelfZoom1132.scale(el,list.length>0)
 if(!list.length){el.innerHTML='<div class="shelf"><div class="empty rack">'+t('Ei kirjoja tässä näkymässä','No books here')+'<p>'+btn('add',t('Lisää kirja','Add book'),'primary')+'</p></div><div class="rack"></div><div class="rack"></div></div>';return}
 const width=Math.max(1,(el.clientWidth-14)*(spine?.93:.96))
 const widest=list.reduce((max,b)=>Math.max(max,spine?Number(b.d)+b.h*Math.abs(Math.sin(leanAngle(b))):b.w),1)
 const scale=Math.min(zoom*Math.min(spine?1.14:.99,width/(spine?304:466)),Math.max(1,width-4)/widest)
 let rows=[],row='',used=0
 for(let b of list){let size=(spine?Number(b.d)+Number(b.h)*Math.sin(Math.abs(leanAngle(b))):b.w)*scale+(spine?0:3);if(row&&used+size>width){rows.push(row);row='';used=0}row+=book(b,scale,spine);used+=size}
 rows.push(row)
 const height=Math.max(Math.min(200,200*zoom),scale*238+30)
 el.style.setProperty('--bay',height+'px')
 while(rows.length<Math.ceil((innerHeight-120)/(height+16)))rows.push('')
 el.innerHTML='<div class="shelf">'+rows.map(r=>'<div class="rack '+(spine?'spines':'')+'">'+r+'</div>').join('')+'</div>'
 if(spine)el.querySelectorAll(".spines:has([data-angle]:not([data-angle='0']))").forEach(supportRow)
 if(typeof refresh52==="function")refresh52()
}
let layoutWidth12=innerWidth
window.onresize=()=>{
 if(innerWidth===layoutWidth12)return
 layoutWidth12=innerWidth
 const y=scrollY,top=dialog.scrollTop
 if($('#rack'))racks()
 scrollTo(0,y);dialog.scrollTop=top
}
let active
function authorParts(name){
 const raw=String(name||'').normalize('NFC').trim().replace(/\s+/gu,' ')
 const explicit=raw.match(/^([^,;]+), *([^,;]+)$/u)
 if(explicit)return [explicit[1].trim(),explicit[2].trim()]
 if(/[,;]/.test(raw))return [raw,'']
 const words=raw.split(' ')
 let i=words.length-1
 while(i>1&&/^(van|von|de|da|del|den|der|di|du|la|le|dos|des|zu|zur)$/iu.test(words[i-1]))i--
 return [words.slice(i).join(' '),words.slice(0,i).join(' ')]
}
function byline(name){return authorParts(name).reverse().filter(Boolean).join(' ')}
function authorTerms(name,parts=authorParts(name)){
 const [family,given]=parts
 return [name,byline(name),family+', '+given,family+','+given].join(' ')
}
function compareAuthors(){
 const collator=new Intl.Collator(en?'en':'fi',{sensitivity:'accent',numeric:true})
 return (x,y)=>Number(!x[0])-Number(!y[0])||collator.compare(x[0],y[0])||collator.compare(x[1],y[1])
}
function dateText(s){
 return /^\d{4}-\d\d-\d\d$/.test(s)?new Date(s+'T12:00:00').toLocaleDateString(en?'en-GB':'fi-FI'):s
}
function starControl(){
 return '<div class="rating" role="slider" tabindex="0" aria-label="'+t('Tähtiarvio','Star rating')+'" aria-valuemin="0" aria-valuemax="5" style="position:relative;width:100%;margin:0;align-items:center;height:48px;color:#a47722;cursor:pointer;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none">'+
 Array.from({length:5},()=>'<svg aria-hidden="true" style="width:20%;height:24px;pointer-events:none" viewBox="0 0 24 24"><svg width="0" height="24" overflow="hidden"><path d="M12 2 15 9 23 9 17 14 19 22 12 17.5 5 22 7 14 1 9 9 9Z" fill="currentColor"/></svg><path d="M12 2 15 9 23 9 17 14 19 22 12 17.5 5 22 7 14 1 9 9 9Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="none"/></svg>').join('')+
 '<span hidden style="position:absolute;left:50%;transform:translateX(-50%);bottom:calc(100% + 24px);z-index:5;pointer-events:none;white-space:nowrap;border-radius:20px;background:#103e31;color:white;font-size:19px;font-weight:700;padding:8px 18px;box-shadow:0 3px 14px #0003"></span></div>'
}
function bindStars(value){
 const el=dialog.querySelector('.rating'),tip=el.querySelector('span'),stars=el.querySelectorAll('svg svg')
 let pointer=null,busy=false
 function paint(n,preview=false){
  stars.forEach((s,i)=>s.setAttribute('width',24*Math.max(0,Math.min(1,n-i))))
  tip.textContent=n?n.toLocaleString(en?'en':'fi')+' / 5':t('Ei arviota','Unrated')
  tip.hidden=!preview
  el.setAttribute('aria-valuenow',n)
  el.setAttribute('aria-valuetext',tip.textContent)
 }
 function pick(e){
  const box=el.getBoundingClientRect()
  if(e.clientX<box.left-8)return 0
  return Math.min(20,Math.max(1,Math.ceil((e.clientX-box.left)*20/box.width)))/4
 }
 async function commit(n,key=false){
  paint(n,key)
  if(n===value)return
  busy=true
  const top=dialog.scrollTop,id=active.id
  if(await change({rating:n})){
   if(!dialog.open)show(books.find(x=>x.id===id));dialog.scrollTop=top
   if(key){
    const slider=dialog.querySelector('.rating')
    slider.focus({preventScroll:true});slider.querySelector('span').hidden=false
   }
  }else{busy=false;paint(value)}
 }
 function cancel(){pointer=null;paint(value)}
 el.onpointerdown=e=>{
  if(busy||!e.isPrimary||e.button!==0)return
  pointer=e.pointerId;el.setPointerCapture(pointer);paint(pick(e),true)
 }
 el.onpointermove=e=>{
  if(!busy&&(pointer===e.pointerId||pointer===null&&e.pointerType==='mouse'&&!e.buttons))paint(pick(e),true)
 }
 el.onpointerleave=()=>{if(pointer===null&&!busy)paint(value)}
 el.onpointercancel=el.onlostpointercapture=e=>{if(pointer===e.pointerId)cancel()}
 el.onpointerup=e=>{
  if(pointer!==e.pointerId)return
  pointer=null;commit(pick(e))
 }
 el.onblur=()=>{if(!busy)cancel()}
 el.onkeydown=e=>{
  if(e.key==='Escape'&&pointer!==null){e.preventDefault();cancel();return}
  const next={Home:0,End:5,ArrowLeft:value-.25,ArrowDown:value-.25,ArrowRight:value+.25,ArrowUp:value+.25}[e.key]
  if(next===undefined)return
  e.preventDefault()
  if(!busy&&pointer===null)commit(Math.min(5,Math.max(0,next)),true)
 }
 paint(value)
}
function bookFacts(b){
 const history=logs(b),last=history.at(-1)
 const language=x=>{try{return x&&new Intl.DisplayNames([en?'en':'fi'],{type:'language'}).of(langCode(x))||x}catch{return x}}
 const fields=[
 [t('Sijainti','Location'),invName(b)],
 [t('Muoto','Format'),formats()[b.format||'print']],
 [t('Painos','Edition'),b.edition==='Taskukirja'?t('Taskukirja','Mass market paperback'):b.edition],
 [t('Kustantaja','Publisher'),b.publisher],
 [t('Julkaistu','Published'),dateText(b.published)||b.year],
 [t('Ensijulkaisu','First published'),b.originalYear],
 [t('Kieli','Language'),language(b.language)],
 [t('Alkuperäiskieli','Original language'),language(b.originalLanguage)],
 [t('Muut tekijät','Contributors'),b.contributors],
 ['ISBN',b.isbn],['ISBN-10',b.isbn10&&isbnKey(b.isbn10)===isbnKey(b.isbn)?b.isbn10:''],
 [t('Teostunniste','Work ID'),b.work],
 [t('Mitat','Dimensions'),!['audio','ebook'].includes(b.format)&&b.w&&b.h&&b.d?[b.w,b.h,b.d].map(measure11).join(' × ')+(b.sizeSource==='estimate'&&Object.keys(b.imageRatio993||{}).length?t(' (kuvasta arvioitu)',' (estimated from photo)'):'')+(b.measurements?sizeLabel971(b):b.sizeSource==='estimate'?t(' (arvio)',' (estimate)'):b.sizeSource==='Open Library'?' · Open Library':''):''],
 [t('Omistus','Ownership'),copiesOf(b)?copiesOf(b)+t(' kpl',' copies'):holdingLabels()[holdingOf(b)]],
 [t('Hyllyt','Shelves'),rooms.filter(r=>onShelf(b,r.id)).map(roomName).join(' · ')],
 [t('Hankittu','Acquired'),dateText(b.acquired)],[t('Lisätty','Added'),dateText(b.added)],
 [t('Lainassa','On loan'),b.loan],[t('Aloitettu','Started'),dateText(b.read?last?.start:b.started)],
 [t('Viimeksi luettu','Last read'),dateText(last?.end)],[t('Lukukerrat','Read count'),history.length]]
 return '<dl style="grid-template-columns:minmax(0,40%) minmax(0,1fr);overflow-wrap:anywhere">'+fields.filter(x=>x[1]).map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'
}
function tagRow(b){
 const style='padding:5px 1px;min-height:32px;font-size:13px;font-weight:450;overflow-wrap:anywhere;line-height:1.35'
 const links=(b.tags||[]).map((tag,i)=>'<button class="plain" data-tag-index="'+i+'" style="'+style+';text-decoration:underline;text-underline-offset:3px;text-decoration-color:#9baea1">#'+esc(tag)+'</button>').join('')
 const icon=shelfIcon('M3 3h9l9 9-9 9-9-9Z M9 7.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0').replace('<svg ','<svg aria-hidden="true" style="width:16px;height:16px" ')
 return '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:0 12px;margin-top:8px">'+links+
 '<button id="addTag" class="plain" aria-expanded="false" aria-controls="tagEntry" style="'+style+';display:inline-flex;align-items:center;gap:4px;font-weight:600">'+icon+t('Lisää tagi','Add tag')+'</button></div>'+
 '<form id="tagEntry" hidden><div style="display:flex;gap:5px"><input style="flex:1;font-size:16px" required aria-label="'+t('Tagin nimi','Tag name')+'" placeholder="'+t('Tagin nimi','Tag name')+'"><button class="primary">'+t('Lisää','Add')+'</button><button type="button" class="plain">'+t('Peru','Cancel')+'</button></div><small role="status"></small></form>'
}
function bindTagEntry(b){
 const form=$('#tagEntry'),toggle=$('#addTag'),input=form.querySelector('input'),status=form.querySelector('small')
 const close=()=>{form.hidden=true;toggle.setAttribute('aria-expanded','false');form.reset();status.textContent='';toggle.focus()}
 toggle.onclick=()=>{
  if(!form.hidden)return close()
  form.hidden=false;toggle.setAttribute('aria-expanded','true');input.focus()
 }
 form.querySelector('[type=button]').onclick=close
 form.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close()}}
 form.onsubmit=async e=>{
  e.preventDefault()
  const tags=parseTags([...(b.tags||[]),input.value].join(','))
  if(tags.length<=(b.tags||[]).length){
   status.textContent=t('Anna uusi tagi.','Enter a new tag.');input.select();return
  }
  const top=dialog.scrollTop
  form.inert=true
  if(await save(books.map(x=>x===b?{...x,tags}:x))){
   if(!dialog.open)show(books.find(x=>x.id===b.id));dialog.scrollTop=top
  }else form.inert=false
 }
}
function show(b,details=false){
 if(!b.nook&&!b.decor&&!b.decoration&&books.includes(b))history104("recent",b.id)
 if(!details&&b.nook&&[0,1,2].includes(b.scene)&&typeof openWorld==="function"){active=b;return openWorld(b)}
 active=b
 const bits=[b.year,b.genre,b.pages&&b.pages+t(' s.',' pp.'),b.binding==='hard'?t('Kovakantinen','Hardcover'):b.binding==='soft'?t('Pehmeäkantinen','Paperback'):'']
 const rating=Number(b.rating)||0
 modal(b.nook?'Book Nook':b.title,'<div class="hero">'+book(b,Math.min(1.25,200/b.w,245/b.h),false)+'</div>'+
 (b.nook?'':'<div class="details"><h2>'+esc(byline(b.author))+'</h2>'+seriesLink(b)+'<div class="tags">'+bits.filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'+
 '<div style="display:grid;grid-template-columns:minmax(0,1fr) min(48%,170px);gap:10px;align-items:center;margin:10px 0">'+
 '<button data-a="journal" class="'+(b.read?'on':'')+'" style="min-height:48px;padding:7px 5px;line-height:1.3;overflow-wrap:anywhere">'+t('Lukupäiväkirja','Reading journal')+
 '<span style="display:block;font-size:13px;font-weight:400;margin-top:2px">'+(b.read?'✓ ':'')+esc(progressOf(b))+'</span></button>'+starControl()+'</div>'+
 '<div class="tools">'+btn('edit',t('Muokkaa','Edit'))+btn('member105',t('Hyllyt','Shelves'))+(b.wish?btn('own',t('Siirrä hyllyyn','Move to shelf')):(!copiesOf(b)&&!b.loan?btn('own',t('Merkitse omaksi','Mark owned')):btn('loan',b.loan?t('Palauta','Return'):t('Lainaa','Lend'))))+'</div>'+
 (books.includes(b)&&eligible54(b)?btn('place54',svg104('location54')+esc(invName(b)||t('Lisää sijainti','Add location')),'plain wide place54'):'')+
 panel103(b)+import118.details(b)+story118.details(b)+(b.description?'<h3>'+t('Kuvaus','Description')+'</h3><div id="desc103"></div>':'')+
 '<details><summary>'+t('Oma kirjani','My copy')+'</summary>'+esc([invName(b),b.acquired,b.loan].filter(Boolean).join(' · '))+bookPrices985(b)+'</details>'+
 '<details><summary>'+t('Lukukokemukseni','My reading experience')+'</summary><div id="experience103">'+btn('journal',t('Lukupäiväkirja','Reading journal'),'wide')+
 (b.review?'<details '+(b.spoiler?'':'open')+'><summary>'+(b.spoiler?t('Juonipaljastus','Spoiler'):t('Sanallinen arvio','Written review'))+'</summary><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(b.review)+'</p></details>':'')+
 private992(b)+'</div></details><details><summary>'+t('Kirjan tiedot','Book details')+'</summary><div id="facts25">'+bookFacts(sized25(b))+'</div></details>'+editionInfo(b)+'<div id="related103"></div>'+tagRow(b)+
 (uid?btn('communityPhotos',t('Yhteisön kuvat','Community photos'),'wide')+btn('suggestCatalog',t('Ehdota tietoja','Suggest details'),'wide'):'')+
 (needsCover(b)?btn('cvSingle',t('Hae kansi käsin','Search for a cover'),'wide'):'')+'</div>')+
 (b.nook&&rooms.length>1?btn('transfer',t('Hylly · ','Shelf · ')+esc(roomName(rooms.find(r=>r.id===roomOf(b))||rooms[0])),'wide'):'')+
 '<small>'+t('Oma järjestys','Custom order')+'</small><div class="row">'+btn('left','← '+t('Siirrä','Move'))+btn('right',t('Siirrä','Move')+' →')+btn('remove',t('Poista','Delete'),'danger')+'</div>')
 if(!b.nook){bookVisibility101(b);bindStars(rating);bindTagEntry(b);detail103(b);checkSpine12(b)}
 for(const el of dialog.querySelectorAll('[data-tag-index]'))el.onclick=()=>{
  const tag=b.tags[+el.dataset.tagIndex]
  const matches=books.filter(x=>!x.nook&&x.tags?.some(v=>v.toLowerCase()===tag.toLowerCase()))
  modal('#'+tag+' · '+matches.length,btn('show'+b.id,t('Takaisin kirjaan','Back to book'),'wide')+matches.map(x=>btn('show'+x.id,esc([x.title,x.author,x.wish?t('Toive','Wishlist'):''].filter(Boolean).join(' · ')),'result')).join(''))
 }
}
const onlineCover=s=>/^https:\/\/((?:www\.)?gutenberg\.org|otava\.kauppakv\.fi|kirjat\.finlit\.fi|siltala\.fi|is[0-9]+\.mzstatic\.com|books\.google\.com|covers\.openlibrary\.org|api\.finna\.fi)\//.test(s)
// Detect long, nearly parallel edges on a small copy. Work in normalized coordinates.
function detectBook(src,ratio){
 const c=document.createElement('canvas'),s=384/Math.max(src.width,src.height)
 const w=c.width=Math.max(2,Math.round(src.width*s)),h=c.height=Math.max(2,Math.round(src.height*s))
 const ctx=c.getContext('2d');ctx.drawImage(src,0,0,w,h)
 const pix=ctx.getImageData(0,0,w,h).data
 function edges(vertical,start,end,tilt=0){
  const n=vertical?w:h,m=vertical?h:w,step=vertical?4:w*4
  const sign=new Uint8Array(n*m),grad=new Float32Array(n*m),a=Math.max(0,Math.floor(start)),z=Math.min(m,Math.ceil(end))
  for(let y=a;y<z;y++)for(let x=1;x<n-1;x++){
   const yy=vertical?y:Math.round(y+tilt*(x-h/2))
   if(yy<0||yy>=m)continue
   const j=4*(vertical?y*w+x:x*w+yy)
   let contrast=0,wide=0
   for(let k=j;k<j+3;k++){
    contrast+=Math.abs(pix[k+step]-pix[k-step])
    if(x>=3&&x<n-3)wide+=Math.abs(pix[k+3*step]-pix[k-3*step])
   }
   sign[y*n+x]=pix[j+step]+pix[j+step+1]+pix[j+step+2]>pix[j-step]+pix[j-step+1]+pix[j-step+2]
   grad[y*n+x]=Math.min(1,Math.max(0,(contrast-8)/95))*.7+.3*Math.min(1,Math.max(0,(wide-15)/120))
  }
  let lines=[]
  for(let x=1;x<n-1;x++){
   let best={score:0,x,k:0}
   const delta=1.6/Math.max(8,z-a)
   for(let k=-Math.floor(.5/delta)*delta;k<=.50001;k+=delta){
    let score=0,positive=0,negative=0
    let coord=x+k*(a-m/2+(vertical?0:tilt*(x-h/2)))
    for(let y=a;y<z;y++,coord+=k){
     const p=Math.round(coord)
     if(p>0&&p<n-1){
      const g=grad[y*n+p]
      score+=g
      if(sign[y*n+p])positive+=g
      else negative+=g
     }
    }
    score=(score-.65*Math.min(positive,negative))/Math.max(1,z-a)
    if(!vertical)score/=1+Math.abs(k+tilt)*.6
    if(score>best.score)best={score,x,k}
   }
   lines.push(best)
  }
  const distinct=[]
  for(const l of lines.sort((u,v)=>v.score-u.score)){
   if(distinct.every(r=>Math.abs(l.x-r.x)>2))distinct.push(l)
   if(distinct.length===48)break
  }
  return distinct
 }
 function pair(lines,n,expected,vertical){
  let best=-1,result
  for(const l of lines)for(const r of lines){
   const gap=r.x-l.x
   if(gap<n*(vertical?.018:.28)||gap<expected*.32||gap>expected*2.7)continue
   const score=(l.score+r.score+Math.min(l.score,r.score))/
    (1+1.6*Math.abs(l.k-r.k)+.55*Math.abs(Math.log(gap/expected))+Math.abs((l.x+r.x)/n-1))
   if(score>best){best=score;result=[l,r]}
  }
  if(best>.32)return result
  return [-1,1].map(sign=>({x:(n+sign*expected)/2,k:0}))
 }
 const [l,r]=pair(edges(true,h*.21,h*.79),w,Math.min(w*.93,h*.8*ratio),true)
 const gap=r.x-l.x
 const [u,d]=pair(edges(false,l.x+gap*.07,r.x-gap*.07,(l.k+r.k)/2),h,Math.min(.94*h,Math.max(.56*h,gap/ratio)),false)
 // Refit each coarse line to local colour transitions in the original pixels.
 const raw=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,src.width,src.height).data
 function refine(line,vertical,a,b){
  if(!line.score)return
  const n=vertical?w:h,m=vertical?h:w,N=vertical?src.width:src.height,M=vertical?src.height:src.width
  const step=vertical?4:4*M // horizontal scan steps by source width
  const radius=Math.max(1,Math.round(N/n*.65))
  let weight=0,X=0,Y=0,YY=0,XY=0
  for(let i=0;i<100;i++){
   const y=a+(b-a)*(.05+.9*i/99),v=Math.floor(y*M/m),dy=y-m/2
   if(v<0||v>=M)continue
   const center=(line.x+.5+line.k*dy)*N/n
   let peak=0,hit
   for(let x=Math.round(center-3*N/n);x<=center+3*N/n;x++){
    if(x<radius||x>=N-radius)continue
    const j=4*(vertical?v*N+x:x*M+v)
    let diff=0
    for(let c=0;c<3;c++)diff+=Math.abs(raw[j+c+radius*step]-raw[j+c-radius*step])
    const score=Math.min(180,diff)/(1+((x-center)*n/N)**2*.36)
    if(score>peak){peak=score;hit=x}
   }
   if(peak<24)continue
   const x=(hit+.5)*n/N
   weight+=peak;X+=peak*x;Y+=peak*dy;YY+=peak*dy*dy;XY+=peak*x*dy
  }
  if(weight<1500||weight*YY<=Y*Y)return
  const k=(weight*XY-X*Y)/(weight*YY-Y*Y)
  if(Math.abs(k-line.k)*Math.max(30,b-a)>5)return
  line.k=k;line.x=(X-k*Y)/weight
 }
 refine(l,true,u.x,d.x);refine(r,true,u.x,d.x)
 for(const edge of [u,d])refine(edge,false,l.x+l.k*(edge.x-h/2),r.x+r.k*(edge.x-h/2))
 function cross(v,b){
  const x=(v.x+v.k*(b.x-h/2-b.k*w/2))/(1-v.k*b.k)
  const y=b.x+b.k*(x-w/2)
  return [x/w,y/h].map(x=>Math.max(0,Math.min(1,x)))
 }
 const points=[cross(l,u),cross(r,u),cross(r,d),cross(l,d)]
 return validCorners(points)?points:[[.1,.05],[.9,.05],[.9,.95],[.1,.95]]
}
function validCorners(p){
 return p.every(([x,y],i)=>{
  const [a,b]=p[(i+1)%4],[c,d]=p[(i+2)%4]
  return (a-x)*(d-y)-(b-y)*(c-x)>.0005
 })
}
// Inverse projective mapping with bilinear sampling.
function rectify(src,points,ratio,height){
 const out=document.createElement('canvas'),w=out.width=Math.max(4,Math.min(1000,Math.round(height*ratio))),h=out.height=height
 const ctx=out.getContext('2d'),image=ctx.createImageData(w,h),dst=image.data
 const W=src.width,H=src.height,pix=src.getContext('2d').getImageData(0,0,W,H).data
 const [[a,b],[c,d],[e,f],[g,j]]=points
 const dx=a-c+e-g,dy=b-d+f-j,det=(c-e)*(j-f)-(g-e)*(d-f)
 const k=(dx*(j-f)-dy*(g-e))/det,l=((c-e)*dy-(d-f)*dx)/det
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,z=1+k*u+l*v
  const X=(W-1)*(a+(c-a+c*k)*u+(g-a+g*l)*v)/z,Y=(H-1)*(b+(d-b+d*k)*u+(j-b+j*l)*v)/z
  const i=Math.min(W-2,Math.floor(X)),m=Math.min(H-2,Math.floor(Y)),fx=X-i,fy=Y-m
  const p=4*(m*W+i),q=4*(y*w+x)
  for(let t=0;t<3;t++){
   const A=p+t,B=A+4*W
   dst[q+t]=(1-fy)*((1-fx)*pix[A]+fx*pix[A+4])+fy*((1-fx)*pix[B]+fx*pix[B+4])
  }
  dst[q+3]=255
 }
 ctx.putImageData(image,0,0);return out
}
async function cropPhoto(source,side,ratio,whole=false){
 const img=new Image(),url=typeof source==='string'?source:URL.createObjectURL(source)
 try{img.src=url;await img.decode()}finally{if(typeof source!=='string')URL.revokeObjectURL(url)}
 let src=document.createElement('canvas'),s=Math.min(1,2000/Math.max(img.naturalWidth,img.naturalHeight))
 src.width=Math.max(2,Math.round(img.naturalWidth*s));src.height=Math.max(2,Math.round(img.naturalHeight*s))
 src.getContext('2d',{willReadFrequently:true}).drawImage(img,0,0,src.width,src.height)
 function rotate(){
  const c=document.createElement('canvas');c.width=src.height;c.height=src.width
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.translate(c.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(src,0,0);src=c
 }
 if(!whole&&src.width>src.height*1.25)rotate()
 const box=document.createElement('dialog')
 box.style.cssText='max-height:96dvh;padding:14px;width:min(98vw,560px)'
 box.innerHTML='<strong>'+t(side?'Rajaa selkämys':'Rajaa kansi',side?'Crop spine':'Crop cover')+'</strong><div style="display:flex;align-items:center;gap:8px;height:96px"><div class="proof" style="flex:1;min-width:0;display:grid;place-items:center"></div><canvas class="lens" width="184" height="184" style="width:92px;height:92px;border-radius:12px"></canvas></div><div class="tools" style="display:flex;flex-wrap:wrap;gap:4px;margin:6px 0"></div><canvas class="work" style="display:block;width:100%;height:clamp(150px,calc(92dvh - 295px),540px);touch-action:none;cursor:crosshair;border-radius:6px"></canvas><small>'+t('Vedä pisteitä. Zoomaa nipistämällä tai painikkeilla. Siirrä kuvaa vetämällä muualta.','Drag corners. Pinch or use buttons to zoom. Drag elsewhere to pan.')+'</small><div class="row"><button>'+t('Peruuta','Cancel')+'</button><button class="primary">'+t('Käytä rajausta','Apply crop')+'</button></div>'
 const view=box.querySelector('.work'),ctx=view.getContext('2d'),proof=box.querySelector('.proof'),lens=box.querySelector('.lens').getContext('2d')
 const [cancel,accept]=box.querySelectorAll('button')
 let points,index=-1,activeCorner=0,frame,z=1,X=0,Y=0,W,H,gesture
 const touches=new Map()
 function paint(){
  const cw=view.clientWidth,ch=view.clientHeight
  const factor=Math.min((cw-32)/src.width,(ch-32)/src.height)*z
  W=src.width*factor;H=src.height*factor
  const clamp=(v,d,m)=>Math.max(Math.min(16,m-d-16),Math.min(Math.max(16,m-d-16),v))
  X=W<=cw-32?(cw-W)/2:clamp(X,W,cw)
  Y=H<=ch-32?(ch-H)/2:clamp(Y,H,ch)
  view.width=cw*2;view.height=ch*2
  ctx.scale(2,2);ctx.fillStyle='#182523';ctx.fillRect(0,0,cw,ch)
  ctx.translate(X,Y);ctx.drawImage(src,0,0,W,H)
  ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x*W,y*H));ctx.closePath()
  ctx.strokeStyle='#ffcf65';ctx.lineWidth=2;ctx.stroke()
  ctx.rect(0,0,W,H);ctx.fillStyle='#061d2088';ctx.fill('evenodd')
  points.forEach(([x,y],i)=>{
   ctx.beginPath();ctx.arc(x*W,y*H,8,0,Math.PI*2);ctx.fillStyle=i===activeCorner?'#cf8626':'#0c523d';ctx.fill();ctx.strokeStyle='white';ctx.stroke()
  })
  const [x,y]=points[activeCorner],mag=Math.max(2,6*factor)
  lens.fillStyle='#172522';lens.fillRect(0,0,184,184)
  lens.drawImage(src,92-x*src.width*mag,92-y*src.height*mag,src.width*mag,src.height*mag)
  lens.beginPath()
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){lens.moveTo(92+a*6,92+b*6);lens.lineTo(92+a*46,92+b*46)}
  lens.lineWidth=6;lens.strokeStyle='black';lens.stroke();lens.lineWidth=3;lens.strokeStyle='#ffdb63';lens.stroke()
  reset.textContent=Math.round(z*100)+' %'
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{
   const preview=rectify(src,points,ratio993(src,points),side?540:180)
   if(side&&ratio<.45){
    const strip=document.createElement('canvas');strip.width=preview.height;strip.height=preview.width
    const g=strip.getContext('2d');g.translate(0,strip.height);g.rotate(-Math.PI/2);g.drawImage(preview,0,0)
    strip.style.cssText='width:100%;max-height:92px;object-fit:contain';proof.replaceChildren(strip)
   }else{
    preview.style.cssText='height:92px;max-width:100%;object-fit:contain';proof.replaceChildren(preview)
   }
  })
 }
 let adjusted=false
 function detect(){adjusted=false;points=detectBook(src,ratio);z=1;activeCorner=0;paint()}
 function action(label,fn){
  const button=document.createElement('button');button.textContent=label;button.onclick=fn;button.style.cssText='font-size:14px;padding:5px 9px;min-height:38px;flex:auto';box.querySelector('.tools').append(button);return button
 }
 function zoom(mult,x=view.clientWidth/2,y=view.clientHeight/2,dx=0,dy=0){
  const next=Math.max(1,Math.min(8,z*mult))
  X=x-(x-X)*next/z+dx;Y=y-(y-Y)*next/z+dy;z=next;paint()
 }
 action('−',()=>zoom(1/1.5))
 const reset=action('100 %',()=>zoom(1/z))
 action('+',()=>zoom(1.5))
 action(t('↻ Kierrä','↻ Rotate'),()=>{rotate();detect()})
 action(t('Tunnista','Detect'),detect)
 action(t('Koko kuva','Full image'),()=>{points=[[0,0],[1,0],[1,1],[0,1]];z=1;paint()})
 function pos(e){const r=view.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function pinch(){
  const [[a,b],[c,d]]=touches.values()
  return [(a+c)/2,(b+d)/2,Math.max(1,Math.hypot(c-a,d-b))]
 }
 view.onpointerdown=e=>{
  if(touches.size>=2)return
  const [x,y]=pos(e)
  touches.set(e.pointerId,[x,y]);view.setPointerCapture(e.pointerId)
  if(touches.size===2){index=-1;gesture=pinch();return}
  const distances=points.map(([a,b])=>Math.hypot(a*W+X-x,b*H+Y-y))
  index=Math.min(...distances)<=27?distances.indexOf(Math.min(...distances)):-1
  if(index>=0){activeCorner=index;paint()}
 }
 view.onpointermove=e=>{
  const old=touches.get(e.pointerId)
  if(!old)return
  const [x,y]=pos(e),dx=x-old[0],dy=y-old[1]
  touches.set(e.pointerId,[x,y])
  if(touches.size===2){
   const [u,v,d]=gesture;gesture=pinch();zoom(gesture[2]/d,u,v,gesture[0]-u,gesture[1]-v);return
  }
  if(index<0){X+=dx;Y+=dy;paint();return}
  const next=points.slice()
  next[index]=points[index].map((v,i)=>Math.min(1,Math.max(0,v+(i?dy/H:dx/W))))
  if(validCorners(next)){adjusted=true;points=next;paint()}
 }
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(touches.delete(e.pointerId))index=-1}
 const resize=new ResizeObserver(()=>{if(box.open&&points)paint()})
 resize.observe(view)
 document.body.append(box);box.showModal();if(whole){points=[[0,0],[1,0],[1,1],[0,1]];paint()}else detect()
 return new Promise(resolve=>{
  let result
  box.onclose=()=>{resize.disconnect();cancelAnimationFrame(frame);box.remove();resolve(result)}
  cancel.onclick=()=>box.close()
  accept.onclick=()=>{
   const full=points.every(([x,y],i)=>x===[0,1,1,0][i]&&y===[0,0,1,1][i])
   track11(side?'spine':'cover',full?'whole':adjusted?'adjusted':'auto')
   const aspect=ratio993(src,points)
   if(full){result=compressImage(src,side?'back':'cover');box.close();return}
   const dist=(i,j)=>Math.hypot((points[i][0]-points[j][0])*src.width,(points[i][1]-points[j][1])*src.height)
   const height=Math.max(4,Math.floor(Math.min(1080,1000/aspect,(dist(0,3)+dist(1,2))/2,(dist(0,1)+dist(3,2))/(2*aspect))))
   result=compressImage(rectify(src,points,aspect,height),side?'back':'cover');box.close()}
 })
}
function previewImages(form,b,restore){
 const removed=new Set(restore?.removed),pending=restore?.pending||{},meta=restore?.meta||{}
 for(const k of ['cover','back']){
  const input=form.elements.namedItem(k),box=document.createElement('div')
  {
   const cam=input.cloneNode();cam.removeAttribute('name');cam.hidden=true;cam.setAttribute('capture','environment')
   input.hidden=true
   const tools=document.createElement('div')
   tools.className='grid';tools.style.marginTop='12px'
   const shoot=document.createElement('button'),gallery=document.createElement('button')
   shoot.type=gallery.type='button';shoot.textContent=t('Ota kuva','Take photo');gallery.textContent=t('Valitse galleriasta','Choose from gallery')
   shoot.onclick=()=>pick993(cam);gallery.onclick=()=>pick993(input)
   cam.onchange=()=>{const f=cam.files[0];cam.value='';if(f)crop(f,false,'camera')}
   tools.append(shoot,gallery,cam);input.parentNode.after(tools)
   if(pending[k])input.dataset.cropped='yes'
  }
  input.parentNode.after(box);box.className='preview';box.style.flexWrap='wrap'
  const original=b[k]||(k==='cover'&&onlineCover(b.coverUrl)?b.coverUrl:'')
  let source
  async function crop(file,whole=true,origin=meta[k]?.origin||b.photo993?.[k]?.origin||'unknown'){
   const ratio=Number(form.elements.namedItem(k==='back'?'d':'w').value)/Number(form.elements.namedItem('h').value)
   const submit=form.querySelector(':scope > button.primary');submit.disabled=true
   try{
    let result=await cropPhoto(file,k==='back',ratio>0&&ratio<2?ratio:k==='back'?.15:.67,whole)
    if(result){
     const pic=new Image();pic.src=result;await pic.decode()
     const orig=new Image(),url=typeof file==='string'?file:URL.createObjectURL(file)
     try{orig.src=url;await orig.decode();meta[k]={origin,ratio:pic.width/pic.height,original:orig.width/orig.height}}finally{if(typeof file!=='string')URL.revokeObjectURL(url)}
     source=file;pending[k]=result;removed.delete(k);input.dataset.cropped='yes';redraw();dirty985=true;form.keep993()
    }
   }catch{notice101(t('Kuvan avaaminen epäonnistui. Kokeile JPEG- tai PNG-kuvaa.','Cannot open image. Try JPEG or PNG.'))}
   finally{submit.disabled=false}
  }
  function redraw(){
   box.replaceChildren()
   const src=pending[k]||(removed.has(k)?'':original)
   if(src){
    const img=new Image();img.referrerPolicy='no-referrer';img.src=src;box.append(img)
    if(src.startsWith('data:image/')){
     const cut=document.createElement('button');cut.type='button';cut.textContent=t('Rajaa','Crop');cut.onclick=()=>crop(source||src);box.append(cut)
    }
   }
   if(!src&&!original)return
   const clear=document.createElement('button');clear.type='button'
   clear.textContent=pending[k]?t('Peru rajaus','Undo crop'):src?t('Poista kuva','Remove image'):t('Palauta kuva','Restore image')
   clear.onclick=()=>{if(pending[k]){source=null;delete pending[k];delete meta[k];delete input.dataset.cropped}else if(src)removed.add(k);else removed.delete(k);redraw();form.keep993()}
   box.append(clear)
  }
  input.onchange=()=>{const file=input.files[0];input.value='';if(file)crop(file,true,'gallery')};redraw()
 }
 return {removed,pending,meta}
}
function colourRank1178(r,g,b){
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,l=(hi+lo)/2
 if(hi<65||d<25||lo>217)return l<128?-60+l*0.45:360+(l-128)*0.45
 const h=hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d
 return (60*h+375)%360
}
const tones1178=new WeakMap()
let working1178=false
function sortColours1178(list){
 const keys=new Map(),jobs=[]
 for(const b of list){
  let pair=tones1178.get(b)
  if(!pair){pair={};tones1178.set(b,pair)}
  for(const key of ['cover','back']){
   const src=b[key]||(key==='cover'&&(!spine||!b.back)&&onlineCover(b.coverUrl)?b.coverUrl:'')
   if(key==='cover'&&!b.cover&&spine&&b.back&&pair.cover?.src===b.coverUrl)continue
   if(pair[key]?.src!==src)delete pair[key]
   if(!src||pair[key]||working1178)continue
   const entry=pair[key]={src}
   jobs.push(async()=>{entry.hex=await coverTone(src)})
  }
  const front=pair.cover?.hex,back=pair.back?.hex
  const hex=(spine?back||front:front||back)||b.tone||b.color||'#888888'
  const n=parseInt(hex.slice(1),16)
  keys.set(b,colourRank1178(n>>16,n>>8&255,n&255))
 }
 list.sort((a,b)=>keys.get(a)-keys.get(b))
 if(!jobs.length)return
 working1178=true
 Promise.all(Array.from({length:3},async()=>{while(jobs.length)await jobs.pop()()})).finally(()=>{
  working1178=false
  if(sort==='color'&&!arranging&&$('#rack'))racks()
 })
}
async function coverTone(src){
 if(!src)return
 try{
  const img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';img.src=src
  await Promise.race([img.decode(),new Promise((_,fail)=>setTimeout(fail,2500))])
  const c=document.createElement('canvas');c.width=c.height=20
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0,20,20)
  const data=ctx.getImageData(0,0,20,20).data
  // The largest colour family usually represents the background, even under bright lettering.
  const bins=new Map()
  let best
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]<128)continue
   const [r,g,b]=data.subarray(i,i+3)
   const key=Math.floor(colourRank1178(r,g,b)/30)
   if(!bins.has(key))bins.set(key,[0,0,0,0])
   const v=bins.get(key)
   v[0]+=r;v[1]+=g;v[2]+=b;v[3]++
   if(!best||v[3]>best[3])best=v
  }
  if(best)return '#'+best.slice(0,3).map(v=>Math.round(v/best[3]).toString(16).padStart(2,'0')).join('')
 }catch{}
}

const field=(k,l,v='',type='text',extra='')=>'<label>'+l+'<input '+(k==='author'?'autocapitalize="words" ':'')+'name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+extra+'></label>'
let tagFilter=''
function parseTags(raw){
 const distinct=new Map()
 for(const s of String(raw||'').split(/[,;\n]/)){
  const tag=s.trim().normalize('NFC').replace(/^#+/,'').trim().replace(/\s+/g,' ')
  const key=tag.toLowerCase()
  if(tag&&!distinct.has(key))distinct.set(key,tag)
 }
 return [...distinct.values()]
}
function tagMenu(){
 const all=parseTags(books.flatMap(b=>b.tags||[]).join(',')).sort((a,b)=>a.localeCompare(b,en?'en':'fi'))
 return '<label>'+t('Omat tunnisteet','My tags')+'<select id="tagFilter"><option value="">'+t('Kaikki tunnisteet','All tags')+'</option>'+all.map(tag=>'<option value="'+esc(tag.toLowerCase())+'" '+(tagFilter===tag.toLowerCase()?'selected':'')+'>'+esc(tag)+'</option>').join('')+'</select></label>'
}
function edit(b,searchNow=false,restore=null){
 active=b
 const shown25=sized25(b)
 let f=(k,l,type,extra)=>field(k,l,shown25[k],type,extra)
 modal(t('Kirjan tiedot','Book details'),'<form id="edit">'+f('title',t('Nimi','Title'),'text','required')+f('author',t('Kirjailija','Author'))+'<div class="grid">'+f('isbn','ISBN')+f('year',t('Julkaisuvuosi','Year'))+f('published',t('Julkaisupäivä','Publication date'),'date')+f('series',t('Sarja','Series'))+f('part',t('Osa','Part'))+f('genre','Genre')+f('pages',t('Sivuja','Pages'),'number','min="1"')+'</div><label>'+t('Sidos','Binding')+'<select name="binding">'+options({'':'—',hard:t('Kovakantinen','Hardcover'),soft:t('Pehmeäkantinen','Paperback')},b.binding)+'</select></label><label>'+t('Kuvaus','Description')+'<textarea name="description" rows="4">'+esc(b.description)+'</textarea></label>'+field('tags',t('Omat tunnisteet (erota pilkulla)','My tags (comma separated)'),(b.tags||[]).join(', '))+editionFields(b)+'<details><summary>'+t('Fyysinen sijainti','Physical location')+'</summary>'+f('placeRoom',t('Huone','Room'))+f('placeCase',t('Kirjahylly','Bookcase'))+f('placeLevel',t('Taso','Level'))+'</details>'+f('acquired',t('Hankittu','Acquired'),'date')+'<div class="grid">'+['w','h','d'].map((k,i)=>f(k,t(['Leveys','Korkeus','Paksuus'][i],['Width','Height','Thickness'][i])+' mm','number','required min="1" max="600"')).join('')+f('color',t('Väri','Colour'),'color')+'</div><small>'+t('Oletusmitat ovat arvioita.','Default dimensions are estimates.')+'</small>'+field('cover',t('Kansikuva','Cover photo'),'','file','accept="image/*"')+field('back',t('Selkämys','Spine photo'),'','file','accept="image/*"')+'<label><select name="wish">'+options({no:t('Kirjahylly','Bookshelf'),yes:t('Toiveet','Wishlist')},b.wish?'yes':'no')+'</select></label><button class="primary wide">'+t('Tallenna','Save')+'</button></form>')
 const form=$('#edit')
 hints54(form)
 picker62(form)
 const tilt=document.createElement('label')
 tilt.textContent=t('Asento selkämysnäkymässä','Spine view position')
 const lean=document.createElement('select')
 lean.name='lean'
 for(const [key,fi,eng] of [['','Pystyssä','Upright'],['left','Nojaa vasemmalle','Lean left'],['right','Nojaa oikealle','Lean right']])lean.add(new Option(t(fi,eng),key,false,b.lean===key))
 tilt.append(lean)
 const hint=document.createElement('small')
 hint.textContent=t('Ilman pystykirjaa tai hyllyn reunaa kirja pysyy pystyssä.','Requires an upright book or shelf wall for support.')
 tilt.append(hint)
 form.elements.title.closest('label').after(tilt)
 priceFields985(form,b);units11(form,shown25);bindDescriptionPhoto(form.elements.description)
 let measured=false
 for(const k of ['w','h','d'])form.elements[k].addEventListener('input',()=>form.measured993=measured=true)
 form.elements.published.onchange=()=>{
  if(form.elements.published.value)form.elements.year.value=form.elements.published.value.slice(0,4)
 }
 const {holding,copies,wish}=form.elements
 $('#linkWork').onchange=e=>{
  const x=books[e.target.value]
  form.elements.work.value=x?workKey(x):b.work||''
 }
 holding.onchange=()=>{
  copies.value=holding.value==='owned'?Math.max(1,+copies.value):0
  if(holding.value!=='other')wish.value='no'
 }
 copies.oninput=()=>{if(+copies.value)holding.value='owned';else if(holding.value==='owned')holding.value='other'}
 wish.onchange=()=>{if(wish.value==='yes'){copies.value=0;holding.value='other'}}
 const images=previewImages(form,b,restore),{removed,pending,meta}=images
 if(b.tone)$('#edit [name=color]').value=b.tone
 const applySuggestions=completeFields($('#edit'),b)
 draft993(form,b,images,restore)
 if(searchNow)$('#suggest').click()
 $('#edit').onsubmit=async e=>{
 e.preventDefault();if(form.busy993||saving)return;let data=Object.fromEntries(new FormData(e.target)),next={...b,sources:{...b.sources}}
 delete data.inchw;delete data.inchh;delete data.inchd
 data.tags=parseTags(data.tags)
 data.copies=Number(data.copies)
 data.shelfIds=selectedShelves(data.room);delete data.extraShelf
 if(uid&&!form.sharedRooms22&&books.includes(b)&&data.wish!=='yes'&&[data.room,...data.shelfIds].some(id=>!onShelf(b,id))){
  try{
   const settings=await share101('settings')
   const shared=rooms.filter(r=>!onShelf(b,r.id)&&[data.room,...data.shelfIds].includes(r.id)&&settings.rooms?.[r.id]&&settings.rooms[r.id].mode!=='private')
   if(!form.isConnected||shared.length&&!await confirm101(t('Lisätäänkö kirja jaetuille hyllyille? ','Add book to shared shelves? ')+shared.map(roomName).join(', ')))return
  }catch{notice101(error101());return}
 }
 if(form.sharedRooms22&&data.wish!=='yes'){
  const shared=rooms.filter(r=>[data.room,...data.shelfIds].includes(r.id)&&form.sharedRooms22[r.id])
  if(shared.length&&!await confirm101(t('Kirja näkyy myös muille. Lisätäänkö jaetuille hyllyille? ','Others will see this book. Add to shared shelves? ')+shared.map(roomName).join(', ')))return
 }
 if(data.wish==='yes'&&data.copies>0)return notice101(t('Valitse kirjahylly omistetulle kirjalle.','Select Bookshelf for owned copies.'))
 if(b.loan&&!data.copies)return notice101(t('Palauta laina ensin.','Return the loan first.'))
 const warning=ownership({...data,id:b.id})
 if(warning&&(!books.some(x=>x.id===b.id)||isbnKey(b.isbn)!==isbnKey(data.isbn))&&!(await confirm101(warning+t('. Lisää silti?','. Add anyway?'))))return
 const submit=e.target.querySelector(':scope > button.primary');form.busy993=true;submit.disabled=true;submit.textContent=t('Tallennetaan…','Saving…')
 next.undo993={...b.undo993};next.photo993={...b.photo993};next.imageRatio993={...b.imageRatio993}
 for(const k of ['cover','back']){
  if(removed.has(k)||pending[k]){delete next.undo993[k];delete next.photo993[k];delete next.imageRatio993[k]}
  if(pending[k]&&meta[k]){
   next.photo993[k]=meta[k]
   if(meta[k].origin==='camera')next.imageRatio993[k]=meta[k].ratio
  }
 }
 for(const k of removed){delete next[k];delete next[k+"Path"];delete next.sources[k];if(k==='cover'){delete next.coverUrl;delete next.tone}}
 for(const k in next.sources)if(k!=='cover'&&String(data[k])!==String(b[k]))delete next.sources[k]
 try{for(let k of ['cover','back']){if(pending[k]){delete next.sources[k];next[k]=pending[k];next[k+'Fmt']=1;if(k==='cover')delete next.coverUrl};delete data[k]}
 
 await applySuggestions(data,next)
 if(data.published){
  const year=data.published.slice(0,4)
  if(data.year&&data.year.trim()!==year)throw Error(t('Tarkista julkaisupäivä ja julkaisuvuosi.','Publication date and year must agree.'))
  data.year=year
 }
 if(data.color!==(b.tone||b.color)){
  next.colorManual=true;next.tone=data.color
 }else if(next.back!==b.back||(!next.back&&((next.cover||next.coverUrl)!==(b.cover||b.coverUrl)||(!b.tone&&!b.colorManual)))){
  next.tone=await coverTone(next.back||next.cover||next.coverUrl)
  if(next.tone)next.colorManual=false
 }else next.tone=b.tone
 for(const k of ['w','h','d'])data[k]=Number(data[k])
 if(measured||form.measured993){next.sizeSource='manual';delete next.measurements}
 Object.assign(next,data,{wish:data.wish==='yes'});if(next.wish)next.loan=''
 if(pending.back)await spineRatio12(next)
 const ok=await save(books.some(x=>x.id===b.id)?books.map(x=>x.id===b.id?next:x):[...books,next],next.wish?'wish':'home')
 if(ok){for(const k of ['title','author'])if(b.sources?.[k]&&b[k]!==next[k]&&!next.sources?.[k])track11(source11(b.sources[k]),'edited');form.drop993();toast993(t('Kirja tallennettu','Book saved'))}
 }catch(err){notice101(err.message)}finally{form.busy993=false;submit.disabled=false;submit.textContent=t('Tallenna','Save')}
 }
}
const limits={shelf105:[240,340,24*1024],cover:[720,1080,180*1024],back:[240,1080,70*1024]}
function compressImage(img,key){
 const [mw,mh,max]=limits[key],W=img.naturalWidth||img.width,H=img.naturalHeight||img.height
 let scale=Math.min(1,mw/W,mh/H)
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 for(;;){
  canvas.width=Math.max(1,Math.floor(W*scale));canvas.height=Math.max(1,Math.floor(H*scale))
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,canvas.width,canvas.height)
  for(const quality of [.88,.81,.74,.66]){
   const jpeg=canvas.toDataURL('image/jpeg',quality)
   if(jpeg.startsWith('data:image/jpeg;')&&jpeg.split(',')[1].length*.75<=max)return jpeg
  }
  if(canvas.height<8)throw Error('JPEG')
  scale*=.85
 }
}
async function resizeImage(src,key){
 const img=new Image();img.src=src;await img.decode()
 return compressImage(img,key)
}
async function photo(file){
 const url=URL.createObjectURL(file)
 try{return await resizeImage(url,'cover')}finally{URL.revokeObjectURL(url)}
}
const bucket=()=>db.storage.from('kokoaite-books')
let storageReady=false,saving=false,protectedShelf=false
const vaultPaths=new Set()
const vault=()=>db.storage.from('kokoaite-vault')
function vaultLabel(){
 const paths=pathsOf(books)
 const done=[...paths].filter(p=>vaultPaths.has(p)).length
 return t('Storage-kuvien lisäkopiot','Storage image copies')+' · '+done+' / '+paths.size
}
async function duplicateImage(path,src){
 if(vaultPaths.has(path))return
 const blob=await (await fetch(src)).blob()
 await vault().upload(path,blob,{contentType:'image/jpeg',upsert:false})
 const check=await vault().download(path)
 if(check.error||await readData(check.data)!==src)throw Error('Vault copy failed')
 vaultPaths.add(path)
 const label=$('#vaultCount');if(label)label.textContent=vaultLabel()
}
async function mirrorExisting(){
 try{
  const {data,error}=await db.rpc('ko_vault')
  if(!error)for(const path of data)vaultPaths.add(path)
  for(const path of pathsOf(books)){
   if(!vaultPaths.has(path)&&fileCache.has(path))await duplicateImage(path,fileCache.get(path)).catch(()=>{})
  }
 }catch{}finally{
  const label=$('#vaultCount');if(label)label.textContent=vaultLabel()
 }
}

function compatible(items){
 if(!Array.isArray(items))return false
 const seen=new Set()
 let meta=false
 for(const b of items){
  if(!b||typeof b!=='object')return false
  if('_kokoaite' in b){
   if(meta||b._kokoaite!==6||!Array.isArray(b.rooms)||!b.rooms.length||!b.rooms.every(r=>typeof r?.id==='string'))return false
   meta=true
  }else{
   if(!Number.isSafeInteger(b.id)||seen.has(b.id)||typeof b.title!=='string')return false
   seen.add(b.id)
  }
 }
 return true
}
function safetyMenu(){
 if(!uid)return ''
 return protectedShelf?'<p>'+t('Versiohistoria käytössä · 30 päivää','Version history enabled · 30 days')+'</p><p id="vaultCount">'+vaultLabel()+'</p>':'<p role="status">'+t('Versiohistoria ja roskakori odottavat tietokantapäivitystä. Ota JSON-kopio.','History and trash need a database update. Download a JSON backup.')+'</p>'
}
async function archive(trash,before=null){
 modal(trash?t('Roskakori','Trash'):t('Versiohistoria','Version history'),'<p>'+t('Säilytysaika 30 päivää.','Retention period 30 days.')+'</p><div id="versions" aria-live="polite">…</div>')
 const el=$('#versions')
 const fail=t('Historia ei latautunut. Avaa näkymä uudelleen.','History unavailable. Reopen this view.')
 try{
  const {data,error}=await db.rpc('ko_history',{p_before:before})
  if(error)throw error
  if(!el.isConnected||!dialog.open)return
  el.textContent=''
  function action(label,fn){
   const b=document.createElement('button');b.className='wide';b.textContent=label;b.onclick=fn;el.append(b)
  }
  for(const row of data){
   const when=new Date(row.saved).toLocaleString(en?'en-GB':'fi-FI')
   const entries=trash?row.removed:[null]
   for(const obj of entries){
    const label=(obj?obj.title:'#'+row.rev+' · '+row.total+t(' kohdetta',' items'))+' · '+when
    action(label,async()=>{
     if(saving||!(await confirm101(obj?t('Palautetaanko kohde? ','Restore item? ')+label:t('Korvataanko koko hylly tällä versiolla? Nykytila jää historiaan. ','Replace the full library? The current state stays in history. ')+label)))return
     saving=true
     try{
      const {error}=await db.rpc('ko_restore',{p_rev:version,p_old:row.rev,p_id:obj?String(obj.id):null})
      if(error)throw error
      location.reload()
     }catch{saving=false;notice101(t('Tarkista hyllyn tila lataamalla sivu uudelleen. Versio voi olla vanhentunut.','Reload to check the library. The revision may have expired.'))}
    })
   }
  }
  if(!el.childElementCount)el.textContent=t('Ei palautettavia tällä sivulla.','Nothing to restore on this page.')
  if(data.length===30)action(t('Vanhemmat →','Older →'),()=>archive(trash,data.at(-1).rev))
  if(before!==null)action(t('Uusimmat','Newest'),()=>archive(trash))
 }catch{el.textContent=fail}
}
const fileCache=new Map()
function readData(blob){
 return new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(blob)})
}
// Keep paths authoritative if an edit or a save finishes during image hydration.
function hydrate32(items){
 for(const b of items)for(const k of ['cover','back']){
  const path=b[k+'Path']
  if(path&&!b[k]&&fileCache.has(path))b[k]=fileCache.get(path)
 }
}
async function loadCovers32(){
 const remember=preview1131(uid,books)
 const owner=uid
 const visible=new Map(Array.from(document.querySelectorAll('#rack .book'),(el,i)=>[el.dataset.a,i]))
 const ordered=books.slice().sort((a,b)=>(visible.get('show'+a.id)??Infinity)-(visible.get('show'+b.id)??Infinity))
 const pending=new Set()
 let frame=0
 function flush(){
  frame=0
  if(owner!==uid)return
  if(arranging){frame=setTimeout(flush,250);return}
  for(const item of pending){
   const b=books===initial?item:books.find(x=>x.id===item.id)
   if(!b)continue
   hydrate32([b])
   for(const k of ["cover","back"])if(b[k])remember(b[k+"Path"],b[k])
   for(const node of document.querySelectorAll('.book[data-a="show'+b.id+'"]')){
    const side=!!node.closest('.spines')
    if(!b[side?'back':'cover'])continue
    const temp=document.createElement('template')
    temp.innerHTML=book(b,parseFloat(node.style.height)/b.h,side)
    const fresh=temp.content.firstElementChild
    node.dataset.frontHint=fresh.dataset.frontHint
    node.style.backgroundImage=fresh.style.backgroundImage
    node.style.backgroundSize=fresh.style.backgroundSize
    node.replaceChildren(...fresh.childNodes)
   }
  }
  pending.clear()
 }
 const initial=books
 await restoreImages(ordered,item=>{
  pending.add(item)
  if(!frame)frame=requestAnimationFrame(flush)
 })
 if(owner!==uid)return
 const todo=books.filter(b=>b.back)
 await Promise.all(Array.from({length:3},async()=>{while(todo.length)await spineRatio12(todo.pop())}))
 if((spine||sort==='color')&&!arranging&&$('#rack'))racks()
 if(protectedShelf)void mirrorExisting()
 queue12()
}
async function restoreImages(items,ready){
 const jobs=[]
 for(const k of (spine?['back','cover']:['cover','back']))for(const item of items){
  const path=item[k+'Path']
  if(!path)continue
  jobs.push(async()=>{
   try{
   if(!path.startsWith(uid+'/'))throw Error('Invalid image reference')
   let {data,error}=await bucket().download(path).catch(error=>({error}))
   if(error&&protectedShelf){({data,error}=await vault().download(path))}
   if(error)throw error
   const value=await readData(data)
   if(item[k+'Path']!==path||!path.startsWith(uid+'/'))return
   fileCache.set(path,value);item[k]=value;ready?.(item)
   }catch{ /* Keep the private path for retry even when offline. */ }
  })
 }
 await Promise.all(Array.from({length:4},async()=>{while(jobs.length)await jobs.shift()()}))
}
function pathsOf(items){return new Set(items.flatMap(b=>[b.coverPath,b.backPath]).filter(Boolean))}
async function storeImages(items){
 const local=[],remote=[]
 for(const b of items){
  const copy={...b}
  for(const k of ['cover','back']){
   const p=k+'Path'
   if(!b[k])continue
   if(copy[p]&&fileCache.get(copy[p])===b[k])continue
   if(b[k+'Fmt']!==1)copy[k]=await resizeImage(b[k],k)
   copy[k+'Fmt']=1
   if(!storageReady)continue
   const blob=await (await fetch(copy[k])).blob()
   const path=uid+'/'+crypto.randomUUID()+'.jpg'
   const {error}=await bucket().upload(path,blob,{contentType:'image/jpeg',upsert:false})
   if(error)throw error
   const verify=await bucket().download(path)
   if(verify.error||await readData(verify.data)!==copy[k])throw Error('Image verification failed')
   if(protectedShelf)await duplicateImage(path,copy[k])
   copy[p]=path;fileCache.set(path,copy[k])
  }
  local.push(copy)
  const record={...copy}
  for(const k of ['cover','back'])if(record[k+'Path'])delete record[k]
  remote.push(record)
 }
 return {local,remote}
}
function imageStats(items){
 let count=0,stored=0,missing=0,bytes=0
 for(const b of items)for(const k of ['cover','back']){
  const path=b[k+'Path'],src=b[k]
  if(path||src)count++
  if(path)stored++
  if(path&&!src)missing++
  if(src?.startsWith('data:'))bytes+=Math.floor((src.length-src.indexOf(',')-1)*.75)-(src.endsWith('==')?2:src.endsWith('=')?1:0)
 }
 return {count,stored,missing,bytes}
}
function imageStatus(){
 const {count,stored,missing,bytes}=imageStats(books)
 const size=(bytes/1048576).toLocaleString(document.documentElement.lang||'fi',{maximumFractionDigits:2})
 return '<p>'+t('Omat kuvat','Uploaded images')+' · '+count+'<br><small>'+ (storageReady?'Storage '+stored+' / '+count:t('Kuvat tallentuvat vielä hyllyn tietoihin.','Images are still embedded in shelf data.'))+' · '+t('Ladattu','Loaded')+' '+size+' MiB</small></p>'+
 (missing?'<p role="alert">'+t('Kuvia lataamatta','Images unavailable')+' · '+missing+'</p>'+btn('retryImages',t('Yritä uudelleen','Retry images'),'wide'):'')+
 (storageReady&&stored<count?btn('migrate',t('Siirrä kuvat Storageen','Move images to Storage'),'wide'):'')
}
function cleanSeries(value,author=''){
 let s=String(value||'').replace(/\s*\(teksti\s*:\s*nide\)\s*\.?$/i,'').trim()
 for(const a of [author,byline(author)])if(a&&s.toLowerCase().startsWith(a.toLowerCase()+'. '))s=s.slice(a.length+2)
 return s.replace(/^[^,.]+,\s+[^,.]+\.\s+/,'').replace(/\s*;\s*\d+\.?$/,'').replace(/\.$/,'').trim()
}
const normSeries=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
function guideFor(b){
 if(!/\bhobb\b/i.test(b.author||'')&&!['9789511550129','9789511537557','9789511539339'].includes(isbnKey(b.isbn)))return
 return seriesGuides.find(g=>normSeries(g.name)===normSeries(cleanSeries(b.series,b.author))||(!b.series&&g.titles.some(x=>normSeries(x)===normSeries(b.title))))
}
function seriesLabel(b){
 const guide=guideFor(b)
 const detected=guide?null:detect61(b)
 const name=guide?.name||detected?.series||cleanSeries(b.series,b.author)
 const number=guide?.titles.findIndex(x=>normSeries(x)===normSeries(b.title))+1
 return {...b,series:name,part:b.part===0?'0':b.part||number||detected?.part||''}
}
function guideBook(b,n){
 const guide=guideFor(b)
 if(!guide?.titles[n-1])return {}
 return {title:guide.titles[n-1],...(guide.release&&n===2?{year:'2027',isbn:'9789511539339',binding:'hard'}:{})}
}
function seriesRows(x,expected=''){
 const author=x.nonPresenterAuthors?.[0]?.name||''
 const rows=[]
 for(const s of Array.isArray(x.series)?x.series:[x.series]){
  const raw=s?.name||s?.title||s
  if(typeof raw!=='string')continue
  const label=cleanSeries(raw,author)
  const suffix=label.match(/^(.+?)(?:\s*[,;:.#]\s*|\s+)(?:(?:osa|nro|vol\.?|part)\s*)?\[?(\d{1,3})\]?$/i)
  const part=String(s?.number||s?.volume||s?.part||s?.numbering||raw.match(/;\s*(\d+)\.?$/)?.[1]||suffix?.[2]||'').match(/\d+/)?.[0]||''
  rows.push({series:suffix?.[1]||label,part})
 }
 const title=String(x.title||'')
 const m=title.match(/^(.+?)[.,:;]\s*(?:osa\s*)?\[?(\d{1,3})\]?[.,:;]\s*(.+)$/i)
 if(m)rows.unshift({series:m[1],part:m[2],short:m[3]})
 if(expected&&normSeries(title).startsWith(normSeries(expected)+' ')){
  const rest=normSeries(title).slice(normSeries(expected).length).trim().match(/^(?:osa |part )?(\d{1,3})(?: |$)/)
  if(rest)rows.push({series:expected,part:rest[1]})
 }
 return rows.filter(r=>!expected||normSeries(r.series)===normSeries(expected)).sort((a,b)=>!!b.part-!!a.part)
}
function seriesInfo(x){
 const r=seriesRows(x)[0]
 return {series:r?.series||'',part:r?.part||''}
}
function seriesLink(b){
 const {series,part}=seriesLabel(b)
 const label=esc([series,part!==''&&part!=null&&t('Osa ','Part ')+part].filter(Boolean).join(' · '))
 return series?btn('saga'+b.id,label+' ›','sagaLink'):'<strong>'+label+'</strong>'
}
function isbnKey(value){
 const s=String(value||'').replace(/[-\s]/g,'').toUpperCase()
 if(!/^\d{9}[\dX]$/.test(s))return s
 const stem='978'+s.slice(0,9)
 return stem+(10-[...stem].reduce((a,c,i)=>a+Number(c)*(i%2?3:1),0)%10)%10
}
function matchBooks(b){
 const same=books.filter(x=>!x.nook&&x.id!==b.id&&b.isbn&&isbnKey(x.isbn)===isbnKey(b.isbn))
 if(same.length)return same
 const norm=s=>String(s||'').trim().toLowerCase()
 return books.filter(x=>!x.nook&&x.id!==b.id&&b.title&&norm(x.title)===norm(b.title)&&(!b.author||norm(byline(x.author))===norm(byline(b.author))))
}
function ownership(b){
 const matches=matchBooks(b)
 if(matches.some(x=>copiesOf(x)>0&&b.isbn&&isbnKey(b.isbn)===isbnKey(x.isbn)))return t('Omistat jo tämän painoksen','Already owned')
 if(matches.some(x=>copiesOf(x)>0))return t('Sama nimi hyllyssä – tarkista painos','Same title – check edition')
 if(matches.some(x=>!x.wish))return t('Lukulistalla','On reading list')
 if(matches.length)return t('Toivelistalla','On wishlist')
 return ''
}
let batch=[],scanToken=0,batchLoaded=false
function saveQueue(){
 try{
  if(batch.length)sessionStorage.setItem('koQueue:'+(uid||'demo'),JSON.stringify(batch))
  else sessionStorage.removeItem('koQueue:'+(uid||'demo'))
 }catch{}
}
function multiScan(shop=false){
 if(shop)return shop1042()
 if(!batchLoaded){
  batchLoaded=true
  try{const rows=JSON.parse(sessionStorage.getItem('koQueue:'+(uid||'demo')))
   if(Array.isArray(rows))batch=rows
  }catch{}
 }
 const name=t('Sarjaskannaus','Batch scan')
 modal(name,'<video playsinline muted style="max-height:24dvh"></video><small id="cam"></small><form class="row" id="codeForm"><input required inputmode="numeric" placeholder="ISBN"><button>'+t('Hae','Find')+'</button></form><div id="report" aria-live="polite"></div><div id="queue"></div>')
 const v=$('video'),report=$('#report'),queue=$('#queue'),cam=$('#cam'),token=++scanToken
 let previous='',busy=false
 const pending=new Set()
 function render(){
  if(!v.isConnected)return
  saveQueue()
  queue.innerHTML=batch.length?'<p>'+t('Valitse tallennettavat painokset','Select editions to save')+'</p>'+batch.map((x,i)=>'<div style="padding:8px 0;border-top:1px solid #ddd"><small>'+esc(x.code)+'</small><label class="row"><input style="width:22px;flex:none" type="checkbox" data-row="'+i+'" '+(x.selected?'checked':'')+' '+(!x.hits.length?'disabled':'')+'><select style="flex:1" data-pick="'+i+'">'+(x.hits.map((b,j)=>'<option value="'+j+'" '+(x.pick===j?'selected':'')+'>'+esc([b.title,b.year,b.source].filter(Boolean).join(' · '))+'</option>').join('')||'<option>'+t('Ei osumia','No results')+'</option>')+'</select></label><small>'+esc(x.hits.length?[x.hits[x.pick].author,ownership(x.hits[x.pick])].filter(Boolean).join(' · '):'')+'</small><button class="plain" data-drop="'+i+'">×</button></div>').join('')+'<button id="commitQueue" class="wide primary">'+t('Tallenna valitut','Save selected')+' ('+batch.filter(x=>x.selected).length+')</button>':''
  queue.querySelectorAll('[data-row]').forEach(el=>el.onchange=()=>{batch[el.dataset.row].selected=el.checked;render()})
  queue.querySelectorAll('[data-pick]').forEach(el=>el.onchange=()=>{let x=batch[el.dataset.pick];x.pick=Number(el.value);x.selected=false;render()})
  queue.querySelectorAll('[data-drop]').forEach(el=>el.onclick=()=>{batch.splice(el.dataset.drop,1);previous='';render()})
  if($('#commitQueue'))$('#commitQueue').onclick=async()=>{
   const selected=batch.filter(x=>x.selected)
   if(!selected.length||busy)return
   const items=selected.map((x,i)=>({...fresh(),...x.hits[x.pick],id:Date.now()+i,wish:false}))
   if(items.some(b=>ownership(b))&&!(await confirm101(t('Mukana on hyllyssä tai toivelistalla olevia kirjoja. Lisää erillisinä kappaleina?','Some books already exist. Add separate copies?'))))return
   busy=true;stop()
   if(await save([...books,...items],'home')){batch=batch.filter(x=>!selected.includes(x));saveQueue()}
   busy=false
  }
 }
 async function take(value,manual=false){
  const code=isbnKey(value)
  if(!dialog.open||!v.isConnected||(!manual&&previous===code)||saving)return
  if(!/^97[89]\d{10}$/.test(code)){report.textContent=t('Tarkista ISBN','Check ISBN');return}
  if(busy){
   if(!batch.some(x=>x.code===code))pending.add(code)
   return
  }
  previous=code
  if(batch.some(x=>x.code===code)){report.textContent=t('Jo jonossa','Already queued')+' · '+code;return}
  busy=true;report.textContent=code+' · '+t('Haetaan…','Searching…')
  const hits=await searchBooks(code).catch(()=>[])
  busy=false
  if(token!==scanToken||!v.isConnected||!dialog.open)return
  const item=hits[0]||{isbn:code}
  report.textContent=[item.title||code,ownership(item)||t('ISBN ei ole hyllyssä','ISBN not on shelf')].join(' · ')
  batch.unshift({code,hits,pick:0,selected:false});render()
  if(pending.size){
   const next=pending.values().next().value
   pending.delete(next)
   await take(next,true)
  }
 }
 $('#codeForm').onsubmit=e=>{e.preventDefault();const input=e.target.querySelector('input');take(input.value,true);input.value=''}
 render()
 scan(v,code=>take(code),cam)
}
function fresh(){return {room:room&&!room.startsWith('@')?room:'base',...(['@audio','@ebook'].includes(room)?{format:room.slice(1)}:room==='@other'?{copies:0}:{}),id:Date.now(),w:145,h:215,d:32,color:colors[books.length%10],wish:page==='wish',added:new Date().toISOString().slice(0,10)}}
function add(){
 modal(t('Lisää kirja','Add book'),'<form class="row" id="lookup"><input required type="search" placeholder="'+t('ISBN tai nimi','ISBN or title')+'"><button class="primary">'+t('Hae','Search')+'</button></form>'+btn('scan',t('Skannaa viivakoodi','Scan barcode'),'wide')+btn('batch',t('Sarjaskannaus','Batch scan')+(batch.length?' ('+batch.length+')':''),'wide')+btn('pick985',t('Lisää omasta kirjastosta','Add from library'),'wide')+btn('shop',t('Kirjakauppatila','Bookshop'),'wide')+'<section></section>'+btn('manual',t('Lisää käsin','Enter manually'),'wide')+btn('nook','+ Book Nook','wide'))
 offerDraft993()
 $('#lookup').onsubmit=e=>{e.preventDefault();lookup($('#lookup input').value.trim())}
}
let results=[]
async function sharedBooks(query){
 if(!uid||!db)return null
 try{return (await query107(query)).map(book107)}
 catch{return null}
}
async function searchBooks(q){
 return find97(q)
}
let searchId=0
async function lookup(q){
 stop();const el=$('section'),form=$('#lookup')
 if(!form||!el||form.dataset.loading===q)return
 const id=++searchId;form.dataset.loading=q
 $('#searchStatus12')?.remove();el.replaceChildren()
 const status=document.createElement('p');status.id='searchStatus12';status.role='status'
 status.textContent=t('Haetaan…','Searching…');form.after(status);status.style.cssText='text-align:center;font-weight:600;margin:8px 0';if(!matchMedia('(prefers-reduced-motion: reduce)').matches)status.animate([{opacity:.55},{opacity:1}],{duration:650,iterations:Infinity,direction:'alternate'})
 try{
 const start=performance.now(),found=await searchBooks(q);track11('lookup',found.length?'ok':'empty',1,performance.now()-start)
 if(!el.isConnected||id!==searchId)return
 results=found
 render97(el,q)
 }catch{if(id===searchId)el.textContent=error101()}
 finally{status.remove();if(form.dataset.loading===q)delete form.dataset.loading}
}
function loadScript(src){return new Promise((ok,no)=>{let s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
async function save(next,target=page,set=rooms,deleteId=null,orderOnly=false,shopRoot=null){
 if(saving)return false
 const batch=set[0]?.imports118?.[0]
 if(batch?.id&&batch.id!==rooms[0]?.imports118?.[0]?.id){
  ;({next,set}=import118.preserveOrder(books,rooms,next,set))
 }else if(!orderOnly)next=import118.trackEdits(books,next)
 // Keep the original Goodreads primary shelves in step with ownership edits.
 set=set.slice()
 const editing=dialog.open&&!!$('#edit')
 const unchanged=editing?new Set(books):null
 if(!orderOnly)next=next.map(b=>unchanged?.has(b)?b:size97(splitPrice987(b))).map(b=>{
  if(!['gr-owned','gr-history'].includes(b.room))return b
  const tag=copiesOf(b)>0?'gr-owned':'gr-history'
  if(tag===b.room)return b
  if(!set.some(r=>r.id===tag))set.push({id:tag,name:grShelfName(copiesOf(b)>0)})
  return {...b,room:tag}
 })
 saving=true
 const sameView=target===page&&(page==='home'||page==='wish')
 const originalRoom=room
 const reorder=orderOnly&&arranging&&!dialog.open
 const expected=version
 const ids=new Set(next.map(b=>b.id))
 const lost=books.filter(b=>!ids.has(b.id))
 if(uid&&(!compatible(pack(next,set))||lost.length>1||(lost.length===1&&lost[0].id!==deleteId))){
  saving=false;notice101(t('Tallennus estetty. Tarkista tiedot ennen jatkamista.','Unsafe save blocked. Check the data.'));return false
 }
 try{
 if(uid){
 const {local,remote}=await storeImages(next)
 next=local
 if(protectedShelf){
  const {data,error}=await db.rpc('ko_save',{p_rev:expected,p_items:pack(remote,set),p_delete:deleteId==null?null:String(deleteId)})
  if(error||Number(data)!==expected+1)throw error||Error('KO_CONFLICT')
  version=Number(data)
 }else{
 let {data,error}=await db.from('shelves').update({items:pack(remote,set),version:expected+1}).eq('owner',uid).eq('version',expected).select('version').single()
 if(error)throw error
 version=data.version
 }
 const keep=pathsOf(next)
 for(const path of fileCache.keys())if(!keep.has(path))fileCache.delete(path)
 }else localStorage.koDemo=JSON.stringify(pack(next,set))
 rooms=set;if(!Object.hasOwn(smartShelves(),room)&&!rooms.some(r=>r.id===room))room=""
 const wasCard=routes985.slice(0,pos985+1).reverse().slice(0,1+routes985.slice(0,pos985+1).reverse().findIndex(r=>!r?.dialog)).some(r=>r?.dialog&&r?.card&&r.book?.id===active?.id)&&dialog.open
 const changed=wasCard&&next.find(x=>x.id===active.id)
 if(uid)hydrate32(next);books=next;if(uid&&!orderOnly)queue12();queueMicrotask(()=>{try{track11('saved');snapshot11()}catch{}})
 // Keep the scanner stream and session alive after a successful quick save.
 if(shopRoot?.isConnected&&dialog.open&&shopRoot.id==='shop42')return true
 // Preserve the final drag position, including edge scrolling during the save.
 if(reorder&&arranging&&!dialog.open&&room===originalRoom&&page===target&&$('#rack')){
  const y=scrollY
  racks();scrollTo(0,y);remember985()
  return true
 }
 const keep=sameView&&room===originalRoom&&page===target
 const y=keep&&dialog.open?(routes985.slice(0,pos985+1).reverse().find(r=>r&&!r.dialog&&r.page===page&&r.room===room)?.y??scrollY):scrollY
 page=target
 if(!keep||!editing){term='';readFilter=''}
 dialog.close();reset985();draw()
 if(keep){scrollTo(0,y);remember985()}
 if(changed&&!changed.nook)show(changed)
 return true
  }catch(e){track11('saved','error');if(e?.message==='KO_CONFLICT'){notice101(t('Hylly muuttui toisessa istunnossa. Lataa sivu uudelleen.','Library changed in another session. Reload the page.'));return false}notice101(t('Tallennus epäonnistui. Tarkista tallennustila ja yhteys tai lataa muutokset uudelleen.','Save failed. Check storage and connection or refresh to see changes.'))}finally{saving=false}
}
function change(values){return save(books.map(b=>b===active?{...b,...values}:b))}
function move(by){
 if(page==='home'){
  const arr=shelfItems(),i=arr.indexOf(active)
  if(i<0||!arr[i+by])return
  arr.splice(i,1);arr.splice(i+by,0,active)
  return applyOrder(arr.map(b=>b.id))
 }
 let arr=[...books],i=arr.indexOf(active),j=i+by
 while(arr[j]&&(!!arr[j].wish!==!!active.wish||(room&&page==="home"&&!onShelf(arr[j],room))))j+=by
 if(!arr[j])return
 arr.splice(i,1);arr.splice(j,0,active);sort=localStorage.koSort='manual';save(arr,active.wish?'wish':'home')
}
function csv(){
 const keys=['originalTitle','reviews103','paidCurrency','manualCurrency','acquisition','paid','manualPrice','estimate','priceSource','priceDate','shelf','tags','format','holding','listened','percent','copies','work','edition','publisher','language','originalLanguage','originalYear','contributors','rating','title','author','isbn','year','series','part','genre','pages','binding','description','added','acquired','published','w','h','d','read','wish','status','position','started','review','notes','sessions']
 let rows=[keys,...books.filter(b=>!b.nook).map(b=>keys.map(k=>String(k==='holding'?holdingOf(b):k==='reviews103'?JSON.stringify(records103(b)):k==='sessions'?JSON.stringify(logs(b)):k==='status'?stateOf(b):k==='shelf'?rooms.filter(r=>onShelf(b,r.id)).map(roomName).join(', '):k==='copies'?copiesOf(b):k==='format'?b.format||'print':b[k]??'').replace(/^(?=\s*[=+@-])/,"'")))]
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Kokoaite.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('#lang').onclick=()=>{en=!en;localStorage.koLang=en?'en':'fi';if(config.url&&!uid)login();else draw()}
$('#menu').onclick=()=>menu988()
document.addEventListener('click',async e=>{
 let a=e.target.closest('[data-a]')?.dataset.a;if(!a)return
 if(menuAction988(a))return
 if(a==='pick985')return picker985()
 if(a==='prices985')return picker985(true)
 if(a==='priceOne')return picker985(true,active)
 if(a==='dashboard985')return settings985()
 if(a==='help98')return showHelp()
 if(a==='inventory')return inventory()
 if(a==='fill97')return fill97()
 if(a==='news97')return news97()
 if(a==='clear97')return clear97()
 if(a==='cvSingle')return coverBatch(active)
 if(a==='cvBatch')return coverBatch()
 if(a==='sgImport')return import118.open(true)
 if(a==='imports118')return import118.open(false,true)
 if(a==='grImport')return grImport()
 if(a==='releaseNotes')return showReleaseNotes()
 if(a==='backToMore'){
  for(let i=pos985-1;i>=0&&routes985[i]?.dialog;i--)if(routes985[i].nodes?.some(n=>n.id==='more988'&&n.querySelector('#find988')))return history.go(i-pos985)
  return menu988()
 }
 if(pilotAction(a))return
 if(['authors','duplicates','missing'].includes(a))return catalog(a)
 if(a==='journal'||a==='again')return journal(active,a==='again')
 if(/^log[0-9]+$/.test(a))return journal(books.find(b=>b.id===+a.slice(3)))
 if(/^fill[0-9]+$/.test(a))return edit(books.find(b=>b.id===+a.slice(4)),true)
 if(a==='setGoal')return targets99(+$('#readingYear').value)
 if(a==='calendar99')return calendar99(+$('#readingYear').value)
 if(/^saga[0-9]+$/.test(a))return seriesShelf(books.find(b=>b.id===+a.slice(4)))
 if(/^volumes[0-9]+$/.test(a))return findVolumes(e.target.closest('button'),books.find(b=>b.id===+a.slice(7)))
 const gap=a.match(/^gap([0-9]+)-([0-9]+)$/)
 if(gap){
  const b=books.find(x=>x.id===+gap[1]),series=seriesLabel(b).series
  return edit({...fresh(),series,author:b.author,part:gap[2],title:series+' · '+gap[2],...guideBook(b,+gap[2]),wish:true})
 }
 if(a==='communityPhotos')return communityPhotos(active)
 if(a==='photoReview'&&pilotAdmin)return communityPhotos(null,'review')
 if(a==='myPhotos')return communityPhotos()
 if(a==='suggestCatalog')return propose(active)
 if(a==='myProps'||a==='reviewProps')return proposals(a==='reviewProps')
 if(a==='checkCatalog'){
  const button=e.target.closest('button')
  button.disabled=true
  sharedBooks('9789511537557').then(rows=>{
   button.textContent='Kokoaite · '+(rows===null?t('Luettelo ei vastaa','Catalog unavailable'):rows.length?t('Luettelo käytössä','Catalog active'):t('Ei testiosumaa','No test match'))
   button.disabled=false
  })
  return
 }
 if(a==='navSettings46')return navSettings46()
 if(a==='searchPrefs104')return searchSettings104()
 if(a==='more')return $('#menu').click()
 if(a==='language'){dialog.close();return $('#lang').click()}
 if(a==='find'){
  const box=$('#search');searchOpen=box.hidden;box.hidden=!searchOpen
  if(searchOpen)box.focus();else{term=box.value='';racks()}
  return
 }
 if(a==='filters'){
 modal(t('Suodata','Filter'),languageMenu()+tagMenu()+[['',t('Kaikki','All')],['read',t('Luetut','Read')],['unread',t('Lukemattomat','Unread')],['reading',states().reading],['paused',states().paused],['loan',t('Lainassa','On loan')]].map(([k,l])=>btn('filter-'+k,l,'wide '+(readFilter===k?'on':''))).join(''))
 $('#tagFilter').onchange=e=>{tagFilter=e.target.value;dialog.close();draw()}
 $('#langFilter').onchange=e=>{languageFilter=e.target.value;dialog.close();draw()}
 return
 }
 if(a.startsWith('filter-')){readFilter=a.slice(7);if(!readFilter)tagFilter=languageFilter='';dialog.close();draw();return}
 if(['home','wish','loans','stats'].includes(a)){dialog.close();searchOpen=false;tagFilter=languageFilter=readFilter='';page=a;term='';draw();scrollTo(0,0);return}

 if(a==='unread1031')return unreadSettings1031()
 if(a==='lookup1031')return lookupSettings1031()
 if(a==='visibleShelves')return organize105()
 if(a==='layouts')return layouts()
 if(a==='editSmart51')return smartEditor51(room)
 if(a==='rooms')return shelves105(true)
 if(a==='member105')return membership105(active)
 if(a==='backup')return backup()
 if(a==='restore')return restoreDialog()
 if(a==='transfer'){
  modal(t('Siirrä hyllyyn','Move to shelf'),shelfFields(active)+btn('relocate',t('Tallenna','Save'),'wide primary'))
  return
 }
 if(a==='relocate'){
  const id=$('#targetRoom').value
  return change({room:id,shelfIds:selectedShelves(id)}).then(ok=>{if(ok&&!active.wish)selectRoom(id)})
 }
 if(a==='overview53')return overview53()
 if(a==='select52')return bulk52?exit52():begin52()
 if(a==='drag'){arranging=!arranging;sort=localStorage.koSort='manual';term=tagFilter=languageFilter=readFilter='';draw();return}
 if(a.startsWith('show')&&arranging&&main.contains(e.target))return
 if(/^place[012]$/.test(a)){
  const scene=Number(a.slice(-1))
  return save([...books,{...fresh(),wish:false,nook:true,scene,w:74,d:74,h:212,title:nookNames()[scene]}],'home')
 }
 if(a.startsWith('show'))return show(books.find(x=>x.id===Number(a.slice(4))))
 if(a.startsWith('hit'))return edit(size97({...fresh(),...results[Number(a.slice(3))]}))
 switch(a){
 case 'close':close985();break
 case 'covers':case 'spines':spine=a==='spines';localStorage.koView=spine?'1':'0';draw();break
 case 'read':if(active.read)return journal(active)
 return change({read:true,status:'read',position:0,sessions:[...logs(active),{start:active.started||'',end:today()}]})
 case 'left':move(-1);break
 case 'right':move(1);break
 case 'remove':if((await confirm101(protectedShelf?t('Siirretäänkö roskakoriin 30 päiväksi?','Move to trash for 30 days?'):t('Poistetaanko pysyvästi? Roskakori ei ole käytössä.','Permanently delete? Trash is unavailable.'))))save(books.filter(b=>b!==active),page,rooms,active.id);break
 case 'edit':edit(active);break
 case 'own':change({wish:false,copies:Math.max(1,copiesOf(active))});break
 case 'loan':{let loan=active.loan?'':(await input101(t('Lainaajan nimi','Borrower name')));if(loan!==null)change({loan:loan.trim()});break}
 case 'add':add();break
 case 'series':seriesView();break
 case 'batch':multiScan();break
 case 'shop':multiScan(true);break
 case 'history':archive(false);break
 case 'trash':archive(true);break
 case 'retryImages':location.reload();break
 case 'migrate':if((await confirm101(t('Pakkaa ja siirrä nykyiset kuvat yksityiseen Storageen?','Compress and move existing images to private Storage?'))))save(books);break
 case 'scan':scan();break
 case 'manual':{let q=$('#lookup input').value;edit({...fresh(),...(/^\d/.test(q)?{isbn:q}:{title:q})});break}
 case 'nook':nookPicker();break
 case 'html':exportShelf();break;case 'csv':csv();break
 case 'logout':batch=[];saveQueue();db.auth.signOut({scope:'local'}).then(()=>location.reload());break
 case 'clear':case 'reset':if((await confirm101(t('Korvataanko kaikki demotiedot?','Replace all demo data?'))))save(a==='clear'?[]:seed(),'home')
 }
})
function login(){
 document.documentElement.lang=en?'en':'fi';$('#lang').textContent=en?'FI':'EN'
 $('#menu').hidden=true
 main.innerHTML='<form class="pad"><strong>Kokoaite · '+pilotLabel+'</strong><p>'+t('Vain kutsutuille testaajille.','Invited testers only.')+'</p><h1>'+t('Kirjaudu sisään','Sign in')+'</h1>'+field('email',t('Sähköposti','Email'),'','email','required')+field('password',t('Salasana','Password'),'','password','required')+'<button class="primary wide">'+t('Kirjaudu','Sign in')+'</button><p role="status"></p></form><div class="pad">'+pilotButton('forgot','Unohditko salasanan?','Forgot password?')+pilotPrivacy()
 $('form').onsubmit=async e=>{e.preventDefault();let {error}=await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));if(error)$('form [role=status]').textContent=t('Kirjautuminen epäonnistui','Login failed');else location.reload()}
}
function wait1131(){
 const host=document.createElement('section')
 host.id='wait1131'
 host.style.cssText='display:grid;justify-items:center;gap:12px;padding:24px 12px'
 const label=document.createElement('span')
 label.setAttribute('role','status')
 label.textContent=t('Avataan kirjahyllyä…','Opening your shelf…')
 host.append(label)
 const slow=setTimeout(()=>{label.textContent=t('Avaaminen kestää tavallista kauemmin…','Opening is taking longer than usual…')},5000)
 const timer=setTimeout(()=>{
  main.append(host)
 },300)
 return ()=>{clearTimeout(timer);clearTimeout(slow);host.remove()}
}
function clearPreview1131(){
 try{sessionStorage.removeItem('koPreview1131')}catch{}
}
function preview1131(owner,items){
 const nodes=Array.from(document.querySelectorAll('#rack .book')).slice(0,10)
 const allowed=new Set(nodes.map(node=>{const b=items.find(x=>"show"+x.id===node.dataset.a);return node.closest(".spines")?b?.backPath:b?.coverPath}).filter(x=>typeof x==='string'&&x.startsWith(owner+'/')))
 try{
  const cache=JSON.parse(sessionStorage.getItem('koPreview1131')||'null')
  if(cache?.owner!==owner)clearPreview1131()
  else for(const node of nodes){
   const b=items.find(x=>'show'+x.id===node.dataset.a)
   const path=node.closest('.spines')?b?.backPath:b?.coverPath
   const src=cache.images?.[path]
   if(allowed.has(path)&&typeof src==='string'&&/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(src))
   {
    const img=document.createElement('img')
    img.alt=''
    img.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;object-fit:'+(node.closest('.spines')?'fill':'contain')
    img.src=src
    img.onload=()=>{if(img.isConnected)node.replaceChildren(img)}
    img.onerror=()=>img.remove()
    node.append(img)
   }
  }
 }catch{clearPreview1131()}
 const images={}
 let size=0,timer
 return (path,value)=>{
  if(!allowed.has(path)||images[path]||size+value.length>650000)return
  images[path]=value;size+=value.length
  if(!timer)timer=setTimeout(()=>{
   timer=null
   if(uid===owner&&document.body.classList.contains('library')){
    try{sessionStorage.setItem('koPreview1131',JSON.stringify({owner,images}))}catch{}
   }
  },400)
 }
}
async function open1131(auth,read){
 const hint=(await auth.getSession()).data?.session?.user?.id
 const pending=hint?read(hint).then(row=>({row}),error=>({error})):null
 const result=await auth.getUser()
 performance.mark('ko-auth')
 const user=result.data.user
 if(!user)return result
 stage='READ'
 const response=hint===user.id?await pending:{row:await read(user.id)}
 if(response.error)throw response.error
 if(response.row&&response.row.owner!==user.id)throw {code:'NOT_VISIBLE'}
 performance.mark('ko-shelf')
 return {...result,row:response.row}
}
let stage='SDK'
async function init(){
 if(!config.url){books=unpack(books);return draw()}
 $('#menu').hidden=true
 await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2')
 const hash=new URLSearchParams(location.hash.slice(1))
 const isLink=['invite','recovery'].includes(hash.get('type'))||hash.has('error')||hash.has('access_token')
 if(!isLink&&/^[a-f0-9-]{36}$/.test(hash.get('club')||'')){
  sessionStorage.club11=hash.get('club');history.replaceState(null,'',location.pathname)
 }
 if(isLink)history.replaceState(null,'',location.pathname)
 db=supabase.createClient(config.url,config.key,{auth:{detectSessionInUrl:false,...(isLink?{persistSession:false,storageKey:'ko-pilot-link',autoRefreshToken:false}:{})}})
 if(isLink){
  $('#lang').hidden=true
  main.innerHTML='<div class="pad"><p>'+t('Jos linkki ei toimi, pyydä uusi palautuslinkki kirjautumissivulta.','If the link fails, request another from the sign-in page.')+'</p>'+pilotButton('resume','Takaisin kirjautumiseen','Back to sign in')+'</div>'
  if(!['invite','recovery'].includes(hash.get('type'))||!hash.get('access_token')||!hash.get('refresh_token'))return
  const {data,error}=await db.auth.setSession({access_token:hash.get('access_token'),refresh_token:hash.get('refresh_token')})
  if(error||!data?.user)return
  pilotUser=data.user
  return passwordForm(true)
 }
 stage='AUTH'
 const {data:{user},error:authError,row:firstRow}=await open1131(db.auth,readShelf)
 if(!user){
  if(authError&&authError.name!=='AuthSessionMissingError'&&authError.status!==401&&authError.status!==403)throw authError
  clearPreview1131();return login()
 }
 pilotUser=user
 async function readShelf(owner){
  const {data,error}=await db.from('shelves').select('owner,items,version,storage_ready,ko_protocol').eq('owner',owner).limit(1)
  if(error)throw error
  return data[0]
 }
 let row=firstRow
 if(!row){
  stage='CREATE'
  const {error}=await db.from('shelves').insert({owner:user.id})
  if(error&&error.code!=='23505')throw error
  row=await readShelf(user.id)
  if(!row)throw {code:'NOT_VISIBLE'}
 }
 if((await db.auth.getSession()).data?.session?.user?.id!==user.id){clearPreview1131();return location.reload()}
 stage='VIEW'
 if(row.owner!==user.id||!compatible(row.items)||(row.ko_protocol!=null&&row.ko_protocol!==73))throw {code:'FORMAT'}
 protectedShelf=row.ko_protocol===73
 uid=user.id;books=unpack(row.items);version=row.version;storageReady=row.storage_ready===true;$('#menu').hidden=false
 db.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||(session?.user&&session.user.id!==uid)){uid=null;clearPreview1131();dialog.close();main.replaceChildren();location.reload()}});draw()
 performance.mark('ko-drawn')
 try{performance.measure('ko-open',{start:0,end:'ko-drawn'})}catch{}
 void loadCovers32();void poll97()
 if(sessionStorage.club11)clubs11()
 else if(!localStorage['welcome:'+uid])welcome()
 access531();visit11();pilotRpc('role').then(ok=>{pilotAdmin=ok===true}).catch(()=>{})
}
const done1131=config.url?wait1131():()=>{}
init().finally(done1131).catch(err=>{
 const code=String(err?.code||err?.status||err?.name||'NETWORK').replace(/[^a-z0-9_]/gi,'').slice(0,32)
 const hint=['PGRST205','42P01'].includes(code)?t('Supabase ei löydä shelves-taulua. Tarkista SQL-asennus ja Data API.','Supabase cannot find shelves. Check SQL setup and Data API.'):
 ['42501','NOT_VISIBLE'].includes(code)?t('Tarkista shelves-taulun käyttöoikeudet ja RLS-säännöt.','Check shelves permissions and RLS policies.'):
 ['42703','PGRST204'].includes(code)?t('Hyllytaulun sarakkeet eivät vastaa sovellusta.','Check shelf columns.'):
 stage==='VIEW'?t('Tätä tietomuotoa ei voi avata turvallisesti. Päivitä sovellus.','Unsupported data. Update the app.'):
 stage==='SDK'?t('Supabase-kirjasto ei latautunut.','Supabase library failed to load.'):
 stage==='AUTH'?t('Istunnon tarkistus epäonnistui.','Session check failed.'):
 t('Hyllyn avaaminen epäonnistui. Jos virhe toistuu, ilmoita alla oleva koodi.','Could not open shelf. If this persists, report the code below.')
 main.innerHTML='<div class="pad"><h2>'+t('Avaaminen keskeytyi','Unable to open')+'</h2><p>'+hint+'</p><code>0.11.8.1.1 · '+stage+' / '+code+'</code><button class="primary wide" id="retry">'+t('Yritä uudelleen','Try again')+'</button>'+(db?btn('logout',t('Kirjaudu ulos','Sign out'),'wide'):'')+'</div>'
 $('#retry').onclick=()=>location.reload()
})
async function exportShelf(){
 if(imageStats(books.filter(b=>!b.wish)).missing&&!(await confirm101(t('Osa kuvista ei latautunut. Vie HTML ilman niitä?','Some images could not load. Export HTML without them?'))))return
 try{
 const art=await (await fetch('art.webp')).blob()
 const data=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(art)})
 const css=Array.from(document.styleSheets[0].cssRules,r=>r.cssText).join('\n')
 let clean=manualList(books,'').filter(b=>!b.wish).map(({paidCurrency,manualCurrency,acquisition,paid,manualPrice,estimate,priceSource,priceDate,tags,grTagsChecked,grSource,sgId,sgSource,asin,importBase118,other118,split118,reviews103,grBatch118,goodreads,grId,grStarsChecked,shelfPositions,entries992,activity99,spoiler,review,notes,work,shelfIds,loan,acquired,placeRoom,placeCase,placeLevel,coverUrl,coverPath,backPath,...b})=>b)
 let html='<!doctype html><html lang="'+document.documentElement.lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kokoaite</title><style>'+css+skin.textContent+'.book{cursor:default}</style><body class="library"><main><div class="pad"><div class="mast"><h1>Kokoaite</h1></div><input type="search" id="search" placeholder="'+t('Hae','Search')+'"><button class="wide" id="toggle">'+t('Kannet / Selkämykset','Covers / Spines')+'</button></div><div id="rack"></div></main><script>const books='+JSON.stringify(clean).replaceAll('<','\\u003c')+',en='+en+',page="home",room="",nookSheet="'+nookSheet+'",btn=()=>"",sort='+JSON.stringify(sort).replaceAll('<','\\u003c')+',art='+JSON.stringify(data)+',esc='+esc.toString()+',t='+t.toString()+', $=q=>document.querySelector(q);let spine='+spine+',term="";'+book.toString().replace('url(art.webp)',"url('+art+')")+';'+[authorParts,byline,authorTerms,compareAuthors,leanAngle,supportRow,racks].map(f=>f.toString()).join(';')+';document.getElementById("search").oninput=e=>{term=e.target.value;racks()};document.getElementById("toggle").onclick=()=>{spine=!spine;racks()};window.onresize=racks;racks()</script></html>'
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download='Kokoaite.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }catch{notice101(t('Vienti epäonnistui','Export failed'))}
}

function completeFields(form,b){
 const field=k=>form.elements.namedItem(k)
 const panel=document.createElement('section')
 panel.style.cssText='padding:12px;background:#eee9da;border-radius:14px;overflow-wrap:anywhere'
 form.prepend(panel)
 panel.innerHTML=google1179()+'<strong>'+t('Vertaa ja täydennä','Compare book details')+'</strong><p style="font-size:14px">'+t('Haku tarkistaa myös Kokoaiten luettelon ja jakaa ISBN:n tai nimen ja tekijän Finnan, Open Libraryn ja Google Booksin kanssa. Ulkoinen kansi säilytetään linkkinä. Tarkista käyttöoikeus. Tarkista painos.','Search checks the Kokoaite catalog and shares ISBN or title and author with Finna, Open Library and Google Books. External covers are linked. Check rights before use. Check the edition.')+'</p><button type="button" class="wide" id="suggest">'+t('Täydennä tiedot ja hae kansi','Find details and cover')+'</button><div aria-live="polite"></div>'
 const out=panel.querySelector('div'),button=panel.querySelector('button')
 const labels={published:t('Julkaisupäivä','Publication date'),language:t('Julkaisukieli','Publication language'),publisher:t('Kustantaja','Publisher'),cover:t('Kansikuva','Cover'),series:t('Sarja','Series'),part:t('Osa','Part'),genre:'Genre',binding:t('Sidos','Binding'),pages:t('Sivuja','Pages'),description:t('Kuvaus','Description'),year:t('Vuosi','Year'),author:t('Kirjailija','Author'),title:t('Nimi','Title')}
 let choices=[],run=0
 const current=k=>k==='cover'?(b.cover||b.coverUrl||''):field(k).value.trim()
 const display=(k,v)=>k==='binding'?(v==='hard'?t('Kovakantinen','Hardcover'):t('Pehmeäkantinen','Paperback')):v
 function reset(){run++;choices=[];out.replaceChildren();button.disabled=false}
 const descriptions=descriptions1172(panel,form)
 panel.insertBefore(descriptions.host,out)
 work117(panel,form,b,()=>{
  reset()
  const token=run
  return {out,descriptions,valid:()=>token===run&&form.isConnected}
 },(check,v,match)=>{
  check.onchange=()=>{if(check.checked)for(const item of choices)if(item.check!==check)item.check.checked=false}
  choices.push({k:'cover',old:current('cover'),v,source:'Open Library',match,check})
 })
 for(let k of ['isbn','title','author','part','series','originalTitle','genre'])field(k)?.addEventListener('input',()=>{reset();descriptions.clear()})
 button.onclick=async()=>{
  reset()
  const token=run, clean=v=>String(v||'').replace(/[-\s]/g,'').toUpperCase()
  const raw=clean(field('isbn').value),isbn=/^(\d{13}|\d{9}[\dX])$/.test(raw)?raw:''
  const title=field('title').value.trim(),author=byline(field('author').value)
  if(!title&&!isbn){out.textContent=t('Anna ISBN tai nimi.','Enter ISBN or title.');return}
  button.disabled=true
  const status=document.createElement('p')
  out.append(status)
  const gallery=gallery1171(out,b,field('language').value)
  status.textContent=t('Haetaan…','Searching…')
  let failed=0
  const norm=s=>String(s||'').toLowerCase().replace(/[^\p{L}\d]/gu,'')
  function offer(source,match,values){
   if(run!==token||!form.isConnected)return
   for(let [k,v] of Object.entries(values)){
    if(k==='description'){
     descriptions.add(v,source,match,values.language,values.title,values.year,match===exact||match===t('ISBN-haku','ISBN lookup'))
     continue
    }
    if(k==='title'&&wrong993(values,[values,{author:field('author').value}]))continue
    if(k==="language"&&langCode(v)===langCode(current(k))||!labels[k]||!v||(k==='author'&&norm(byline(current(k)))===norm(byline(v)))||current(k)===String(v)||(k==='cover'&&(field(k).files.length||field(k).dataset.cropped))||typeof v==='object'||choices.some(c=>c.k===k&&c.v===String(v))||choices.filter(c=>c.k===k).length>=(k==="cover"?12:4))continue
    const old=current(k)
    let row=document.createElement('label'),check=document.createElement('input')
    row.style.cssText='display:flex;align-items:center;gap:12px;background:#fffcf6;padding:10px;border-radius:10px;line-height:1.45;color:#153e32'
    check.type='checkbox';check.style.cssText='width:21px;height:21px;flex:none;accent-color:#103e31'
    check.onchange=()=>{if(check.checked)for(let c of choices)if(c.k===k&&c.check!==check)c.check.checked=false}
    if(k==='cover'){
     const img=new Image()
     img.referrerPolicy='no-referrer'
     check.disabled=true
     choices.push({k,old,v:String(v),source,match,check})
     img.onload=()=>{
      if(run!==token||!form.isConnected||img.naturalWidth<=35||img.naturalHeight<=50)return
      check.disabled=false
      const same=match===exact||match===t('ISBN-haku','ISBN lookup')
      gallery({img,check,same,lang:values.language,source,match,title:values.title||title,publisher:values.publisher,date:values.year,code:same?isbn:''})
      update()
     }
     img.src=v
     continue
    }
    let body=document.createElement('div')
    body.innerHTML='<strong>'+labels[k]+'</strong><br><small>'+esc(source)+' · '+esc(match)+'</small><br>'
    if(old){
     row.style.border='1px solid #bf9559'
     let diff=document.createElement('div')
     diff.style.cssText='max-height:120px;overflow:auto;color:#805321;margin:7px 0'
     diff.textContent=t('Nykyinen · ','Current · ')+(k==='cover'?t('Kansikuva','Cover'):display(k,old))
     body.append(diff)
     body.append(document.createElement('br'),document.createTextNode(t('Ehdotus · ','Suggested · ')))
    }
    body.append(document.createTextNode(k==='binding'?(v==='hard'?t('Kovakantinen','Hardcover'):t('Pehmeäkantinen','Paperback')):String(v)))
    choices.push({k,old,v:String(v),source,match,check});row.append(check,body);if(k!=="cover")out.append(row)
   }
  }
  let done=false
  function update(){
   if(token!==run)return
   status.textContent=(descriptions.found()||choices.some(c=>!c.check.disabled)?t('Valitse haluamasi tiedot ja paina lopuksi Tallenna.','Select suggestions, then press Save.'):done?t('Ei muita tietoja. Voit lisätä oman kuvan alla.','No additional results. Add your own photo below.'):t('Haetaan…','Searching…'))+(failed?t(' Kaikki lähteet eivät vastanneet.',' Some sources did not respond.'):'')
  }
  const exact=t('Sama ISBN','Same ISBN'),weak=t('Nimiosuma, painos epävarma','Title match, edition uncertain')
  const enc=encodeURIComponent
  if(isbn==='9789511537557')offer('Otava',exact,{series:'Sadekorven kronikat',part:1,genre:t('Fantasia','Fantasy'),binding:'hard'})
  if(isbn)offer('Open Library',t('ISBN-haku','ISBN lookup'),{cover:'https://covers.openlibrary.org/b/isbn/'+isbn+'-L.jpg?default=false'})
  const json=async url=>{let r=await fetch(url,{signal:AbortSignal.timeout(8500),referrerPolicy:'no-referrer'});if(!r.ok)throw Error();return r.json()}
  const first=v=>Array.isArray(v)?v[0]:v
  const tasks=[]
  tasks.push(sharedBooks(isbn||title).then(rows=>{
   for(const hit of rows||[]){
    const same=isbn&&hit.isbn===isbnKey(isbn)
    if(!same&&(isbn||norm(hit.title)!==norm(title)))continue
    offer('Kokoaite',same?exact:weak,hit)
   }
   update()
  }))
  if(isbn)tasks.push(json('https://openlibrary.org/isbn/'+isbn+'.json').then(x=>{
   const cover=Number(first(x.covers)),fmt=x.physical_format||''
   offer('Open Library',t('ISBN-haku','ISBN lookup'),{title:x.title,year:x.publish_date?.match(/\d{4}/)?.[0],pages:x.number_of_pages,series:first(x.series),description:x.description?.value||x.description,binding:/hard/i.test(fmt)?'hard':/paper|soft/i.test(fmt)?'soft':'',cover:cover>0?'https://covers.openlibrary.org/b/id/'+cover+'-L.jpg?default=false':''})
   update()
  }).catch(()=>{}))
  for(let mode of [isbn?'isbn':'',title?'title':''].filter(Boolean)){
   const byId=mode==='isbn',query=enc(byId?isbn:title)
   function accept(name,ids,values){
    const same=isbn&&Array.isArray(ids)&&ids.some(x=>photoISBN(isbn)&&photoISBN(x)===photoISBN(isbn))
    if(!same&&(!title||norm(values.title)!==norm(title)))return
    if(!same&&author&&values.author&&!norm(values.author).includes(norm(authorParts(field('author').value)[0])))return
    offer(name,same?exact:weak+' · '+[values.author,values.year].filter(Boolean).join(' '),values)
    update()
   }
   tasks.push(json('https://api.finna.fi/v1/search?limit=6&type='+(byId?'ISN':'Title')+'&lookfor='+query+['id','title','isbns','images','series','genres','nonPresenterAuthors','summary','year','languages','publishers','physicalDescriptions'].map(x=>'&field[]='+x).join('')).then(r=>{
    for(let x of r.records||[]){
     let s=first(x.series),phys=(x.physicalDescriptions||[]).join(' '),g=first(x.genres)
     accept('Finna',x.isbns||[],{title:x.title,author:first(x.nonPresenterAuthors)?.name,year:x.year,language:x.languages?.length===1?x.languages[0]:'',publisher:first(x.publishers),description:first(x.summary),pages:phys.match(/(\d+) s/)?.[1],...seriesInfo(x),genre:first(g),binding:/kovakant|sidottu/i.test(phys)?'hard':/pehmeäkant|nidottu/i.test(phys)?'soft':'',cover:x.images?.[0]?.startsWith?.('/Cover/')?'https://api.finna.fi'+x.images[0]:x.id?'https://api.finna.fi/Cover/Show?id='+enc(x.id)+'&size=large&index=0':''})
    }
   }))
   tasks.push(json('https://www.googleapis.com/books/v1/volumes?maxResults=5&q='+enc(byId?'isbn:'+isbn:'intitle:'+title+(author?' inauthor:'+author:''))).then(r=>{
    for(let item of r.items||[]){
     let x=item.volumeInfo,url=x.imageLinks?.thumbnail?.replace(/^http:/,'https:')
     accept('Google Books',(x.industryIdentifiers||[]).map(i=>i.identifier),{title:x.title,author:x.authors?.join(', '),language:x.language,publisher:x.publisher,genre:first(x.categories),pages:x.pageCount,description:x.description,year:x.publishedDate?.slice(0,4),published:grDate(x.publishedDate),cover:/^https:\/\/books\.google\.com\//.test(url)?url:''})
    }
   }))
  }
  if(title)tasks.push(json('https://openlibrary.org/search.json?limit=6&fields=title,author_name,cover_i,subject&title='+enc(title)+(author?'&author='+enc(author):'')).then(r=>{
   for(let x of r.docs||[])accept('Open Library',[],{title:x.title,author:x.author_name?.join(', '),genre:first(x.subject),cover:Number(x.cover_i)?'https://covers.openlibrary.org/b/id/'+Number(x.cover_i)+'-L.jpg?default=false':''})
  }))
  update()
  const settled=await Promise.allSettled(tasks)
  if(token!==run)return
  failed=settled.some(r=>r.status==='rejected');done=true;button.disabled=false;update()
 }
 return async(data,next)=>{
  descriptions.apply(data,next)
  for(let {check,k,old,v,source,match} of choices){
   if(!check.checked||check.disabled||current(k)!==old||(k==='cover'&&(field(k).files.length||field(k).dataset.cropped)))continue
   if(k==='cover'){
    delete next.cover;delete next.coverPath;delete next.coverUrl;delete next.undo993.cover;delete next.imageRatio993.cover;next.photo993.cover={origin:'search'}
    if(v.startsWith('data:image/')){next.cover=v;next.coverFmt=1}
    else next.coverUrl=v
   }else data[k]=v
   next.sources={...next.sources,[k]:{source,match}}
  }
 }
}


function states(){return {unread:t('Lukematta','Unread'),reading:t('Kesken','Reading'),read:t('Luettu','Read'),paused:t('Keskeytetty','Stopped')}}
function stateOf(b){return b.read?'read':['reading','paused'].includes(b.status)?b.status:'unread'}
function today(){
 const d=new Date()
 return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function logs(b){
 const entries=Array.isArray(b.sessions)?b.sessions.filter(x=>x&&typeof x.end==='string'&&typeof x.start==='string'):[]
 return entries.length?entries:b.read?[{start:'',end:''}]:[]
}
function progressOf(b){
 if(!b.read&&b.format==='audio'&&b.listened!=null)return states()[stateOf(b)]+' · '+Math.floor(b.listened/60)+' h '+b.listened%60+' min'
 if(!b.read&&b.format==='ebook'&&b.percent!=null)return states()[stateOf(b)]+' · '+Number(b.percent)+' %'
 const n=Number(b.position)||0
 return states()[stateOf(b)]+(!b.read&&n?' · '+n+(+b.pages>0?' / '+Number(b.pages)+' · '+Math.min(100,Math.round(n*100/b.pages))+' %':t(' s.',' pp.')):'')
}
function journal(b,restart=false){
 active=b
 const history=logs(b),current=b.read&&!restart
 const last=current?history.at(-1):null
 const status=restart?'reading':stateOf(b)
 const start=restart?today():last?.start??b.started??''
 const max=+b.pages>0?'max="'+Number(b.pages)+'"':''
 modal(t('Lukupäiväkirja','Reading journal'),
 '<h3>'+esc(b.title)+'</h3><form id="journal" style="display:grid;gap:12px"><select name="status">'+options(states(),status)+'</select>'+
 field('started',t('Aloitettu','Started'),start,'date','max="'+today()+'"')+
 field('ended',t('Luettu loppuun','Finished'),last?.end||'','date','max="'+today()+'"')+
 '<div id="readingPosition">'+(b.format==='audio'?
 '<div class="grid">'+field('hours',t('Kuunneltu (tuntia)','Hours listened'),restart?0:Math.floor((b.listened||0)/60),'number','min="0" max="99999" required')+
 field('minutes',t('Minuuttia','Minutes'),restart?0:(b.listened||0)%60,'number','min="0" max="59" required')+'</div>':
 b.format==='ebook'?field('percent',t('Luettu (%)','Read (%)'),restart?0:b.percent??(+b.pages?Math.min(100,Math.round((b.position||0)*100/b.pages)):0),'number','min="0" max="100" step="any" required'):
 field('position',t('Viimeksi luettu sivu','Last page read')+(+b.pages>0?' / '+Number(b.pages):''),restart?0:b.position||0,'number','min="0" '+max))+'</div>'+
 '<small id="delta116" aria-live="polite"></small>'+logPanel99(b)+'<label>'+t('Sanallinen arvio','Written review')+'<textarea name="review">'+esc(b.review)+'</textarea></label>'+
 '<label>'+t('Muistiinpanot','Notes')+'<textarea name="notes">'+esc(b.notes)+'</textarea></label>'+
 notes992(b)+btn('saveLog',t('Tallenna','Save'),'wide primary')+'</form>'+
 (current?btn('again',t('Aloita uudelleenluku','Start rereading'),'wide'):'')+
 '<button id="manageReads" class="wide">'+t('Hallitse lukukertoja','Manage completed reads')+'</button>'+
 (history.length?'<h3>'+t('Lukukerrat','Completed reads')+'</h3>'+history.map(x=>'<p>'+esc(dateText(x.start)||'–')+' → '+esc(dateText(x.end)||t('Päivä tuntematon','Date unknown'))+'</p>').join(''):''))
 $('#manageReads').onclick=()=>manageReads(b)
 const f=$('#journal'),collect99=bind99(b,f,restart),collect992=bind992(b),{status:s,started,ended,position}=f.elements
 function sync(){
  const done=s.value==='read'
  ended.parentElement.hidden=ended.disabled=!done
  const progress=$('#readingPosition')
  progress.hidden=(done&&(!position||current))||s.value==='unread'
  progress.querySelectorAll('input').forEach(el=>el.disabled=progress.hidden)
  ended.min=started.value;f.preview116?.()
 }
 s.onchange=()=>{
  if(s.value==='read'&&!ended.value)ended.value=today()
  if(s.value==='reading'&&!started.value)started.value=today()
  sync()
 }
 started.onchange=sync;sync()
 f.onsubmit=async e=>{
  e.preventDefault()
  const read=s.value==='read',sessions=current?history.slice(0,-1):history.slice()
  if(current&&!read&&!(await confirm101(t('Poistetaanko viimeisin lukukerta? Uudelleenluku säilyttää sen.','Remove the last completion? Rereading preserves it.'))))return
  if(read)sessions.push({start:started.value,end:ended.value})
  const activity99=collect99();if(!activity99)return
  if(await change({entries992:collect992(),spoiler:f.elements.spoiler992.checked,activity99,status:s.value,read,sessions,started:s.value==='unread'?'':started.value,position:read||s.value==='unread'?0:position?+position.value:b.position||0,
   listened:read||s.value==='unread'?null:b.format==='audio'?60*Number(f.elements.hours.value)+Number(f.elements.minutes.value):b.listened,
   percent:read||s.value==='unread'?null:b.format==='ebook'?Number(f.elements.percent.value):b.percent,notes:f.elements.notes.value,review:f.elements.review.value})&&!dialog.open)show(books.find(x=>x.id===b.id))
 }
}
var year989
function journalStats(all,year=year989||new Date().getFullYear()){
 const goal=Number(rooms[0].goals?.[year])||0
 const events=books.filter(b=>!b.nook).flatMap(b=>logs(b).map(x=>({...x,b}))).sort((a,b)=>b.end.localeCompare(a.end))
 const done=events.filter(x=>x.end.startsWith(year+'-'))
 const months=Array.from({length:12},(_,i)=>done.filter(x=>Number(x.end.slice(5,7))===i+1).length)
 const years=[...new Set([new Date().getFullYear(),...years99(),...events.map(x=>Number(x.end.slice(0,4))).filter(Boolean)])].sort((a,b)=>b-a)
 return '<section id="tracking"><div class="row"><h2>'+t('Lukuvuosi','Reading year')+'</h2><select style="width:auto" id="readingYear">'+options(Object.fromEntries(years.map(y=>[y,y])),String(year))+'</select></div>'+
 goal989(done,goal)+btn('setGoal',(goal?t('Muokkaa tavoitetta','Edit goal')+' · '+goal:Object.values(rooms[0].targets99?.[year]||{}).some(Boolean)?t('Muokkaa tavoitteita','Edit goals'):t('Aseta tavoite','Set goal'))+' ✎','wide')+
 overview99(+year)+
 '<div style="display:flex;gap:3px;margin:18px 0;align-items:end">'+months.map((n,i)=>'<small style="flex:1;text-align:center">'+n+'<div style="background:#20634f;border-radius:4px;height:'+(2+64*n/Math.max(1,...months))+'px"></div>'+(i+1)+'</small>').join('')+'</div>'+
 '<small>'+t('Päivätyt lukukerrat kuukausittain, myös uudelleenluvut.','Dated completions by month, including rereads.')+'</small>'+
 annual985(done)+'<h2>'+t('Kesken','Reading')+'</h2>'+all.filter(b=>stateOf(b)==='reading').map(b=>btn('log'+b.id,esc(b.title)+' · '+progressOf(b),'result')).join('')+
 '<details><summary>'+t('Lukuhistoria','Reading history')+' · '+events.length+'</summary>'+events.map(x=>btn('show'+x.b.id,esc(dateText(x.end)||'–')+' · '+esc(x.b.title),'result')).join('')+'</details></section>'
}
function missingFields988(b){return [
   !b.author&&t('Tekijä','Author'),!b.isbn&&'ISBN',!b.genre&&'Genre',b.format!=='audio'&&!b.pages&&t('Sivut','Pages'),!b.year&&t('Vuosi','Year'),(b.format||'print')==='print'&&!b.binding&&t('Sidos','Binding'),!b.description&&t('Kuvaus','Description'),!(b.cover||b.coverPath||b.coverUrl||b.art!=null)&&t('Kansi','Cover'),b.series&&!b.part&&t('Osa','Part')
  ].filter(Boolean)}
function catalog(mode){
 const groups=new Map(),list=books.filter(valid106)
 for(const b of list){
  const name=mode==='authors'?String(b.author||'').trim():mode==='duplicates'?isbnKey(b.isbn):missingFields988(b).join(' · ')
  if(!name&&mode!=='authors')continue
  for(const person of mode==='authors'?[name,...(b.contributors||'').split(',').map(x=>x.trim()).filter(Boolean)]:[name]){
  if(!person)continue
  const parts=authorParts(person)
  const key=(mode==='authors'?byline(person):person).toLocaleLowerCase()
  if(!groups.has(key))groups.set(key,{name:mode==='authors'?byline(person):person,parts,items:[]})
  if(mode==='authors'&&person.includes(','))groups.get(key).parts=parts
  if(!groups.get(key).items.includes(b))groups.get(key).items.push(b)
  }
 }
 if(mode==='authors'){
  const compare=compareAuthors()
  const rows=[...groups.values()].sort((a,b)=>compare(a.parts,b.parts))
  modal(t('Kirjailijat','Authors'),'<div id="authors106"></div>')
  const box=$('#authors106')
  if(!rows.length)box.textContent=t('Ei osumia','No matches')
  for(const g of rows)el54(box,'button',g.name+' · '+g.items.length+' ›','result').onclick=()=>author106(g.name,g.items)
  return
 }
 const titles={authors:t('Kirjailijat','Authors'),duplicates:t('Sama ISBN','Same ISBN'),missing:t('Puutteelliset tiedot','Missing details')}
 const compare=compareAuthors()
 modal(titles[mode],(mode==='missing'?btn('cvBatch',t('Hae puuttuvat kannet','Find missing covers'),'wide primary'):'')+([...groups.values()].filter(g=>mode!=='duplicates'||g.items.length>1).sort((a,b)=>mode==='authors'?compare(a.parts,b.parts):a.name.localeCompare(b.name,en?'en':'fi')).map(({name,items})=>'<details '+(mode==='authors'?'':'open')+'><summary>'+esc(name)+' · '+items.length+'</summary>'+items.map(b=>btn((mode==='missing'?'fill':'show')+b.id,esc(b.title)+(b.wish?' '+svg104('heart'):'')+' · '+(mode==='missing'?t('Täydennä','Compare'):progressOf(b)),'result')).join('')+'</details>').join('')||t('Ei osumia','No matches')))
}

async function findVolumes(button,b){
 const name=seriesLabel(b).series
 const out=button.nextElementSibling
 button.disabled=true
 out.textContent=t('Haetaan…','Searching…')
 try{
  const params=new URLSearchParams({lookfor:name,type:'AllFields',limit:50})
  for(const key of ['series','title','nonPresenterAuthors','year','isbns','id','images'])params.append('field[]',key)
  const res=await fetch('https://api.finna.fi/v1/search?'+params,{signal:AbortSignal.timeout(10000)})
  if(!res.ok)throw Error()
  const {records}=await res.json()
  out.textContent=t('Tarkista tekijä ja painos ennen tallennusta.','Check author and edition before saving.')
  const existing=books.filter(x=>!x.nook).map(seriesLabel).filter(x=>normSeries(x.series)===normSeries(name))
  const found=new Set(existing.flatMap(x=>parts106(x.part)))
  const titles=new Set(existing.map(x=>normSeries(x.title)))
  for(const record of records){
   const row=seriesRows(record,name)[0]
   if(!row||!record.title)continue
   const title=row.short||record.title
   const author=record.nonPresenterAuthors?.[0]?.name||''
   const part=row.part||seriesLabel({title,author,series:name}).part
   if(found.has(+part)||titles.has(normSeries(title)))continue
   titles.add(normSeries(title))
   const option=document.createElement('button')
   option.className='result offer106'
   option.textContent='+ '+[part||t('Tarkista osa','Check volume'),title,author,record.year].filter(Boolean).join(' · ')
   let coverUrl=record.images?.length&&record.id?'https://api.finna.fi/Cover/Show?id='+encodeURIComponent(record.id)+'&size=medium':''
   if(coverUrl){
    const img=new Image();img.alt='';img.loading='lazy';img.onerror=()=>{img.remove();coverUrl=''};img.src=coverUrl;option.prepend(img)
   }
   option.onclick=()=>edit({...fresh(),coverUrl,series:name,part,title,author,year:record.year,isbn:record.isbns?.[0],wish:true})
   out.append(option)
   if(part)found.add(+part)
  }
  if(!out.children.length)out.textContent=t('Finnasta ei löytynyt muita ehdotuksia.','No other suggestions from Finna.')
 }catch{out.textContent=t('Finna-haku epäonnistui.','Finna search failed.')}
 finally{button.disabled=false}
}

function proposalLabels(){
 return {title:t('Nimi','Title'),author:t('Kirjailija','Author'),series:t('Sarja','Series'),part:t('Osa','Volume'),pages:t('Sivuja','Pages'),genre:'Genre',binding:t('Sidos','Binding'),published:t('Julkaisupäivä','Publication date')}
}
function catalogValue(k,v){
 if(!v)return '–'
 if(k==='binding')return v==='hard'?t('Kovakantinen','Hardcover'):t('Pehmeäkantinen','Paperback')
 return esc(k==='published'?dateText(v):v)
}
async function proposalCall(args){
 const {data,error}=await db.rpc('ko_proposals',args)
 if(error)throw error
 return data
}
function proposalError(e){
 const msg=e.message||''
 if(e.code==='23505')return t('Tästä painoksesta on jo oma avoin ehdotus.','You already have a pending proposal for this edition.')
 if(msg.includes('KO_ISBN'))return t('Tarkista ISBN kirjan tiedoista.','Check the ISBN in the book details.')
 if(msg.includes('KO_STALE'))return t('Tiedot ovat muuttuneet. Avaa näkymä uudelleen.','Data changed. Reopen this view.')
 if(msg.includes('KO_LIMIT'))return t('Sinulla on jo 30 avointa ehdotusta.','You have 30 pending proposals.')
 if(msg.includes('KO_FORMAT')||e.code==='22008')return t('Tarkista nimi, päivämäärä ja numerot. Osa vaatii sarjan nimen.','Check title, date and numbers. Volume requires a series.')
 return t('Ehdotuspalvelu ei vastaa. Tarkista yhteys ja 0.9.3-asennus.','Proposals unavailable. Check connection and 0.9.3 setup.')
}
async function propose(b,fromCatalog=false){
 const isbn=isbnKey(b.isbn)
 modal(t('Ehdota tietoja','Suggest details'),'<section id="prop" aria-live="polite"></section>')
 const root=$('#prop')
 if(!/^97[89]\d{10}$/.test(isbn))return root.textContent=t('Lisää ensin ISBN kirjan tietoihin.','First add the ISBN to your book.')
 root.textContent=t('Tarkistetaan painosta…','Checking edition…')
 let base
 try{base=await proposalCall({action:'inspect',code_in:isbn})}catch(e){root.textContent=proposalError(e);return}
 if(!root.isConnected)return
 if(fromCatalog&&!base.title)return root.textContent=proposalError({message:'KO_STALE'})
 const labels=proposalLabels(),values=fromCatalog?base:seriesLabel(b)
 root.innerHTML='<strong>'+(base.title?t('Korjaus','Correction'):t('Uusi painos','New edition'))+' · '+isbn+'</strong><p>'+t('Valitse ja tarkista tiedot. ISBN ja rastitetut kentät julkaistaan hyväksynnän jälkeen. Älä lisää yksityisiä tietoja.','Check the fields to share. ISBN and selected details become public after approval. Keep personal information out.')+'</p><form id="proposal">'+Object.entries(labels).map(([k,label])=>{
  const v=values[k]||base[k]||''
  const input=k==='binding'?'<select name="binding">'+options({'':'–',hard:catalogValue(k,'hard'),soft:catalogValue(k,'soft')},v)+'</select>':'<input maxlength="300" name="'+k+'" value="'+esc(v)+'" type="'+(k==='published'?'date':['pages','part'].includes(k)?'number':'text')+'">'
  return '<div style="padding:10px 0;border-top:1px solid #dedacc"><label style="display:flex;align-items:center;gap:10px"><input style="width:22px;height:22px" type="checkbox" name="share" value="'+k+'">'+label+'</label><small>'+t('Luettelossa','Catalog')+' · '+catalogValue(k,base[k])+'</small>'+input+'</div>'
 }).join('')+'<p role="alert"></p><button class="wide primary">'+t('Lähetä tarkistettavaksi','Submit for review')+'</button></form>'
 const f=$('#proposal')
 for(const field of f.querySelectorAll('[name]:not([name=share])')){
  field.setAttribute('aria-label',labels[field.name])
  field.oninput=()=>{field.closest('div').querySelector('[name=share]').checked=field.value.trim()!==String(base[field.name]??'')}
 }
 f.onsubmit=async e=>{
  e.preventDefault()
  const data=new FormData(f),changes={},error=f.querySelector('p'),submit=f.querySelector('button')
  for(const k of data.getAll('share')){
   const v=data.get(k).trim()
   if(!v||v===String(base[k]??''))return error.textContent=labels[k]+t(' · Anna uusi arvo tai poista valinta.',' · Change or uncheck this field.')
   changes[k]=v
  }
  if(!base.title&&!changes.title)return error.textContent=t('Valitse myös nimi.','Include the title.')
  if(!Object.keys(changes).length)return error.textContent=t('Valitse vähintään yksi tieto.','Select at least one field.')
  submit.disabled=true
  const preview=Object.entries(changes).map(([k,v])=>labels[k]+' · '+(base[k]||'–')+' → '+v)
  if(!await confirm101([isbn,...preview].join('\n'),t('Lähetä tarkistettavaksi','Submit for review'))||!root.isConnected){submit.disabled=false;return}
  try{
   await proposalCall({action:'submit',code_in:isbn,baseline:base,changes})
   if(!root.isConnected)return
   dirty985=false
   root.innerHTML='<p>'+t('Ehdotus lähetetty. Oma kirjasi säilyi ennallaan.','Submitted. Your book is unchanged.')+'</p>'+btn('myProps',t('Omat ehdotukset','My proposals'),'wide')
  }catch(e){error.textContent=proposalError(e);submit.disabled=false}
 }
}
async function proposals(queue=false){
 const mine=t('Omat ehdotukset','My proposals'),review=t('Tarkistusjono','Review queue')
 modal(queue?review:mine,'<section id="prop"></section>')
 const root=$('#prop')
 root.textContent=t('Ladataan…','Loading…')
 try{
  const {admin,rows}=await proposalCall({action:queue?'queue':'mine'})
  if(!root.isConnected)return
  const labels=proposalLabels(),states={pending:t('Odottaa','Pending'),withdrawn:t('Peruttu','Withdrawn'),approved:t('Hyväksytty','Approved'),rejected:t('Hylätty','Rejected')}
  root.innerHTML=(admin?btn(queue?'myProps':'reviewProps',queue?mine:review,'wide'):'')+(rows.length?'':'<p>'+t('Ei ehdotuksia. Avaa kirja ja valitse Ehdota tietoja.','No proposals. Open a book and choose Suggest details.')+'</p>')
  const filter=document.createElement('input')
  filter.type='search';filter.placeholder=t('Rajaa nimellä tai ISBN:llä','Filter by title or ISBN')
  filter.setAttribute('aria-label',filter.placeholder)
  if(rows.length)root.append(filter)
  filter.oninput=()=>{for(const card of root.querySelectorAll('article'))card.hidden=!card.textContent.toLowerCase().includes(filter.value.trim().toLowerCase())}
  for(const r of rows){
   const el=document.createElement('article')
   el.style.cssText='padding:14px 0;border-bottom:1px solid #d5cfbf;overflow-wrap:anywhere'
   el.innerHTML='<strong>'+esc(r.original.title||r.patch.title)+'</strong><br><small>'+esc(r.isbn)+' · '+states[r.state]+'</small>'+Object.entries(r.patch).map(([k,v])=>'<p>'+labels[k]+' · '+catalogValue(k,r.original[k])+' → <b>'+catalogValue(k,v)+'</b></p>').join('')
   root.append(el)
   if(r.state!=='pending')continue
   if(queue){
    const status=el54(el,'p')
    status.setAttribute('role','status')
    button104(el,t('Tarkista nykyiset tiedot','Check current details'),async()=>{
     const live=await proposalCall({action:'inspect',code_in:r.isbn})
     const diff=Object.keys(labels).filter(k=>live[k]!==r.original[k])
     status.textContent=diff.length?t('Muuttuneet tiedot · ','Changed fields · ')+diff.map(k=>labels[k]+' → '+(live[k]||'–')).join(', '):t('Lähtötiedot ovat ajan tasalla.','Original details are current.')
     el.querySelector('[data-approve]').disabled=!!diff.length
    })
   }
   for(const [action,label] of queue?[['approve',t('Hyväksy','Approve')],['reject',t('Hylkää','Reject')]]:[['withdraw',t('Peru ehdotus','Withdraw')]]){
    const button=document.createElement('button')
    button.textContent=label
    if(action==='approve'){button.disabled=true;button.dataset.approve='1'}
    button.onclick=async()=>{
     if(!(await confirm101(label+' · '+r.isbn+'?')))return
     button.disabled=true
     try{await proposalCall({action,proposal_id:r.id});if(root.isConnected&&dialog.open)proposals(queue)}
     catch(e){notice101(proposalError(e));button.disabled=action==='approve'}
    }
    el.append(button)
   }
  }
 }catch(e){root.textContent=proposalError(e)}
}

function manageReads(b){
 modal(t('Lukukerrat','Completed reads'),'<h3>'+esc(b.title)+'</h3><form id="reads"><div id="entries"></div><button type="button" class="wide" id="addRead">+ '+t('Lisää lukukerta','Add completion')+'</button><button class="wide primary">'+t('Tallenna','Save')+'</button></form>')
 const list=$('#entries')
 function add(x){
  const row=document.createElement('section')
  row.innerHTML='<div class="grid">'+field('startDate',t('Aloitettu','Started'),x.start,'date','max="'+today()+'"')+field('endDate',t('Luettu','Finished'),x.end,'date','max="'+today()+'"')+'</div><button type="button">'+t('Poista lukukerta','Remove completion')+'</button>'
  const [start,end]=row.querySelectorAll('input')
  start.onchange=()=>end.min=start.value
  start.onchange()
  row.querySelector('button').onclick=()=>row.remove()
  list.append(row)
 }
 logs(b).forEach(add)
 $('#addRead').onclick=()=>add({start:'',end:today()})
 $('#reads').onsubmit=async e=>{
  e.preventDefault()
  const sessions=Array.from(list.children,row=>({start:row.querySelector('[name=startDate]').value,end:row.querySelector('[name=endDate]').value})).sort((a,b)=>a.end.localeCompare(b.end))
  const ongoing=['reading','paused'].includes(stateOf(b))
  const read=!ongoing&&sessions.length>0
  if(await change({sessions,read,status:ongoing?stateOf(b):read?'read':'unread',started:ongoing?b.started:sessions.at(-1)?.start||''}))journal(books.find(x=>x.id===b.id))
 }
}

function bindDescriptionPhoto(field){
 const open=document.createElement('button')
 open.type='button'
 open.className='wide'
 open.id='readDescription'
 open.textContent=t('Lue kuvaus kuvasta','Read description from photo')
 field.closest('label').after(open)
 open.onclick=()=>{
  const box=document.createElement('dialog')
  box.setAttribute('aria-labelledby','descHeading')
  box.innerHTML='<div class="row"><h2 id="descHeading">'+esc(open.textContent)+'</h2><button class="plain" aria-label="'+t('Sulje','Close')+'">'+svg104('close')+'</button></div>'+
   '<p>'+t('Kuvaa pelkkä tekstialue suoraan ja hyvässä valossa. Suomen ja englannin tunnistus tapahtuu laitteellasi. Ohjelma ja kielimallit ladataan jsDelivristä. Kuvaa ei tallenneta.','Frame just the text, upright in good light. Finnish and English recognition runs on your device. Software and language models load from jsDelivr. The photo is not saved.')+'</p>'+
   '<input hidden type="file" accept="image/*" capture="environment"><input hidden type="file" accept="image/*">'+
   '<button class="wide primary">'+t('Ota kuva','Take photo')+'</button><button class="wide">'+t('Valitse kuva','Choose photo')+'</button>'+
   '<details id="area985" hidden><summary>'+t('Rajaa teksti uudelleen','Crop text again')+'</summary><p>'+t('Vedä suorakulmio tekstin ympärille.','Drag a rectangle around the text.')+'</p><canvas style="width:100%;touch-action:none"></canvas></details><p role="status"></p><div hidden><label>'+t('Tarkista ja korjaa teksti','Review and edit text')+'<textarea rows="7"></textarea></label>'+
   '<button class="wide primary"></button><button class="wide">'+t('Lisää kuvauksen loppuun','Append to description')+'</button></div>'
  document.body.append(box)
  const [close,camera,choose,use,append]=box.querySelectorAll('button')
  use.style.cssText='position:sticky;bottom:0;z-index:3;min-height:44px'
  box.querySelector('textarea').style.maxHeight='30dvh'
  const [capture,file]=box.querySelectorAll('input')
  const status=box.querySelector('[role=status]'),preview=box.querySelector('textarea')
  const live=()=>box.open&&field.isConnected&&dialog.open
  close.onclick=()=>box.close()
  box.onclose=()=>box.remove()
  camera.onclick=()=>pick993(capture)
  choose.onclick=()=>pick993(file)
  use.textContent=field.value.trim()?t('Korvaa nykyinen kuvaus','Replace description'):t('Käytä tekstiä','Use text')
  append.hidden=!field.value.trim()
  const check=()=>use.disabled=append.disabled=!preview.value.trim()
  preview.oninput=check
  for(const input of [capture,file])input.onchange=async()=>{
   const image=input.files[0]
   if(!image||!live())return
   input.value=''
   recognise(image,false)
  }
  async function recognise(image,cropped){
   if(!live()||camera.disabled)return
   preview.closest('div').hidden=true
   camera.disabled=choose.disabled=use.disabled=append.disabled=true
   status.textContent=t('Tunnistetaan tekstiä…','Recognising text…')
   try{
    const region=box.querySelector('#area985')
    if(!cropped){selectText985(box,await createImageBitmap(image),recognise);region.hidden=false;region.open=false}
    const raw=await invReadPhoto(image,live,cropped?'crop':true)
    if(!live())return
    const text=flow12(raw)
    track11('ocr',text?'ok':'empty');if(!text){region.open=true;status.textContent=t('Rajaa tekstialue tai kokeile lähempää.','Crop to the text or try a closer photo.');return}
    preview.defaultValue=text;preview.value=text
    preview.closest('div').hidden=false
    status.textContent=t('Hyväksy teksti ja tallenna lopuksi kirja.','Accept the text, then save the book.')
    use.scrollIntoView({block:'end'})
   }catch{
    track11('ocr','error');if(live())status.textContent=t('Tunnistus epäonnistui. Tarkista verkkoyhteys tai kokeile JPEG-kuvaa.','Recognition failed. Check your connection or try a JPEG.')
   }finally{
    camera.disabled=choose.disabled=false
    check()
   }
  }
  use.onclick=append.onclick=e=>{
   if(!live()||!preview.value.trim())return
   track11('ocr',preview.defaultValue===preview.value?'accepted':'edited');field.value=(e.currentTarget===append?field.value.trimEnd()+'\n\n':'')+preview.value.trim()
   field.dispatchEvent(new Event('input',{bubbles:true}))
   box.close()
   if(field.isConnected)dialog.scrollTop+=field.getBoundingClientRect().top-dialog.getBoundingClientRect().top-dialog.clientHeight/2
  }
  box.showModal()
 }
}

// The selection belongs to a single shelf and library revision. Never persist selection state.
let bulk52=null
function valid52(s){
 return !!s&&s.base===books&&s.owner===uid&&s.page===page&&s.room===room&&!arranging
}
function exit52(){
 bulk52=null
 document.body.classList.remove('selecting52')
 $('#bar52')?.remove()
 for(const el of document.querySelectorAll('#rack .pick52')){
  el.removeAttribute('aria-pressed');el.classList.remove('pick52');el.querySelector('.mark52')?.remove()
 }
}
function begin52(id){
 if(arranging||dialog.open||saving||!$('#rack'))return
 if(!valid52(bulk52)){
  exit52()
  bulk52={base:books,owner:uid,page,room,ids:new Set(),index:new Map(books992().map(b=>[b.id,b]))}
 }
 if(id!=null&&bulk52.index.has(id))bulk52.ids.add(id)
 refresh52()
}
function visible52(){
 return Array.from(document.querySelectorAll('#rack .book[data-solid="1"]'))
}
function bookId52(el){return Number(el.dataset.a.slice(4))}
function selectMark52(el,s){
 const checked=s.ids.has(bookId52(el))
 el.classList.add('pick52')
 el.setAttribute('aria-pressed',String(checked))
 let icon=el.querySelector('.mark52')
 if(!icon){icon=document.createElement('span');icon.className='mark52';icon.innerHTML=svg104('check');el.append(icon)}
}
function refresh52(){
 const s=bulk52
 if(!s)return
 if(!valid52(s)){exit52();return}
 document.body.classList.add('selecting52')
 let bar=$('#bar52')
 if(!bar){
  bar=document.createElement('div');bar.id='bar52';bar.role='region'
  bar.setAttribute('aria-label',t('Kirjojen valinta','Book selection'))
  document.body.append(bar)
  const count=document.createElement('strong');count.role='status';bar.append(count)
  button104(bar,t('Tyhjennä','Clear'),()=>{s.ids.clear();refresh52();setTimeout(()=>count52(s))},'plain clear52')
  button104(bar,t('Lopeta','Done'),exit52,'plain exit52')
  button104(bar,t('Kaikki näkyvät','All shown'),()=>{
   for(const el of visible52())if(s.index.has(bookId52(el)))s.ids.add(bookId52(el))
   refresh52()
  },'all52')
  button104(bar,t('Sarja','Series'),()=>series52(s),'series52')
  button104(bar,t('Hyllyt','Shelves'),()=>actions52(s),'primary apply52','library')
 }
 for(const el of visible52())selectMark52(el,s)
 count52(s)
}
function count52(s){
 const bar=$('#bar52')
 if(!bar)return
 bar.firstChild.textContent=t('Valittu ','Selected ')+s.ids.size
 for(const btn of bar.querySelectorAll('.clear52,.apply52'))btn.disabled=!s.ids.size
 bar.querySelector('.series52').disabled=![...s.ids].some(id=>seriesLabel(s.index.get(id)).series)
}
function series52(s){
 if(!valid52(s))return
 const groups=new Map()
 const key=b=>JSON.stringify([normSeries(seriesLabel(b).series),author103(b.author)])
 for(const id of s.ids){
  const b=s.index.get(id),series=seriesLabel(b).series
  if(series)groups.set(key(b),{series,author:b.author,items:[]})
 }
 for(const b of s.index.values())groups.get(key(b))?.items.push(b)
 modal(t('Valitse koko sarja','Select whole series'),'<section id="series52"><p>'+t('Valinta kattaa saman tekijän sarjan koko kirjastosta, myös muilta hyllyiltä ja toiveista.','Include the series by this author across all shelves, including the wishlist.')+'</p></section>')
 const root=$('#series52')
 for(const g of groups.values()){
  const label=[g.series,byline(g.author),g.items.length].filter(Boolean).join(' · ')
  const d=document.createElement('details'),head=document.createElement('summary')
  head.textContent=label;d.append(head);root.append(d)
  for(const b of g.items){
   const line=document.createElement('p');line.textContent=b.title+(b.wish?t(' · Toive',' · Wish'):'');d.append(line)
  }
  button104(root,t('Valitse sarja','Select series')+' · '+g.items.length,()=>{
   if(!valid52(s)||s!==bulk52)return
   for(const b of g.items)s.ids.add(b.id)
   refresh52();history.back()
  },'wide primary')
 }
}
// A move replaces one membership. Removing a primary requires a replacement.
function plan52(s,mode,source,targets){
 const changes=[],skipped=[],added=new Set(),lookup=new Map(rooms.map(r=>[r.id,r]))
 const next=books.map(b=>{
  if(!s.ids.has(b.id)||!s.index.has(b.id))return b
  let primary=roomOf(b)
  const extra=new Set(b.shelfIds||[])
  const src=source||primary
  const dest=targets[0]
  if(mode==='add'){
   for(const id of targets)if(id!==primary)extra.add(id)
  }else{
   if(!onShelf(b,src)||src===dest){skipped.push(b);return b}
   extra.delete(src)
   if(src===primary){
    if(!dest||(['gr-owned','gr-history'].includes(dest)&&dest!==(copiesOf(b)>0?'gr-owned':'gr-history'))){
     skipped.push(b);return b
    }
    primary=dest
   }else if(mode==='move'&&dest!==primary)extra.add(dest)
  }
  extra.delete(primary)
  const ids=[...extra]
  if(primary===roomOf(b)&&ids.length===(b.shelfIds||[]).length&&ids.every(id=>b.shelfIds.includes(id))){skipped.push(b);return b}
  for(const id of [primary,...ids])if(!onShelf(b,id)&&lookup.has(id))added.add(id)
  changes.push(b)
  return {...b,room:primary,shelfIds:ids}
 })
 return {next,changes,skipped,added}
}
function actions52(s){
 if(!valid52(s)||!s.ids.size)return
 const selected=[...s.ids].map(id=>s.index.get(id))
 const sources=rooms.filter(r=>selected.some(b=>onShelf(b,r.id)))
 const initial=sources.find(r=>r.id===room)?.id
 modal(t('Hyllytoiminnot','Shelf actions'),'<form id="bulk52"><strong>'+t('Valittu ','Selected ')+selected.length+'</strong><label>'+t('Toiminto','Action')+'<select id="mode52">'+options({add:t('Lisää hyllyihin','Add to shelves'),move:t('Siirrä hyllyyn','Move to shelf'),remove:t('Poista hyllyltä','Remove from shelf')},'add')+'</select></label><div class="fields52"></div><div class="summary52" aria-live="polite"></div><button class="primary wide" type="submit">'+t('Tallenna muutokset','Save changes')+'</button></form>')
 const form=$('#bulk52'),mode=$('#mode52'),fields=form.querySelector('.fields52'),summary=form.querySelector('.summary52'),saveBtn=form.querySelector('[type=submit]')
 if(selected.some(eligible54)){
  const location=button104(form,t('Muuta fyysistä sijaintia','Change physical location'),()=>{if(s===bulk52&&valid52(s))move54(selected)},'wide place54','location54')
  form.firstChild.after(location)
 }
 const chosen=new Set()
 let source,dest,plan,busy=false
 const live=()=>valid52(s)&&s===bulk52&&form.isConnected&&dialog.open
 function select(title,items,value,id){
  const label=document.createElement('label'),el=document.createElement('select')
  label.textContent=title;el.id=id
  for(const x of items)el.add(new Option(x.id?roomName(x):x.name,x.id))
  if(items.some(x=>x.id===value))el.value=value
  label.append(el);fields.append(label);return el
 }
 function text52(node,str){
  const p=document.createElement('p');p.textContent=str;node.append(p)
 }
 function render(){
  fields.replaceChildren();chosen.clear();source=dest=null
  if(mode.value==='add'){
   text52(fields,t('Valitse yksi tai useampi lisähylly. Päähyllyt säilyvät.','Choose additional shelves. Primary shelves stay unchanged.'))
   const list=document.createElement('div');list.className='targets52'
   if(rooms.length>6){
    const q=document.createElement('input');q.type='search';q.placeholder=t('Hae hyllyä','Search shelves')
    q.oninput=()=>{for(const label of list.children)label.hidden=!norm104(label.textContent).includes(norm104(q.value))}
    fields.append(q)
   }
   fields.append(list)
   for(const r of rooms){
    const x=check101(list,roomName(r),false);x.value=r.id
    x.onchange=()=>{x.checked?chosen.add(r.id):chosen.delete(r.id);preview()}
   }
  }else{
   const move=mode.value==='move'
   source=select(t('Lähtöhylly','From'),move?[{id:'',name:t('Kunkin kirjan päähylly','Each book’s primary shelf')},...sources]:sources,initial,'from52')
   source.onchange=rebuild
   function rebuild(){
    dest?.parentElement.remove();dest=null
    const src=source.value,need=move||selected.some(b=>roomOf(b)===src)
    if(need){
     dest=select(move?t('Kohdehylly','Destination'):t('Korvaava päähylly','Replacement primary shelf'),rooms.filter(r=>r.id!==src),'base','to52')
     dest.onchange=preview
    }
    preview()
   }
   rebuild()
  }
  preview()
 }
 function preview(){
  summary.replaceChildren();plan=null;saveBtn.disabled=true
  if(dest&&!dest.value){text52(summary,t('Luo ensin toinen tavallinen hylly.','Create another regular shelf first.'));return}
  if(mode.value==='add'&&!chosen.size)return
  const targets=dest?[dest.value]:[...chosen]
  plan=plan52(s,mode.value,source?.value,targets)
  if(mode.value==='remove')text52(summary,t('Kirjat säilyvät kirjastossa. Korvaava hylly koskee vain poistettavia päähyllyjäsenyyksiä.','Books stay in your library. Only primary memberships need a replacement.'))
  const names=rooms.filter(r=>targets.includes(r.id)).map(roomName)
  if(names.length)text52(summary,t('Kohde · ','Destination · ')+names.join(', '))
  for(const [label,items] of [[t('Muuttuu','Will change'),plan.changes],[t('Ennallaan','Unchanged'),plan.skipped]]){
   if(!items.length)continue
   const d=document.createElement('details'),head=document.createElement('summary')
   head.textContent=label+' · '+items.length;d.append(head)
   d.ontoggle=()=>{if(d.open&&d.childElementCount===1)for(const b of items)text52(d,[b.title,byline(b.author),b.isbn].filter(Boolean).join(' · '))}
   summary.append(d)
  }
  saveBtn.disabled=!plan.changes.length
 }
 mode.onchange=render;render()
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!live()||saving||busy||!plan?.changes.length||saveBtn.disabled)return
  const pending=plan
  busy=true;saveBtn.disabled=true
  try{
   if(uid&&pending.added.size){
    const settings=await share101('settings')
    const shared=rooms.filter(r=>pending.added.has(r.id)&&settings.rooms?.[r.id]&&settings.rooms[r.id].mode!=='private')
    if(!live()||pending!==plan)return
    if(shared.length&&!await confirm101(t('Lisätäänkö kirjoja jaetuille hyllyille? ','Add books to shared shelves? ')+shared.map(roomName).join(', ')))return
   }
   if(!live()||pending!==plan)return
   if(await save(pending.next,page)){
    exit52();toast993(t('Päivitetty · ','Updated · ')+pending.changes.length)
   }
  }catch{if(live())notice101(error101())}finally{busy=false;if(live())saveBtn.disabled=!plan?.changes.length}
 }
}
;(()=>{
 let press,skip
 const book=e=>e.target.closest?.('#rack .book[data-solid="1"]')
 function cancel(){clearTimeout(press?.timer);press=null}
 document.addEventListener('pointerdown',e=>{
  cancel();skip=null
  const el=book(e)
  if(!el||!e.isPrimary||e.button!==0||bulk52||arranging||dialog.open)return
  press={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
   if(el.isConnected){begin52(bookId52(el));if(bulk52)skip=el}
   cancel()
  },500)}
 },true)
 document.addEventListener('pointermove',e=>{
  if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)cancel()
 },true)
 for(const name of ['scroll','blur','pointercancel','pointerup'])window.addEventListener(name,cancel,true)
 for(const name of ['dragstart','contextmenu'])document.addEventListener(name,e=>{if(book(e)&&!arranging)e.preventDefault()},true)
 document.addEventListener('click',e=>{
  if(!bulk52||!e.target.closest?.('#rack .book'))return
  e.preventDefault();e.stopImmediatePropagation()
  const el=book(e)
  if(!el||!valid52(bulk52))return
  if(skip===el&&e.detail){skip=null;return}
  const id=bookId52(el),s=bulk52
  if(!s.index.has(id))return
  if(!s.ids.delete(id))s.ids.add(id)
  selectMark52(el,s);count52(s)
 },true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bulk52&&!dialog.open)exit52()},true)
})()

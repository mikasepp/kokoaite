async function feed102(op='list',args={}){
 const owner=uid
 if(!owner)throw Error()
 const {data,error}=await db.rpc(['list','read'].includes(op)?'ko_notifications114':'ko_feed',{op,args})
 if(error||owner!==uid||!data)throw Error()
 return data
}
function labels102(){
 return {meeting:t('Tapaamiset','Meetings'),club:t('Kirjakerhokutsu','Book club invitation'),request:t('Kaveripyyntö','Friend request'),accepted:t('Pyyntö hyväksytty','Request accepted'),shelf:t('Jaettu hylly','Shared shelf'),tip:t('Kirjasuositus','Book recommendation'),details:t('Painostiedot','Edition details'),cover:t('Uusi kansi','New cover'),back:t('Uusi selkämys','New spine')}
}
function events102(feed){
 const s=state97(),off=s.muted||[],items=feed.items.filter(x=>!off.includes(x.event))
 const names=new Map(books.filter(b=>!b.nook).map(b=>[photoISBN(b.isbn),b.title]))
 for(const [code,x] of Object.entries(s.items||{})){
  if(!names.has(code))continue
  const types=[...new Set(x.keys.map(k=>k.includes(':')?k.split(':')[0]:'details'))].filter(k=>!off.includes(k))
  if(types.length)items.push({code,id:'isbn'+code,title:names.get(code),types,seen:x.read})
 }
 return items
}
function open102(){
 modal(t('Ilmoitukset','Notifications'),'<section id="inbox12"></section>');messages12()
}
async function bell12(){
 if(!uid||document.hidden)return
 const mast=$('.mast')
 if(!mast)return
 try{
  const n=events102(await feed102()).filter(x=>!x.seen).length
  if(!mast.isConnected)return
  const b=mast.querySelector('#bell12')||document.createElement('button')
  b.id='bell12'
  b.innerHTML=svg104('bell')+(n?'<b>'+n+'</b>':'');b.setAttribute('aria-label',t('Ilmoitukset','Notifications')+' '+n)
  b.onclick=open102
  if(!b.isConnected)mast.prepend(b)
 }catch{}
}
async function read102(rows){
 const ids=rows.filter(x=>!x.code&&!['club','meeting'].includes(x.event)).map(x=>x.id)
 const clubs=rows.filter(x=>x.event==='club').map(x=>x.id)
 const meetings=rows.filter(x=>x.event==='meeting').map(x=>x.id)
 if(ids.length||clubs.length||meetings.length)await feed102('read',{ids,clubs,meetings})
 const s=state97()
 for(const x of rows)if(x.code&&s.items?.[x.code])s.items[x.code].read=true
 localStorage[newsKey97()]=JSON.stringify(s)
 bell12()
}
async function messages12(){
 const root=$('#inbox12')
 if(!root)return
 try{
  const feed=await feed102(),items=events102(feed),labels=labels102()
  if(!root.isConnected)return
  root.replaceChildren()
  control101(root,t('Ilmoitusasetukset','Notification settings'),()=>prefs102(feed))
  control101(root,t('Tarkista painokset ja kuvat','Check editions and photos'),news97)
  if(!items.length)root.append(t('Ei ilmoituksia.','No notifications.'))
  const unread=items.filter(x=>!x.seen)
  if(unread.length)control101(root,t('Merkitse kaikki luetuiksi','Mark all read'),async()=>{await read102(unread);messages12()})
  for(const x of items.sort((a,b)=>Number(a.seen)-Number(b.seen))){
   const kind={vote:t('Ajankohtaäänestys','Time poll'),cancel:t('Tapaaminen peruttu','Meeting cancelled'),scheduled:t('Tapaaminen vahvistettu','Meeting confirmed'),day:t('Tapaaminen vuorokauden sisällä','Meeting within 24 hours'),hour:t('Tapaaminen tunnin sisällä','Meeting within an hour')}
   const label=x.event==='meeting'?kind[x.kind]+' · '+x.name:x.code?x.types.map(k=>labels[k]).join(', '):labels[x.event]
   const date=x.event==='meeting'?(x.kind==='vote'||x.kind==='cancel'?'':date114(x.at)):x.at&&new Date(x.at).toLocaleDateString(en?'en':'fi')
   control101(root,[label,x.handle,x.title||x.name,date].filter(Boolean).join(' · '),async()=>{
    if(!x.seen)await read102([x])
    if(!root.isConnected)return
    if(x.event==='meeting')return clubs11(x.club,'meetings')
    if(x.event==='club')return clubs11()
    if(x.code){
     const b=books.find(b=>photoISBN(b.isbn)===x.code)
     if(!b)return news97()
     modal(b.title,'<section id="edition102"></section>')
     for(const k of x.types)control101($('#edition102'),labels[k],()=>k==='details'?edit(b,true):communityPhotos(b,k))
    }else if(x.event==='shelf')view101(x.pid,null,x.name)
    else if(x.event==='tip'){
     modal(x.title,'<p>'+esc(x.author)+'</p><strong>'+esc(x.handle)+'</strong><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(x.note)+'</p>')
     lists102(x)
     control101(dialog,t('Poista suositus','Delete recommendation'),async()=>{
      if(await confirm101(t('Poistetaanko suositus?','Delete recommendation?'))){await feed102('delete',{id:x.id});history.back()}
     })
    }else social10('friends')
   },!x.seen)
  }
  bell12()
 }catch{root.textContent=error101()}
}
function prefs102(feed){
 modal(t('Ilmoitusasetukset','Notification settings'),'<section id="prefs102"></section>')
 const root=$('#prefs102'),s=state97()
 root.append(t('Näytä tällä laitteella','Show on this device'))
 const fields=Object.entries(labels102()).map(([k,label])=>[k,check101(root,label,!s.muted?.includes(k))])
 const auto=check101(root,autoLabel21(),s.auto)
 const hint=document.createElement('small');hint.textContent=autoHint21();root.append(hint)
 const tips=feed.profile&&check101(root,t('Salli uudet suositukset kavereilta kaikilla laitteilla','Allow new recommendations from friends on all devices'),feed.enabled)
 control101(root,t('Tallenna','Save'),async()=>{
  if(tips&&tips.checked!==feed.enabled)await feed102('settings',{enabled:tips.checked})
  localStorage[newsKey97()]=JSON.stringify({...state97(),auto:auto.checked,muted:fields.filter(([,v])=>!v.checked).map(([k])=>k)})
  if(auto.checked)void poll97()
  bell12();history.back()
 },true)
}
async function shelves102(){
 modal(t('Kavereiden hyllyt','Friends’ shelves'),'<section id="friends102"></section>')
 const root=$('#friends102')
 try{
  const shelves=(await feed102()).items.filter(x=>x.event==='shelf')
  if(!shelves.length)root.append(t('Ei jaettuja hyllyjä.','No shared shelves.'))
  for(const x of shelves)control101(root,x.handle+' · '+(x.name||t('Kirjahylly','Bookshelf')),async()=>{
   if(!x.seen)await read102([x])
   if(root.isConnected)view101(x.pid,null,x.name)
  })
 }catch{root.textContent=error101()}
}
function lists102(b){
 const known=books.find(x=>!x.nook&&key101(x)===key101(b))
 if(known){
  control101(dialog,known.wish?t('Avaa toivelistalta','Open wishlist entry'):t('Avaa omasta kirjastosta','Open in my library'),()=>show(known))
  return
 }
 const draft=wish=>({...fresh(),room:rooms[0].id,shelfIds:[],format:'',title:b.title,author:b.author||'',year:b.year||'',isbn:b.isbn||'',coverUrl:onlineCover(b.coverUrl)?b.coverUrl:'',copies:0,holding:'other',wish})
 const wish104=control101(dialog,t('Lisää toiveisiin','Add to wishlist'),async()=>{
  if(await save([...books,draft(true)],'wish'))toast993(t('Lisätty toivelistalle','Added to wishlist'))
 })
 const add104=control101(dialog,t('Lisää omaan kirjastoon','Add to my library'),async()=>{
  const origin=dialog.firstChild,s=await share101('settings')
  if(!dialog.open||origin!==dialog.firstChild)return
  const dest=rooms.find(r=>!s.rooms[r.id])||rooms[0]
  edit({...draft(false),room:dest.id})
  const form=$('#edit')
  form.sharedRooms22=s.rooms
  const hint=document.createElement('small')
  hint.textContent=t('Tarkista hylly ja omistus ennen tallennusta. Jaetulle hyllylle lisätty kirja näkyy myös muille.','Check shelf and ownership before saving. Books added to shared shelves are visible to others.')
  form.prepend(hint)
 })
 add104.insertAdjacentHTML('afterbegin',svg104('library')+' ')
 wish104.insertAdjacentHTML('afterbegin',svg104('heart')+' ')
}
function autoLabel21(){
 return t('Etsi automaattisesti uusia kirjatietoja ja kuvia','Automatically check for new book details and photos')
}
function autoHint21(){
 return t('Sovellusta avattaessa tarkistetaan enintään 10 ISBN-numeroa kerrallaan, korkeintaan kerran tunnissa. Voit tarkistaa koko kirjaston myös käsin.','On launch, up to 10 ISBNs are checked in rotation at most once an hour. You can also check your whole library manually.')
}
async function recommend102(b){
 modal(t('Suosittele kaverille','Recommend to a friend'),'<section id="tip102"></section>')
 const root=$('#tip102')
 try{
  const {data,error}=await db.rpc('ko_social',{p_op:'list',p_data:{}})
  if(error)throw error
  const people=data.filter(x=>x.state==='friend')
  if(!people.length){root.textContent=t('Lisää ensin kaveri.','Add a friend first.');return}
  const who=document.createElement('select'),note=document.createElement('textarea')
  who.add(new Option(t('Valitse kaveri','Choose a friend'),''))
  for(const p of people)who.add(new Option(p.handle,p.pid))
  note.maxLength=300;note.placeholder=t('Vapaaehtoinen saate, enintään 300 merkkiä','Optional message, up to 300 characters')
  const book={title:String(b.title).slice(0,300),author:String(b.author||'').slice(0,240),isbn:photoISBN(b.isbn)||''}
  const info=document.createElement('div')
  info.textContent=Object.values(book).filter(Boolean).join(' · ')
  root.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);gap:12px;overflow-wrap:anywhere'
  who.style.width=note.style.width='100%'
  root.append(info,who,note)
  control101(root,t('Lähetä suositus','Send recommendation'),async()=>{
   const pid=who.value,text=note.value.trim()
   if(!pid)return notice101(t('Valitse kaveri.','Select a friend.'))
   if(!await confirm101(t('Lähetetäänkö suositus? ','Send recommendation? ')+who.selectedOptions[0].text+' · '+book.title))return
   try{
    await feed102('send',{...book,pid,note:text})
    if(root.isConnected){toast993(t('Suositus lähetetty','Recommendation sent'));history.back()}
   }catch{notice101(t('Lähetys ei onnistunut. Tarkista yhteys. Kaveri voi myös estää suositukset.','Could not send. Check your connection. Your friend may have disabled recommendations.'))}
  },true)
 }catch{root.textContent=error101()}
}

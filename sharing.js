function message101(text,kind,value='',action=''){
 return new Promise(resolve=>{
  const box=document.createElement('dialog'),form=document.createElement('form'),p=document.createElement('p')
  box.className='message101';p.textContent=text;p.id='msg'+Date.now()
  box.setAttribute('aria-labelledby',p.id)
  box.append(form);form.append(p)
  const field=document.createElement('input')
  if(kind==='input'){field.value=value;field.autofocus=true;form.append(field)}
  let result=kind==='input'?null:false
  const discard=/^(Hylätäänkö|Discard)/.test(text)
  const remove=/^(Poista|Delete|Remove|Siirretäänkö|Move to trash|Move contents)/.test(text)
  const cancel=document.createElement('button'),yes=document.createElement('button')
  if(kind!=='notice'){
   cancel.type='button';cancel.className='wide'+(discard?' primary':'')
   cancel.textContent=discard?t('Jatka muokkaamista','Keep editing'):t('Peru','Cancel')
   cancel.onclick=()=>box.close()
   form.append(cancel)
  }
  yes.className='wide primary';yes.style.marginTop='10px'
  if(discard||remove)yes.style.background='#9e352b'
  yes.textContent=action||(kind==='notice'?t('Sulje','Close'):kind==='input'?t('Tallenna','Save'):discard?t('Hylkää muutokset','Discard changes'):remove?t('Poista','Remove'):/^(Korvataanko|Replace)/.test(text)?t('Korvaa','Replace'):/^(Palautetaanko|Restore)/.test(text)?t('Palauta','Restore'):/^(Estetäänkö|Block)/.test(text)?t('Estä','Block'):/^(Lisätäänkö|Add)/.test(text)?t('Lisää','Add'):t('Vahvista','Confirm'))
  form.append(yes)
  form.onsubmit=e=>{e.preventDefault();result=kind==='input'?field.value:true;box.close()}
  box.onclose=()=>{box.remove();resolve(result)}
  document.body.append(box);box.showModal()
 })
}
const confirm101=(text,action)=>message101(text,'confirm','',action)
const input101=(text,value)=>message101(text,'input',value)
function notice101(text){message101(text,'notice')}
async function share101(op,args={}){
 const owner=uid
 const {data,error}=await db.rpc('ko_share',{op,args})
 if(owner!==uid||!uid||error||data==null)throw Error()
 return data
}
function error101(){
 return t('Tietoja ei saatu. Tarkista yhteys ja käyttöoikeudet.','Unavailable. Check your connection and permissions.')
}
function control101(root,label,click,primary=false){
 const b=document.createElement('button')
 b.type='button';b.textContent=label;b.className='wide'+(primary?' primary':'')
 b.style.marginTop='8px'
 b.onclick=async()=>{
  b.disabled=true
  try{await click()}catch{if(b.isConnected)notice101(error101())}finally{b.disabled=false}
 }
 root.append(b);return b
}
function check101(root,label,on){
 const row=document.createElement('label'),x=document.createElement('input')
 x.type='checkbox';x.checked=!!on;x.style.width='auto'
 row.style.cssText='display:flex;align-items:center;gap:12px;padding:8px 0'
 row.append(x,document.createTextNode(label));root.append(row)
 return x
}
function bookVisibility101(b){
 const root=dialog.querySelector('.details')
 if(!uid||!root||!books.some(x=>x.id===b.id))return
 const book=String(b.id)
 const btn=control101(root,t('Näkyvyys jaetuilla hyllyillä','Shared shelf visibility'),async()=>{
  const flags=(await share101('settings')).books[book]||{}
  if(!btn.isConnected||!dialog.open)return
  modal(b.title,'<section id="vis101"><p>'+t('Piilotus koskee kaikkia jaettuja hyllyjä. Suosikki ja lukutila näytetään vain, jos kirja näkyy katsojalle jaetulla hyllyllä.','Hiding applies to every shared shelf. Favourite and reading labels appear only when the viewer can see the book.')+'</p></section>')
  const panel=$('#vis101')
  const h=check101(panel,t('Piilota muilta','Hide from others'),flags.hidden)
  const f=check101(panel,t('Näytä suosikkina','Show as favourite'),flags.favorite)
  const r=check101(panel,t('Näytä parhaillaan luettavana','Show as currently reading'),flags.reading)
  h.onchange=()=>{f.disabled=r.disabled=h.checked};h.onchange()
  control101(panel,t('Tallenna näkyvyys','Save visibility'),async()=>{
   await share101('book',{book,hidden:h.checked,favorite:f.checked,reading:r.checked})
   if(panel.isConnected){toast993(t('Tallennettu','Saved'));history.back()}
  },true)
 })
 root.querySelector('h2')?.after(btn)
}
async function sharing101(){
 modal(t('Hyllyjen jakaminen','Shelf sharing'),'<section id="shares101"></section>')
 const root=$('#shares101')
 root.textContent=t('Ladataan…','Loading…')
 try{
  const s=await share101('settings')
  if(!root.isConnected)return
  if(!s.profile){
   root.textContent=t('Luo ensin yhteisöprofiili.','Create a community profile first.')
   control101(root,t('Oma profiili','My profile'),()=>social10('profile'));return
  }
  const {data,error}=await db.rpc('ko_social',{p_op:'list',p_data:{}})
  if(error)throw error
  const friends=data.filter(x=>x.state==='friend')
  const modes={private:t('Yksityinen','Private'),friends:t('Kaikki kaverit','All friends'),selected:t('Valitut kaverit','Selected friends'),public:t('Kaikki kirjautuneet käyttäjät','All signed-in users')}
  root.innerHTML='<p>'+t('Hyllyt ovat aluksi yksityisiä. Jako näyttää käyttäjänimesi, hyllyn nimen sekä nykyiset ja myöhemmin lisätyt kirjat. Piilota yksittäinen kirja kirjakortilta ennen jakoa. Kaverilistasi säilyy yksityisenä.','Shelves start private. Sharing shows your username, shelf name and current and future books. Hide individual books on their book cards before sharing. Your friends list stays private.')+'</p>'
  for(const r of rooms){
   const key=String(r.id),setting=s.rooms[key]||{mode:'private',ids:[]}
   const d=document.createElement('details'),head=document.createElement('summary'),mode=document.createElement('select'),people=document.createElement('div')
   const caption=()=>head.textContent=roomName(r)+' · '+modes[setting.mode]
   caption();d.append(head,mode,people);root.append(d)
   mode.innerHTML=options(modes,setting.mode)
   const picks=friends.map(x=>[x.pid,check101(people,x.handle,setting.ids.includes(x.pid))])
   if(!picks.length)people.textContent=t('Lisää ensin kaveri.','Add a friend first.')
   mode.onchange=()=>people.hidden=mode.value!=='selected';mode.onchange()
   control101(d,t('Tallenna jako','Save sharing'),async()=>{
    const ids=picks.filter(([,x])=>x.checked).map(([id])=>id)
    const val=mode.value
    if(val==='selected'&&!ids.length)return notice101(t('Valitse ainakin yksi kaveri.','Select at least one friend.'))
    if(val!=='private'&&!await confirm101(roomName(r)+' · '+modes[val]+' — '+t('Jaetaanko hylly?','Share shelf?'),t('Jaa hylly','Share shelf')))return
    await share101('room',{room:key,mode:val,ids})
    setting.mode=val;caption();d.open=false;toast993(t('Tallennettu','Saved'))
   },true)
  }
  const label=document.createElement('h3'),sel=document.createElement('select')
  label.textContent=t('Näytä kirjastoni muiden silmin','Preview my library')
  sel.add(new Option(t('Muu käyttäjä','Non-friend'),'public'))
  sel.add(new Option(t('Kaveri ilman erillisjakoa','Friend without individual access'),'friends'))
  for(const p of friends)sel.add(new Option(p.handle,p.pid))
  root.append(label,sel)
  control101(root,t('Esikatsele tallennettua jakoa','Preview saved sharing'),()=>view101(null,{mode:['friends','public'].includes(sel.value)?sel.value:'selected',viewer:sel.value}))
 }catch{root.textContent=error101()}
}
async function directory101(){
 modal(t('Julkiset hyllyt','Public shelves'),'<section id="directory101"></section>')
 const root=$('#directory101')
 try{
  const people=await share101('directory')
  if(!people.length)root.textContent=t('Ei julkisia hyllyjä.','No public shelves.')
  for(const p of people)control101(root,p.handle,()=>view101(p.pid))
 }catch{root.textContent=error101()}
}
function key101(b){
 const isbn=photoISBN(b.isbn)
 return isbn||[coverNorm(b.title),coverNorm(byline(b.author))].join(':')
}
async function view101(pid,preview){
 modal(preview?t('Esikatselu','Preview'):t('Profiili','Profile'),'<section id="viewer101"></section>')
 const root=$('#viewer101')
 root.textContent=t('Ladataan…','Loading…')
 try{
  const p=await share101(preview?'preview':'view',preview||{pid})
  if(!root.isConnected)return
  const all=[...new Map(p.rooms.flatMap(r=>r.books).map(b=>[key101(b),b])).values()]
  const mine=new Set(books.filter(b=>!b.wish&&!b.nook).map(key101))
  const common=all.filter(b=>mine.has(key101(b)))
  const total=mine.size+all.length-common.length
  root.style.overflowWrap='anywhere'
  root.innerHTML='<div style="text-align:center">'+(p.avatar?'<img alt="" style="border-radius:50%;width:112px" src="data:image/jpeg;base64,'+esc(p.avatar)+'">':'')+'<h2>'+esc(p.handle)+'</h2><p>'+esc(p.bio)+'</p><p>'+all.length+t(' eri kirjaa jaettu',' distinct books shared')+'</p></div>'
  if(!preview&&all.length){
   const match=document.createElement('p')
   match.textContent=t('Yhteisiä oman kirjastosi kanssa · ','In common with your library · ')+common.length+' · '+Math.round(common.length*100/total)+' %'
   root.append(match)
  }
  if(!p.rooms.length){root.append(t('Ei näkyviä hyllyjä.','No visible shelves.'));return}
  const which=document.createElement('select'),search=document.createElement('input'),grid=document.createElement('div')
  search.type='search';search.placeholder=t('Hae näkyvistä kirjoista','Search visible books')
  const groups=[...p.rooms]
  if(!preview&&common.length)groups.push({name:t('Yhteiset kirjat','In common'),books:common})
  for(const k of ['favorite','reading']){
   const list=all.filter(b=>b[k])
   if(list.length)groups.push({name:k==='favorite'?t('Suosikit','Favourites'):t('Parhaillaan luettavana','Currently reading'),books:list})
  }
  groups.forEach((g,i)=>which.add(new Option((g.name||t('Kirjahylly','Bookshelf'))+' · '+g.books.length,i)))
  root.append(which,search)
  const caption=document.createElement('small')
  caption.textContent=preview?t('Näytetään tallennettu jako.','Saved sharing preview.'):t('✓ Omassa kirjastossa','✓ In your library')
  root.append(caption)
  let side=false
  const toggle=control101(root,t('Selkämykset','Spines'),()=>{side=!side;paint()})
  root.append(grid)
  function paint(){
   toggle.textContent=side?t('Kannet','Covers'):t('Selkämykset','Spines')
   grid.replaceChildren()
   grid.style.cssText='display:flex;flex-wrap:wrap;align-items:end;gap:18px 4px;padding:10px 6px 12px;justify-content:center;border-radius:8px;background:repeating-linear-gradient(#d6b98c 0,#f6ead6 12px,#f6ead6 170px,#b4976f 170px,#d6b98c 178px)'
   for(const b of groups[which.value].books){
    if(!coverNorm([b.title,b.author,b.isbn].join(' ')).includes(coverNorm(search.value)))continue
    const card=document.createElement('button')
    card.style.cssText='position:relative;overflow:hidden;padding:5px;border-radius:4px;box-shadow:0 4px 3px #0003;font:15px Georgia;color:#fff4d8;background:'+colors[coverNorm(b.title).length%colors.length]+';height:160px;width:'+(side?'37px;writing-mode:vertical-rl':'min(104px,31%);overflow-wrap:anywhere')
    card.textContent=[b.title,b.author].filter(Boolean).join(' · ')
    card.title=card.textContent;card.setAttribute('aria-label',card.title)
    if(!side&&onlineCover(b.coverUrl)){
     const image=new Image();image.referrerPolicy='no-referrer';image.alt='';image.loading='lazy'
     image.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#183c32'
     image.onerror=()=>image.remove();image.src=b.coverUrl;card.append(image)
    }
    const owned=mine.has(key101(b))
    if(!preview&&owned){const mark=document.createElement('b');mark.style.cssText='position:absolute;top:2px;right:2px;border-radius:50%;background:#164633;color:white;padding:3px';mark.textContent='✓';card.append(mark)}
    card.onclick=()=>{
     modal(b.title,'<p>'+esc([b.author,b.year,b.isbn].filter(Boolean).join(' · '))+'</p>')
     if(preview)return
     if(owned||books.some(x=>key101(x)===key101(b)))dialog.append(t('Jo omassa kirjastossa tai toivelistalla.','Already in your library or wishlist.'))
     else control101(dialog,t('Lisää lukulistalle','Add to reading list'),async()=>{
      const origin=dialog.firstChild,s=await share101('settings')
      if(!dialog.open||origin!==dialog.firstChild)return
      const dest=rooms.find(r=>!s.rooms[r.id])
      if(!dest)return notice101(t('Luo ensin yksityinen hylly lukulistalle.','Create a private shelf for your reading list first.'))
      edit({...fresh(),room:dest.id,title:b.title,author:b.author||'',year:b.year||'',isbn:b.isbn||'',coverUrl:onlineCover(b.coverUrl)?b.coverUrl:'',copies:0,holding:'other',wish:false})})
    }
    grid.append(card)
   }
  }
  which.onchange=search.oninput=paint;paint()
 }catch{root.textContent=error101()}
}

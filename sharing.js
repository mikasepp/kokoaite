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
 control101(root,t('Suosittele kaverille','Recommend to a friend'),()=>recommend102(b))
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
   queue12();if(panel.isConnected){toast993(t('Tallennettu','Saved'));history.back()}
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
   const pictures=check101(d,t('Näytä omat kansi- ja selkämyskuvat pienennettyinä myös tulevista kirjoista','Show reduced cover and spine photos including future additions'),setting.pictures)
   mode.onchange=()=>{people.hidden=mode.value!=='selected';pictures.disabled=mode.value==='private'};mode.onchange()
   control101(d,t('Tallenna jako','Save sharing'),async()=>{
    const ids=picks.filter(([,x])=>x.checked).map(([id])=>id)
    const val=mode.value
    if(val==='selected'&&!ids.length)return notice101(t('Valitse ainakin yksi kaveri.','Select at least one friend.'))
    if(val!=='private'&&!await confirm101(roomName(r)+' · '+modes[val]+' — '+t('Jaetaanko hylly?','Share shelf?'),t('Jaa hylly','Share shelf')))return
    const show=val!=='private'&&pictures.checked
    await share101('room',{room:key,mode:val,ids,pictures:show})
    setting.pictures=pictures.checked=show
    queue12()
    setting.mode=val;caption();d.open=false;toast993(t('Tallennettu','Saved'))
   },true)
  }
  const note=document.createElement('p');note.id='sync12';note.role='status';root.append(note)
  const label=document.createElement('h3'),sel=document.createElement('select')
  label.textContent=t('Näytä kirjastoni muiden silmin','Preview my library')
  sel.add(new Option(t('Muu käyttäjä','Non-friend'),'public'))
  sel.add(new Option(t('Kaveri ilman erillisjakoa','Friend without individual access'),'friends'))
  for(const p of friends)sel.add(new Option(p.handle,p.pid))
  root.append(label,sel)
  control101(root,t('Esikatsele tallennettua jakoa','Preview saved sharing'),()=>view101(null,{mode:['friends','public'].includes(sel.value)?sel.value:'selected',viewer:sel.value}))
  control101(root,t('Päivitä jaetut kuvat','Refresh shared photos'),sync12)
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
async function view101(pid,preview,shelfName){
 modal(preview?t('Esikatselu','Preview'):t('Profiili','Profile'),'<section id="viewer101"></section>')
 const root=$('#viewer101')
 root.textContent=t('Ladataan…','Loading…')
 try{
  const p=await share101(preview?'preview':'view',preview||{pid})
  if(!root.isConnected)return
  // Compare works across editions, keeping edition identity for adding a specific copy.
  const visible=p.rooms.flatMap(r=>r.books).filter(b=>!b.nook)
  const local=books.filter(b=>!b.nook)
  const parent=new Map()
  function find(k){
   let root=k
   while(parent.has(root))root=parent.get(root)
   if(root!==k)parent.set(k,root)
   return root
  }
  for(const b of [...visible,...local]){
   const isbn=photoISBN(b.isbn),name=coverNorm(b.title),writer=coverNorm(byline(b.author))
   if(isbn&&name&&writer){
    const a=find(isbn),other=find(name+':'+writer)
    if(a!==other)parent.set(a,other)
   }
  }
  const work=b=>find(key101(b))
  const all=[...new Map(visible.map(b=>[work(b),b])).values()]
  const mine=new Set(local.filter(b=>!b.wish).map(work))
  const common=all.filter(b=>mine.has(work(b)))
  const total=mine.size+all.length-common.length
  root.style.overflowWrap='anywhere'
  root.innerHTML='<div style="text-align:center">'+(p.avatar?'<img alt="" style="border-radius:50%;width:112px" src="data:image/jpeg;base64,'+esc(p.avatar)+'">':'')+'<h2>'+esc(p.handle)+'</h2><p>'+esc(p.bio)+'</p><p>'+all.length+t(' eri kirjaa jaettu',' distinct books shared')+'</p></div>'
  readerCard108(root,p.reader108)
  if(!preview&&all.length){
   const match=document.createElement('p')
   match.textContent=!common.length?t('Ei yhteisiä kirjoja','No books in common'):t('Yhteisiä oman kirjastosi kanssa · ','In common with your library · ')+common.length+' · '+Math.round(common.length*100/total)+' %'
   root.append(match)
  }
  if(!p.rooms.length){root.append(t('Ei näkyviä hyllyjä.','No visible shelves.'));return}
  const which=document.createElement('select'),search=document.createElement('input'),grid=document.createElement('div')
  search.type='search';search.placeholder=t('Hae näkyvistä kirjoista','Search visible books')
  const groups=[...p.rooms]
  for(const k of ['favorite','reading']){
   const list=all.filter(b=>b[k])
   if(list.length)groups.push({name:k==='favorite'?t('Suosikit','Favourites'):t('Parhaillaan luettavana','Currently reading'),books:list})
  }
  groups.forEach((g,i)=>which.add(new Option((g.name||t('Kirjahylly','Bookshelf'))+' · '+g.books.filter(b=>!b.nook).length,i)))
  if(shelfName!==undefined){
   const idx=p.rooms.findIndex(r=>r.name===shelfName)
   if(idx>=0)which.selectedIndex=idx
  }
  if(!preview&&all.length){
   const extra=all.filter(b=>!mine.has(work(b)))
   const panel=document.createElement('details'),head=document.createElement('summary')
   head.textContent=t('Vertaa kirjastoja','Compare libraries')
   panel.append(head)
   const wishes=new Set(books.filter(b=>b.wish).map(work))
   const wanted=extra.filter(b=>wishes.has(work(b)))
   for(const [name,list] of [[t('Yhteiset kirjat','In common'),common],[t('Puuttuvat omasta kirjastosta','Not in my library'),extra],[t('Omalla toivelistalla','On my wishlist'),wanted]]){
    const idx=groups.length
    groups.push({name,books:list})
    which.add(new Option(name+' · '+list.length,idx))
    const button=control101(panel,name+' · '+list.length,()=>{which.selectedIndex=idx;search.value='';panel.open=false;paint()})
    button.disabled=!list.length
   }
   panel.append(t('Omassa kirjastossa, mutta ei näkyvillä hyllyillä · ','In my library but absent from visible shelves · ')+(mine.size-common.length))
   root.append(panel)
  }
  root.append(which,search)
  const caption=document.createElement('small')
  caption.textContent=preview?t('Näytetään tallennettu jako.','Saved sharing preview.'):t('✓ Omassa kirjastossa','✓ In your library')
  root.append(caption)
  let side=false
  const toggle=control101(root,t('Selkämykset','Spines'),()=>{side=!side;paint()})
  root.append(grid)
  const metrics=new WeakMap()
  function regroup(){
   const nodes=[...grid.querySelectorAll('.book')]
   const zoom=shelfZoom1132.scale(grid,nodes.length>0)
   const width=Math.max(1,(grid.clientWidth-12)*(side?.93:.96))
   const scale=zoom*Math.min(.85,width/(side?320:475))
   grid.querySelectorAll(':scope > .rack').forEach(row=>row.remove())
   let row,used=0
   for(const node of nodes){
    const item=metrics.get(node)
    const span=side?item.d+item.h*Math.abs(leanAngle(item)):item.w
    const factor=Math.min(scale,Math.max(1,width-4)/span)
    const size=span*factor+3
    if(!row||used+size>width){
     row=document.createElement('div');row.className='rack'+(side?' spines':'')
     row.style.cssText='background:#eee3d5 var(--birch) center/100% 100% no-repeat;padding-inline:0;min-height:'+Math.min(180,180*zoom)+'px;height:auto'
     grid.append(row);used=0
    }
    used+=size
    Object.assign(node.style,{width:(side?item.d:item.w)*factor+'px',height:item.h*factor+'px',marginLeft:'',marginRight:'',transform:'',transition:'',transformOrigin:''})
    delete node.dataset.tilted
    row.append(node)
   }
   if(side)grid.querySelectorAll('.spines').forEach(supportRow)
  }
  shelfZoom1132.attach(grid,'shared',regroup)
  const issues=document.createElement('small');issues.role='status';grid.before(issues)
  let generation=0
  if(preview)root.refresh13=async()=>{
   try{
    const fresh=await share101('preview',preview)
    if(!root.isConnected||fresh.rooms.length!==p.rooms.length)return
    for(let i=0;i<p.rooms.length;i++){
     const a=p.rooms[i],b=fresh.rooms[i]
     if(a.name!==b.name||a.books.length!==b.books.length||a.books.some((x,j)=>key101(x)!==key101(b.books[j])))return
    }
    p.rooms.forEach((g,i)=>g.books.forEach((x,j)=>Object.assign(x,fresh.rooms[i].books[j])))
    paint()
   }catch{issues.textContent=error101()}
  }
  function paint(){
   const current=++generation,cards=[],group=groups[which.value]
   toggle.textContent=side?t('Kannet','Covers'):t('Selkämykset','Spines')
   caption.hidden=!preview&&!group.books.some(b=>!b.nook&&mine.has(work(b))&&coverNorm([b.title,b.author,b.isbn].join(' ')).includes(coverNorm(search.value)))
   const failed=new Set()
   issues.textContent=''
   function missing(title){
    if(current!==generation)return
    failed.add(title)
    issues.textContent=t('Kuva ei latautunut – ','Image unavailable – ')+[...failed].join(', ')
   }
   grid.replaceChildren();grid.className='shelf z1132-area'
   grid.style.cssText='margin-top:12px;position:relative;overflow:hidden;padding:0 6px'
   grid.style.filter=group.light==='warm'?'sepia(.2) saturate(1.13)':group.light==='night'?'brightness(.77) saturate(.9)':group.light==='cool'?'brightness(1.06) saturate(.7)':''
   for(const b of group.books){
    if(!coverNorm([b.title,b.author,b.isbn].join(' ')).includes(coverNorm(search.value)))continue
    const safeColor=x=>/^#[a-f0-9]{6}$/i.test(x)?x:undefined
    const item={id:0,title:String(b.title||''),author:String(b.author||''),color:safeColor(b.color)||colors[coverNorm(b.title).length%colors.length],tone:safeColor(b.tone),
     w:Math.min(550,Math.max(20,+b.w||145)),h:Math.min(550,Math.max(50,+b.h||215)),d:Math.min(140,Math.max(4,+b.d||32)),lean:b.lean,
     nook:!!b.nook,scene:b.nook&&[0,1,2].includes(+b.scene)?+b.scene:undefined,coverUrl:onlineCover(b.coverUrl)?b.coverUrl:''}
    const tpl=document.createElement('template');tpl.innerHTML=book(item,1,side)
    const card=tpl.content.firstElementChild;card.removeAttribute('data-a');card.type='button';metrics.set(card,item);grid.append(card)
    if(item.nook){card.onclick=()=>openWorld(item);continue}
    const token=side?b.spine:b.front
    if(token)cards.push({card,token,title:item.title})
    else if(side?b.expectSpine:b.expectFront)missing(item.title)
    else if(!side&&item.coverUrl){
     const img=card.querySelector('img')
     if(img){
      img.addEventListener('error',()=>{if(!img.dataset.retry){img.dataset.retry='1';img.hidden=false;img.src=item.coverUrl}else missing(item.title)})
     }
    }
    const owned=mine.has(work(b))
    if(!preview&&owned){const mark=document.createElement('b');mark.style.cssText='position:absolute;top:2px;right:2px;z-index:2;border-radius:50%;background:#164633;color:white;padding:3px';mark.textContent='✓';card.append(mark)}
    card.onclick=()=>{
     modal(b.title,'<p>'+esc([b.author,b.year,b.isbn].filter(Boolean).join(' · '))+'</p>')
     if(preview)return
     lists102(b)
    }
   }
   regroup()
   if(grid.querySelector('.rack')&&['left','right'].includes(group.leaf)){
    const leaf=document.createElement('div')
    leaf.style.cssText='pointer-events:none;position:absolute;top:0;width:54px;height:64px;background:var(--vine) center/contain no-repeat;'+group.leaf+':0'
    grid.append(leaf)
   }
   const live=()=>generation===current&&root.isConnected
   loadCards12(cards,preview||{pid},preview?'preview':'view',side,live).then(rows=>{if(live())rows?.forEach(r=>missing(r.title))}).catch(()=>{if(live())caption.textContent=error101()})
  }
  which.onchange=search.oninput=paint;paint()
 }catch{root.textContent=error101()}
}

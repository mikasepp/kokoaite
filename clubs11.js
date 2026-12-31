async function clubs11(id='',mode=''){
 if(!uid)return
 const owner=uid,T=t('Kirjakerhot','Book clubs')
 modal(T,'<section id="clubs11" style="overflow-wrap:anywhere;display:grid;min-width:0;grid-template-columns:100%;gap:12px"></section>')
 const root=$('#clubs11'),live=()=>root.isConnected&&uid===owner
 const roles={owner:t('Omistaja','Owner'),admin:t('Ylläpitäjä','Admin'),member:t('Jäsen','Member')}
 const line=(parent,text)=>el54(parent,'small',text)
 const box=parent=>{const e=el54(parent,'div');e.style.cssText='display:grid;grid-template-columns:100%;gap:10px;padding:14px;border:1px solid #98764e55;border-radius:16px';return e}
 const status=el54(root,'div',t('Ladataan…','Loading…'));status.setAttribute('role','status')
 async function call(op,data={}){
  if(!live())throw Error()
  const {data:value,error}=await db.rpc('ko_clubs11',{op,d:{club:id||null,...data}})
  if(error)throw error
  if(!live())throw Error()
  return value
 }
 function fail(e){
  if(!live())return
  status.textContent=e.message==='PROFILE11'?t('Luo ensin yhteisöprofiili. Avaa sen jälkeen Kirjakerhot uudelleen.','Create a community profile first, then reopen Book clubs.'):e.code==='23505'?t('Kutsu tai jäsenyys on jo olemassa.','Already invited or a member.'):e.message==='GONE11'?t('Tarkista vastaanottaja tai kutsun voimassaolo.','Check the recipient or invitation validity.'):e.message==='LIMIT11'?t('Kerhojen tai kutsujen enimmäismäärä täyttyi.','Club or invitation limit reached.'):t('Toiminto epäonnistui. Tarkista tiedot, oikeudet ja yhteys.','Check details, permissions and connection.')
  if(e.message==='PROFILE11')btn11(root,t('Oma profiili','My profile'),()=>social10('profile'))
  status.scrollIntoView({block:'nearest'})
 }
 function btn11(parent,label,fn,primary=false){
  return button104(parent,label,async()=>{try{status.textContent='';await fn()}catch(e){fail(e)}},primary?'primary wide':'wide')
 }
 function img(parent,src,icon=false){
  if(!src)return
  const i=el54(parent,'img');i.alt='';i.src='data:image/jpeg;base64,'+src
  i.style.cssText=icon?'width:56px;height:56px;border-radius:50%;object-fit:cover':'width:100%;border-radius:12px;aspect-ratio:3/1;object-fit:cover'
 }
 function input(parent,title,max){
  const field=el54(el54(parent,'label',title),max>100&&max!==254?'textarea':'input')
  field.maxLength=max;field.style.width='100%';return field
 }
 const back=()=>clubs11(id)
 function clear(){sessionStorage.removeItem('club11')}
 function inviteCard(v){
  const card=box(root)
  el54(card,'strong',v.name)
  line(card,t('Kutsuja · ','Invited by · ')+v.sender)
  line(card,t('Jäsenet näkevät käyttäjänimesi. Hyllyjä ei jaeta.','Members see your username. Shelves stay private.'))
  for(const [op,label] of [['accept',t('Liity kerhoon','Join club')],['decline',t('Hylkää kutsu','Decline invitation')]]){
   btn11(card,label,async()=>{if(!await confirm101(label+' · '+v.name+'?',label))return
    const cid=await call(op,{token:v.token})
    bell12()
    if(sessionStorage.club11===v.token)clear()
    clubs11(op==='accept'?cid:'')
   },op==='accept')
  }
 }
 function edit(c){
  const form=box(root),name=input(form,t('Kerhon nimi','Club name'),70),desc=input(form,t('Kuvaus','Description'),500)
  name.value=c.name||'';desc.value=c.description||''
  const pics={cover:c.cover||'',icon:c.icon||''}
  let busy=0
  for(const key of ['cover','icon']){
   const icon=key==='icon',area=el54(form,'div'),file=el54(form,'input')
   file.type='file';file.accept='image/*';file.hidden=true
   const paint=()=>{area.replaceChildren();img(area,pics[key],icon);remove.hidden=!pics[key]}
   btn11(form,icon?t('Valitse tunnuskuva','Choose club icon'):t('Valitse kansikuva','Choose cover'),()=>pick993(file))
   const remove=btn11(form,icon?t('Poista tunnuskuva','Remove icon'):t('Poista kansikuva','Remove cover'),()=>{pics[key]='';paint();dirty985=true})
   paint()
   file.onchange=async()=>{
    const f=file.files[0];file.value='';if(!f)return
    busy++;save.disabled=true
    const url=URL.createObjectURL(f)
    try{
     const i=new Image();i.src=url;await i.decode()
     const canvas=document.createElement('canvas'),w=canvas.width=icon?192:840,h=canvas.height=icon?192:280,s=Math.min(i.width/w,i.height/h)
     canvas.getContext('2d').drawImage(i,(i.width-s*w)/2,(i.height-s*h)/2,s*w,s*h,0,0,w,h)
     let data
     for(const q of [.8,.6,.4,.25]){data=canvas.toDataURL('image/jpeg',q).split(',')[1];if(data.length<=(icon?36000:180000))break}
     if(!live())return
     if(data.length>(icon?36000:180000))throw Error()
     pics[key]=data;paint();dirty985=true
    }catch{fail(Error())}finally{URL.revokeObjectURL(url);save.disabled=--busy>0}
   }
  }
  form.oninput=()=>dirty985=true
  const save=btn11(form,t('Tallenna','Save'),async()=>{
   if(!name.value.trim())return name.focus()
   const result=await call(id?'edit':'create',{name:name.value.trim(),description:desc.value.trim(),...pics})
   dirty985=false;clubs11(id||result)
  },true)
  btn11(form,t('Peru','Cancel'),async()=>{if(await safe985())back()})
 }
 function invites(c){
  const area=box(root)
  line(area,t('Kutsu on kertakäyttöinen ja voimassa 7 päivää. Kutsu koskee vain kerhoa. Liittyminen vaatii pilotin tilin ja yhteisöprofiilin.','One use, valid for 7 days. Club only. Joining requires a pilot account and community profile.'))
  const kind=el54(area,'select');kind.setAttribute('aria-label',t('Kutsutapa','Invite by'))
  for(const [k,v] of [['handle',t('Käyttäjänimi','Username')],['email',t('Sähköposti','Email')],['link',t('Kutsulinkki','Invitation link')]])kind.add(new Option(v,k))
  const value=el54(area,'input');value.maxLength=254;value.autocapitalize='none'
  const note=line(area,''),result=el54(area,'div')
  const change=()=>{
   value.value='';value.hidden=kind.value==='link';value.type=kind.value==='email'?'email':'text'
   value.placeholder=kind.selectedOptions[0].text;value.setAttribute('aria-label',value.placeholder)
   note.textContent=kind.value==='link'?t('Ensimmäinen linkin hyväksyjä voi liittyä. Jaa yksityisesti.','First to accept can join. Share privately.'):kind.value==='email'?t('Kutsu näkyy heti vastaavalla vahvistetulla tilillä. Lähetä viesti erikseen omasta sähköpostistasi.','The matching verified account sees the invitation immediately. Send the message separately from your email app.'):t('Anna kaverin tai haussa näkyvän käyttäjän tarkka nimi.','Enter the exact username of a friend or searchable reader.')
  }
  kind.onchange=change;change()
  btn11(area,t('Luo kutsu','Create invitation'),async()=>{
   const k=kind.value,v=value.value.trim()
   if(k!=='link'&&(!v||!value.reportValidity()))return value.focus()
   const r=await call('invite',{kind:k,value:v})
   result.replaceChildren()
   el54(result,'strong',t('Kutsu luotu','Invitation created'))
   if(k!=='handle'){
    const link=location.origin+location.pathname+'#club='+r.token
    const field=input(result,t('Kutsulinkki','Invitation link'),254);field.readOnly=true;field.value=link
    if(k==='email'){
     const a=el54(result,'a',t('Avaa sähköpostiviesti','Open email draft'))
     a.href='mailto:'+encodeURIComponent(v).replace('%40','@')+'?subject='+encodeURIComponent(T+' · '+c.name)+'&body='+encodeURIComponent(t('Liity kirjakerhoon ','Join book club ')+c.name+'\n'+link)
    }
    btn11(result,t('Kopioi linkki','Copy link'),async()=>{field.select();await navigator.clipboard.writeText(link);toast993(t('Kopioitu','Copied'))})
   }
   await pending()
  },true)
  const list=el54(root,'div')
  async function pending(){
   const fresh=await call('get');list.replaceChildren()
   for(const p of fresh.pending||[]){
    const row=box(list)
    line(row,(p.handle||(p.email?t('Sähköposti','Email'):t('Linkki','Link')))+' · '+new Date(p.expires).toLocaleString())
    btn11(row,t('Peru kutsu','Revoke invitation'),async()=>{await call('cancel',{id:p.id});await pending()})
   }
  }
  return pending()
 }
 try{
  if(!id){
   const data=await call('list');status.textContent=''
   if(sessionStorage.club11&&!data.invites.some(v=>v.token===sessionStorage.club11)){
    const tok=sessionStorage.club11
    try{inviteCard({...await call('peek',{token:tok}),token:tok})}catch(e){if(e.message==='GONE11'&&sessionStorage.club11===tok)clear();fail(e)}
    btn11(root,t('Piilota linkki','Dismiss link'),()=>{clear();clubs11()})
   }
   for(const v of data.invites)inviteCard(v)
   if(mode==='new')return edit({})
   btn11(root,t('Perusta yksityinen kirjakerho','Create private book club'),()=>clubs11('','new'),true)
   for(const c of data.clubs){
    const row=box(root);img(row,c.icon,true);line(row,roles[c.role]);btn11(row,c.name,()=>clubs11(c.id))
   }
   return
  }
  const c=await call('get'),mine=c.creator===c.me
  status.textContent=''
  if(mode==='edit')return edit(c)
  btn11(root,T,()=>clubs11())
  img(root,c.cover);img(root,c.icon,true)
  const name11=el54(root,'h3',c.name);name11.style.cssText='font:600 1.65rem Georgia,serif;margin:0';if(c.description)el54(root,'div',c.description)
  if(mode==='invite'&&c.admin)return await invites(c)
  const home=el54(root,'div')
  home.style.cssText='min-width:0;display:grid;grid-template-columns:100%;gap:12px'
  const members=el54(root,'details')
  const heading=el54(members,'summary',t('Jäsenet ja hallinta','Members and settings')+' · '+c.members.length)
  heading.style.cssText='padding:14px 0;font-weight:600;cursor:pointer;border-top:1px solid #98764e55'
  if(c.admin){
   btn11(members,t('Kutsu jäseniä','Invite members'),()=>clubs11(id,'invite'),true)
   btn11(members,t('Muokkaa kerhoa','Edit club'),()=>clubs11(id,'edit'))
  }
  if(c.admin)line(members,t('Kutsut ja jäsenroolit','Invitations and member roles'))
  function action(parent,op,label,p){
   btn11(parent,label,async()=>{
    if(!await confirm101(label+' · '+(p?.handle||c.name)+'?',label))return
    await call(op,{person:p?.pid});clubs11(['leave','delete'].includes(op)?'':id)
   })
  }
  for(const p of c.members){
   const row=box(members);el54(row,'strong',p.handle+' · '+roles[p.role])
   if(p.pid===c.me)continue
   if(p.canView)btn11(row,t('Katso profiilia','View profile'),()=>view101(p.pid))
   if(c.admin&&(mine||p.role==='member')){
    const manage=el54(row,'details');el54(manage,'summary',t('Hallitse jäsenyyttä','Manage membership'))
    if(mine){
     if(p.role==='member')action(manage,'promote',t('Nimeä ylläpitäjäksi','Make admin'),p)
     else action(manage,'demote',t('Poista ylläpito-oikeus','Revoke admin'),p)
     action(manage,'transfer',t('Siirrä omistajuus','Transfer ownership'),p)
    }
    action(manage,'remove',t('Poista jäsen','Remove member'),p)
   }
  }
  if(mine)action(members,'delete',t('Poista kerho pysyvästi','Delete club permanently'))
  else action(members,'leave',t('Eroa kerhosta','Leave club'))
  await shelf111(home,c,{live,btn11,box,line,input})
 }catch(e){fail(e)}
}

async function shelf111(home,c,{live,btn11,box,line,input}){
 const lanes={reading:t('Parhaillaan luettavana','Reading now'),next:t('Seuraavaksi','Up next'),ideas:t('Lukuehdotukset','Suggestions'),read:t('Yhdessä luetut','Read together'),archive:t('Arkisto','Archive')}
 let lane='reading',rows=[],seq=0
 const msg=el54(home,'div');msg.setAttribute('role','status')
 const main=el54(home,'div')
 main.style.cssText='display:grid;gap:12px;grid-template-columns:100%;min-width:0'
 async function rpc(op,d={}){
  if(!live())throw Error()
  const {data,error}=await db.rpc('ko_shelf111',{op,d:{club:c.id,...d}})
  if(error)throw error
  return data
 }
 function error(e){
  if(!live())return
  msg.textContent=e.code==='23505'?t('Kirja on jo kerhon hyllyssä.','Already on a club shelf.'):e.message==='STALE111'?t('Kirja muuttui. Päivitä hylly.','Book changed. Refresh the shelf.'):t('Tarkista yhteys ja käyttöoikeudet.','Check connection and permissions.')
  msg.scrollIntoView({block:'nearest'})
 }
 const button=(p,title,fn,primary)=>btn11(p,title,async()=>{msg.textContent='';try{await fn()}catch(e){error(e)}},primary)
 function choose(p,current){
  const s=el54(p,'select');s.setAttribute('aria-label',t('Hylly','Shelf'))
  for(const [k,v] of Object.entries(lanes))s.add(new Option(v,k))
  s.value=current;return s
 }
 function reset(){
  seq++;main.replaceChildren();msg.textContent=''
 }
 async function refresh(){
  reset();const token=seq
  msg.textContent=t('Ladataan hyllyä…','Loading shelf…')
  try{
   const data=await rpc('list')
   if(token!==seq||!live())return
   rows=data;render()
  }catch(e){if(token===seq){error(e);button(main,t('Yritä uudelleen','Try again'),refresh)}}
 }
 function render(){
  reset()
  const nav=el54(main,'div')
  nav.style.cssText='display:flex;flex-wrap:wrap;gap:6px'
  for(const [k,title] of Object.entries(lanes)){
   const tab=button(nav,title+' · '+rows.filter(b=>b.lane===k).length,()=>{lane=k;render()},lane===k)
   tab.style.cssText='width:auto;min-height:44px;font-size:.9rem;padding:8px 12px;border-radius:22px;white-space:normal'
   tab.setAttribute('aria-pressed',String(k===lane))
  }
  const rack=el54(main,'div',null,'shelf')
  rack.style.cssText='min-width:0;padding-bottom:1px'
  const list=rows.filter(b=>b.lane===lane)
  let count=0
  function page(){
   const token=seq,images=[]
   let row
   if(!list.length){
    const empty=el54(rack,'div',null,'rack')
    empty.style.cssText='text-align:center;padding:35px 12px;min-height:125px'
    line(empty,lane==='reading'?t('Ei yhteistä kirjaa kesken.','No current read.'):t('Hylly on vielä tyhjä.','This shelf is empty.'))
   }
   for(const b of list.slice(count,count+12)){
    if(count++%3===0){
     row=el54(rack,'div',null,'rack')
     row.style.cssText='justify-content:flex-start;gap:4%;padding:24px 4% 0'
    }
    const card=el54(row,'button',null,'book')
    card.type='button';card.setAttribute('aria-label',[b.title,b.author].filter(Boolean).join(' · '))
    card.onclick=()=>details(b)
    const color=['#205249','#84432f','#30445c','#583749','#655026'][b.title.length%5]
    card.style.cssText='width:30%;aspect-ratio:2/3;height:auto;min-width:0;display:flex;flex-direction:column;justify-content:space-between;padding:10% 5% 7%;background:linear-gradient(110deg,#fff2,transparent 60%,#0003),'+color
    el54(card,'strong',b.title).style.cssText='font:600 19cqw/1.14 Georgia,serif;overflow:hidden;overflow-wrap:anywhere;max-height:70%'
    el54(card,'span',b.author).style.cssText='font:15cqw/1.1 Georgia,serif;overflow:hidden;max-height:27%'
    if(b.picture)images.push([card,b.id])
   }
   more.style.display=count>=list.length?'none':'block'
   if(images.length)rpc('pictures',{ids:images.map(x=>x[1])}).then(data=>{
    if(token!==seq||!live())return
    for(const [card,id] of images)if(data[id]){
     const image=el54(card,'img');image.alt='';image.src='data:image/jpeg;base64,'+data[id]
     image.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover'
    }
   }).catch(()=>{})
  }
  const more=button(main,t('Näytä lisää','Show more'),page)
  page()
  if(c.admin)button(main,t('Lisää kirja kerhoon','Add club book'),add,true)
  button(main,t('Päivitä hylly','Refresh shelf'),refresh)
  const recent=rows.slice(0,3)
  if(recent.length){
   el54(main,'strong',t('Viimeksi päivitetyt','Recently updated'))
   for(const b of recent){
    const item=button(main,b.title+' · '+lanes[b.lane],()=>details(b))
    item.style.cssText='text-align:left;white-space:normal;overflow-wrap:anywhere'
   }
  }
 }
 function details(b){
  reset()
  button(main,t('Takaisin hyllylle','Back to shelf'),render)
  const panel=box(main)
  line(panel,lanes[b.lane])
  el54(panel,'h3',b.title)
  line(panel,[b.author,b.isbn].filter(Boolean).join(' · '))
  const local=books.find(x=>valid106(x)&&(b.isbn?photoISBN(x.isbn)===b.isbn:x.title===b.title&&(x.author||'')===b.author))
  if(local)button(panel,local.wish?t('Avaa oma toive','Open wish'):t('Avaa oma kirja','Open my book'),()=>show(local))
  else for(const wish of [false,true])button(panel,wish?t('Toiveisiin','Add to wishlist'):t('Omaan hyllyyn','Add to my shelf'),()=>edit(size97({...fresh(),title:b.title,author:b.author,isbn:b.isbn,room:rooms[0].id,format:'print',wish,copies:wish?0:1,holding:wish?'other':'owned'})))
  if(!c.admin)return
  const select=choose(panel,b.lane)
  const update=async op=>{
   await rpc(op,{id:b.id,revision:b.revision,lane:select.value})
   lane=op==='move'?select.value:b.lane;await refresh()
  }
  const move=button(panel,t('Siirrä valitulle hyllylle','Move to selected shelf'),()=>update('move'),true)
  move.disabled=true;select.onchange=()=>move.disabled=select.value===b.lane
  button(panel,t('Poista kerhosta','Remove from club'),async()=>{
   if(await confirm101(t('Poistetaanko vain kerhon kirja? ','Remove only the club copy? ')+b.title))await update('remove')
  })
 }
 function add(){
  reset()
  const panel=box(main),s=choose(panel,lane)
  const search=input(panel,t('Etsi omista kirjoista ja toiveista','Search my library and wishes'),100)
  const results=el54(panel,'div')
  line(panel,t('Valitse osuma tai täytä tiedot käsin. Vain alla olevat tiedot jaetaan.','Select a match or enter details manually. Only the fields below are shared.'))
  const title=input(panel,t('Kirjan nimi','Book title'),300),author=input(panel,t('Kirjailija','Author'),240),isbn=input(panel,'ISBN',20)
  const label=el54(panel,'label'),share=el54(label,'input');share.type='checkbox';share.style.width='auto'
  label.append(t(' Jaa myös kansikuva kerholle',' Also share cover with the club'));label.style.setProperty('display','none','important')
  let src=''
  function clear(){src='';label.style.setProperty('display','none','important');share.checked=false}
  title.oninput=isbn.oninput=author.oninput=clear
  search.oninput=()=>{
   results.replaceChildren()
   const q=search.value.trim().toLowerCase()
   if(!q)return
   for(const b of books.filter(x=>valid106(x)&&[x.title,x.author,x.isbn].join(' ').toLowerCase().includes(q)).slice(0,8)){
    button(results,[b.title,b.author,b.isbn].filter(Boolean).join(' · '),()=>{
     clear();title.value=b.title||'';author.value=b.author||'';isbn.value=photoISBN(b.isbn)
     if(/^data:image\/(jpeg|png|webp);base64,/i.test(b.cover||'')){src=b.cover;label.style.setProperty('display','block','important')}
     results.replaceChildren();search.value=''
    })
   }
  }
  button(panel,t('Lisää hyllyyn','Add to shelf'),async()=>{
   const code=photoISBN(isbn.value)
   if(!title.value.trim())return title.focus()
   if(isbn.value.trim()&&!code){msg.textContent=t('Tarkista ISBN.','Check ISBN.');return isbn.focus()}
   const data={title:title.value.trim(),author:author.value.trim(),isbn:code,lane:s.value}
   if(src&&share.checked){
    const image=new Image();image.src=src;await image.decode()
    if(!live()||!panel.isConnected)return
    const cv=document.createElement('canvas');cv.width=128;cv.height=192
    cv.getContext('2d').drawImage(image,0,0,128,192)
    data.cover=cv.toDataURL('image/jpeg',.72).split(',')[1]
   }
   await rpc('add',data);lane=data.lane;await refresh()
  },true)
  button(panel,t('Peru','Cancel'),render)
 }
 await refresh()
}

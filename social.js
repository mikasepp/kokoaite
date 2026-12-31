// Community data never enters the library, exports or local drafts.
async function social10(view){
 const user=uid
 if(!user)return
 const profile=t('Oma profiili','My profile'),friends=t('Kaverit','Friends'),search=t('Etsi kavereita','Find friends')
 modal({profile,friends,search}[view],'<div id="social10"></div>')
 const root=$('#social10')
 const live=()=>user===uid&&dialog.open&&root.isConnected
 const status=document.createElement('p')
 status.setAttribute('role','status')
 const body=document.createElement('div')
 root.append(status,body)
 async function rpc(op,data={}){
  if(!live())throw Error()
  const res=await db.rpc('ko_social',{p_op:op,p_data:data})
  if(res.error)throw res.error
  if(op!=='list')bell12()
  return res.data
 }
 let busy=false,me
 async function run(task){
  if(busy||!live())return
  busy=true;body.inert=true
  status.textContent=t('Hetkinen…','Please wait…')
  try{await task();if(live())status.textContent=''}
  catch(e){
   if(!live())return
   status.textContent=e.code==='23505'?t('Nimi on varattu tai pyyntö on jo olemassa.','Username taken or request already exists.'):
    e.code==='PGRST202'?t('Yhteisö odottaa tietokantapäivitystä.','Community database update pending.'):
    t('Toiminto ei onnistunut. Tarkista tiedot ja yhteys.','Unable to complete. Check details and connection.')
   status.scrollIntoView({block:'nearest'})
  }finally{busy=false;body.inert=false}
 }
 function button(el,text,fn,primary=false){
  const b=document.createElement('button')
  b.type='button';b.textContent=text;b.className=primary?'primary':''
  b.onclick=fn;el.append(b);return b
 }
 function avatar(el,p,size=52){
  const pic=document.createElement(p.avatar?'img':'span')
  pic.style.cssText='display:grid;place-items:center;flex:none;border-radius:50%;background:#dfcda8;color:#183b2d;font-size:21px;object-fit:cover;width:'+size+'px;height:'+size+'px'
  if(p.avatar){pic.alt='';pic.src='data:image/jpeg;base64,'+p.avatar}
  else pic.textContent=(p.handle||'✦')[0].toUpperCase()
  el.append(pic)
 }
 function settings(){
  const p=me||{}
  body.innerHTML='<form id="communityProfile"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div id="portrait10"></div><input hidden type="file" accept="image/*"></div>'+
   '<label>'+t('Käyttäjänimi','Username')+'<input required name="handle" autocomplete="off" autocapitalize="none" maxlength="30" pattern="[A-Za-z0-9ÄÖÅäöå_\\-]{3,30}"></label><small>'+t('3–30 merkkiä. Kirjaimet A–Ö, numerot, _ ja -','3–30 characters. Letters A–Z, ÄÖÅ, digits, _ and -')+'</small>'+
   '<label>'+t('Esittely','Bio')+'<textarea name="bio" maxlength="300" rows="3"></textarea></label><h3>'+t('Yksityisyys','Privacy')+'</h3>'+
   [['searchable',t('Käyttäjänimeni saa näkyä haussa','Show my username in search')],['details',t('Näytä myös kuva ja esittely haussa','Include photo and bio in search')],['requests',t('Salli uudet kaveripyynnöt','Allow new friend requests')]].map(([k,label])=>'<label style="display:flex;align-items:center;gap:10px"><input style="width:auto" type="checkbox" name="'+k+'">'+label+'</label>').join('')+
   '<p>'+t('Kaverit näkevät kuvasi ja esittelysi. Pyyntö näyttää käyttäjänimesi vastaanottajalle. Hyllyt säilyvät yksityisinä.','Friends see your photo and bio. Requests show your username to recipients. Shelves remain private.')+'</p><button class="primary wide">'+t('Tallenna profiili','Save profile')+'</button></form>'
  const form=body.querySelector('form'),f=form.elements,file=form.querySelector('input[type=file]'),pic=form.querySelector('#portrait10')
  const reader=readerEditor108(form,p.reader108||{})
  f.handle.value=p.handle||'';f.bio.value=p.bio||''
  for(const k of ['searchable','details','requests'])f[k].checked=!!p[k]
  const visibility=()=>{f.details.disabled=f.requests.disabled=!f.searchable.checked}
  f.searchable.onchange=visibility;visibility()
  let photo=p.avatar||''
  const paint=()=>{pic.replaceChildren();avatar(pic,{avatar:photo,handle:f.handle.value},84)}
  paint()
  button(pic.parentElement,t('Valitse kuva','Choose photo'),()=>pick993(file))
  button(pic.parentElement,t('Poista kuva','Remove photo'),()=>{photo='';paint();dirty985=true})
  file.onchange=()=>{
   const image=file.files[0];file.value=''
   if(!image)return
   run(async()=>{
    const img=new Image(),url=URL.createObjectURL(image)
    try{
     img.src=url;await img.decode()
     const c=document.createElement('canvas'),s=Math.min(img.width,img.height)
     c.width=c.height=160
     c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,160,160)
     if(!live())return
     photo=c.toDataURL('image/jpeg',.8).split(',')[1];paint();dirty985=true
    }finally{URL.revokeObjectURL(url)}
   })
  }
  form.oninput=()=>{dirty985=true}
  form.onsubmit=e=>{
   e.preventDefault()
   run(async()=>{
    me=await rpc('save',{reader108:reader(),handle:f.handle.value,bio:f.bio.value,avatar:photo,searchable:f.searchable.checked,details:f.searchable.checked&&f.details.checked,requests:f.searchable.checked&&f.requests.checked})
    if(!live())return
    dirty985=false;settings();toast993(t('Profiili tallennettu','Profile saved'))
   })
  }
  if(me){
   const links=document.createElement('div');body.append(links)
   for(const [key,name] of [['friends',friends],['search',search]])button(links,name,async ()=>{if((await safe985()))social10(key)})
   button(body,t('Poista yhteisöprofiili','Delete community profile'),async ()=>{
    if((await confirm101(t('Myös omistamasi kirjakerhot poistuvat pysyvästi. Siirrä omistajuus ensin tarvittaessa. Poistetaanko profiili, kaverisuhteet, pyynnöt ja estot? Tili ja kirjat säilyvät.','Your own clubs will also be deleted permanently. Transfer ownership first if needed. Delete profile, friends, requests and blocks? Your account and books remain.'))))run(async()=>{
     await rpc('delete');if(!live())return
     me=null;dirty985=false;settings();toast993(t('Profiili poistettu','Profile deleted'))
    })
   })
  }
 }
 async function list(q=''){
  const rows=await rpc(q?'search':'list',{q})
  if(!live())return
  const el=body.querySelector('section')
  el.replaceChildren()
  if(!rows.length)el.textContent=q?t('Ei osumia. Tarkista nimi ja hakunäkyvyys.','No matches. Check name and search visibility.'):t('Ei kavereita tai pyyntöjä vielä.','No friends or requests yet.')
  const groups={received:t('Saapuneet pyynnöt','Incoming requests'),friend:friends,sent:t('Lähetetyt pyynnöt','Sent requests'),available:t('Hakutulokset','Results'),closed:t('Ei vastaanota pyyntöjä','Requests closed'),blocked:t('Estetyt','Blocked')}
  for(const [state,title] of Object.entries(groups)){
   const members=rows.filter(x=>x.state===state)
   if(!members.length)continue
   const h=document.createElement('h3');h.textContent=title+' · '+members.length;el.append(h)
   for(const p of members){
    const row=document.createElement('article')
    row.style.cssText='border-top:1px solid #8885;padding:12px 0;overflow-wrap:anywhere'
    const head=document.createElement('div')
    head.style.cssText='display:flex;align-items:center;gap:12px;font-weight:bold'
    avatar(head,p);head.append(document.createTextNode(p.handle));row.append(head)
    const bio=document.createElement('p');bio.textContent=p.bio||'';row.append(bio)
    if(['friend','available','closed'].includes(state))control101(row,t('Katso profiilia','View profile'),()=>view101(p.pid))
    function action(op,label,primary=false,warning=''){
     button(row,label,async ()=>{if(!warning||(await confirm101(warning)))run(async()=>{await rpc(op,{pid:p.pid});await list(q)})},primary)
    }
    if(state==='available')action('request',t('Lähetä kaveripyyntö','Send friend request'),true)
    if(state==='received'){action('accept',t('Hyväksy','Accept'),true);action('remove',t('Hylkää','Decline'))}
    if(state==='sent')action('remove',t('Peru pyyntö','Cancel request'))
    if(state==='friend')action('remove',t('Poista kavereista','Unfriend'),false,t('Poistetaanko kaveri?','Remove friend?'))
    if(state==='blocked')action('unblock',t('Poista esto','Unblock'))
    else action('block',t('Estä','Block'),false,t('Estetäänkö käyttäjä? Myös kaveruus ja pyynnöt poistuvat.','Block this user? Friendship and requests will be removed.'))
    el.append(row)
   }
  }
 }
 await run(async()=>{
  me=await rpc('me')
  if(!live())return
  if(view==='profile')return settings()
  if(!me){
   body.textContent=t('Luo ensin vapaaehtoinen yhteisöprofiili.','Create an optional community profile first.')
   button(body,profile,()=>social10('profile'));return
  }
  if(view==='search'){
   body.innerHTML='<form><label>'+t('Käyttäjänimen alku, vähintään 3 merkkiä','Start of username, at least 3 characters')+'<input type="search" required minlength="3" maxlength="30"></label><button class="primary wide">'+t('Hae','Search')+'</button></form><section></section>'
   body.querySelector('form').onsubmit=e=>{e.preventDefault();run(()=>list(body.querySelector('input').value.trim()))}
  }else{
   button(body,search,()=>social10('search'),true)
   button(body,t('Päivitä','Refresh'),()=>run(()=>list()))
   body.append(document.createElement('section'));await list()
  }
 })
}

function fields108(){
 return {
  genres:t('Lempigenret','Favourite genres'),
  authors:t('Suosikkikirjailijat','Favourite authors'),
  titles:t('Suosikkikirjat ja -sarjat','Favourite books and series'),
  languages:t('Lukukielet','Reading languages'),
  formats:t('Luen ja kuuntelen','Reading and listening formats'),
  goal:t('Lukutavoite · kirjaa vuodessa','Reading goal · books per year'),
  club:t('Kirjakerhotoiveet','Book club interests')
 }
}
function readerCard108(root,values={}){
 const entries=Object.entries(fields108()).filter(([k])=>values[k])
 if(!entries.length)return
 const panel=el54(root,'section')
 panel.style.cssText='background:rgba(160,139,92,.10);border-radius:18px;padding:16px;margin:12px 0;overflow-wrap:anywhere'
 el54(panel,'h3',t('Lukijaprofiili','Reader profile')).style.margin='0'
 for(const [key,title] of entries){
  el54(panel,'small',title).style.cssText='display:block;margin:12px 0 3px'
  el54(panel,'div',values[key])
 }
 return panel
}
function readerEditor108(form,initial){
 const section=document.createElement('details')
 form.querySelector('h3').before(section)
 section.style.cssText='margin:16px 0;padding:12px;border:1px solid #98764e55;border-radius:16px'
 const summary=el54(section,'summary',t('Lukijaprofiili','Reader profile'))
 summary.style.cssText='font-size:1.15rem;font-weight:600;cursor:pointer;padding:6px'
 el54(section,'p',t('Vain sinä näet tiedot, ellet valitse niitä kavereille. Nämä tiedot eivät näy haussa.','Only you can see these fields unless you share them with friends. They stay out of search.'))
 const fields=[]
 for(const [key,title] of Object.entries(fields108())){
  const row=el54(section,'div')
  row.style.cssText='border-top:1px solid #98764e44;padding-top:12px'
  const input=el54(el54(row,'label',title),'input')
  input.name='reader_'+key
  input.maxLength=160
  if(key==='goal'){
   input.inputMode='numeric';input.pattern='[1-9][0-9]{0,3}';input.maxLength=4
   input.placeholder='1–9999'
   el54(row,'small',t('Erillinen tilastoista.','Separate from your reading statistics.'))
  }
  if(key==='formats')input.placeholder=t('Painettu kirja, äänikirja…','Print, audio…')
  input.value=initial[key]?.text||''
  const label=el54(row,'label')
  label.style.cssText='display:flex;align-items:center;gap:8px;min-height:44px'
  const share=el54(label,'input')
  share.type='checkbox';share.style.cssText='width:20px;height:20px'
  share.checked=initial[key]?.friends===true
  const caption=t('Näytä kavereille','Show to friends')
  share.setAttribute('aria-label',title+' · '+caption)
  label.append(caption)
  fields.push({key,input,share})
 }
 const read=()=>Object.fromEntries(fields.filter(x=>x.input.value.trim()).map(({key,input,share})=>[key,{text:input.value.trim(),friends:share.checked}]))
 const preview=el54(section,'details')
 el54(preview,'summary',t('Esikatsele kaverin näkymää','Preview as a friend')).style.cssText='cursor:pointer;padding:12px 0;font-weight:600'
 const card=el54(preview,'div')
 const update=()=>{
  for(const {input,share} of fields){
   share.disabled=!input.value.trim()
   if(share.disabled)share.checked=false
  }
  card.replaceChildren()
  const shown=Object.fromEntries(Object.entries(read()).filter(([,v])=>v.friends).map(([k,v])=>[k,v.text]))
  if(!readerCard108(card,shown))card.textContent=t('Lukijaprofiilista ei jaeta tietoja.','No reader details shared.')
 }
 section.addEventListener('input',update)
 section.addEventListener('invalid',()=>section.open=true,true)
 update()
 return read
}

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
  line(area,t('Kutsu on kertakäyttöinen ja voimassa 7 päivää. Liittyminen vaatii pilotin tilin ja yhteisöprofiilin.','One use, valid for 7 days. Joining requires a pilot account and community profile.'))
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
  el54(root,'h3',c.name);if(c.description)el54(root,'div',c.description)
  if(c.admin){
   btn11(root,t('Kutsu jäseniä','Invite members'),()=>clubs11(id,'invite'),true)
   btn11(root,t('Muokkaa kerhoa','Edit club'),()=>clubs11(id,'edit'))
  }
  if(mode==='invite'&&c.admin)return await invites(c)
  el54(root,'strong',t('Jäsenet','Members')+' · '+c.members.length)
  function action(parent,op,label,p){
   btn11(parent,label,async()=>{
    if(!await confirm101(label+' · '+(p?.handle||c.name)+'?',label))return
    await call(op,{person:p?.pid});clubs11(['leave','delete'].includes(op)?'':id)
   })
  }
  for(const p of c.members){
   const row=box(root);el54(row,'strong',p.handle+' · '+roles[p.role])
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
  if(mine)action(root,'delete',t('Poista kerho pysyvästi','Delete club permanently'))
  else action(root,'leave',t('Eroa kerhosta','Leave club'))
 }catch(e){fail(e)}
}

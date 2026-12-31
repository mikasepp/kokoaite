let tester531=null
async function access531(){
 const owner=uid
 tester531=null
 if(!owner)return
 try{
  const {data,error}=await db.rpc('ko_qa531',{op:'access'})
  if(!error&&owner===uid&&data===true){
   tester531=owner
   if($('#more988 #find988')&&!$('#find988').value&&!$('#more988 [data-group988="qa"]')){
    const tile=document.createElement('button')
    tile.textContent=t('Testaus','Testing');tile.dataset.a='qa531'
    $('#more988 .tiles988')?.append(tile)
   }
  }
 }catch{}
}
function device531(){
 const s=navigator.userAgent
 return [/SamsungBrowser/.test(s)?'Samsung Internet':/Edg/.test(s)?'Edge':/Firefox|FxiOS/.test(s)?'Firefox':/Chrome|CriOS/.test(s)?'Chrome':/Safari/.test(s)?'Safari':'?',/Android/.test(s)?'Android':/iPhone|iPad/.test(s)||(/Macintosh/.test(s)&&navigator.maxTouchPoints>1)?'iOS/iPadOS':/Windows/.test(s)?'Windows':/Mac/.test(s)?'macOS':/Linux/.test(s)?'Linux':'?'].join(' · ')
}
async function testing531(){
 const owner=uid
 if(!owner||owner!==tester531)return
 modal(t('Testaus','Testing'),'<section id="qa531"><p role="status"></p><div></div></section>')
 const root=$('#qa531'),msg=root.firstChild,panel=root.lastChild,device=device531(),build=pilotLabel.split(' · ').pop()
 const labels={todo:t('Testaamatta','Not tested'),pass:t('Toimii','Passed'),partial:t('Toimii osittain','Partial'),fail:t('Ei toimi','Failed'),blocked:t('Ei testattavissa','Blocked')}
 let scope="",data,busy=false,filter='',query='',group=''
 const live=()=>root.isConnected&&dialog.open&&owner===uid
 function add(parent,tag,text,cls){
  const el=document.createElement(tag);if(cls)el.className=cls
  if(text!=null)el.textContent=text
  parent.append(el);return el
 }
 function button(parent,title,fn,cls='wide'){
  const el=add(parent,'button',title,cls);el.type='button';el.onclick=()=>{if(!busy&&live())fn()};return el
 }
 async function request(op,p,done){
  if(busy||!live())return
  busy=true;msg.textContent=t('Hetkinen…','Please wait…');panel.inert=true
  try{
   const r=await db.rpc(['grant','revoke','members'].includes(op)?'ko_qa531':'ko_qa533',{op,p})
   if(!live())return
   if(r.error)throw r.error
   msg.textContent='';done(r.data)
  }catch(e){
   if(live())dialog.scrollTop=0; if(live())msg.textContent=e.message==='Outdated'?t('Tulos on muuttunut. Avaa Testaus uudelleen.','Result changed. Reopen Testing.'):e.message==='Unknown tester'?t('Tarkista sähköposti. Käyttäjätilin pitää olla vahvistettu eikä ylläpitäjää tarvitse lisätä.','Check email. Use a confirmed non-admin account.'):t('Pyyntö epäonnistui. Tarkista yhteys ja avaa Testaus uudelleen.','Request failed. Check connection and reopen Testing.')
  }finally{busy=false;panel.inert=false}
 }
 function clear(){panel.replaceChildren();dialog.scrollTop=0;msg.textContent=''}
 function members(emails){
  clear();button(panel,t('Takaisin testeihin','Back to tests'),home,'plain')
  add(panel,'h3',t('Testaajat','Testers'))
  add(panel,'p',t('Lisää olemassa oleva tili. Kutsua ei lähetetä. Oikeus päivittyy sivun latauksessa.','Add an existing account. No invitation is sent. Reload to update access.'))
  const email=add(panel,'input');email.type='email';email.required=true;email.placeholder=t('Sähköposti','Email');email.setAttribute('aria-label',email.placeholder)
  button(panel,t('Anna testausoikeus','Grant access'),()=>{if(email.reportValidity())request('grant',{email:email.value},members)},'primary wide')
  for(const address of emails){
   add(panel,'p',address)
   button(panel,t('Poista testausoikeus','Revoke access'),async()=>{if(await confirm101(t('Poistetaanko testausoikeus? ','Revoke access? ')+address))request('revoke',{email:address},members)})
  }
 }
 const lang=c=>en?c.en:c.fi
 const state=c=>c.run?.outcome||'todo'
 const key='koActiveTest:'+owner
 function attachments(c,save){
  const area=add(panel,'div',null,'attach533')
  button(area,t('Testin kuvat','Case images'),()=>gallery(c.code,()=>detail(c)))
  const label=add(area,'label',t('Liitä kuvakaappaus','Attach screenshot'))
  const file=add(label,'input');file.type='file';file.accept='image/png,image/jpeg,image/webp'
  const preview=add(area,'img');preview.hidden=true;preview.alt=t('Pakattu esikatselu','Compressed preview')
  const info=add(area,'small'),consent=add(area,'label',t('Tarkistin kuvan ja jaan sen kaikille Kokoaiten testaajille ja ylläpidolle.','I checked this image and share it with all Kokoaite testers and admins.'))
  const agree=add(consent,'input');agree.type='checkbox';consent.prepend(agree)
  let jpeg=null,seq=0
  const remove=button(area,t('Poista liite','Clear attachment'),reset,'plain')
  function reset(){
   seq++;jpeg=null;preview.removeAttribute('src');file.value='';agree.checked=false
   preview.hidden=remove.hidden=consent.hidden=true;save.disabled=false
   info.textContent=t('Peitä henkilötiedot ennen valintaa. Yksi PNG-, JPEG- tai WebP-kuva, enintään 20 Mt.','Hide personal information first. One PNG, JPEG or WebP up to 20 MB.')
  }
  reset()
  agree.onchange=()=>save.disabled=!agree.checked||!jpeg
  file.onchange=async()=>{
   const f=file.files[0];reset();if(!f)return
   const token=seq
   remove.hidden=false;save.disabled=true
   info.textContent=t('Pakataan…','Compressing…')
   const url=URL.createObjectURL(f)
   try{
    if(f.size>20*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error()
    const img=new Image();img.src=url;await img.decode()
    if(seq!==token)return
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
    for(let bound=1920;bound>=480;bound=Math.floor(bound*.8)){
     const scale=Math.min(1,bound/Math.max(img.naturalWidth,img.naturalHeight))
     canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
     ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
     const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.82))
     if(seq!==token)return
     if(!blob||blob.size>409600)continue
     const src=await new Promise((ok,no)=>{const reader=new FileReader();reader.onerror=no;reader.onload=()=>ok(reader.result);reader.readAsDataURL(blob)})
     if(seq!==token)return
     jpeg=src.split(',')[1];preview.src=src;preview.hidden=consent.hidden=false
     info.textContent=canvas.width+' × '+canvas.height+' · '+Math.ceil(blob.size/1024)+' KiB';return
    }
    throw Error()
   }catch{if(token===seq)info.textContent=t('Kuva ei kelpaa. Vaihda tai poista liite.','Invalid image. Replace or clear it.')}
   finally{URL.revokeObjectURL(url)}
  }
  return ()=>jpeg&&agree.checked?{jpeg,consent:true}:{}
 }
 function imageAt(where,id){
  const view=button(where,t('Avaa kuva','View image'),()=>request('image',{id},src=>{
   if(!src){view.textContent=t('Kuva poistettu','Removed');return}
   const img=add(where,'img',null,'photo533');img.alt=t('Testikuva','Test screenshot')
   img.src='data:image/jpeg;base64,'+src
   img.onclick=()=>img.classList.toggle('zoom533')
   view.hidden=true
   const close=button(where,t('Sulje kuva','Close image'),()=>{img.remove();close.remove();view.hidden=false},'plain')
  }))
 }
 function gallery(code=null,back=home,before=null){
  request('gallery',{code,before},rows=>{
   clear();button(panel,t('Takaisin','Back'),back,'plain')
   add(panel,'h3',t('Testiryhmän kuvat','Group screenshots'))
   if(!rows.length)add(panel,'p',t('Ei kuvia.','No images.'))
   for(const r of rows){
    const block=add(panel,'div',null,'shot533')
    const c=data.items.find(x=>x.code===r.code)
    add(block,'strong',r.code+' · '+(c?lang(c)[1]:''))
    add(block,'small','#'+r.id+' · '+r.build+' · '+r.device+' · '+new Date(r.created).toLocaleDateString(en?'en':'fi'))
    imageAt(block,r.id)
    if(data.admin||r.mine)button(block,t('Poista kuva','Delete image'),async()=>{
     if(await confirm101(t('Poistetaanko kuva koko ryhmältä?','Delete image for everyone?')))request('remove',{id:r.id},()=>block.remove())
    },'plain')
   }
   if(rows.length===25)button(panel,t('Vanhemmat kuvat','Older images'),()=>gallery(code,()=>gallery(code,back,before),rows.at(-1).id))
  })
 }
 function report(){
  request('report',{},r=>{
   clear();button(panel,t('Takaisin testeihin','Back to tests'),home,'plain')
   const people=r.people||[],results=r.results||[],issues=r.issues||[],assign=r.assign||{}
   const done=x=>['pass','partial','fail'].includes(x.outcome)
   const stages={open:t('Avoin','Open'),working:t('Työn alla','In progress'),retest:t('Uusintatesti','Retest'),closed:t('Suljettu','Closed')}
   const levels={low:t('Pieni','Low'),normal:t('Normaali','Normal'),high:t('Vakava','High'),critical:t('Kriittinen','Critical')}
   function select(parent,label,map,value){
    const el=add(add(parent,'label',label),'select')
    for(const [key,name] of Object.entries(map))el.add(new Option(name,key))
    el.value=value;return el
   }
   const tested=new Set(results.filter(done).map(x=>x.code))
   add(panel,'h3',t('Testattu vähintään kerran','Tested at least once')+' · '+tested.size+' / '+data.items.length)
   const missing=add(panel,'details');add(missing,'summary',t('Testaamatta','Not tested')+' · '+(data.items.length-tested.size))
   missing.ontoggle=()=>{if(missing.open&&missing.childElementCount===1)for(const c of data.items)if(!tested.has(c.code))add(missing,'p',c.code+' · '+lang(c)[1])}
   for(const u of people){
    const rows=results.filter(x=>x.tester===u.id)
    add(panel,'strong',u.name)
    add(panel,'small',t('Testattu ','Tested ')+rows.filter(done).length+' / '+data.items.filter(c=>u.admin||!c.code.startsWith('ADMIN-')).length+t(' · Osoitettu ',' · Assigned ')+Object.values(assign).filter(x=>x===u.id).length)
   }
   for(const field of ['device','build']){
    const d=add(panel,'details');add(d,'summary',field==='device'?t('Laitteet ja selaimet','Devices and browsers'):t('Versiot','Builds'))
    for(const key of new Set(results.map(x=>x[field]))){
     const rows=results.filter(x=>x[field]===key)
     add(d,'p',key+' · '+Object.entries(labels).map(([v,n])=>n+' '+rows.filter(x=>x.outcome===v).length).join(' · '))
    }
   }
   add(panel,'small',t('Luvut perustuvat kunkin testaajan uusimpaan tulokseen testiä kohden.','Counts use the latest result per tester and case.'))
   const assignment=add(panel,'details');add(assignment,'summary',t('Jaa testejä','Assign tests'))
   const code=select(assignment,t('Testi','Test'),Object.fromEntries(data.items.map(c=>[c.code,c.code+' · '+lang(c)[1]])),data.items[0]?.code)
   const user=select(assignment,t('Testaaja','Tester'),{'':t('Ei osoitusta','Unassigned'),...Object.fromEntries(people.map(x=>[x.id,x.name]))},assign[code.value]||'')
   code.onchange=()=>{for(const opt of user.options)opt.disabled=!!opt.value&&code.value.startsWith('ADMIN-')&&!people.find(u=>u.id===opt.value)?.admin;user.value=assign[code.value]||''}
   code.onchange()
   button(assignment,t('Tallenna vastuu','Save assignment'),()=>request('assign',{code:code.value,person:user.value},()=>{data.assigned=Object.keys({...assign,[code.value]:user.value}).filter(k=>(k===code.value?user.value:assign[k])===owner);setTimeout(()=>{if(live())report()},0)}),'primary wide')
   add(panel,'h3',t('Avoimia virheitä','Open issues')+' · '+issues.filter(x=>x.stage!=='closed').length)
   const filter=select(panel,t('Tila','Status'),{'':t('Kaikki','All'),...stages},'')
   const list=add(panel,'div')
   function render(){
    list.replaceChildren()
    for(const i of issues){
     if(filter.value&&filter.value!==i.stage)continue
     const d=add(list,'details'),c=data.items.find(x=>x.code===i.code)
     add(d,'summary','#'+i.id+' · '+(c?lang(c)[1]:i.code)+' · '+levels[i.severity]+' · '+stages[i.stage])
     add(d,'small',i.code+' · '+(people.find(u=>u.id===i.tester)?.name||'–')+' · '+i.device+' · '+i.build+' · '+labels[i.outcome])
     add(d,'p',i.note)
     if(i.shot)imageAt(d,i.id)
     if(i.latest)add(d,'p',t('Uusintatesti','Retest')+' · '+i.latest.build+' · '+labels[i.latest.outcome]+' · '+i.latest.note)
     const severity=select(d,t('Vakavuus','Severity'),levels,i.severity),stage=select(d,t('Tila','Status'),stages,i.stage)
     button(d,t('Päivitä virhe','Update issue'),()=>request('triage',{id:i.id,updated:i.updated,severity:severity.value,stage:stage.value},()=>{setTimeout(()=>{if(live())report()},0)}),'wide primary')
    }
   }
   filter.onchange=render;render()
  })
 }

 function home(){
  clear()
  const items=data.items.filter(c=>data.admin||!c.code.startsWith('ADMIN-')),n=items.filter(c=>['pass','partial','fail'].includes(state(c))).length
  add(panel,'strong',t('Testattu ','Tested ')+n+' / '+items.length+' · '+t('Toimii ','Passed ')+items.filter(c=>state(c)==='pass').length)
  const bar=add(panel,'progress');bar.max=items.length||1;bar.value=n;bar.setAttribute('aria-label',t('Testattu','Tested'))
  if(data.admin)button(panel,t('Hallitse testaajia','Manage testers'),()=>request('members',{},members),'plain')
  if(data.admin)button(panel,t('Raportit ja virheet','Reports and issues'),report)
  button(panel,t('Testiryhmän kuvat','Group screenshots'),()=>gallery())
  const scopes=add(panel,'div',null,'filters531')
  for(const [k,name] of [['assigned',t('Minulle','Assigned')],['retest',t('Uusintatestit','Retests')]]){
   const b=button(scopes,name+' · '+(data[k]||[]).length,()=>{scope=scope===k?'':k;group=filter=query='';home()},'')
   b.setAttribute('aria-pressed',String(scope===k))
  }
  const current=items.find(c=>c.code===localStorage.getItem(key))
  if(current)button(panel,t('Jatka · ','Resume · ')+lang(current)[1],()=>detail(current),'wide primary resume532')
  add(panel,'small',t('Käytä testikirjoja. Kokeile jakamista vain sovitun testaajan kanssa. Valitse ensin yksi ryhmä ja Testaamatta.','Use sample books. Share only with a consenting tester. Start with one group and Not tested.'))
  const search=add(panel,'input');search.type='search';search.placeholder=t('Hae testiä','Find test');search.setAttribute('aria-label',search.placeholder);search.value=query
  const filters=add(panel,'div',null,'filters531')
  function select(title,options,value,fn){
   const el=add(filters,'select');el.setAttribute('aria-label',title);el.add(new Option(title,''))
   for(const [k,v] of options)el.add(new Option(v,k))
   el.value=value;el.onchange=()=>{fn(el.value);render()}
  }
  select(t('Kaikki ryhmät','All groups'),[...new Set(items.map(c=>lang(c)[0]))].sort((a,b)=>a.localeCompare(b,en?'en':'fi')).map(x=>[x,x+' ('+items.filter(c=>lang(c)[0]===x).length+')']),group,x=>group=x)
  select(t('Kaikki tilat','All statuses'),Object.entries(labels),filter,x=>filter=x)
  const count=add(panel,'small');count.role='status'
  const list=add(panel,'div')
  const index=items.map(c=>[c,norm104([c.code,...lang(c)].join(' '))])
  function render(){
   const q=norm104(query),matches=index.filter(([c,text])=>(!scope||data[scope]?.includes(c.code))&&(!group||lang(c)[0]===group)&&(!filter||state(c)===filter)&&text.includes(q))
   list.replaceChildren()
   count.textContent=t('Osumia ','Matches ')+matches.length+t(' · Testaamatta ',' · Not tested ')+matches.filter(([c])=>state(c)==='todo').length
   let i=0
   function next(){
    const end=Math.min(i+20,matches.length)
    for(;i<end;i++){
     const [c]=matches[i],[category,title]=lang(c),status=state(c)
     const row=button(list,'',()=>detail(c),'wide case531')
     add(row,'small',category+' · '+c.code);add(row,'strong',title);add(row,'span',labels[status],status)
    }
    if(i<matches.length){
     const more=button(list,t('Näytä lisää','Show more')+' · '+i+' / '+matches.length,()=>{more.remove();next()},'wide more532')
    }
   }
   next()
   if(!matches.length)add(list,'p',t('Ei näytettäviä testejä.','No tests to show.'))
  }
  search.oninput=()=>{query=search.value;render()};render()
 }
 function detail(c){
  clear()
  const [,title,steps,expected]=lang(c)
  button(panel,t('Takaisin listaan','Back to list'),home,'plain')
  add(panel,'small',c.code+t(' · Testiversio ',' · Test version ')+c.release)
  add(panel,'h3',title);add(panel,'p',steps);add(panel,'strong',t('Odotettu tulos','Expected result'));add(panel,'p',expected)
  const activeLabel=()=>localStorage.getItem(key)===c.code?t('Poista jatkomerkintä','Remove bookmark'):t('Merkitse keskeneräiseksi','Mark in progress')
  const mark=button(panel,activeLabel(),()=>{
   if(localStorage.getItem(key)===c.code)localStorage.removeItem(key)
   else localStorage.setItem(key,c.code)
   mark.textContent=activeLabel()
  },'wide mark532')
  add(panel,'small',t('Yksi jatkomerkintä tällä laitteella. Tallenna tulos erikseen.','One bookmark on this device. Save your result separately.'))
  if(c.run)add(panel,'small',t('Viimeksi ','Last ')+c.run.build+' · '+c.run.device+' · '+new Date(c.run.created).toLocaleDateString(en?'en':'fi'))
  const choices=add(panel,'div',null,'choices531')
  let selected=state(c)
  function pick(value){
   selected=value
   for(const el of choices.children)el.setAttribute('aria-pressed',String(el.value===value))
  }
  for(const [key,label] of Object.entries(labels))button(choices,label,()=>pick(key),'').value=key
  pick(selected)
  const note=add(panel,'textarea');note.maxLength=1500;note.rows=3;note.placeholder=t('Kommentti tai virheen vaiheet','Comment or steps to reproduce');note.setAttribute('aria-label',note.placeholder);note.value=c.run?.note||''
  add(panel,'small',t('Tulos ja kommentti tallentuvat testihistoriaan ylläpidon nähtäviksi. Älä lisää henkilötietoja.','Results and comments are stored for admin review. Avoid personal information.')+' '+build+' · '+device)
  const saveButton=button(panel,t('Tallenna tulos','Save result'),()=>request('save',{code:c.code,rev:c.rev,last:c.run?.id||0,outcome:selected,note:note.value.trim(),device,build,...attachment()},r=>{if(localStorage.getItem(key)===c.code)localStorage.removeItem(key);data=r;home();msg.textContent=t('Tallennettu · ','Saved · ')+c.code+' · '+labels[selected]}),'primary wide')
  const attachment=attachments(c,saveButton);panel.append(saveButton)
 }
 await request('list',{},r=>{data=r;home()})
}

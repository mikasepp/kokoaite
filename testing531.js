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
 let data,busy=false,filter='',query='',group=''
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
   const r=await db.rpc('ko_qa531',{op,p})
   if(!live())return
   if(r.error)throw r.error
   msg.textContent='';done(r.data)
  }catch(e){
   if(live())msg.textContent=e.message==='Outdated'?t('Tulos on muuttunut. Avaa Testaus uudelleen.','Result changed. Reopen Testing.'):e.message==='Unknown tester'?t('Tarkista sähköposti. Käyttäjätilin pitää olla vahvistettu eikä ylläpitäjää tarvitse lisätä.','Check email. Use a confirmed non-admin account.'):t('Pyyntö epäonnistui. Tarkista yhteys ja avaa Testaus uudelleen.','Request failed. Check connection and reopen Testing.')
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
 function home(){
  clear()
  const items=data.items.filter(c=>data.admin||!c.code.startsWith('ADMIN-')),n=items.filter(c=>['pass','partial','fail'].includes(state(c))).length
  add(panel,'strong',t('Testattu ','Tested ')+n+' / '+items.length+' · '+t('Toimii ','Passed ')+items.filter(c=>state(c)==='pass').length)
  const bar=add(panel,'progress');bar.max=items.length||1;bar.value=n;bar.setAttribute('aria-label',t('Testattu','Tested'))
  if(data.admin)button(panel,t('Hallitse testaajia','Manage testers'),()=>request('members',{},members),'plain')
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
   const q=norm104(query),matches=index.filter(([c,text])=>(!group||lang(c)[0]===group)&&(!filter||state(c)===filter)&&text.includes(q))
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
  add(panel,'small',t('Tulos ja kommentti tallentuvat testihistoriaan. Älä lisää henkilötietoja.','Result and comment are kept in test history. Avoid personal information.')+' '+build+' · '+device)
  button(panel,t('Tallenna tulos','Save result'),()=>request('save',{code:c.code,rev:c.rev,last:c.run?.id||0,outcome:selected,note:note.value.trim(),device,build},r=>{if(localStorage.getItem(key)===c.code)localStorage.removeItem(key);data=r;home();msg.textContent=t('Tallennettu · ','Saved · ')+c.code+' · '+labels[selected]}),'primary wide')
 }
 await request('list',{},r=>{data=r;home()})
}

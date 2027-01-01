async function chat115(root,c,initial,{live,box,line}){
 const host=el54(root,'div');host.id='chat115'
 const grid='display:grid;grid-template-columns:100%;gap:10px;min-width:0'
 host.style.cssText=grid
 const owner=uid
 const active=()=>live()&&uid===owner&&host.isConnected
 const {data:books,error}=await db.rpc('ko_shelf111',{op:'list',d:{club:c.id}})
 if(!active())return
 if(error)throw error
 let book=initial||'',busy=false,parent=null,level=0,more=false,last=null
 const rooms=el54(el54(host,'label',t('Keskustelu','Discussion')),'select')
 rooms.style.cssText='width:100%;min-width:0;font-size:16px'
 rooms.add(new Option(t('Kerhon yleiskeskustelu','General discussion'),''))
 for(const b of books)rooms.add(new Option([b.title,b.author].filter(Boolean).join(' · '),b.id))
 rooms.value=book
 if(rooms.selectedIndex<0)throw Error()
 const settings=el54(host,'div')
 const form=box(host)
 const target=el54(form,'div')
 const body=el54(form,'textarea')
 body.rows=3;body.maxLength=3000;body.placeholder=t('Kirjoita viesti…','Write a message…')
 body.setAttribute('aria-label',body.placeholder)
 body.style.cssText='width:100%;min-height:84px;font-size:16px;box-sizing:border-box'
 body.oninput=()=>{dirty985=!!body.value}
 const safety=el54(el54(form,'label',t('Juonipaljastukset','Spoilers')),'select')
 safety.style.cssText='width:100%;font-size:16px'
 const threshold=el54(form,'input')
 threshold.type='number';threshold.inputMode='numeric';threshold.min=1;threshold.max=100;threshold.step=1
 threshold.placeholder=t('Lue ensin (%)','Read through (%)')
 threshold.setAttribute('aria-label',threshold.placeholder)
 const message=el54(host,'small');message.role='status'
 const stream=el54(host,'div');stream.style.cssText=grid
 const footer=el54(host,'div')
 const limitText=v=>v===101?t('Avaa erikseen','Reveal manually'):v===0?t('Ei juonipaljastuksia','No spoilers'):t('Lue ensin ','Read through ')+v+' %'
 async function rpc(op,fields={}){
  if(!active())throw Error()
  const {data,error}=await db.rpc('ko_chat115',{op,d:{club:c.id,book:book||null,...fields}})
  if(error||!active())throw error||Error()
  return data
 }
 async function run(fn){
  if(busy||!active())return
  busy=true;rooms.disabled=true;message.textContent=''
  try{await fn()}catch(e){
   if(active()){
    stream.replaceChildren();footer.replaceChildren()
    message.textContent=e.message==='GONE115'?t('Viesti on poistettu. Päivitä keskustelu.','Message removed. Refresh the discussion.'):error101()
    message.scrollIntoView({block:'nearest'})
   }
  }finally{busy=false;rooms.disabled=false}
 }
 function action(p,name,fn,style='wide'){
  return button104(p,name,()=>run(fn),style)
 }
 function resetReply(row=null){
  parent=row;target.replaceChildren();target.hidden=!row
  if(row){
   el54(target,'b',t('Vastaus · ','Reply · ')+(row.name||t('Jäsen','Member')))
   action(target,t('Peru vastaus','Cancel reply'),()=>resetReply(),'plain')
  }
  const min=row?.level||0
  safety.replaceChildren()
  if(!min)safety.add(new Option(limitText(0),'0'))
  if(book&&min<101)safety.add(new Option(t('Etenemisraja (%)','Reading threshold (%)'),'percent'))
  safety.add(new Option(t('Aina piilossa','Always hidden'),'101'))
  safety.value=min&&min<101?'percent':min===101?'101':'0'
  threshold.min=Math.max(1,min);threshold.value=min&&min<101?min:''
  threshold.hidden=safety.value!=='percent'
 }
 safety.onchange=()=>{threshold.hidden=safety.value!=='percent'}
 resetReply()
 action(form,t('Lähetä viesti','Send message'),async()=>{
  const text=body.value.trim()
  if(!text)return body.focus()
  if(!threshold.hidden&&(!threshold.value||!threshold.checkValidity()))return notice101(t('Anna kokonaisluku väliltä ','Enter a whole number from ')+threshold.min+'–100.')
  const value=threshold.hidden?Number(safety.value):Number(threshold.value)
  body.readOnly=true
  try{await rpc('post',{body:text,level:value,id:parent?.id||null})}finally{body.readOnly=false}
  body.value='';dirty985=false;resetReply()
  await load()
  message.textContent=t('Viesti lähetetty.','Message sent.')
  message.scrollIntoView({block:'nearest'})
 },'primary wide')
 action(host,t('Päivitä keskustelu','Refresh discussion'),()=>load())
 host.append(message,stream,footer)
 function options(){
  settings.replaceChildren()
  if(!book){line(settings,t('Käytä kirjan omaa keskustelua juonipaljastuksiin.','Use book discussions for plot details.'));return}
  const panel=box(settings)
  const label=el54(panel,'label',t('Oma lukukohta (%)','My reading progress (%)'))
  const progress=el54(label,'input')
  progress.type='number';progress.min=0;progress.max=100;progress.step=1;progress.inputMode='numeric';progress.value=level
  progress.style.cssText='width:100%;font-size:16px'
  line(panel,t('Vain sinulle. Ei muuta lukupäiväkirjaa. Raja perustuu kirjoittajan merkintään.','Private. Does not change your journal. Protection relies on the author’s label.'))
  action(panel,t('Tallenna lukukohta','Save progress'),async()=>{
   if(!progress.value||!progress.checkValidity())return notice101(t('Anna kokonaisluku 0–100.','Enter a whole number from 0 to 100.'))
   await rpc('progress',{level:Number(progress.value)})
   await load()
   message.textContent=t('Lukukohta tallennettu.','Progress saved.')
  })
 }
 function show(row){
  const card=box(stream)
  card.dataset.msg=row.id
  if(row.removed){line(card,t('Viesti poistettu','Message removed'));return}
  el54(card,'strong',row.name||t('Entinen jäsen','Former member'))
  line(card,new Date(row.created).toLocaleString(en?'en-GB':'fi-FI'))
  if(row.parent){
   const ref=el54(card,'small',t('Vastaus · ','Reply · ')+(row.parentName||t('aiempi viesti','earlier message')))
   ref.style.cssText='padding-left:8px;border-left:3px solid #bd9756'
  }
  if(row.level)el54(card,'b',limitText(row.level))
  const text=el54(card,'div',row.body||'')
  text.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere'
  if(row.body===null){
   const reveal=action(card,t('Näytä viesti','Reveal message'),async()=>{
    if(text.textContent){text.textContent='';reveal.textContent=t('Näytä viesti','Reveal message')}
    else{
     if(!await confirm101(t('Viesti voi paljastaa juonen. Näytetäänkö vain tämä viesti?','Possible spoiler. Reveal this message only?')))return
     text.textContent=await rpc('reveal',{id:row.id})
     reveal.textContent=t('Piilota viesti','Hide message')
    }
    reveal.setAttribute('aria-label',reveal.textContent)
   })
  }
  const controls=el54(card,'div');controls.style.cssText='display:flex;flex-wrap:wrap;justify-content:space-between'
  action(controls,t('Vastaa','Reply'),()=>{
   if(row.body===null&&!text.textContent)return notice101(t('Avaa viesti ennen vastaamista.','Reveal the message before replying.'))
   resetReply(row);form.scrollIntoView({block:'center'});body.focus()
  },'plain')
  if(c.admin||row.mine)action(controls,t('Poista','Delete'),async()=>{
   if(await confirm101(t('Poistetaanko viesti? Vastaukset säilyvät.','Delete message? Replies will remain.'))){
    await rpc('delete',{id:row.id})
    if(parent?.id===row.id)resetReply()
    await load()
   }
  },'plain')
 }
 async function load(older=false){
  const data=await rpc('list',{id:older?last:null})
  if(older&&level!==data.progress)return load()
  if(!older){level=data.progress;options();stream.replaceChildren();last=null}
  for(const row of data.rows){show(row);last=row.id}
  if(!last)line(stream,t('Aloita keskustelu.','Start the discussion.'))
  more=data.more;footer.replaceChildren()
  if(more)action(footer,t('Näytä aiemmat','Show older messages'),()=>load(true))
 }
 rooms.onchange=()=>run(async()=>{
  const next=rooms.value
  rooms.value=book
  if(!await safe985())return
  rooms.value=book=next;body.value='';resetReply();settings.replaceChildren();stream.replaceChildren();footer.replaceChildren()
  await load()
 })
 host.refresh115=()=>{
  stream.replaceChildren();footer.replaceChildren()
  return run(()=>load())
 }
 await run(()=>load())
}

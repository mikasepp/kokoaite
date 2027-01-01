function date114(s){
 return new Date(s).toLocaleString(en?'en-GB':'fi-FI',{weekday:'short',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'})
}
function calendar114(m,club){
 const utc=d=>new Date(d).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const clean=v=>String(v||'').replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&')
 const enc=new TextEncoder()
 const fold=s=>{
  let row='',out=''
  for(const c of s){
   if(enc.encode(row+c).length>75){out+=row+'\r\n';row=' '}
   row+=c
  }
  return out+row
 }
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kokoaite//Book clubs//FI','BEGIN:VEVENT','UID:'+m.id+'@kokoaite','DTSTAMP:'+utc(Date.now()),'SEQUENCE:'+m.revision,'DTSTART:'+utc(m.starts),'DTEND:'+utc(Date.parse(m.starts)+m.minutes*60000),'CLASS:PRIVATE','SUMMARY:'+clean(club+' · '+m.title),'LOCATION:'+clean(m.place),'DESCRIPTION:'+clean([m.book,m.note,m.link].filter(Boolean).join('\n')),'END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n')
}
async function meetings114(root,c,{live,box,line}){
 const area=el54(root,'div');area.id='meet114'
 area.style.cssText='display:grid;grid-template-columns:100%;gap:12px;min-width:0'
 let busy=false
 const title=t('Tapaamiset','Meetings')
 const replies={yes:t('Osallistun','Going'),maybe:t('Ehkä','Maybe'),no:t('En osallistu','Not going')}
 const now=()=>Date.now()
 const end=m=>Date.parse(m.starts||m.slots.at(-1))+(m.starts?m.minutes*60000:0)
 const open=()=>live()&&area.isConnected
 async function rpc(op,d={}){
  if(!open())throw Error()
  const {data,error}=await db.rpc('ko_meet114',{op,d:{club:c.id,...d}})
  if(error)throw error
  if(!open())throw Error()
  return data
 }
 function action(p,name,fn,primary){
  return button104(p,name,async()=>{
   if(busy||!open())return
   busy=true
   try{await fn()}catch(e){
    if(open())notice101(({TIME114:t('Valitse eri ajat tulevaisuudesta viiden vuoden sisältä.','Choose distinct future times within five years.'),STALE114:t('Tapaaminen muuttui tai aika umpeutui. Päivitä näkymä.','Meeting changed or expired. Refresh the list.'),BOOK114:t('Kirja poistui hyllyltä. Valitse toinen.','Book removed. Choose another.')})[e.message]||error101())
   }finally{busy=false}
  },primary?'primary wide':'wide')
 }
 function header(label){
  area.replaceChildren()
  el54(area,'h3',label).style.cssText='margin:0;font:600 1.5rem Georgia,serif'
  dialog.scrollTop=0
 }
 function field(p,label,tag='input',type='text',limit=120){
  const node=el54(el54(p,'label',label),tag)
  if(tag==='input')node.type=type
  if(tag!=='select')node.maxLength=limit
  node.style.cssText='display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;margin-top:4px;font-size:16px'
  return node
 }
 async function create(){
  const {data:books,error}=await db.rpc('ko_shelf111',{op:'list',d:{club:c.id}})
  if(error||!open())throw Error()
  header(t('Uusi tapaaminen','New meeting'))
  const form=box(area)
  const name=field(form,t('Tapaamisen nimi','Meeting title'))
  const book=field(form,t('Kerhon kirja','Club book'),'select')
  book.add(new Option(t('Ei kirjaa','No book'),''))
  for(const b of books)book.add(new Option([b.title,b.author].filter(Boolean).join(' · '),b.id))
  const duration=field(form,t('Kesto minuutteina','Duration in minutes'),'input','number')
  duration.min=5;duration.max=1440;duration.value=60
  const place=field(form,t('Paikka','Location'),'input','text',240)
  const link=field(form,t('Etälinkki (https://)','Online link (https://)'),'input','url',1500)
  const note=field(form,t('Kuvaus','Description'),'textarea','text',1600)
  line(form,t('Yksi aika vahvistaa tapaamisen heti. Lisää vaihtoehtoja äänestystä varten. Aikavyöhyke on ','A single time confirms the meeting. Add alternatives for a poll. Time zone is ')+Intl.DateTimeFormat().resolvedOptions().timeZone)
  const times=el54(form,'div')
  function add(){
   if(times.children.length>=12)return
   const row=el54(times,'div')
   field(row,t('Päivä ja aika','Date and time'),'input','datetime-local')
   if(times.children.length>1)action(row,t('Poista aika','Remove time'),()=>{row.remove();dirty985=true})
  }
  add()
  action(form,t('Lisää aikavaihtoehto','Add another time'),add)
  form.oninput=()=>{dirty985=true}
  action(form,t('Tallenna tapaaminen','Save meeting'),async()=>{
   const dates=[...times.querySelectorAll('input')]
   if(!name.value.trim()||!duration.value||!duration.checkValidity()||dates.some(x=>!x.value||!Number.isFinite(Date.parse(x.value))))return notice101(t('Tarkista nimi, ajat ja kesto (5–1440 min).','Check title, times and duration (5–1440 min).'))
   if(link.value&&(!/^https:\/\/[^\s]+$/i.test(link.value)||!link.checkValidity()))return notice101(t('Anna kelvollinen https-linkki.','Enter a valid HTTPS link.'))
   const slots=dates.map(x=>new Date(x.value).toISOString())
   if(dates.some((x,i)=>new Date(Date.parse(slots[i])-new Date(slots[i]).getTimezoneOffset()*60000).toISOString().slice(0,16)!==x.value))return notice101(t('Tarkista kesäajan vaihtuminen.','Check daylight saving time.'))
   await rpc('create',{title:name.value.trim(),place:place.value,link:link.value?new URL(link.value).href:'',note:note.value,book:book.value,minutes:Number(duration.value),slots})
   dirty985=false
   backToList()
  },true)
  action(form,t('Takaisin','Back'),async()=>{if(await safe985())await list()})
 }
 function backToList(){bell12();return list().catch(()=>{if(open())notice101(error101())})}
 function card(container,m,past){
  const p=box(container)
  const future=Date.parse(m.starts)>now()
  const change=async(op,fields)=>{await rpc(op,{id:m.id,revision:m.revision,...fields});await backToList()}
  el54(p,'strong',m.title).style.cssText='font:600 1.22rem Georgia,serif'
  if(m.cancelled)line(p,t('Peruttu','Cancelled'))
  if(m.book)el54(p,'div',m.book)
  el54(p,'b',(m.starts?date114(m.starts):t('Ajankohtaäänestys','Time poll'))+' · '+m.minutes+' min')
  if(m.place)el54(p,'div',m.place)
  if(m.note){const details=el54(p,'details');el54(details,'summary',t('Kuvaus','Description'));el54(details,'div',m.note).style.whiteSpace='pre-wrap'}
  if(m.cancelled)return
  if(!m.starts){
   const inputs=[]
   for(const [i,s] of m.slots.entries()){
    const item=el54(p,'div'),label=el54(item,'label')
    label.style.cssText='display:flex;align-items:center;gap:8px;padding:8px 0'
    const check=el54(label,'input');check.type='checkbox';check.style.cssText='width:20px;height:20px;flex:none'
    check.checked=m.mine.includes(i+1);check.disabled=Date.parse(s)<=now()
    inputs.push(check)
    el54(label,'span',date114(s)+' · '+m.votes[i]+t(' sopii',' available'))
    if(c.admin&&!check.disabled)action(item,t('Vahvista aika','Confirm time'),async()=>{
     if(await confirm101(t('Vahvistetaanko aika? ','Confirm this time? ')+date114(s)))await change('confirm',{slot:i+1})
    })
   }
   if(!past){
    line(p,t('Valitse kaikki sopivat ajat. Vahvistuksen jälkeen ilmoittaudu erikseen.','Choose all suitable times. RSVP separately after confirmation.'))
    action(p,t('Tallenna valinnat','Save availability'),()=>change('vote',{picks:inputs.flatMap((x,i)=>x.checked&&!x.disabled?[i+1]:[])}),true)
   }
  }else{
   if(m.link&&/^https:\/\//.test(m.link)&&!past){
    const a=el54(p,'a',t('Avaa etätapaaminen','Join online'));a.href=m.link;a.target='_blank';a.rel='noopener noreferrer'
   }
   for(const [v,label] of Object.entries(replies)){
    const group=m.people.filter(x=>x.reply===v)
    if(group.length)line(p,label+' ('+group.length+') · '+group.map(x=>x.name).join(', '))
   }
   if(future){
    line(p,t('Vastauksesi näkyy kerhon jäsenille.','Club members can see your RSVP.'))
    const bar=el54(p,'div');bar.style.cssText='display:flex;gap:5px;flex-wrap:wrap'
    for(const [v,label] of Object.entries(replies)){
     const b=action(bar,label,()=>change('reply',{reply:v}),m.reply===v)
     b.setAttribute('aria-pressed',String(m.reply===v));b.style.cssText='width:auto;flex:auto;min-height:44px'
    }
   }
   if(!past){
    action(p,t('Lisää kalenteriin (.ics)','Add to calendar (.ics)'),()=>{
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([calendar114(m,c.name)],{type:'text/calendar;charset=utf-8'}))
     a.download='Kokoaite-'+m.id+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    })
    line(p,t('Kalenterikopio ei päivity automaattisesti.','Calendar copies do not update automatically.'))
   }
  }
  if(c.admin&&(!m.starts||future)&&!past)action(p,t('Peru tapaaminen','Cancel meeting'),async()=>{
   if(await confirm101(t('Perutaanko tapaaminen?','Cancel this meeting?')))await change('cancel')
  })
 }
 async function list(){
  const items=await rpc('list')
  header(title)
  if(c.admin)action(area,t('Uusi tapaaminen','New meeting'),create,true)
  action(area,t('Päivitä tapaamiset','Refresh meetings'),list)
  const future=[],past=[]
  for(const m of items)(m.cancelled||end(m)<=now()?past:future).push(m)
  if(!future.length)line(area,t('Ei tulevia tapaamisia.','No upcoming meetings.'))
  for(const m of future)card(area,m,false)
  if(past.length){
   const history=el54(area,'details')
   el54(history,'summary',t('Historia ja perutut','History and cancellations')+' · '+past.length)
   for(const m of past.reverse())card(history,m,true)
  }
 }
 await list()
}

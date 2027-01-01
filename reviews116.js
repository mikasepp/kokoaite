async function reviews116(root,c,initial,{live,box,line}){
 const host=el54(root,'section'),owner=uid
 host.id='reviews116'
 host.style.cssText='display:grid;grid-template-columns:100%;gap:12px;overflow-wrap:anywhere'
 const active=()=>live()&&owner===uid&&host.isConnected
 const rpc=async(op,d={})=>{
  const {data,error}=await db.rpc('ko_reviews116',{op,d:{club:c.id,...d}})
  if(error)throw error
  return data
 }
 const books=await rpc('stats')
 if(!active())return
 if(!books.length)return line(host,t('Lisää ensin kirja kerhon hyllyyn.','Add a club book first.'))
 const select=(parent,label)=>{
  const s=el54(el54(parent,'label',label),'select')
  s.style.cssText='width:100%;min-width:0;font-size:16px'
  return s
 }
 const num=n=>n.toLocaleString(t('fi-FI','en-US'),{maximumFractionDigits:2})
 const mean=a=>a.reduce((s,n)=>s+n,0)/a.length
 function distribution(parent,values){
  if(!values.length)return line(parent,t('Ei vielä arvioita','No ratings yet'))
  el54(parent,'strong',num(mean(values))+' / 5 · '+t('Arvioita ','Ratings ')+values.length)
  for(let n=5;n;n--){
   const count=values.filter(x=>Math.floor(x)===n).length
   const row=el54(parent,'div')
   row.style.cssText='display:grid;grid-template-columns:5em 1fr 2em;align-items:center;gap:6px'
   el54(row,'small',n===5?'5':n+'–'+num(n+.75))
   const bar=el54(row,'meter')
   bar.max=values.length;bar.value=count;bar.style.width='100%';bar.setAttribute('aria-label',row.textContent)
   el54(row,'span',count)
  }
 }
 const picker=select(host,t('Kerhon kirja','Club book'))
 picker.add(new Option(t('Tilastot ja suosikit','Statistics and favourites'),''))
 for(const b of books)picker.add(new Option([b.title,b.author].filter(Boolean).join(' · '),b.id))
 picker.onchange=()=>clubs11(c.id,picker.value?'reviews:'+picker.value:'reviews')
 const b=books.find(x=>x.id===initial)
 if(!b){
  const year=select(host,t('Lukuvuosi','Reading year')),panel=el54(host,'div')
  year.add(new Option(t('Kaikki vuodet','All years'),''))
  const yr=date=>String(new Date(date).getFullYear())
  const years=new Set([yr(Date.now())])
  for(const x of books){
   if(x.finished)years.add(yr(x.finished))
   for(const [,date] of x.scores)years.add(yr(date))
  }
  for(const y of [...years].sort().reverse())year.add(new Option(y,y))
  year.onchange=()=>{
   panel.replaceChildren()
   const match=date=>!year.value||date&&yr(date)===year.value
   const ranked=books.map(x=>({...x,v:x.scores.filter(r=>match(r[1])).map(r=>r[0])})).filter(x=>x.v.length)
   ranked.sort((a,b)=>mean(b.v)-mean(a.v)||b.v.length-a.v.length)
   const card=box(panel)
   el54(card,'h3',t('Luettuja kirjoja ','Books read ')+books.filter(x=>x.read&&match(x.finished)).length)
   line(card,t('Arvioituja kirjoja ','Books rated ')+ranked.length)
   distribution(card,ranked.flatMap(x=>x.v))
   el54(card,'small',t('Vuosi määräytyy Luettu-hyllylle siirron tai arvion ensijulkaisun mukaan. Aiemmin luetut ilman päiväystä näkyvät vain kaikissa vuosissa.','Years use the move to Read or the first rating date. Undated reads appear only under All years.'))
   if(ranked.length)el54(panel,'h3',t('Kerhon suosikit','Club favourites'))
   for(const x of ranked.slice(0,5))button104(panel,x.title+' · '+num(mean(x.v))+' / 5 ('+x.v.length+')',()=>clubs11(c.id,'reviews:'+x.id),'wide')
  }
  year.onchange();return
 }
 picker.value=b.id
 const rows=await rpc('list',{book:b.id})
 if(!active())return
 const mine=rows.find(x=>x.mine),card=box(host)
 el54(card,'h3',b.title)
 distribution(card,rows.map(x=>x.score))
 const form=box(host)
 const score=select(form,t('Oma kerhoarvio','My club rating'))
 score.add(new Option(t('Valitse arvosana','Choose a rating'),''))
 for(let i=20;i>=4;i--)score.add(new Option(num(i/4)+' / 5',String(i/4)))
 score.value=mine?.score??''
 const body=el54(el54(form,'label',t('Arvostelu (vapaaehtoinen)','Review (optional)')),'textarea')
 body.maxLength=1500;body.value=mine?.body||'';body.style.width='100%'
 el54(form,'small',t('Arvio näkyy nimimerkilläsi vain kerholle. Oma lukupäiväkirjasi säilyy erillään.','Only club members see this under your handle. Your journal stays separate.'))
 let busy=false
 async function write(op){
  if(busy||!active())return
  busy=true
  try{
   if(op==='save'&&!score.value){score.focus();return}
   if(op==='delete'&&!confirm(t('Poistetaanko oma kerhoarvio?','Delete your club rating?')))return
   await rpc(op,{book:b.id,score:+score.value,body:body.value})
   if(active())await clubs11(c.id,'reviews:'+b.id)
  }finally{busy=false}
 }
 button104(form,t('Tallenna kerhoarvio','Save club rating'),()=>write('save'),'wide primary')
 if(mine)button104(form,t('Poista kerhoarvio','Delete club rating'),()=>write('delete'),'wide')
 for(const r of rows){
  const row=box(host)
  el54(row,'strong',r.name+' · '+num(r.score)+' / 5')
  if(r.body){
   const details=el54(row,'details')
   el54(details,'summary',t('Lue arvio · voi sisältää juonipaljastuksia','Read review · possible spoilers'))
   el54(details,'p',r.body).style.whiteSpace='pre-wrap'
  }
 }
}

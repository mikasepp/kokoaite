// A session lives only in this dialog. A scan is never a write.
function gaps1042(book,library){
 const s=seriesLabel(book),name=normSeries(s.series),author=author103(book.author)
 if(!name||!author)return ''
 const have=new Set(),guide=guideFor(book)
 let last=guide?.titles.length||0
 function count(part,owned){
  const m=String(part||'').trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/)
  if(!m)return
  const a=+m[1],b=+(m[2]||a)
  if(!a||b<a||b>500)return
  last=Math.max(last,b)
  if(owned)for(let i=a;i<=b;i++)have.add(i)
 }
 count(s.part,false)
 for(const x of library)if(x.author===author&&normSeries(x.series.series)===name)count(x.series.part,copiesOf(x.b)>0)
 if(!last||last===1&&!guide&&!have.size)return ''
 const gaps=Array.from({length:last},(_,i)=>i+1).filter(i=>!have.has(i))
 const missing=Number(s.part)>0&&gaps.includes(Number(s.part))
 return [s.series+(s.part?' #'+s.part:''),missing?t('Tämä osa puuttuu','Missing this volume'):'',gaps.length?t('Puuttuvat osat','Missing volumes')+' (1–'+last+') · '+gaps.slice(0,12).join(', ')+(gaps.length>12?' …':''):t('Omistat osat 1–','You own volumes 1–')+last].filter(Boolean).join(' · ')
}
function shop1042(){
 const owner=uid,items=new Map(),queue=[]
 modal(t('Kirjakauppatila','Bookshop'),'<section id="shop42"><div class="view42"><video muted playsinline></video></div><div class="tools42"></div><form><input required inputmode="numeric" maxlength="24" placeholder="ISBN" aria-label="ISBN"><button>'+t('Hae','Find')+'</button></form><small role="status"></small><div class="book42" aria-live="polite"></div><div class="summary42"></div></section>')
 const root=$('#shop42'),get=s=>root.querySelector(s),view=get('.view42'),video=get('video'),note=get('small'),box=get('.book42'),list=get('.summary42'),input=get('form input')
 box.after(get('form'))
 const live=()=>root.isConnected&&dialog.open&&owner===uid
 let current,activeScan=false,summary=false,busy=false,writing=false,controller,library=books992().map(index104)
 const tools=get('.tools42')
 const pause=button104(tools,'',()=>camera(!activeScan))
 const finish=button104(tools,'',()=>mode(!summary))
 function label(el,text){el.textContent=text;el.setAttribute('aria-label',text)}
 function camera(on){
  activeScan=on
  if(on)scan(video,code=>take(code),note)
  else stop()
  view.hidden=!on
  label(pause,on?t('Tauko','Pause'):t('Käynnistä kamera','Start camera'))
 }
 function mode(done){
  summary=done
  camera(!done)
  pause.hidden=get('form').hidden=done
  note.textContent=''
  if(done)current=null
  paint();dialog.scrollTop=0
 }
 function inspect(row){
  const x=index104(row.book||{isbn:row.code})
  const matches=library.filter(y=>same104(x,y)),exact=matches.filter(y=>y.isbn===row.code)
  const owned=exact.some(y=>copiesOf(y.b)>0),wish=exact.some(y=>y.b.wish)
  const other=matches.find(y=>y.isbn!==row.code&&copiesOf(y.b)>0)
  const read=matches.some(y=>stateOf(y.b)==='read'||y.b.sessions?.some?.(s=>s.end))
  const states=[]
  if(owned)states.push(t('Omistat tämän painoksen','You own this edition'))
  else if(wish)states.push(t('Toivelistalla','On wishlist'))
  else if(exact.length)states.push(t('Omassa kirjastossa','In your library'))
  if(other){
   const b=other.b,lang=b.language&&x.b.language&&langCode(b.language)!==langCode(x.b.language)
   states.push([lang?t('Omistat toisella kielellä','Owned in another language'):t('Omistat saman teoksen','You own this work'),b.title,b.language,b.year,b.isbn].filter(Boolean).join(' · '))
  }
  if(read)states.push(t('Luettu aiemmin','Previously read'))
  if(!states.length&&row.book)states.push(t('Ei tunnistettua osumaa omassa kirjastossa','No match in your library'))
  return {owned,wish,exact,states,other}
 }
 function line(parent,tag,text){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
 }
 function paint(){
  if(!live())return
  label(finish,summary?t('Jatka skannausta','Resume scanning'):t('Yhteenveto','Summary')+' · '+items.size)
  box.replaceChildren();list.replaceChildren()
  if(current)card(current)
  else if(!summary)line(box,'p',t('Skannaa kirjoja peräkkäin. Jokainen ISBN lasketaan kerran.','Scan consecutive books. Each ISBN counts once.'))
  const rows=[...items.values()].reverse()
  if(summary){
   line(list,'h3',t('Skannatut painokset','Scanned editions')+' · '+rows.length)
   const counts=[['own',t('Kokoelmaan','Added to library')],['wish',t('Toiveisiin','Added to wishlist')],['missing',t('Tunnistamatta','Unknown')],['loading',t('Haetaan','Searching')]]
   line(list,'p',counts.map(([k,v])=>v+' '+rows.filter(r=>(r.saved||r.status)===k).length).join(' · '))
  }else if(rows.length>1)line(list,'h4',t('Viimeksi skannatut','Recent scans'))
  for(const row of summary?rows:rows.slice(0,5)){
   if(!summary&&row===current)continue
   const status=row.saved==='own'?t('Lisätty kokoelmaan','Added to library'):row.saved==='wish'?t('Lisätty toiveisiin','Added to wishlist'):row.status==='loading'?t('Haetaan…','Searching…'):row.book?row.initial:t('Ei löytynyt','Not found')
   button104(list,(row.book?.title||row.code)+' · '+status,()=>{current=row;paint();dialog.scrollTop=0},'past104',row.saved?'check':'book')
  }
 }
 function card(row){
  const b=row.book
  if(!b){
   line(box,'strong',row.code+' · '+(row.status==='loading'?t('Haetaan…','Searching…'):t('Tietoja ei löytynyt','Details unavailable')))
   if(row.status==='missing'){
    button104(box,t('Yritä uudelleen','Try again'),()=>{row.status='loading';queue.push(row);paint();pump()})
    button104(box,t('Syötä tiedot käsin','Enter details'),()=>{camera(false);edit({...fresh(),isbn:row.code,format:'print',wish:false})})
   }
   return
  }
  const {owned,wish,states,other}=inspect(row)
  const head=document.createElement('div');head.className='head42';head.innerHTML=tile104(b);box.append(head)
  const info=line(head,'div','')
  line(info,'strong',b.title)
  line(info,'small',[byline(b.author),b.year,b.language].filter(Boolean).join(' · '))
  line(info,'small',row.code)
  for(const state of states)line(box,'div',state).className='state42'
  const series=gaps1042(b,library)||other&&gaps1042(other.b,library)
  if(series)line(box,'p',series)
  if(row.saved)line(box,'strong',row.saved==='own'?t('Lisätty kokoelmaan','Added to library'):t('Lisätty toiveisiin','Added to wishlist'))
  const actions=line(box,'div','');actions.className='tools42'
  if(!owned){
   button104(actions,t('Kokoelmaan','Add to library'),()=>addRow(row,false),'primary','library')
   if(!wish)button104(actions,t('Toiveisiin','Wishlist'),()=>addRow(row,true),'','heart')
  }
  if(writing)for(const btn of actions.children)btn.disabled=true
 }
 async function addRow(row,want){
  if(!live()||writing||saving||!row.book)return
  library=books992().map(index104)
  const {exact,owned,wish}=inspect(row)
  if(owned||want&&wish)return paint()
  const prior=exact.find(y=>y.b.wish)?.b||exact[0]?.b
  const patch=want?{wish:true}:{wish:false,copies:1,holding:'owned'}
  const next=prior?books.map(b=>b===prior?{...b,...patch}:b):[...books,size97({...fresh(),format:'print',...row.book,isbn:row.code,id:Date.now(),room:rooms[0].id,copies:0,holding:'other',...patch})]
  writing=true;paint()
  try{
   if(await save(next,page,rooms,null,false,root)){
    row.saved=want?'wish':'own'
    library=books992().map(index104)
   }
  }finally{writing=false;paint()}
 }
 async function pump(){
  if(busy)return
  busy=true
  try{
   while(queue.length&&live()){
    const row=queue.shift()
    controller=new AbortController()
    try{
     const hits=await find97(row.code,controller.signal,false)
     const exact=hits.filter(b=>photoISBN(b.isbn)===row.code&&b.title)
     if(exact.length)row.book={...exact[0],...merge97(exact[0],exact).patch}
    }catch{}
    row.status=row.book?'found':'missing'
    if(row.book)row.initial=inspect(row).states.join(' · ')
    paint()
   }
  }finally{busy=false}
 }
 function take(raw,manual=false){
  if(!live()||summary||!manual&&!activeScan)return false
  const code=photoISBN(raw)
  if(!code){note.textContent=t('Tarkista ISBN ja tarkistusnumero.','Check ISBN and check digit.');return false}
  if(items.has(code)){
   if(manual){current=items.get(code);note.textContent=t('Jo skannattu','Already scanned');paint()}
   return false
  }
  note.textContent=''
  const book=library.find(x=>x.isbn===code)?.b
  const row={code,book,status:book?'found':'loading'}
  items.set(code,row);current=row
  if(book)row.initial=inspect(row).states.join(' · ')
  else queue.push(row)
  paint();pump();return true
 }
 get('form').onsubmit=e=>{e.preventDefault();if(take(input.value,true)||photoISBN(input.value)){input.value='';input.blur()}}
 root.resume42=()=>{library=books992().map(index104);camera(false);paint();pump()}
 dialog.addEventListener('close',()=>{if(!live())controller?.abort()},{once:true})
 paint();camera(true)
}

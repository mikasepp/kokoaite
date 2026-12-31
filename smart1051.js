// Smart shelves are saved queries, never destinations for a book or a share.
const smartId51=id=>/^@rule-[a-f0-9-]{36}$/.test(id)
function saved51(set=rooms){
 return (Array.isArray(set[0]?.smart1051)?set[0].smart1051:[]).filter(s=>s&&smartId51(s.id)&&typeof s.name==='string'&&Array.isArray(s.rules))
}
function smartOptions51(){
 return options(Object.fromEntries(Object.entries(smartShelves()).map(([k,v])=>[k,esc(v)])),'')
}
function fields51(){
 const yes={yes:t('Kyllä','Yes'),no:t('Ei','No')}
 return {
  state:[t('Lukutila','Reading status'),states()],holding:[t('Omistus','Ownership'),holdingLabels()],
  shelf:[t('Hylly','Shelf'),Object.fromEntries(rooms.map(r=>[r.id,roomName(r)]))],
  wish:[t('Toivelistalla','On wishlist'),yes],favorite:[t('Suosikki','Favourite'),yes],
  title:[t('Nimi','Title'),'text'],author:[t('Kirjailija','Author'),'text'],series:[t('Sarja','Series'),'text'],
  genre:[t('Genre','Genre'),'text'],tags:[t('Tunniste','Tag'),'text'],language:[t('Kieli','Language'),'text'],
  publisher:[t('Kustantaja','Publisher'),'text'],year:[t('Julkaisuvuosi','Publication year'),'number'],
  pages:[t('Sivumäärä','Pages'),'number'],format:[t('Formaatti','Format'),formats()],
  binding:[t('Sidonta','Binding'),{hard:t('Kovakantinen','Hardcover'),soft:t('Pehmeäkantinen','Paperback')}],
  rating:[t('Oma arvosana','My rating'),'number'],ol:[t('Open Library -arvosana','Open Library rating'),'number'],gb:[t('Google Books -arvosana','Google Books rating'),'number'],
  finish:[t('Lukuvuosi','Year read'),'number'],last:[t('Viimeksi luettu','Last read'),'date'],times:[t('Lukukerrat','Times read'),'number'],
  acquired:[t('Hankintapäivä','Acquired'),'date'],added:[t('Lisäyspäivä','Added'),'date'],acquisition:[t('Hankintatapa','Acquisition'),Object.fromEntries(Object.entries(acquisitions985()).filter(([k])=>k))],
  paid:[t('Hankintahinta','Price paid'),'number'],cover:[t('Kansikuva','Cover'),'presence'],back:[t('Selkämyskuva','Spine image'),'presence'],
  isbn:['ISBN','text'],description:[t('Kuvaus','Description'),'text'],incomplete:[t('Tietoja puuttuu','Missing book details'),yes]
 }
}
function ops51(field,type){
 const eq={eq:t('On','Is'),ne:t('Ei ole','Is not')}
 const empty={empty:t('Puuttuu','Missing'),exists:t('Löytyy','Present')}
 if(type==='presence')return empty
 if(type==='text')return {has:t('Sisältää','Contains'),lacks:t('Ei sisällä','Does not contain'),...eq,...empty}
 if(type==='number'||type==='date')return {
  ...(field==='finish'||type==='date'?{thisYear:t('Tänä vuonna','This year')}:{}),
  ...(type==='date'?{recent:t('Viimeiset N päivää','In last N days'),older:t('Yli N päivää sitten','Over N days ago'),yearAgo:t('Yli vuosi sitten','Over a year ago')}:{}),
  ...eq,lt:type==='date'?t('Ennen','Before'):t('Alle','Less than'),le:type==='date'?t('Viimeistään','On or before'):t('Enintään','At most'),gt:type==='date'?t('Jälkeen','After'):t('Yli','More than'),ge:type==='date'?t('Aikaisintaan','On or after'):t('Vähintään','At least'),range:t('Välillä','Between'),...empty}
 return field==='shelf'?{eq:t('Kuuluu hyllyyn','On shelf'),ne:t('Ei kuulu hyllyyn','Not on shelf')}:eq
}
const noValue51=op=>['thisYear','yearAgo','empty','exists'].includes(op)
const rule51=(field,op='eq',value='')=>({field,op,value:String(value),end:''})
function templates51(){
 const unread=()=>rule51('state','eq','unread'),owned=()=>rule51('holding','eq','owned')
 return [
  [t('Lukupino','Reading pile'),owned(),unread()],
  [t('Nopeat lukuelämykset','Quick reads'),unread(),rule51('pages','lt',250)],
  [t('Tiiliskivet','Long books'),rule51('pages','gt',700)],
  [t('Viiden tähden kirjat','Five-star books'),rule51('rating','eq',5)],
  [t('Unohdetut kirjat','Forgotten books'),owned(),unread(),rule51('acquired','yearAgo')],
  [t('Tänä vuonna luetut','Read this year'),rule51('finish','thisYear')],
  [t('Uusimmat hankinnat','Recent acquisitions'),rule51('acquired','recent',30)],
  [t('Keskeneräiset','In progress'),rule51('state','eq','reading')],
  [t('Puuttuvat kansikuvat','Missing covers'),rule51('cover','empty')],
  [t('Puuttuvat selkämykset','Missing spine images'),rule51('back','empty')],
  [t('Täydennettävät tiedot','Incomplete details'),rule51('incomplete','eq','yes')],
  [t('Kirjastolainat','Library loans'),rule51('acquisition','eq','library'),rule51('holding','eq','borrowed')]
 ]
}
// Reuse the private per-browser rating cache. No requests to book services.
const ratings51=new WeakMap(),loads51=new WeakMap()
const usesScores51=s=>s.rules.some(r=>r.field==='ol'||r.field==='gb')
function cached51(){
 const base=books,owner=uid
 if(loads51.has(base))return loads51.get(base)
 const job=(async()=>{
  const keys=new Set(Object.keys(localStorage).filter(k=>k.startsWith('scores103:')))
  if(!keys.size)return
  const groups=new Map()
  for(const b of books992()){
   const key=workKey(b)
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(b)
  }
  const pool=books992().filter(b=>!ratings51.has(b))
  for(let i=0;i<pool.length;i+=40){
   if(base!==books||owner!==uid)return
   await Promise.all(pool.slice(i,i+40).map(async b=>{
    const links=groups.get(workKey(b)).filter(x=>!x.part||!b.part||String(x.part)===String(b.part))
    const key='scores103:'+await hash103(JSON.stringify(['v32',owner,workKey(b),b.part,b.originalYear,links.map(x=>[x.title,x.originalTitle,x.isbn,x.work])]))
    if(keys.has(key)&&!ratings51.has(b))try{const cached=JSON.parse(localStorage[key])
     if(cached?.gb){delete cached.gb;localStorage[key]=JSON.stringify(cached)}
     if(cached?.ol&&Date.now()<(cached.ol.until||cached.ol.at+604800000))ratings51.set(b,cached)}catch{}
   }))
  }
 })().catch(()=>{})
 loads51.set(base,job)
 return job
}
function values51(b,k){
 const yes=v=>v?'yes':'no'
 const ends=()=>logs(b).map(x=>x.end).filter(Boolean)
 switch(k){
 case 'state':return stateOf(b)
 case 'holding':return holdingOf(b)
 case 'wish':return yes(b.wish)
 case 'favorite':return yes(b.favorite1031)
 case 'incomplete':return yes(missingFields988(b).length)
 case 'format':return b.format||'print'
 case 'rating':return +b.rating>0?b.rating:null
 case 'pages':return +b.pages>0?b.pages:null
 case 'ol':case 'gb':{const item=ratings51.get(b)?.[k],v=item?.avg;if(item?.until!=null&&item.until<=Date.now())return null;return v>0&&v<=5?v:null}
 case 'cover':return needsCover(b)?null:true
 case 'back':return b.back||b.backPath||b.backUrl
 case 'isbn':return [b.isbn,b.isbn10]
 case 'title':return [b.title,b.originalTitle]
 case 'author':return [b.author,byline(b.author)]
 case 'finish':return ends().map(x=>x.slice(0,4))
 case 'last':return ends().sort().pop()
 case 'times':return logs(b).length
 default:return b[k]
 }
}
function compile51(s,defs=fields51(),now=today()){
 const previous=new Date(now+'T00:00:00Z')
 const month=previous.getUTCMonth()
 previous.setUTCFullYear(previous.getUTCFullYear()-1)
 if(month!==previous.getUTCMonth())previous.setUTCDate(0)
 const before=previous.toISOString().slice(0,10)
 if(!s.rules.length)return ()=>false
 const checks=s.rules.map(r=>{
  const k=r.field,op=r.op,type=defs[k]?.[1]
  if(!type||!Object.hasOwn(ops51(k,type),op))return ()=>false
  if(k==='shelf'){
   if(!Object.hasOwn(type,r.value))return ()=>false
   return b=>!!onShelf(b,r.value)===(op==='eq')
  }
  const normal=v=>type==='number'?Number(v):type==='date'?String(v).slice(0,10):type!=='text'?v:k==='language'?langCode(v):k==='isbn'?String(v).replace(/[-\s]/g,'').toUpperCase():norm104(v)
  const a=normal(r.value),z=normal(r.end)
  const compare=v=>{
   const n=normal(v)
   if(type==='number'&&!Number.isFinite(n))return false
   if(op==='thisYear')return String(n).slice(0,4)===now.slice(0,4)&&(type!=='date'||n<=now)
   if(op==='yearAgo')return n<before
   if(op==='recent'||op==='older'){
    const days=(Date.parse(now)-Date.parse(n))/86400000
    return op==='recent'?days>=0&&days<Number(a):days>Number(a)
   }
   if(op==='has'||op==='lacks')return n.includes(a)
   if(op==='range')return n>=a&&n<=z
   if(op==='gt')return n>a
   if(op==='ge')return n>=a
   if(op==='lt')return n<a
   if(op==='le')return n<=a
   return n===a
  }
  return b=>{
   const raw=values51(b,k),vals=(Array.isArray(raw)?raw:[raw]).filter(v=>v!=null&&String(v).trim()!=='')
   if(op==='empty')return !vals.length
   if(!vals.length)return false
   if(op==='exists')return true
   if(k==='paid'&&(b.paidCurrency||'EUR')!==r.currency)return false
   const match=vals.some(compare)
   return op==='ne'||op==='lacks'?!match:match
  }
 })
 return b=>!b.nook&&!b.decor&&!b.decoration&&(s.mode==='any'?checks.some(fn=>fn(b)):checks.every(fn=>fn(b)))
}
let compiled51,compiledDate51,compiledRooms51
function onSmart51(b,id){
 const day=today()
 if(rooms!==compiledRooms51||compiledDate51!==day){
  compiledDate51=day;compiledRooms51=rooms
  const defs=fields51()
  compiled51=new Map(saved51().map(s=>[s.id,compile51(s,defs,day)]))
 }
 return !!compiled51.get(id)?.(b)
}
function smartEditor51(id){
 const existing=saved51().find(s=>s.id===id),defs=fields51(),templates=templates51(),base=rooms,owner=uid
 if(id&&!existing)return
 const draft=existing?JSON.parse(JSON.stringify(existing)):{name:'',mode:'all',rules:[rule51('state','eq','unread')]}
 modal(existing?t('Muokkaa älyhyllyä','Edit smart shelf'):t('Uusi älyhylly','New smart shelf'),
 '<form id="smart51"><label>'+t('Hyllyn nimi','Shelf name')+'<input name="sname" maxlength="45" required></label><div class="fields51"></div><button type="button" class="wide" id="add51">'+t('Lisää ehto','Add rule')+'</button><p class="hint51"></p><div class="preview51"></div><div class="save51"><output role="status"></output><button type="submit" class="primary">'+t('Tallenna','Save')+'</button></div></form>')
 const form=$('#smart51'),name=form.elements.sname,rows=form.querySelector('.fields51'),hint=form.querySelector('.hint51'),preview=form.querySelector('.preview51'),count=form.querySelector('output'),submit=form.querySelector('button.primary')
 const live=()=>form.isConnected&&dialog.open&&owner===uid&&base===rooms
 name.value=draft.name
 function select(label,values,value,change){
  const el=document.createElement('select')
  el.setAttribute('aria-label',label)
  for(const [key,text] of Object.entries(values))el.add(new Option(text,key))
  el.value=value
  el.onchange=()=>{dirty985=true;change(el.value)}
  return el
 }
 const mode=select(t('Ehtojen yhdistäminen','Match rules'),{all:t('Kaikki ehdot (JA)','All rules (AND)'),any:t('Jokin ehdoista (TAI)','Any rule (OR)')},draft.mode,value=>{draft.mode=value;refresh()})
 mode.id='mode51';rows.before(mode)
 if(!existing){
  const choices={'':t('Aloita ilman pohjaa','Start from scratch')}
  templates.forEach(([label],i)=>choices['t'+i]=label)
  const presets=select(t('Valmis pohja','Template'),choices,'',value=>{
   const [label,...rules]=value?templates[+value.slice(1)]:['',rule51('state','eq','unread')]
   if(!name.value||templates.some(([n])=>n===name.value))name.value=label
   draft.rules=rules.map(r=>({...r}));mode.value=draft.mode='all';render()
  })
  presets.id='preset51';form.prepend(presets)
 }else{
  const del=button104(form,t('Poista älyhylly','Delete smart shelf'),async()=>{
   if(!await confirm101(t('Poistetaanko älyhylly? Kirjat säilyvät.','Delete smart shelf? Books will be kept.'))||!live())return
   const first=rooms[0],p=first.shelves105||{},without=ids=>(ids||[]).filter(k=>k!==id)
   const next={...first,smart1051:saved51().filter(s=>s.id!==id),orders:orders().filter(o=>o.scope!==id),hiddenShelves:without(hiddenShelves()),shelves105:{pins:without(p.pins),order:without(p.order)}}
   if(await save(books,'home',[next,...rooms.slice(1)]))selectRoom(room===id?'':room)
  },'wide danger')
  del.id='delete51'
 }
 function resetRule(r){
  const type=defs[r.field][1]
  r.op=Object.keys(ops51(r.field,type))[0]
  r.value=typeof type==='object'?Object.keys(type)[0]:''
  r.end=''
  if(r.field==='paid')r.currency=cur11()
 }
 function render(){
  rows.replaceChildren()
  draft.rules.forEach((r,i)=>{
   const row=document.createElement('fieldset'),head=document.createElement('legend')
   head.textContent=t('Ehto ','Rule ')+(i+1)
   row.append(head)
   const type=defs[r.field][1]
   const field=select(t('Tieto','Field'),Object.fromEntries(Object.entries(defs).map(([k,v])=>[k,v[0]])),r.field,k=>{r.field=k;resetRule(r);render()})
   field.className='field51'
   row.append(field)
   const del=button104(row,t('Poista ehto ','Remove rule ')+(i+1),()=>{draft.rules.splice(i,1);render()},'icon51')
   del.innerHTML=svg104('close');del.disabled=draft.rules.length===1
   const op=select(t('Vertailu','Operator'),ops51(r.field,type),r.op,v=>{r.op=v;if(['older','recent'].includes(v)||type==='date')r.value='';render()})
   op.className='op51';row.append(op)
   function input(prop){
    const relative=['older','recent'].includes(r.op)
    const label=prop==='end'?t('Yläraja','Upper bound'):relative?t('Päivien määrä','Number of days'):t('Arvo','Value')
    let el
    if(typeof type==='object'){
     const choices={...type}
     if(!Object.hasOwn(choices,r[prop]))choices['']=t('Valitse hylly','Select shelf')
     el=select(label,choices,r[prop],v=>{r[prop]=v;refresh()})
    }else{
     el=document.createElement('input')
     el.type=relative?'number':type
     if(el.type==='number'){
      const score=['rating','ol','gb'].includes(r.field)
      el.step=score||r.field==='paid'?'0.01':'1';el.min=relative?'1':'0'
      if(score)el.max='5'
     }
     el.setAttribute('aria-label',label)
     el.placeholder=r.field==='language'?t('esim. suomi','e.g. English'):label
     el.value=r[prop]||'';el.maxLength=180
     el.oninput=()=>{r[prop]=el.value;refresh()}
    }
    el.className='value51';el.required=true;row.append(el)
   }
   if(!noValue51(r.op)){
    input('value')
    if(r.op==='range')input('end')
    if(r.field==='paid')row.append(select(t('Valuutta','Currency'),Object.fromEntries(currencies11.map(c=>[c,c])),r.currency,v=>{r.currency=v;refresh()}))
   }
   rows.append(row)
  })
  refresh()
 }
 let limit=5,loading=false,loaded=false
 function refresh(){
  if(!live())return
  const remote=usesScores51(draft)
  if(remote&&!loaded&&!loading){
   loading=true
   cached51().then(()=>{loading=false;loaded=true;refresh()})
  }
  hint.textContent=remote?t('Vain tässä selaimessa jo saatavilla olevat arvosanat. Hylly ei tee verkkohakuja.','Only ratings cached in this browser. No network lookups.'):t('Kirjat päivittyvät automaattisesti. Päähyllyt eivät muutu.','Membership updates automatically. Primary shelves stay unchanged.')
  preview.replaceChildren()
  const invalid=rows.querySelector(':invalid')||draft.rules.some(r=>!noValue51(r.op)&&!String(r.value).trim())
  const reversed=draft.rules.some(r=>r.op==='range'&&(defs[r.field][1]==='date'?r.end<r.value:+r.end<+r.value))
  submit.disabled=!!invalid||reversed||remote&&loading
  if(submit.disabled){count.textContent=invalid?t('Täydennä ehdot','Complete the rules'):reversed?t('Tarkista rajat','Check the range'):t('Lasketaan…','Counting…');return}
  const items=books992().filter(compile51(draft,defs))
  count.textContent=items.length+(items.length===1?t(' kirja',' book'):t(' kirjaa',' books'))
  const title=document.createElement('strong');title.textContent=t('Esikatselu','Preview');preview.append(title)
  if(!items.length)preview.append(document.createElement('br'),t('Ei osumia vielä. Hyllyn voi silti tallentaa.','No matches yet. You can still save this shelf.'))
  for(const b of items.slice(0,limit)){
   const tile=document.createElement('div')
   tile.innerHTML=tile104(b)+'<span>'+esc(b.title)+'<small>'+esc(byline(b.author))+'</small></span>'
   preview.append(tile)
  }
  if(items.length>limit)button104(preview,t('Näytä lisää','Show more'),()=>{limit+=20;refresh()},'wide')
 }
 $('#add51').onclick=()=>{dirty985=true;draft.rules.push(rule51('genre','has'));render();rows.lastChild.querySelector('select').focus()}
 form.onsubmit=async e=>{
  e.preventDefault()
  const title=name.value.trim()
  if(!live()||saving||submit.disabled)return
  if(!norm103(title)||shelfList105().some(x=>x.id!==id&&norm103(x.label)===norm103(title)))return notice101(t('Valitse hyllylle yksilöllinen nimi.','Choose a unique shelf name.'))
  const key=id||'@rule-'+crypto.randomUUID()
  const shelf={id:key,name:title,mode:draft.mode,rules:draft.rules.map(r=>({
   field:r.field,op:r.op,value:noValue51(r.op)?'':r.value.trim(),end:r.op==='range'?r.end:'',
   ...(r.field==='paid'?{currency:r.currency}:{})
  }))}
  const smart1051=existing?saved51().map(s=>s.id===id?shelf:s):[...saved51(),shelf]
  submit.disabled=true
  try{
   if(await save(books,'home',[{...rooms[0],smart1051},...rooms.slice(1)]))selectRoom(hiddenShelves().includes(key)?'':key)
  }finally{submit.disabled=false}
 }
 render()
}
function restoreSmart51(set,ids){
 const defs=fields51()
 return saved51(set).map(s=>{
  const id='@rule-'+crypto.randomUUID()
  ids.set(s.id,id)
  const rules=s.rules.map(raw=>{
   if(!raw||!Object.hasOwn(defs,raw.field)||!Object.hasOwn(ops51(raw.field,defs[raw.field][1]),raw.op))throw Error('Invalid smart rule')
   const r=rule51(raw.field,raw.op,String(raw.value??'').slice(0,180))
   r.end=String(raw.end??'').slice(0,180)
   if(r.field==='paid')r.currency=currencies11.includes(raw.currency)?raw.currency:'EUR'
   if(r.field==='shelf')r.value=ids.get(r.value)||''
   return r
  })
  return {id,name:s.name.slice(0,35)+t(' · kopio',' · copy'),mode:s.mode==='any'?'any':'all',rules}
 })
}
function updateScores51(){
 if(!saved51().some(usesScores51)||loads51.has(books))return
 const base=books
 cached51().then(()=>{
  if(base!==books||!document.body.classList.contains('library'))return
  if(smartId51(room)&&page==='home'&&!arranging)racks()
  $('#s105')?.refresh51?.()
 })
}

// Plan in memory. Only the final confirmed snapshot goes through save().
function grImport(){return import118.open()}
const import118=(()=>{
const norm=s=>String(s||'').normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ')
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x)
const same=(a,b)=>stable(a)===stable(b)
const titleKey=b=>[b.title,b.author].map(x=>norm(x).replace(/[^\p{L}\p{N}]+/gu,'')).join('|')
const idKey=x=>String(x||'')
const unique=a=>[...new Set(a)]
function valid(v){
 const s=grIsbn(v)
 if(!s)return ''
 return [...s].reduce((n,c,i)=>n+(c==='X'?10:+c)*(s.length===10?10-i:i%2?3:1),0)%(s.length===10?11:10)?'':s
}
function analyze(rows,library){
 const ids=new Map(),codes=new Map(),names=new Map(),seen=new Set(),pairs=new Map()
 function put(map,key,b){if(!key)return;if(!map.has(key))map.set(key,[]);map.get(key).push(b)}
 for(const b of library){
  if(b.nook||b.decor||b.decoration)continue
  put(ids,idKey(b.grId),b);put(codes,isbnKey(valid(b.isbn)),b);put(names,titleKey(b),b)
 }
 const list=rows.map((g,i)=>{
  const raw=grBook(g),b=grNormalize(raw),alt=grStars(b)
  const a=valid(g.ISBN),c=valid(g.ISBN13),code=isbnKey(c||a)
  const bad=!!(a&&c&&isbnKey(a)!==c)||['ISBN','ISBN13'].some(k=>!valid(g[k])&&String(g[k]||'').replace(/[="\s-]/g,''))
  const n=Number(g['Read Count']||0),odd=!Number.isSafeInteger(n)||n<0||n>1000||b.read!==(n>0)
  const dates=['Date Added','Date Read'].some(k=>g[k]&&!grDate(g[k]))
  const matches=unique([...(ids.get(b.grId)||[]),...(codes.get(code)||[])])
  const similar=names.get(titleKey(b))||[]
  const old=matches[0],duplicate=seen.has(b.grId)||!!code&&seen.has('i'+code)
  const conflict=matches.length>1||old&&((old.grId&&old.grId!==b.grId)||(code&&old.isbn&&isbnKey(old.isbn)!==code)||old.format&&old.format!=='unknown'&&b.format!=='unknown'&&old.format!==b.format)
  const key=titleKey(b)
  pairs.set(key,(pairs.get(key)||0)+1)
  seen.add(b.grId);if(code)seen.add('i'+code)
  return {i,g,b,alt,a,c,bad,odd,dates,n,duplicate,conflict,old,key,similar,matches,labels:grNames(g),custom:!['read','currently-reading','to-read','dnf','did-not-finish'].includes(g['Exclusive Shelf']),chosen:new Set(),action:duplicate||conflict||!old&&similar.length?'skip':old?'fill':'add'}
 })
 for(const x of list)x.pair=pairs.get(x.key)>1
 return list
}
function convert(x,o){
 const {g,b,alt,a,c,labels,n}=x
 const source={Title:g.Title,author:g.Author,contributors:g['Additional Authors'],publisher:g.Publisher,year:g['Year Published'],originalYear:g['Original Publication Year'],sort:g['Author l-f'],binding:g.Binding,pages:g['Number of Pages'],isbn:g.ISBN,isbn13:g.ISBN13,added:g['Date Added']}
 const y={...b,grStarsChecked:true,grTagsChecked:true,grSource:source,notes:o.notes?b.notes:'',tags:[],shelfIds:[],isbn:x.bad?(x.pick==='a'?a:x.pick==='c'?c:''):c||a}
 if(!y.isbn||isbnKey(a)!==isbnKey(y.isbn))delete y.isbn10
 if(o.average&&+g['Average Rating']>0&&+g['Average Rating']<=5)source.average=g['Average Rating']
 if(o.rating)source.rating=g['My Rating']
 y.rating=o.rating?(o.precise&&o.review?alt.rating:b.rating):0
 if(o.review){source.review=g['My Review'];source.spoiler=g.Spoiler}
 y.review=o.review?(o.precise&&o.rating&&o.hide?alt.review:b.review):''
 if(!o.review)delete y.spoiler
 if(o.history){
  Object.assign(source,{count:g['Read Count'],date:g['Date Read'],state:g['Exclusive Shelf']})
  const count=Number.isInteger(n)&&n>0&&n<=1000&&(b.read||(x.completed??o.completed))?n:b.read?1:0
  y.sessions=Array.from({length:count},()=>({start:'',end:''}))
  if(count)y.sessions[count-1].end=grDate(g['Date Read'])
  if(x.state){y.status=x.state;y.read=x.state==='read';y.wish=x.state==='wish';if(y.wish)y.status='unread'}
 }else Object.assign(y,{read:false,wish:false,status:'unread',sessions:[]})
 if(o.ownership)source.copies=g['Owned Copies']
 y.copies=o.ownership==='all'?Math.max(1,b.copies):o.ownership==='file'&&Number.isSafeInteger(b.copies)?b.copies:0
 y.acquisition=''
 for(const name of labels){
  const m=o.map.get(name)
  if(!m||m.mode==='skip')continue
  if(m.mode==='owned')y.copies=Math.max(y.copies,1)
  if(m.mode==='library')y.acquisition='library'
  if(m.mode==='fav')y.favorite1031=true
  if(m.mode==='paused'&&o.history){y.read=y.wish=false;y.status='paused'}
  if(o.tags&&m.mode!=='shelf')y.tags.push(m.name)
  if(o.shelves&&['both','shelf'].includes(m.mode))y.shelfIds.push(m.id)
 }
 if(y.copies)y.wish=false
 if(!o.ownership)delete source.copies
 if(o.legacy){
  y.acquired=grDate(g['Original Purchase Date']);source.purchase=g['Original Purchase Date']
  for(const k of ['Original Purchase Location','Condition','Condition Description','BCID'])if(g[k])source[k]=g[k]
 }
 if(o.people)for(const k of ['Recommended For','Recommended By'])if(g[k])source[k]=g[k]
 if(!o.tags&&!o.shelves)delete y.shelfPositions
 else {source.labels=labels;source.positions=g['Bookshelves with positions']}
 y.room=y.copies?'gr-owned':'gr-history'
 return y
}
function field(k){
 const names={title:'Nimi',author:'Kirjailija',part:'Osa',series:'Sarja',publisher:'Kustantaja',year:'Julkaisuvuosi',originalYear:'Alkuperäinen vuosi',pages:'Sivuja',binding:'Sidosasu',format:'Formaatti',edition:'Painos',contributors:'Muut tekijät',language:'Kieli',originalLanguage:'Alkuperäinen kieli',work:'Teos',added:'Lisätty',acquired:'Hankittu',acquisition:'Hankintatapa',rating:'Oma arvosana',review:'Arvostelu',notes:'Muistiinpanot',copies:'Kappaleita',favorite1031:'Suosikki',status:'Lukutila',sessions:'Lukukerrat',tags:'Tunnisteet',shelfIds:'Hyllyt',source:'Alkuperäiset tiedot',sort:'Lajittelunimi',average:'Goodreads-keskiarvo',count:'Lukukertoja',state:'Lähdetila',date:'Lukupäivä',labels:'Hyllyt',positions:'Järjestys',spoiler:'Juonipaljastus'}
 return t(names[k]||k,({favorite1031:'Favourite',shelfIds:'Shelves',source:'Source data'})[k]||k)
}
const keys='title author series part isbn isbn10 publisher year originalYear pages binding format edition contributors language originalLanguage work added acquired acquisition rating review notes copies favorite1031'.split(' ')
function plan(x,o){
 const y=convert(x,o),old=x.old,diff=[]
 if(!old||x.action==='add')return {y,diff,kind:x.action==='add'?'add':'skip'}
 const out={...old},auto=x.action==='fill'&&o.fill
 const prior=old.grSource||{}
 function offer(k,value,current,empty,patch){
  if(same(value,current)||value==null||value==='')return
  const use=x.chosen.has(k)||auto&&empty&&!x.reject?.has(k)
  diff.push({k,value,current,use})
  if(use)Object.assign(out,patch)
 }
 for(const k of keys){
  if(k==='copies'&&x.extra){offer('copies',copiesOf(old)+1,copiesOf(old),true,{copies:copiesOf(old)+1,wish:false});continue}
  if(k==='isbn'&&x.bad&&!x.pick||!y[k]||k==='format'&&y[k]==='unknown'||k==='isbn10'&&isbnKey(y[k])!==isbnKey(out.isbn))continue
  const empty=x.matches.length===1&&old===x.matches[0]&&!old[k]&&!x.conflict&&!x.bad&&!['copies','favorite1031'].includes(k)&&!(old.grSource&&prior[k]!==undefined)
  offer(k,y[k],old[k],empty,k==='review'?{review:y.review,spoiler:!!y.spoiler}:k==='copies'?{copies:y.copies,wish:false}:k==='isbn'?{isbn:y.isbn,isbn10:y.isbn10||''}:{[k]:y[k]})
 }
 if(o.history){
  offer('status',grStatus(y),grStatus(old),false,{status:y.status,wish:y.wish&&!copiesOf(out),read:y.read})
  const sessions=logs(old).map(s=>({...s}))
  while(sessions.length<y.sessions.length)sessions.push({start:'',end:''})
  const end=y.sessions.at(-1)?.end
  if(end&&!sessions.some(s=>s.end===end)){
   const blank=sessions.slice().reverse().find(s=>!s.end&&!s.start)
   if(blank)blank.end=end
   else sessions.push({start:'',end})
  }
  if(!same(sessions,logs(old)))offer('sessions',sessions,logs(old),false,{sessions})
 }
 for(const k of ['tags','shelfIds']){
  const v=unique([...(old[k]||[]),...y[k]])
  if(v.length)offer(k,v,old[k]||[],false,{[k]:v})
 }
 const src={...prior,...Object.fromEntries(Object.entries(y.grSource).filter(([k,v])=>v!==undefined&&v!==''))}
 if(old.grId===y.grId||!old.grId)offer('source',stable(src),stable(prior),false,{grId:y.grId,grSource:src,grTagsChecked:true,grStarsChecked:true,shelfPositions:{...old.shelfPositions,...y.shelfPositions}})
 if(!old.grId&&diff.some(d=>d.use))Object.assign(out,{grId:y.grId,grTagsChecked:true,grStarsChecked:true})
 if(out.grId===y.grId&&diff.some(d=>d.use&&['rating','review'].includes(d.k))){
  const info={...out.grSource}
  if(o.rating&&diff.some(d=>d.use&&d.k==='rating'))info.rating=sourceValue('rating')
  if(o.review&&diff.some(d=>d.use&&d.k==='review')){info.review=sourceValue('review');info.spoiler=sourceValue('spoiler')}
  out.grSource=info
 }
 function sourceValue(k){return y.grSource[k]??prior[k]}
 return {y:out,diff,kind:x.action==='skip'?'skip':diff.some(d=>d.use)?'update':diff.length?'check':'same'}
}
const labels=()=>({add:t('Uudet','New'),update:t('Päivitettävät','Updates'),skip:t('Ohitetut','Skipped'),same:t('Ennallaan','Unchanged'),check:t('Valittavat erot','Review differences')})
const btn=(id,label,primary=false)=>'<button type="button" class="'+(primary?'primary wide':'')+'" id="'+id+'">'+esc(label)+'</button>'
const opts=(a,v)=>a.map(([k,l])=>'<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(l)+'</option>').join('')
const check=(k,l,v)=>'<label><input type="checkbox" data-flag="'+k+'" '+(v?'checked':'')+'>'+esc(l)+'</label>'
function report(batch){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(batch,null,2)],{type:'application/json'}))
 a.download='Goodreads-'+batch.date.slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function history(root,owner){
 for(const h of rooms[0].imports118||[]){
  const el=document.createElement('div')
  el.innerHTML='<p>'+esc(new Date(h.date).toLocaleString())+' · +'+Number(h.add)+' · '+t('päivitetty','updated')+' '+Number(h.update)+'</p>'+btn('report118',t('Raportti','Report'))+(h.undone?t(' Kumottu',' Undone'):uid&&protectedShelf?btn('undo118',t('Kumoa','Undo')):'')
  root.append(el);el.querySelector('#report118').onclick=()=>report(h)
  const undo=el.querySelector('#undo118')
  if(undo)undo.onclick=async()=>{
   if(!confirm(t('Kumotaanko tämän tuonnin muuttumattomat lisäykset ja päivitykset? Myöhemmin muokatut jäävät ennalleen.','Undo unchanged additions and updates from this import? Later edits will be kept.')))return
   if(uid!==owner||saving)return
   undo.disabled=true
   try{
    const {data,error}=await db.rpc('ko_undo118',{p_rev:version,p_batch:h.id,p_after:h.rev})
    if(error||!data)throw Error()
    alert(t('Palautettuja muutoksia: ','Changes undone: ')+data.changed+' · '+t('Säilytettyjä: ','Kept: ')+data.kept)
    location.reload()
   }catch{undo.disabled=false;notice101(t('Kumoaminen ei onnistunut. Tarkista yhteys, päivitä kirjasto ja tarkista 30 päivän määräaika.','Undo failed. Check connection, reload and check the 30-day window.'))}
  }
 }
}
function open(){
 const owner=uid,original=books,rev=version,sets=rooms
 modal(t('Tuo Goodreadsista','Import Goodreads'),'<section id="gr118"><div id="intro118"><p>'+t('Valitse Goodreadsissa Export Library ja lataa CSV. Tiedosto luetaan tällä laitteella.','Choose Export Library in Goodreads and download the CSV. This device reads the file.')+'</p><a href="https://www.goodreads.com/review/import" target="_blank" rel="noopener noreferrer">Goodreads · Import and Export</a><label>CSV · UTF-8 · 15 MB<input id="grFile" type="file" accept=".csv,text/csv"></label><details><summary>'+t('Tuontihistoria ja kumoaminen','Import history and undo')+'</summary><p>'+t('Palveluun tallennetut tuonnit voi kumota 30 päivän ajan. Muokatut kirjat säilyvät.','Saved account imports can be undone for 30 days. Edited books are retained.')+'</p><div id="past118"></div></details></div><div id="out118"></div></section>')
 const root=$('#gr118'),file=$('#grFile'),out=$('#out118'),intro=$('#intro118')
 history($('#past118'),owner)
 const current=()=>root.isConnected&&dialog.open&&owner===uid&&original===books&&version===rev&&rooms===sets
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return
  file.disabled=true;out.textContent=t('Luetaan…','Reading…')
  const errors=[]
  let rows,list
  try{
   if(f.size>15000000)throw Error()
   rows=grParse(new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer()),errors)
   if(!rows.length)throw Error()
   list=analyze(rows,original)
   const pastIds=new Set((sets[0].imports118||[]).flatMap(h=>h.undone?[]:h.rows.filter(r=>['add','update'].includes(r[2])).map(r=>r[1])))
   for(const x of list)if(!x.old&&pastIds.has(x.b.grId)){x.action='skip';x.removed=true}
  }catch{file.disabled=false;out.textContent=t('Tarkista CSV-rakenne, UTF-8 ja tiedoston koko.','Check CSV structure, UTF-8 and file size.');return}
  if(!current())return
  intro.hidden=true
  const o={map:new Map(),history:true,ownership:'file',rating:true,review:true,average:true,precise:true,hide:true,tags:true,shelves:true,fill:false,notes:false,completed:false}
  const count=fn=>list.filter(fn).length
  const flags={history:t('Lukutilat ja historia','Reading status and history'),rating:t('Omat tähdet','My ratings'),review:t('Arvostelut yksityisinä','Private reviews'),average:t('Goodreads-keskiarvot','Goodreads averages'),tags:t('Tunnisteet','Tags'),shelves:t('Hyllyt','Shelves'),fill:t('Täydennä puuttuvat perustiedot varmoille osumille','Fill missing fields for confident matches')}
  if(rows.some(g=>['Original Purchase Location','Original Purchase Date','Condition','Condition Description','BCID'].some(k=>g[k])))flags.legacy=t('Hankinta- ja kuntotiedot','Purchase and condition details')
  if(rows.some(g=>g['Recommended For']||g['Recommended By']))flags.people=t('Yksityiset suosittelutiedot','Private recommendations')
  if(count(x=>x.b.notes))flags.notes=t('Yksityiset muistiinpanot myös omaan vientiin ja varmuuskopioon','Private notes, also in personal export and backup')
  if(count(x=>x.alt.rating!==x.b.rating)){
   flags.precise=t('Käytä arvostelun tarkempaa arvosanaa','Use precise rating from review')
   flags.hide=t('Piilota pelkät numerot arvostelusta','Hide rating-only reviews')
  }
  flags.completed=t('Laske myös muiden kuin luettujen ilmoitetut lukukerrat valmistuneiksi','Count reported reads even for unfinished titles')
  if(!rows.some(g=>g['Average Rating']))delete flags.average
  const past=sets[0].grPrefs118||[]
  for(const name of unique(list.flatMap(x=>x.labels))){
   const prev=past.find(p=>p.key===name),target=sets.find(r=>r.id===prev?.id)||sets.find(r=>norm(r.name)===norm(name.replaceAll('-',' ')))
   const pretty=name[0].toUpperCase()+name.slice(1).replaceAll('-',' ')
   o.map.set(name,{key:name,id:target?.id||crypto.randomUUID(),name:target?.name||prev?.name||pretty,mode:prev?.mode||'both',exists:!!target})
  }
  let scope='',shelf='',year='',filter='',q='',offset=0,onlyOwned=false
  const types=unique(rows.map(g=>g['Exclusive Shelf']))
  const eligible=x=>(!scope||x.g['Exclusive Shelf']===scope)&&(!onlyOwned||x.b.copies>0)&&(!shelf||x.labels.includes(shelf))&&(!year||x.g['Date Read']?.startsWith(year))
  const warn=x=>x.removed||x.bad||x.conflict||x.duplicate||x.odd||x.dates||x.custom||x.similar.length||x.pair
  function screen(html){out.innerHTML=html;dialog.scrollTop=0}
  const formatsCount=['print','ebook','audio','unknown'].map(k=>formats()[k]+' '+count(x=>x.b.format===k)).join(' · ')
  function setup(){
   screen('<h3>1 / 3 · '+rows.length+' '+t('kirjaa','books')+'</h3><p>'+esc(formatsCount)+'</p><p>'+types.map(k=>esc(k)+' '+count(x=>x.g['Exclusive Shelf']===k)).join(' · ')+'</p><p>'+t('Omistettuja','Owned')+' '+count(x=>x.b.copies)+' · '+t('Ilman ISBN:ää','No ISBN')+' '+count(x=>!x.a&&!x.c)+' · '+t('Lukupäiviä','Dated reads')+' '+count(x=>grDate(x.g['Date Read']))+' · '+t('Omia arvioita','My ratings')+' '+count(x=>x.b.rating)+' · '+t('Tarkempia arvioita','Precise ratings')+' '+count(x=>x.alt.rating!==x.b.rating)+' · '+t('Lukukertapoikkeamia','Read count alerts')+' '+count(x=>x.odd)+' · '+t('ISBN-varoituksia','ISBN alerts')+' '+count(x=>x.bad)+'</p>'+
   (errors.length?'<p role="alert">'+t('Ohitetaan virheelliset tietueet','Invalid records skipped')+' '+errors.join(', ')+'</p>':'')+
   '<select id="scope118">'+opts([['',t('Kaikki lukutilat','All statuses')],...types.map(k=>[k,k])],scope)+'</select>'+check('onlyOwned',t('Vain omistetut','Owned only'),onlyOwned)+
   '<select id="shelf118">'+opts([['',t('Kaikki hyllyt','All shelves')],...[...o.map.keys()].map(k=>[k,k])],shelf)+'</select><input id="year118" inputmode="numeric" maxlength="4" placeholder="'+t('Lukuvuosi','Year read')+'" value="'+esc(year)+'">'+
   '<label>'+t('Omistus','Ownership')+'<select id="own118">'+opts([['file',t('Tiedostosta','From file')],['all',t('Kaikki omistettuja','All owned')],['',t('Älä tuo','Do not import')]],o.ownership)+'</select></label>'+
   Object.entries(flags).map(([k,l])=>check(k,l,o[k])).join('')+
   '<p>'+t('Päiväämättömät lukukerrat eivät kerrytä vuositavoitteita. Alkuperäiset valitut tiedot säilyvät yksityisinä.','Undated reads do not count toward annual goals. Selected source data stays private.')+'</p>'+
   '<details><summary>'+t('Hyllyt ja tunnisteet','Shelves and tags')+' · '+o.map.size+'</summary><div id="maps118"></div></details>'+btn('next118',t('Tarkista kirjat','Review books'),true)+btn('reset118',t('Vaihda tiedosto','Change file')))
   for(const [name,m] of o.map){
    const row=document.createElement('div')
    row.innerHTML='<strong>'+esc(name)+' · '+count(x=>x.labels.includes(name))+'</strong><select>'+opts([['both',t('Hylly ja tunniste','Shelf and tag')],['tag',t('Vain tunniste','Tag only')],['shelf',t('Vain hylly','Shelf only')],['fav',t('Suosikki ja tunniste','Favourite and tag')],['owned',t('Omistettu','Owned')],['library',t('Kirjasto','Library')],['paused',t('Keskeytetty','Paused')],['skip',t('Ohita','Skip')]],m.mode)+'</select><select>'+opts([['',t('Uusi hylly','New shelf')],...sets.map(r=>[r.id,r.name])],m.exists?m.id:'')+'</select><input maxlength="100" value="'+esc(m.name)+'">'
    const [mode,target]=row.querySelectorAll('select'),nameField=row.querySelector('input')
    nameField.disabled=m.exists
    mode.onchange=()=>m.mode=mode.value
    target.onchange=()=>{m.exists=nameField.disabled=!!target.value;m.id=target.value||crypto.randomUUID();if(m.exists)nameField.value=m.name=sets.find(r=>r.id===m.id).name}
    nameField.onchange=()=>m.name=nameField.value.trim()||name
    $('#maps118').append(row)
   }
   out.onchange=e=>{const k=e.target.dataset.flag;if(k==='onlyOwned')onlyOwned=e.target.checked;else if(k)o[k]=e.target.checked}
   $('#reset118').onclick=open
   $('#next118').onclick=()=>{
    scope=$('#scope118').value;shelf=$('#shelf118').value;year=$('#year118').value.trim();o.ownership=$('#own118').value
    for(const x of list){x.extra=false;x.chosen.clear();x.reject=new Set()}
    offset=0;review()
   }
  }
  function review(){
   screen('<h3>2 / 3 · '+t('Vertaa kirjoja','Compare books')+'</h3><input id="query118" type="search" placeholder="'+t('Nimi, tekijä tai ISBN','Title, author or ISBN')+'" value="'+esc(q)+'"><select id="filter118">'+opts([['',t('Kaikki','All')],['warn',t('Tarkistettavat','Alerts')],...Object.entries(labels())],filter)+'</select><div id="bulk118">'+btn('skip118',t('Ohita suodatetut','Skip filtered'))+btn('all118',t('Valitse turvalliset','Select safe matches'))+'</div><div id="list118"></div>'+btn('back118',t('Takaisin','Back'))+btn('confirm118',t('Yhteenveto','Summary'),true))
   out.onchange=null
   $('#query118').oninput=e=>{q=e.target.value;offset=0;render()}
   $('#filter118').onchange=e=>{filter=e.target.value;offset=0;render()}
   $('#back118').onclick=setup;$('#confirm118').onclick=summary
   render()
  }
  function render(){
   const visible=list.filter(x=>eligible(x)&&(!q||norm([x.g.Title,x.b.author,x.a,x.c].join(' ')).includes(norm(q)))&&(!filter||(filter==='warn'?warn(x):plan(x,o).kind===filter)))
   $('#skip118').onclick=()=>{visible.forEach(x=>x.action='skip');offset=0;render()}
   $('#all118').onclick=()=>{for(const x of visible)if(!x.removed&&!x.conflict&&!x.bad&&!x.duplicate&&!x.similar.length)x.action=x.old?'fill':'add';offset=0;render()}
   const box=$('#list118')
   box.innerHTML='<p aria-live="polite">'+(visible.length?offset+1:0)+'–'+Math.min(offset+30,visible.length)+' / '+visible.length+'</p>'
   for(const x of visible.slice(offset,offset+30)){
    const row=document.createElement('details'),g=x.g
    const paint=()=>{
     const p=plan(x,o),candidates=unique([...x.matches,...x.similar])
     const warning=[x.removed&&t('Tuotu aiemmin','Previously imported'),x.bad&&t('ISBN avoin, valitse tarvittaessa','ISBN left blank unless selected'),x.odd&&t('Tarkista lukukerrat','Check read count'),x.dates&&t('Virheellinen päivä','Invalid date'),x.duplicate&&t('Toistuva tietue','Repeated row'),x.conflict&&t('Ristiriita','Conflict'),(x.pair||x.similar.length)&&t('Sama nimi','Same title'),x.custom&&t('Oma tila','Custom state')].filter(Boolean).join(' · ')
     row.innerHTML='<summary>'+esc(g.Title)+'<br><small>'+esc(x.b.author)+' · '+labels()[p.kind]+' '+warning+'</small></summary><p>'+esc([g.Binding,x.b.year,x.a,x.c,g['Exclusive Shelf'],g['Date Read']].filter(Boolean).join(' · '))+'</p>'+
      (x.bad?'<select class="isbn">'+opts([['',t('Jätä ISBN avoimeksi','Leave ISBN blank')],...(x.a?[['a',x.a]]:[]),...(x.c?[['c',x.c]]:[])],x.pick)+'</select>':'')+
      '<select class="action">'+opts([['skip',t('Ohita','Skip')],...(!candidates.some(v=>v.grId===x.b.grId)?[['add',t('Lisää erillisenä','Add separately')]]:[]),...candidates.map(b=>[String(b.id),t('Vertaa','Compare')+' · '+[b.title,b.year,b.format,b.isbn].filter(Boolean).join(' · ')])],x.action==='fill'?String(x.old.id):x.action)+'</select>'+
      (o.history?'<p>'+t('Lukukertoja','Read count')+' '+esc(g['Read Count'])+'</p>'+(x.odd&&!x.b.read?check('completed',t('Hyväksy valmistuneiksi','Accept as completed'),(x.completed??o.completed)):'')+'<select class="state">'+opts([['',t('Alkuperäinen tila','Original state')],['read',t('Luettu','Read')],['paused',t('Keskeytetty','Paused')],['reading',t('Kesken','Reading')],['unread',t('Lukematta','Unread')],['wish',t('Toive','Wish')]],x.state)+'</select>':'')+
      (x.action==='fill'?check('extra',t('Lisää yksi omistettu kappale','Add one owned copy'),x.extra)+'<p>'+t('Valitse muutokset. Nykyinen → tuotu','Select changes. Existing → imported')+'</p>'+p.diff.map(d=>check(d.k,field(d.k)+' · '+display(d.current)+' → '+display(d.value),d.use)).join(''):'')+
      '<details><summary>'+t('Lähdetiedot','Source fields')+'</summary>'+Object.entries(g).filter(([k,v])=>v&&(k!=='Private Notes'||o.notes)&&!/^Recommended/.test(k)).map(([k,v])=>'<p>'+esc(field(k))+' · '+esc(v)+'</p>').join('')+'</details>'
    }
    function display(v){return Array.isArray(v)?v.map(i=>typeof i==='object'?i.end||'—':sets.find(r=>r.id===i)?.name||[...o.map.values()].find(m=>m.id===i)?.name||i).join(', '):v??'—'}
    row.onchange=e=>{
     const el=e.target,k=el.dataset.flag
     if(el.className==='action'){
      const b=unique([...x.matches,...x.similar]).find(b=>String(b.id)===el.value)
      if(b)x.old=b
      x.extra=false;x.action=b?'fill':el.value;x.chosen.clear();x.reject=new Set()
     }else if(el.className==='isbn')x.pick=el.value
     else if(el.className==='state')x.state=el.value
     else if(k==='extra'){x.extra=el.checked;if(x.extra)x.chosen.add('copies');else x.chosen.delete('copies')}
     else if(k==='completed')x.completed=el.checked
     else if(k){x.chosen[el.checked?'add':'delete'](k);x.reject[el.checked?'delete':'add'](k)}
     paint()
    }
    paint();box.append(row)
   }
   for(const dir of [-1,1])if(offset+dir*30>=0&&offset+dir*30<visible.length){
    const b=document.createElement('button');b.textContent=dir<0?t('Edelliset','Previous'):t('Seuraavat','Next');b.onclick=()=>{offset+=dir*30;render();dialog.scrollTop=0};box.append(b)
   }
  }
  function summary(){
   const changes=new Map(),add=[],used=new Set(),duplicates=[],selected=list.filter(eligible)
   const h={id:crypto.randomUUID(),date:new Date().toISOString(),rev:Number(rev)+1,add:0,update:0,skip:0,same:0,check:0,errors,excluded:list.length-selected.length,rows:[]}
   let id=original.reduce((n,b)=>Math.max(n,b.id+1),Date.now())
   for(const x of selected){
    const {y,kind}=plan(x,o)
    h[kind]++
    h.rows.push([x.i+2,x.b.grId,kind])
    if(kind==='add'||kind==='update'){
     if(used.has(x.b.grId)||kind==='update'&&changes.has(y.id))duplicates.push(x.b.title)
     used.add(x.b.grId)
     y.grBatch118=h.id
     if(kind==='add')add.push({...y,id:id++,color:colors[add.length%colors.length]})
     else changes.set(y.id,y)
    }
   }
   const next=original.map(b=>changes.get(b.id)||b).concat(add)
   const touched=[...changes.values(),...add],dest=new Set(touched.flatMap(b=>[b.room,...b.shelfIds||[]]))
   const set=sets.slice(),prefs=[...o.map.values()]
   const ensure=(id,name)=>{if(dest.has(id)&&!set.some(r=>r.id===id))set.push({id,name})}
   ensure('gr-owned',grShelfName(true));ensure('gr-history',grShelfName(false))
   for(const m of prefs)ensure(m.id,m.name)
   const orders=[...sets[0].orders||[]]
   for(const m of prefs)if(!sets.some(r=>r.id===m.id)&&dest.has(m.id)){
    const ids=add.filter(b=>b.shelfIds.includes(m.id)).sort((a,b)=>(a.shelfPositions?.[m.key]||Infinity)-(b.shelfPositions?.[m.key]||Infinity)).map(b=>b.id)
    if(ids.length)orders.push({scope:m.id,name:'',ids})
   }
   set[0]={...set[0],orders,grPrefs118:prefs,imports118:[h,...sets[0].imports118||[]]}
   screen('<h3>3 / 3 · '+t('Vahvista tuonti','Confirm import')+'</h3>'+Object.entries(labels()).map(([k,l])=>'<p>'+l+' · '+h[k]+'</p>').join('')+'<p>'+t('Rajattu pois','Excluded')+' · '+h.excluded+' · '+t('Virheitä','Errors')+' '+errors.length+'</p><p>'+t('Vain uudet ja päivitettävät tallennetaan. Muita kirjoja ei poisteta.','Only additions and updates will be saved. No other books will be removed.')+'</p>'+
    (duplicates.length?'<p role="alert">'+t('Valitse yksi tietue kohdetta kohti','Select one row per target')+' · '+esc(duplicates.join(', '))+'</p>':'')+btn('prev118',t('Takaisin','Back'))+btn('download118',t('Lataa raportti','Download report'))+btn('grSave',t('Tallenna','Save')+' · '+touched.length,true))
   $('#prev118').onclick=review;$('#download118').onclick=()=>report(h)
   const saveButton=$('#grSave')
   saveButton.disabled=!touched.length||!!duplicates.length
   saveButton.onclick=async()=>{
    saveButton.disabled=true
    try{
     if(!current())throw Error()
     if(uid){
      const settings=await share101('settings')
      const shared=set.filter(r=>dest.has(r.id)&&settings.rooms?.[r.id]&&settings.rooms[r.id].mode!=='private')
      if(shared.length&&!confirm(t('Jaetut hyllyt: ','Shared shelves: ')+shared.map(r=>r.name).join(', ')+' · '+t('Jatketaanko?','Continue?')))return
     }
     if(!current()||!saveButton.isConnected)throw Error()
     if(await save(next,'stats',set)&&uid===owner){
      modal(t('Tuonti valmis','Import complete'),'<p>'+t('Lisätty','Added')+' '+h.add+' · '+t('Päivitetty','Updated')+' '+h.update+'</p>'+btn('json118',t('Lataa raportti','Download report'))+btn('again118',t('Tuontihistoria','Import history')))
      $('#json118').onclick=()=>report(h)
      $('#again118').onclick=()=>{open();$('#intro118 details').open=true}
     }
    }catch{notice101(t('Päivitä kirjasto ja tarkista yhteys ennen uutta tuontia.','Refresh the library and check the connection before retrying.'))}
    finally{saveButton.disabled=false}
   }
  }
  setup()
 }
}
function details(b){
 if(!b.grSource)return ''
 const g=b.grSource
 return '<details><summary>Goodreads'+(g.average?' · '+esc(g.average)+' / 5':'')+'</summary><p>'+t('Yksityiset tuontitiedot','Private import data')+'</p>'+Object.entries(g).filter(([k,v])=>v&&k!=='review').map(([k,v])=>'<p>'+esc(field(k))+' · '+esc(v)+'</p>').join('')+(g.review?'<details><summary>'+t('Alkuperäinen arvostelu · voi sisältää juonipaljastuksia','Original review · may contain spoilers')+'</summary>'+esc(g.review)+'</details>':'')+'</details>'
}
return {open,analyze,convert,plan,details}
})()

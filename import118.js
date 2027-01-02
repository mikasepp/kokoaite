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
 const sg=!!rows[0]?.story,id=sg?'sgId':'grId'
 const fallback=b=>titleKey({...b,title:b.title?.replace(/\s+\([^()]*#\d.*$/,'')})
 const asins=new Map(),ids=new Map(),codes=new Map(),names=new Map(),seen=new Set(),pairs=new Map()
 function put(map,key,b){if(!key)return;if(!map.has(key))map.set(key,[]);map.get(key).push(b)}
 for(const b of library){
  if(b.nook||b.decor||b.decoration)continue
  put(asins,b.asin,b);put(ids,idKey(b[id]),b);put(codes,isbnKey(valid(b.isbn)),b);put(names,fallback(b),b)
 }
 const list=rows.map((g,i)=>{
  const raw=grBook(g),b=grNormalize(raw),alt=grStars(b)
  const a=valid(g.ISBN),c=valid(g.ISBN13),code=isbnKey(c||a)
  const bad=!!(a&&c&&isbnKey(a)!==c)||['ISBN','ISBN13'].some(k=>!valid(g[k])&&String(g[k]||'').replace(/[="\s-]/g,''))
  const n=Number(g['Read Count']||0),odd=!Number.isSafeInteger(n)||n<0||n>1000||b.read!==(n>0)
  const dates=g.story?.p.invalid||['Date Added','Date Read'].some(k=>g[k]&&!grDate(g[k]))
  const linked=ids.get(b.grId)||[]
  const asin=g.story?.uid.toUpperCase()
  const matches=linked.length?linked:bad?[]:codes.get(code)||asins.get(asin)||[]
  const similar=(names.get(fallback(b))||[]).filter(v=>!matches.includes(v))
  if(bad)for(const v of [...codes.get(isbnKey(a))||[],...codes.get(c)||[]])if(!similar.includes(v)&&!matches.includes(v))similar.push(v)
  const old=matches[0],duplicate=seen.has(b.grId)||!!code&&seen.has('i'+code)
  const conflict=matches.length>1||old&&((old[id]&&old[id]!==b.grId||old.binding&&b.binding&&old.binding!==b.binding||old.part&&b.part&&old.part!==b.part)||(code&&old.isbn&&isbnKey(old.isbn)!==code)||old.format&&old.format!=='unknown'&&b.format!=='unknown'&&old.format!==b.format)
  const key=fallback(b)
  pairs.set(key,(pairs.get(key)||0)+1)
  seen.add(b.grId);if(code)seen.add('i'+code)
  return {i,g,b,alt,a,c,bad,odd,dates,n,duplicate,conflict,old,key,similar,matches,labels:sg?unique((g.Bookshelves||'').split(',').map(s=>s.trim()).filter(Boolean)):grNames(g),custom:!['read','currently-reading','to-read','dnf','did-not-finish'].includes(g['Exclusive Shelf']),chosen:new Set(),action:duplicate||matches.length>1?'skip':linked.length?'fill':conflict?'add':old?'fill':'add'}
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
 return g.story?story118.convert(x,o,y):y
}
function field(k){
 const names={pace:'Etenemistahti',moods:'Tunnelmat',warnings:'Sisältövaroitukset',warningText:'Varoitusten tarkennukset',story0:'Tarina',story1:'Hahmojen kehitys',story2:'Hahmojen pidettävyys',story3:'Hahmojen monimuotoisuus',story4:'Hahmojen heikkoudet',title:'Nimi',author:'Kirjailija',part:'Osa',series:'Sarja',publisher:'Kustantaja',year:'Julkaisuvuosi',originalYear:'Alkuperäinen vuosi',pages:'Sivuja',binding:'Sidosasu',format:'Formaatti',edition:'Painos',contributors:'Muut tekijät',language:'Kieli',originalLanguage:'Alkuperäinen kieli',work:'Teos',added:'Lisätty',acquired:'Hankittu',acquisition:'Hankintatapa',rating:'Oma arvosana',review:'Arvostelu',notes:'Muistiinpanot',copies:'Kappaleita',favorite1031:'Suosikki',status:'Lukutila',sessions:'Lukukerrat',tags:'Tunnisteet',shelfIds:'Hyllyt',source:'Alkuperäiset tiedot',sort:'Lajittelunimi',average:'Goodreads-keskiarvo',count:'Lukukertoja',state:'Lähdetila',date:'Lukupäivä',labels:'Hyllyt',positions:'Järjestys',spoiler:'Juonipaljastus'}
 return t(names[k]||k,({favorite1031:'Favourite',shelfIds:'Shelves',source:'Source data'})[k]||k)
}
const keys='title author series part isbn isbn10 publisher year originalYear pages binding format edition contributors language originalLanguage work added acquired acquisition rating review notes copies favorite1031'.split(' ')
const fields118=[...keys,'status','read','wish','started','sessions','tags','shelfIds','reviews103','spoiler','asin']
// All adapters must append an imports118 entry and commit through save().
function preserveOrder(before,prior,next,set){
 const byId=new Map(next.map(b=>[b.id,b]))
 if(byId.size!==next.length||before.some(b=>!byId.has(b.id)))throw Error('KO_IMPORT_IDS')
 const ordered=before.map(b=>{const v=byId.get(b.id);byId.delete(b.id);return v})
 const saved=prior[0].orders||[]
 const fresh=(set[0].orders||[]).filter(o=>o.scope&&!prior.some(r=>r.id===o.scope)&&!saved.some(r=>r.scope===o.scope))
 return {next:ordered.concat([...byId.values()]),set:[{...set[0],orders:[...saved,...fresh]},...set.slice(1)]}
}
function trackEdits(before,next){
 const prior=new Map(before.map(b=>[b.id,b]))
 return next.map(b=>{
  const a=prior.get(b.id)
  if(!a||a===b||b.nook)return b
  const locks=new Set(a.manual118||[])
  for(const k of fields118)if(k!=='reviews103'&&!equivalent(a[k],b[k]))locks.add(k)
  const left=current103(a),right=current103(b)
  for(const k of new Set([...Object.keys(left),...Object.keys(right)]))
   if(k!=='key'&&!equivalent(left[k],right[k]))locks.add('review.'+k)
  return locks.size?{...b,manual118:[...locks]}:b
 })
}
function baseline118(b){
 return Object.fromEntries(fields118.filter(k=>b[k]!=null&&b[k]!==''&&b[k]!==false).map(k=>[k,b[k]]))
}
const cleared=v=>v==null||v===''||v===false
const equivalent=(a,b)=>same(a,b)||cleared(a)&&cleared(b)
function histories(a,b,mode,day){
 const left=logs(a),right=logs(b)
 const result=left.map(s=>({...s})),used=new Set()
 
 for(const r of right){
  let j=result.findIndex((s,i)=>!used.has(i)&&s.end===r.end&&(!r.start||!s.start||s.start===r.start))
  if(j<0&&mode!=='both')j=result.findIndex((s,i)=>!used.has(i)&&(!s.end||!r.end))
  if(j<0&&mode!=='both'&&left.length===right.length)j=result.findIndex((s,i)=>!used.has(i))
  if(j<0){j=result.length;result.push({...r})}
  else{
   const s=result[j]
   if(!s.end||mode==='sg'&&r.end&&s.end!==r.end)result[j]={...r,start:r.start||(!s.end?s.start:'')}
   else if(!s.start&&s.end===r.end)s.start=r.start
  }
  used.add(j)
 }
 if(day&&result.length)result[result.length-1].end=day
 return result
}
function moveReviews(old,next){
 const a=logs(old),b=logs(next)
 if(!old.reviews103||same(a,b))return
 const renamed=new Map(),used=new Set()
 a.forEach((s,i)=>{
  let j=b.findIndex((v,k)=>!used.has(k)&&v.end===s.end&&v.start===s.start)
  if(j<0)j=b.findIndex((v,k)=>!used.has(k)&&s.end&&v.end===s.end)
  if(j<0&&a.length===b.length&&!used.has(i))j=i
  if(j<0)return
  used.add(j)
  renamed.set('read-'+i+'-'+s.start+'-'+s.end,'read-'+j+'-'+b[j].start+'-'+b[j].end)
 })
 next.reviews103=records103(next).map(r=>renamed.has(r.key)?{...r,key:renamed.get(r.key)}:r)
}
// For 0.11.8.0, infer only values that can be checked against the archived source.
function earlier118(b){
 const g=b.grSource
 if(!g||!b.grId||b.sgId||!b.grBatch118)return null
 const original=grBook({Title:g.Title||'',Author:g.author||'','Exclusive Shelf':g.state||'','Date Read':g.date,'Read Count':g.count,'Owned Copies':g.copies,'My Rating':g.rating,'My Review':g.review})
 const ref=grStars({...original,grId:b.grId})
 const base={format:grMetadata({Binding:g.binding}).format,added:grDate(g.added),copies:original.copies,review:ref.review,rating:ref.rating}
 if(g.state)Object.assign(base,{status:original.status,read:original.read,wish:original.wish,sessions:original.sessions})
 return base
}
function plan(x,o){
 const y=convert(x,o),old=x.old,diff=[],sg=!!x.g.story
 if(!old||x.action==='add'){
  y.importBase118=baseline118(y)
  return {y,diff,kind:x.action==='add'?'add':'skip'}
 }
 const id=sg?'sgId':'grId',source=sg?'sgSource':'grSource'
 const cross=!!old[sg?'grId':'sgId']&&!old[id]
 const strong=x.confirmed||!x.conflict&&!x.bad&&x.matches.length===1&&old===x.matches[0]
 const incoming=y[source],prior=old[source]||{},base=old.importBase118||(cross?earlier118(old):null)
 const out={...old},auto=cross&&strong&&!!base&&!o.manual,changed=[]
 const mode=x.dateMode||o.preferHistory,reviewMode=x.reviewMode||o.preferReviews
 const pending=[]
 const locks=new Set(old.manual118||[])
 const can=k=>!locks.has(k)&&base&&equivalent(base[k],old[k])
 const fromGR=sg?old:y,fromSG=sg?y:old
 const historyConflict=cross&&logs(fromGR).some(s=>s.end)&&logs(fromSG).some(s=>s.end)&&logs(fromGR).at(-1)?.end!==logs(fromSG).at(-1)?.end
 const differing=auto&&o.history&&(historyConflict||grStatus(old)!==grStatus(y)||logs(old).length!==logs(y).length)
 if(differing&&!mode&&!x.day)pending.push('history')
 if(auto&&!reviewMode&&['rating','review'].some(k=>old[k]&&y[k]&&y[k]!==old[k]))pending.push('review')
 function offer(k,value,current,recommend,patch){
  if(equivalent(value,current))return
  const protectedField=Object.keys(patch).some(key=>locks.has(key==='reviews103'?'review.'+k:key))||
   k==='copies'&&locks.has('wish')||k==='isbn'&&locks.has('isbn10')||
   k==='review'&&locks.has('spoiler')
  const use=x.chosen.has(k)||!protectedField&&!!recommend&&!x.reject?.has(k)
  diff.push({k,value,current,use,protectedField})
  if(use){Object.assign(out,patch);changed.push(...Object.keys(patch))}
 }
 const src={...prior,...Object.fromEntries(Object.entries(incoming).filter(([k,v])=>v!==undefined&&v!==''))}
 if(!old[id]||old[id]===y[id]){
  const patch={[id]:y[id],[source]:src,...(!sg?{grTagsChecked:true,grStarsChecked:true,shelfPositions:{...old.shelfPositions,...y.shelfPositions}}:{})}
  offer('source',stable(src),stable(prior),cross&&strong&&!o.manual,patch)
 }
 for(const k of [...keys,'asin','started']){
  let v=y[k]
  if(k==='copies'&&x.extra)v=copiesOf(old)+1
  if(!v||k==='format'&&v==='unknown'||k==='isbn10'&&isbnKey(v)!==isbnKey(out.isbn))continue
  if(k==='copies'&&copiesOf(old)>=v&&!x.extra)continue
  const blank=!old[k]||k==='format'&&old[k]==='unknown'
  const fill=!o.manual&&blank&&strong&&o.fill&&(!base||can(k))&&!['copies','favorite1031','rating','review','notes'].includes(k)
  let choose=auto&&can(k)&&(blank||k==='copies'||k==='added'&&v<old[k]||!sg&&['title','author','series','part','edition','binding','contributors','isbn'].includes(k))
  if(['rating','review'].includes(k)&&!blank)choose=auto&&can(k)&&reviewMode===(sg?'sg':'gr')
  if(k==='started'&&old.started)choose=false
  const patch={[k]:v}
  if(k==='review')patch.spoiler=!!y.spoiler
  if(k==='copies')patch.wish=false
  if(k==='isbn'&&isbnKey(v)!==isbnKey(old.isbn))patch.isbn10=y.isbn10||''
  offer(k,v,old[k],choose||fill,patch)
 }
 if(o.history){
  const importedState={status:y.status,wish:!!y.wish&&!copiesOf(out),read:y.read}
  const prefer=mode===(sg?'sg':'gr')
  offer('status',grStatus(importedState),grStatus(old),auto&&prefer&&['status','wish','read'].every(can),importedState)
  let combined=cross?histories(fromGR,fromSG,mode,x.day):histories(old,y,mode==='both'?'both':'sg',x.day)
  if(cross&&mode!=='both'&&mode&&logs(fromGR).length!==logs(fromSG).length){
   const preferred=mode==='gr'?fromGR:fromSG,other=mode==='gr'?fromSG:fromGR
   combined=logs(preferred).map(s=>{
    const alt=logs(other).find(v=>v.end&&v.end===s.end)
    return {...s,start:s.start||alt?.start||''}
   })
   if(x.day&&combined.length)combined[combined.length-1].end=x.day
  }
  offer('sessions',combined,logs(old),auto&&can('sessions')&&(!historyConflict||!!mode),{sessions:combined})
 }
 for(const k of ['tags','shelfIds']){
  const v=unique([...(old[k]||[]),...y[k]])
  if(v.length)offer(k,v,old[k]||[],auto&&(can(k)||!old.importBase118),{[k]:v})
 }
 const review=current103(y),existing=current103(old)
 for(const [k,v] of Object.entries(review)){
  if(k==='key')continue
  const val=k==='moods'?unique([...(existing.moods||[]),...v]):v
  const r={...current103(out),key:'book',[k]:val}
  offer(k,val,existing[k],auto&&equivalent(existing[k],base?.reviews103?.find(r=>r.key==='book')?.[k])&&(existing[k]==null||k==='moods'),{reviews103:[...records103(out).filter(r=>r.key!=='book'),r]})
 }
 if(changed.length){
  if(changed.includes('copies')&&out.copies>0)out.wish=false
  if(!old[id]&&changed.includes(source))Object.assign(out,{[id]:y[id],grTagsChecked:true,grStarsChecked:true})
  if(changed.includes('rating')||changed.includes('review')){
   const info={...out[source]}
   for(const k of ['rating','review'])if(changed.includes(k)){
    const name=sg?(k==='rating'?'Star Rating':'Review'):k
    if(incoming[name]!=null)info[name]=incoming[name]
   }
   out[source]=info
  }
  moveReviews(old,out)
  if(auto&&changed.includes(source)&&old.grBatch118&&!old.other118&&!x.reject?.size&&!x.extra){
   const fields=Object.fromEntries([...fields118,'room','grId','grSource','shelfPositions','sgId','sgSource'].filter(k=>y[k]!=null).map(k=>[k,y[k]]))
   out.other118={prior:old.grBatch118,fields}
  }
  if(base){
   const next={...base}
   for(const k of changed)if(fields118.includes(k)&&can(k))next[k]=out[k]
   out.importBase118=next
  }
 }
 return {y:out,diff,pending:x.action==='skip'?[]:pending,kind:x.action==='skip'?'skip':changed.length?'update':diff.length?'check':'same'}
}
const labels=()=>({add:t('Uudet','New'),update:t('Päivitettävät','Updates'),skip:t('Ohitetut','Skipped'),same:t('Ennallaan','Unchanged'),check:t('Valittavat erot','Review differences')})
const btn=(id,label,primary=false)=>'<button type="button" class="'+(primary?'primary wide':'')+'" id="'+id+'">'+esc(label)+'</button>'
const opts=(a,v)=>a.map(([k,l])=>'<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(l)+'</option>').join('')
const check=(k,l,v)=>'<label><input type="checkbox" data-flag="'+k+'" '+(v?'checked':'')+'>'+esc(l)+'</label>'
function report(batch){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(batch,null,2)],{type:'application/json'}))
 a.download=(batch.service||'Goodreads')+'-'+batch.date.slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function history(root,owner){
 for(const h of rooms[0].imports118||[]){
  const el=document.createElement('div')
  el.innerHTML='<p>'+esc(h.service||'Goodreads')+' · '+esc(new Date(h.date).toLocaleString())+' · +'+Number(h.add)+' · '+t('päivitetty','updated')+' '+Number(h.update)+'</p>'+btn('report118',t('Raportti','Report'))+(h.undone?t(' Kumottu',' Undone'):uid&&protectedShelf?btn('undo118',t('Kumoa','Undo')):'')
  root.append(el);el.querySelector('#report118').onclick=()=>report(h)
  const undo=el.querySelector('#undo118')
  if(undo)undo.onclick=async()=>{
   if(!confirm(t('Kumotaanko tuonti? Myöhemmät omat muutokset ja muokatut uudet kirjat säilyvät.','Undo this import? Later edits and edited new books are kept.')))return
   if(uid!==owner||saving)return
   undo.disabled=true
   try{
    const {data,error}=await db.rpc('ko_undo1181',{p_rev:version,p_batch:h.id,p_after:h.rev})
    if(error||!data)throw Error()
    alert(t('Muutettuja kirjoja: ','Books changed: ')+data.changed+' · '+t('Säilytettyjä: ','Kept: ')+data.kept)
    location.reload()
   }catch{undo.disabled=false;notice101(t('Kumoaminen ei onnistunut. Tarkista yhteys, päivitä kirjasto ja tarkista 30 päivän määräaika.','Undo failed. Check connection, reload and check the 30-day window.'))}
  }
 }
}
function open(sg=false,historyOnly=false){
 const service=sg?'StoryGraph':'Goodreads',pref=sg?'sgPrefs118':'grPrefs118'
 if(historyOnly){
  modal(t('Tuontihistoria','Import history'),'<section id="past118"><p>'+t('Kumoaminen on käytettävissä suojatuilla tileillä 30 päivää. Myöhemmät omat muutokset säilyvät.','Protected accounts can undo for 30 days. Later changes are retained.')+'</p></section>')
  history($('#past118'),uid);return
 }
 const owner=uid,original=books,rev=version,sets=rooms
 modal(sg?t('Tuo StoryGraphista','Import StoryGraph'):t('Tuo Goodreadsista','Import Goodreads'),'<section id="gr118"><div id="intro118"><p>'+(sg?t('Lataa tilin asetuksista User Export -CSV. Tiedosto luetaan tällä laitteella.','Download your User Export CSV from account settings. This device reads the file.'):t('Valitse Goodreadsissa Export Library ja lataa CSV. Tiedosto luetaan tällä laitteella.','Choose Export Library in Goodreads and download the CSV. This device reads the file.'))+'</p><a href="'+(sg?'https://app.thestorygraph.com/user-export':'https://www.goodreads.com/review/import')+'"  target="_blank" rel="noopener noreferrer">'+service+' · Export</a><label>CSV · UTF-8 · 15 MB<input id="grFile" type="file" accept=".csv,text/csv"></label><details><summary>'+t('Tuontihistoria ja kumoaminen','Import history and undo')+'</summary><p>'+t('Palveluun tallennetut tuonnit voi kumota 30 päivän ajan. Muokatut kirjat säilyvät.','Saved account imports can be undone for 30 days. Edited books are retained.')+'</p><div id="past118"></div></details></div><div id="out118"></div></section>')
 const root=$('#gr118'),file=$('#grFile'),out=$('#out118'),intro=$('#intro118')
 history($('#past118'),owner)
 const current=()=>root.isConnected&&dialog.open&&owner===uid&&original===books&&version===rev&&rooms===sets
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return
  file.disabled=true;out.innerHTML='<progress></progress> '+t('Luetaan…','Reading…')
  const errors=[]
  let rows,list
  try{
   if(f.size>15000000)throw Error()
   rows=grParse(new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer()),errors,sg)
   if(sg)rows=rows.map(g=>story118.adapt(g,valid))
   if(!rows.length)throw Error()
   list=analyze(rows,original)
   const pastIds=new Set((sets[0].imports118||[]).flatMap(h=>h.undone||(h.service||'Goodreads')!==service?[]:h.rows.filter(r=>['add','update'].includes(r[2])).map(r=>r[1])))
   for(const x of list)if(!x.old&&pastIds.has(x.b.grId)){x.action='skip';x.removed=true}
  }catch{file.disabled=false;out.textContent=t('Tarkista CSV-rakenne, UTF-8 ja tiedoston koko.','Check CSV structure, UTF-8 and file size.');return}
  if(!current())return
  intro.hidden=true
  const o={map:new Map(),moods:true,characters:true,pace:true,warnings:true,preferReviews:'',preferHistory:'',history:true,ownership:'file',rating:true,review:true,average:true,precise:true,hide:true,tags:true,shelves:!sg,fill:true,notes:false,completed:false}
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
  if(sg){
   const has=k=>rows.some(g=>g.story.g[k])
   for(const [k,l,test] of [['moods',t('Tunnelmat','Moods'),has('Moods')],['pace',t('Etenemistahti','Pace'),has('Pace')],['characters',t('Tarina ja henkilöhahmot','Story and characters'),story118.character.some(has)],['warnings',t('Sisältövaroitukset','Content warnings'),has('Content Warnings')||has('Content Warning Description')],['rating',flags.rating,has('Star Rating')],['review',flags.review,has('Review')],['tags',flags.tags,has('Tags')],['shelves',flags.shelves,has('Tags')]])if(test)flags[k]=l;else delete flags[k]
   delete flags.precise;delete flags.hide;o.precise=false
  }
  flags.manual=t('Valitse kaikki päivitykset käsin','Select all updates manually')
  const past=sets[0][pref]||[]
  for(const name of unique(list.flatMap(x=>x.labels))){
   const prev=past.find(p=>p.key===name),target=sets.find(r=>r.id===prev?.id)||sets.find(r=>norm(r.name)===norm(name.replaceAll('-',' ')))
   const pretty=name[0].toUpperCase()+name.slice(1).replaceAll('-',' ')
   o.map.set(name,{key:name,id:target?.id||crypto.randomUUID(),name:target?.name||prev?.name||pretty,mode:prev?.mode||'both',exists:!!target})
  }
  let scope=[],shelf='',year='',filter='',q='',offset=0,onlyOwned=false
  const types=unique(rows.map(g=>g['Exclusive Shelf']))
  const eligible=x=>scope.includes(x.g['Exclusive Shelf'])&&(!onlyOwned||x.b.copies>0)&&(!shelf||x.labels.includes(shelf))&&(!year||x.g['Date Read']?.startsWith(year))
  scope=types.slice()
  const warn=x=>!x.b.author||x.removed||x.bad||x.conflict||x.duplicate||x.odd||x.dates||x.custom||x.similar.length||x.pair
  function screen(html){out.innerHTML=html;dialog.scrollTop=0}
  const formatsCount=['print','ebook','audio','unknown'].map(k=>formats()[k]+' '+count(x=>x.b.format===k)).join(' · ')
  function setup(){
   screen('<h3>1 / 3 · '+rows.length+' '+t('kirjaa','books')+'</h3><p>'+esc(formatsCount)+'</p><p>'+types.map(k=>esc(k)+' '+count(x=>x.g['Exclusive Shelf']===k)).join(' · ')+'</p><p>'+t('Omistettuja','Owned')+' '+count(x=>x.b.copies)+' · '+t('Ilman ISBN:ää','No ISBN')+' '+count(x=>!x.a&&!x.c)+' · '+t('Lukupäiviä','Dated reads')+' '+count(x=>grDate(x.g['Date Read']))+' · '+t('Omia arvioita','My ratings')+' '+count(x=>x.b.rating)+' · '+t('Tarkempia arvioita','Precise ratings')+' '+count(x=>x.alt.rating!==x.b.rating)+' · '+t('Lukukertapoikkeamia','Read count alerts')+' '+count(x=>x.odd)+' · '+t('ISBN-varoituksia','ISBN alerts')+' '+count(x=>x.bad)+'</p>'+
   (errors.length?'<p role="alert">'+t('Ohitetaan virheelliset tietueet','Invalid records skipped')+' '+errors.join(', ')+'</p>':'')+
   '<fieldset id="scope118"><legend>'+t('Lukutilat','Reading states')+'</legend>'+types.map((k,i)=>check('state'+i,k,scope.includes(k))).join('')+'</fieldset>'+check('onlyOwned',t('Vain omistetut','Owned only'),onlyOwned)+
   '<select id="shelf118">'+opts([['',t('Kaikki hyllyt','All shelves')],...[...o.map.keys()].map(k=>[k,k])],shelf)+'</select><input id="year118" inputmode="numeric" maxlength="4" placeholder="'+t('Lukuvuosi','Year read')+'" value="'+esc(year)+'">'+
   '<label>'+t('Omistus','Ownership')+'<select id="own118">'+opts([['file',t('Tiedostosta','From file')],['all',t('Kaikki omistettuja','All owned')],['',t('Älä tuo','Do not import')]],o.ownership)+'</select></label>'+
   ['preferHistory','preferReviews'].map((k,i)=>'<label>'+(i?t('Arvosteluristiriidat','Review conflicts'):t('Lukuhistorian ristiriidat','Reading history conflicts'))+'<select id="'+k+'">'+opts([['',t('Ratkaise kirjakohtaisesti','Decide per book')],['gr','Goodreads'],['sg','StoryGraph']],o[k])+'</select></label>').join('')+
   '<p>'+t('Yhdistä vain varmat painokset. Ristiriitaiset muodot ja pelkät nimiosumat lisätään erillisinä, ellet valitse vertailussa toisin.','Only confident editions are linked. Format conflicts and title-only matches stay separate unless you choose otherwise.')+'</p>'+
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
   out.onchange=e=>{const k=e.target.dataset.flag;if(k?.startsWith('state'))return;if(k==='onlyOwned')onlyOwned=e.target.checked;else if(k)o[k]=e.target.checked}
   $('#reset118').onclick=()=>open(sg)
   $('#next118').onclick=()=>{
    scope=types.filter((k,i)=>$('#scope118 input[data-flag="state'+i+'"]').checked);shelf=$('#shelf118').value;year=$('#year118').value.trim();o.ownership=$('#own118').value;o.preferHistory=$('#preferHistory').value;o.preferReviews=$('#preferReviews').value
    for(const x of list){x.extra=false;x.chosen.clear();x.reject=new Set()}
    offset=0;review()
   }
  }
  function review(){
   screen('<h3>2 / 3 · '+t('Vertaa kirjoja','Compare books')+'</h3><input id="query118" type="search" placeholder="'+t('Nimi, tekijä tai ISBN','Title, author or ISBN')+'" value="'+esc(q)+'"><select id="filter118">'+opts([['',t('Kaikki','All')],['pending',t('Valitse lähde','Choose source')],['warn',t('Tarkistettavat','Alerts')],['other',sg?'Goodreads':'StoryGraph'],['editions',t('Painokset','Editions')],['reads',t('Lukuhistoria','Reading history')],['ratings',t('Arvostelut','Reviews')],...Object.entries(labels())],filter)+'</select><div id="bulk118">'+btn('skip118',t('Ohita suodatetut','Skip filtered'))+btn('all118',t('Valitse turvalliset','Select safe matches'))+'</div><div id="list118"></div>'+btn('back118',t('Takaisin','Back'))+btn('confirm118',t('Yhteenveto','Summary'),true))
   out.onchange=null
   $('#query118').oninput=e=>{q=e.target.value;offset=0;render()}
   $('#filter118').onchange=e=>{filter=e.target.value;offset=0;render()}
   $('#back118').onclick=setup;$('#confirm118').onclick=async()=>{
    const confirmButton=$('#confirm118')
    confirmButton.disabled=true
    confirmButton.innerHTML='<progress></progress> '+t('Vertaillaan…','Comparing…')
    await new Promise(resolve=>setTimeout(resolve,25))
    if(current()&&confirmButton.isConnected)summary()
   }
   render()
  }
  function render(){
   const visible=list.filter(x=>eligible(x)&&(!q||norm([x.g.Title,x.b.author,x.a,x.c,x.g.story?.uid].join(' ')).includes(norm(q)))&&(!filter||(filter==='pending'?plan(x,o).pending?.length:filter==='warn'?warn(x):filter==='other'?x.old?.[sg?'grId':'sgId']:filter==='editions'?x.bad||x.conflict||x.similar.length:['reads','ratings'].includes(filter)?plan(x,o).diff.some(d=>(filter==='reads'?['status','sessions','started']:['rating','review','pace','moods']).includes(d.k)):plan(x,o).kind===filter)))
   $('#skip118').onclick=()=>{visible.forEach(x=>x.action='skip');offset=0;render()}
   $('#all118').onclick=()=>{for(const x of visible)if(!x.removed&&!x.conflict&&!x.bad&&!x.duplicate&&!x.similar.length)x.action=x.old?'fill':'add';offset=0;render()}
   const box=$('#list118')
   box.innerHTML='<p aria-live="polite">'+(visible.length?offset+1:0)+'–'+Math.min(offset+30,visible.length)+' / '+visible.length+'</p>'
   for(const x of visible.slice(offset,offset+30)){
    const row=document.createElement('details'),g=x.g
    const paint=()=>{
     const p=plan(x,o),candidates=unique([...x.matches,...x.similar])
     const warning=[!x.b.author&&t('Tekijä puuttuu','Missing author'),p.pending?.length&&t('Valitse lähde','Choose source'),x.removed&&t('Tuotu aiemmin','Previously imported'),x.bad&&t('ISBN avoin, valitse tarvittaessa','ISBN left blank unless selected'),x.odd&&t('Tarkista lukukerrat','Check read count'),x.dates&&t('Virheellinen päivä','Invalid date'),x.duplicate&&t('Toistuva tietue','Repeated row'),x.conflict&&t('Ristiriita','Conflict'),(x.pair||x.similar.length)&&t('Sama nimi','Same title'),x.custom&&t('Oma tila','Custom state')].filter(Boolean).join(' · ')
     row.innerHTML='<summary>'+esc(g.Title)+'<br><small>'+esc(x.b.author)+' · '+labels()[p.kind]+' '+warning+'</small></summary><p>'+esc([g.Binding,x.b.year,x.a,x.c,!x.a&&g.story?.uid,g['Exclusive Shelf'],g['Date Read']].filter(Boolean).join(' · '))+'</p>'+
      (x.bad?'<select class="isbn">'+opts([['',t('Jätä ISBN avoimeksi','Leave ISBN blank')],...(x.a?[['a',x.a]]:[]),...(x.c?[['c',x.c]]:[])],x.pick)+'</select>':'')+
      '<select class="action">'+opts([['skip',t('Ohita','Skip')],...(!candidates.some(v=>v[sg?'sgId':'grId']===x.b.grId)?[['add',t('Lisää erillisenä','Add separately')]]:[]),...candidates.map(b=>[String(b.id),t('Vertaa','Compare')+' · '+[b.title,b.year,b.format,b.isbn].filter(Boolean).join(' · ')])],x.action==='fill'?String(x.old.id):x.action)+'</select>'+
      (o.history?'<p>'+t('Lukukertoja','Read count')+' '+esc(g['Read Count'])+'</p>'+(x.odd&&!x.b.read?check('completed',t('Hyväksy valmistuneiksi','Accept as completed'),(x.completed??o.completed)):'')+'<select class="state">'+opts([['',t('Alkuperäinen tila','Original state')],['read',t('Luettu','Read')],['paused',t('Keskeytetty','Paused')],['reading',t('Kesken','Reading')],['unread',t('Lukematta','Unread')],['wish',t('Toive','Wish')]],x.state)+'</select>':'')+
      (x.action==='fill'?(o.history&&x.old?'<label>'+t('Lukuhistoria ja tila','History and status')+'<select class="dates">'+opts([['',t('Vertaa','Compare')],['gr','Goodreads'],['sg','StoryGraph'],['both',t('Erilliset lukukerrat','Separate reads')]],x.dateMode||o.preferHistory)+'</select><input type="date" class="day" value="'+esc(x.day)+'"></label>':'')+((o.review||o.rating)&&x.old?.[sg?'grId':'sgId']?'<label>'+t('Arvostelut','Reviews')+'<select class="reviewMode">'+opts([['',t('Vertaa','Compare')],['gr','Goodreads'],['sg','StoryGraph']],x.reviewMode||o.preferReviews)+'</select></label>':'')+check('extra',t('Lisää yksi omistettu kappale','Add one owned copy'),x.extra)+'<p>'+t('Valitse muutokset. Nykyinen → tuotu','Select changes. Existing → imported')+'</p>'+p.diff.map(d=>check(d.k,d.k==='source'?t('Tallenna lähdeyhteys ja valitut lähdetiedot','Save source link and selected source data'):(d.protectedField?t('Oma muutos – korvaa vain valitsemalla · ','Your edit – select to replace · '):'')+field(d.k)+' · '+display(d.current,d.k)+' → '+display(d.value,d.k),d.use)).join(''):'')+
      '<details><summary>'+t('Lähdetiedot','Source fields')+'</summary>'+Object.entries(g.story?.g||g).filter(([k,v])=>v&&(k!=='Private Notes'||o.notes)&&!/^Recommended/.test(k)).map(([k,v])=>'<p>'+esc(field(k))+' · '+esc(v)+'</p>').join('')+'</details>'
    }
    function display(v,k){
     if(k==='moods'&&Array.isArray(v))return v.map(i=>moods103[i]?t(...moods103[i].split('|')):i).join(', ')
     if(k==='pace'&&v!=null)return [t('Hidas','Slow'),t('Rauhallinen','Relaxed'),t('Tasainen','Steady'),t('Nopea','Fast'),t('Hengästyttävä','Breathless')][v]||v
     if(typeof v==='object'&&!Array.isArray(v))return stable(v);return Array.isArray(v)?v.map(i=>typeof i==='object'?[i.start,i.end].filter(Boolean).join(' → ')||'—':sets.find(r=>r.id===i)?.name||[...o.map.values()].find(m=>m.id===i)?.name||i).join(', '):v??'—'}
    row.onchange=e=>{
     const el=e.target,k=el.dataset.flag
     if(el.className==='action'){
      const b=unique([...x.matches,...x.similar]).find(b=>String(b.id)===el.value)
      if(b)x.old=b;x.confirmed=!!b
      x.extra=false;x.action=b?'fill':el.value;x.chosen.clear();x.reject=new Set()
     }else if(el.className==='isbn')x.pick=el.value
     else if(el.className==='reviewMode'){x.reviewMode=el.value;for(const k of ['rating','review']){x.chosen.delete(k);x.reject.delete(k)}}
     else if(el.className==='dates'||el.className==='day'){if(el.className==='dates')x.dateMode=el.value;else x.day=el.value;x.chosen.delete('status');x.reject.delete('status');x.chosen.delete('sessions');x.reject.delete('sessions');if(x.day||x.dateMode==='both')x.chosen.add('sessions')}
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
   const h={service,id:crypto.randomUUID(),date:new Date().toISOString(),rev:Number(rev)+1,add:0,update:0,skip:0,same:0,check:0,errors,excluded:list.length-selected.length,rows:[]}
   let id=original.reduce((n,b)=>Math.max(n,b.id+1),Date.now())
   for(const x of selected){
    const {y,kind,pending}=plan(x,o)
    if(pending?.length){filter='pending';offset=0;q='';review();$('#list118').insertAdjacentHTML('afterbegin','<p role="alert">'+t('Valitse ristiriidoille lähde avaamalla kirja tai palaa alkuun ja aseta yhteinen valinta.','Expand each book to choose a source or go back to set a preference for all conflicts.')+'</p>');return}
    if(kind==='add'||kind==='update'){
     const before=kind==='add'?null:x.old
     h.reads=(h.reads||0)+Math.max(0,logs(y).length-(before?logs(before).length:0))
     h.starts=(h.starts||0)+Math.max(0,logs(y).filter(s=>s.start).length-(before?logs(before).filter(s=>s.start).length:0))
     h.reviews=(h.reviews||0)+Number(!!y.review&&y.review!==before?.review)
     const prev=before?current103(before):{},curr=current103(y)
     h.moods=(h.moods||0)+Number(!!curr.moods?.length&&!same(curr.moods,prev.moods))
     h.warnings=(h.warnings||0)+Number(!!(curr.warnings||curr.warningText)&&(curr.warnings!==prev.warnings||curr.warningText!==prev.warningText))
    }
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
   for(const m of prefs)if(dest.has(m.id)&&!orders.some(r=>r.scope===m.id&&!r.name)&&(!m.exists||!original.some(b=>onShelf(b,m.id)))){
    const ids=touched.filter(b=>b.shelfIds?.includes(m.id)).sort((a,b)=>(a.shelfPositions?.[m.key]||Infinity)-(b.shelfPositions?.[m.key]||Infinity)).map(b=>b.id)
    if(ids.length)orders.push({scope:m.id,name:'',ids})
   }
   set[0]={...set[0],orders,[pref]:prefs,imports118:[h,...sets[0].imports118||[]]}
   const unresolved=selected.filter(x=>x.action==='add'&&(x.similar.length||x.conflict||x.bad&&original.length)).length
   const size=new Blob([JSON.stringify(pack(next,set))]).size
   screen((unresolved?'<p role="alert">'+t('Erillisinä lisättävät epäselvät painokset','Uncertain editions added separately')+' · '+unresolved+'</p>'+check('separate',t('Hyväksyn erilliset painokset','Accept separate editions'),false):'')+'<p>'+t('Uusia lukukertoja','New reads')+' '+(h.reads||0)+' · '+t('Aloituspäiviä','Start dates')+' '+(h.starts||0)+' · '+t('Arvosteluja','Reviews')+' '+(h.reviews||0)+' · '+t('Tunnelmia','Moods')+' '+(h.moods||0)+' · '+t('Varoituksia','Warnings')+' '+(h.warnings||0)+' · '+(size/1048576).toFixed(2)+' MiB</p><h3>3 / 3 · '+t('Vahvista tuonti','Confirm import')+'</h3>'+Object.entries(labels()).map(([k,l])=>'<p>'+l+' · '+h[k]+'</p>').join('')+'<p>'+t('Rajattu pois','Excluded')+' · '+h.excluded+' · '+t('Virheitä','Errors')+' '+errors.length+'</p><p>'+t('Vain uudet ja päivitettävät tallennetaan. Muita kirjoja ei poisteta.','Only additions and updates will be saved. No other books will be removed.')+'</p>'+
    (duplicates.length?'<p role="alert">'+t('Valitse yksi tietue kohdetta kohti','Select one row per target')+' · '+esc(duplicates.join(', '))+'</p>':'')+btn('prev118',t('Takaisin','Back'))+btn('download118',t('Lataa raportti','Download report'))+btn('grSave',t('Tallenna','Save')+' · '+touched.length,true))
   $('#prev118').onclick=review;$('#download118').onclick=()=>report(h)
   const saveButton=$('#grSave')
   const deny=!touched.length||!!duplicates.length
   saveButton.disabled=deny||!!unresolved
   const accept=out.querySelector('[data-flag="separate"]')
   if(accept)accept.onchange=()=>saveButton.disabled=deny||!accept.checked
   saveButton.onclick=async()=>{
    saveButton.disabled=true;saveButton.innerHTML='<progress></progress> '+t('Tallennetaan…','Saving…')
    try{
     if(!current())throw Error()
     if(uid){
      const settings=await share101('settings')
      const shared=set.filter(r=>dest.has(r.id)&&settings.rooms?.[r.id]&&settings.rooms[r.id].mode!=='private')
      if(shared.length&&!confirm(t('Jaetut hyllyt: ','Shared shelves: ')+shared.map(r=>r.name).join(', ')+' · '+t('Jatketaanko?','Continue?')))return
     }
     if(!current()||!saveButton.isConnected||accept&&!accept.checked)throw Error()
     if(await save(next,'stats',set)&&uid===owner){
      modal(t('Tuonti valmis','Import complete'),'<p>'+t('Lisätty','Added')+' '+h.add+' · '+t('Päivitetty','Updated')+' '+h.update+'</p>'+btn('json118',t('Lataa raportti','Download report'))+btn('again118',t('Tuontihistoria','Import history')))
      $('#json118').onclick=()=>report(h)
      $('#again118').onclick=()=>{open(sg);$('#intro118 details').open=true}
     }
    }catch{notice101(t('Päivitä kirjasto ja tarkista yhteys ennen uutta tuontia.','Refresh the library and check the connection before retrying.'))}
    finally{saveButton.disabled=false;saveButton.textContent=t('Tallenna','Save')}
   }
  }
  setup()
 }
}
function details(b){
 if(!b.grSource)return ''
 const g=b.grSource
 return '<details><summary>Goodreads'+(g.average?' · '+esc(g.average)+' / 5':'')+'</summary><p>'+t('Yksityiset tuontitiedot','Private import data')+'</p>'+Object.entries(g.story?.g||g).filter(([k,v])=>v&&k!=='review').map(([k,v])=>'<p>'+esc(field(k))+' · '+esc(v)+'</p>').join('')+(g.review?'<details><summary>'+t('Alkuperäinen arvostelu · voi sisältää juonipaljastuksia','Original review · may contain spoilers')+'</summary>'+esc(g.review)+'</details>':'')+'</details>'
}
return {trackEdits,preserveOrder,open,analyze,convert,plan,details}
})()

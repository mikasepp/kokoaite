// Private review data travels in the existing versioned shelf. Public votes are snapshots.
const categories103=[
 ['Juoni','Plot'],['Hahmot ja hahmokehitys','Character development'],['Maailmanrakennus','Worldbuilding'],['Kirjoitustyyli','Writing style'],['Tunnelma','Atmosphere'],['Sujuvuus','Readability'],['Loppuratkaisu','Ending'],['Omaperäisyys','Originality'],['Tunteisiin vetoavuus','Emotional impact'],
 ['Informatiivisuus','Information'],['Luotettavuus','Reliability'],['Selkeys','Clarity'],['Hyödyllisyys','Usefulness'],['Kuvitus','Illustrations'],['Visuaalinen kerronta','Visual storytelling'],['Ikätasolle sopivuus','Age suitability'],
 ['Lukijan ääni','Narrator voice'],['Eläytyminen','Performance'],['Äänenlaatu','Audio quality'],['Käännös','Translation'],['Taitto','Layout'],['Painolaatu','Print quality'],['Sidonta','Binding']
]
const moods103=['Synkkä|Dark','Hauska|Funny','Jännittävä|Suspenseful','Surullinen|Sad','Lohdullinen|Comforting','Romanttinen|Romantic','Ajatuksia herättävä|Thought-provoking','Yllättävä|Surprising','Ahdistava|Disturbing','Hyvän mielen kirja|Feel-good','Eeppinen|Epic','Koskettava|Moving','Seikkailullinen|Adventurous','Haastava|Challenging','Tunteikas|Emotional','Toiveikas|Hopeful','Informatiivinen|Informative','Inspiroiva|Inspiring','Kevyt|Lighthearted','Mystinen|Mysterious','Pohdiskeleva|Reflective','Rentouttava|Relaxing','Jännitteinen|Tense']
const num103=n=>Number(n).toLocaleString(en?'en':'fi',{maximumFractionDigits:2})
const norm103=s=>String(s||'').normalize('NFC').toLowerCase().replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const author103=s=>norm103(s).split(' ').sort().join(' ')
function related103(b){
 return books.filter(x=>!x.nook&&workKey(x)===workKey(b)&&(!x.part||!b.part||String(x.part)===String(b.part)))
}
function records103(b){return Array.isArray(b.reviews103)?b.reviews103.filter(r=>r&&typeof r==='object'):[]}
function current103(b){return records103(b).find(r=>r.key==='book')||{}}
function review103(b,key='book'){
 const all=records103(b),r=all.find(x=>x.key===key)||{},base=key==='book'
 const buttons=(text,id)=>'<button type="button" class="wide" id="'+id+'">'+text+'</button>'
 const opts=(arr,v)=>arr.map(([k,l])=>'<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(l)+'</option>').join('')
 const question=(k,label,list)=>'<label>'+label+'<select name="'+k+'">'+opts([['','—'],...list.map((s,i)=>[String(i),t(...s.split('|'))])],r[k])+'</select></label>'
 const sessions=logs(b).map((s,i)=>['read-'+i+'-'+s.start+'-'+s.end,(i+1)+'. '+(dateText(s.end)||dateText(s.start)||'—')])
 for(const x of all)if(x.key!=='book'&&!sessions.some(a=>a[0]===x.key))sessions.push([x.key,x.day+' · '+t('Aiempi arvio','Earlier review')])
 const scale=(name,label,value)=>'<label class="scale103">'+label+'<select name="'+name+'">'+opts([['','—'],...Array.from({length:20},(_,i)=>[String(i+1),num103((i+1)/4)+' / 5'])],String(Math.round(value*4)))+'</select></label>'
 const group=(label,ids,open)=>'<details '+(open?'open':'')+'><summary>'+label+'</summary>'+ids.map(i=>scale('c'+i,t(...categories103[i]),r.cats?.['c'+i]/4)).join('')+'</details>'
 const genre=norm103(b.genre)
 modal(t('Oma arvostelu','My review'),'<form class="review103"><strong>'+esc(b.title)+'</strong><small>'+t('Yksityinen · Jakaminen valitaan erikseen kirjan sivulla.','Private · Choose sharing separately on the book page.')+'</small>'+
 '<label>'+t('Arvion kohde','Review for')+'<select name="target">'+opts([['book',t('Kirja','Book')],...sessions],key)+'</select></label>'+
 scale('overall',t('Kokonaisarvosana','Overall rating'),base?b.rating:r.rating)+
 group(t('Teos','Work'),[0,1,2,3,4,5,6,7,8],true)+group(t('Tietokirja','Nonfiction'),[9,10,11,12],/tieto|nonfiction/.test(genre))+
 group(t('Kuvitus ja lastenkirjat','Illustration and children’s books'),[13,14,15],/lasten|sarjakuva|comic|children/.test(genre))+
 group(t('Painos ja käännös','Edition and translation'),b.format==='audio'?[16,17,18,19]:b.format==='ebook'?[19,20]:[19,20,21,22],false)+
 buttons(t('Käytä kategorioiden keskiarvoa','Use category average'),'avg103')+
 field('heading',t('Otsikko','Title'),r.heading)+field('day',t('Arvostelupäivä','Review date'),r.day||today(),'date')+
 '<label>'+t('Arvostelu','Review')+'<textarea name="body" rows="5">'+esc(base?b.review:r.body)+'</textarea></label>'+
 '<label><input type="checkbox" name="hiddenText" '+((base?b.spoiler:r.hiddenText)?'checked':'')+'>'+t('Piilota koko teksti','Hide entire review')+'</label>'+
 '<details><summary>'+t('Juonipaljastukset','Spoilers')+'</summary><textarea name="secret">'+esc(r.secret)+'</textarea></details>'+
 story118.editor(r)+
 question('again',t('Lukisitko uudelleen?','Read again?'),['Kyllä|Yes','Ehkä|Maybe','En|No'])+
 question('recommend',t('Suosittelisitko?','Recommend?'),['Kyllä|Yes','Tietyille lukijoille|To some readers','En|No'])+
 question('pace',t('Etenemistahti','Pace'),['Hidas|Slow','Rauhallinen|Relaxed','Tasainen|Steady','Nopea|Fast','Hengästyttävä|Breathless'])+
 '<details><summary>'+t('Tunnelmat','Moods')+'</summary>'+moods103.map((m,i)=>'<label><input type="checkbox" name="moods" value="'+i+'" '+((r.moods||entries992(b).map(e=>String(moods103.findIndex(x=>x.split('|').some(l=>norm103(l)===norm103(e.mood)))))).includes(String(i))?'checked':'')+'>'+t(...m.split('|'))+'</label>').join('')+'</details>'+
 '<button class="wide primary">'+t('Tallenna','Save')+'</button>'+buttons(t('Takaisin kirjaan','Back to book'),'back103')+buttons(t('Poista tämä arvio','Delete this review'),'del103')+'</form>')
 const f=$('.review103'),el=f.elements
 let dirty=false
 f.oninput=e=>{if(e.target!==el.target)dirty=true}
 const leave=()=>!dirty||confirm(t('Hylätäänkö muutokset?','Discard changes?'))
 el.target.onchange=()=>{if(leave())review103(b,el.target.value);else el.target.value=key}
 $('#back103').onclick=()=>{if(leave())show(b)}
 const values=()=>Object.fromEntries([...new FormData(f)].filter(([k,v])=>/^c\d+$/.test(k)&&v).map(([k,v])=>[k,+v]))
 $('#avg103').onclick=()=>{
  const a=Object.values(values())
  if(a.length){el.overall.value=Math.round(a.reduce((x,y)=>x+y)/a.length);dirty=true}
  else notice101(t('Arvioi ensin yksi kategoria.','Rate a category first.'))
 }
 async function write(remove){
  if(!f.isConnected||active!==b)return
  const d=new FormData(f),rating=+d.get('overall')/4,body=d.get('body'),hiddenText=d.has('hiddenText')
  const reviews103=all.filter(x=>x.key!==key)
  if(!remove)reviews103.push({key,...story118.fields(d),heading:d.get('heading'),day:d.get('day'),secret:d.get('secret'),cats:values(),moods:d.getAll('moods'),pace:d.get('pace'),again:d.get('again'),recommend:d.get('recommend'),...(!base?{rating,body,hiddenText}:{})})
  if(await change({reviews103,...(base?{rating:remove?0:rating,review:remove?'':body,spoiler:!remove&&hiddenText}:{})})&&!dialog.open)show(books.find(x=>x.id===b.id))
 }
 f.onsubmit=e=>{e.preventDefault();write(false)}
 $('#del103').onclick=()=>{if(confirm(t('Poistetaanko valittu yksityinen arvio ja sen tähdet? Aiemmat yhteisöjaot säilyvät.','Delete this private review and stars? Existing shares remain.')))write(true)}
}
const ol103=s=>String(s||'').match(/^(?:\/works\/)?(OL\d+W)$/i)?.[1].toUpperCase()
async function hash103(s){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
 return 't'+Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
const title32=s=>norm103(s).replace(/^the (?=.+ .+)/,'')
function match103(b,names,title,authors,year){
 if(!names.some(n=>title32(n)===title32(title))||!b.author||!authors?.some(a=>author103(a)===author103(b.author)))return false
 if(b.originalYear&&year&&+year!==+b.originalYear)return false
 const part=String(b.part||'')
 const no=String(title).match(/(?:#|osa |part |vol\.? )(\d+)/i)?.[1]
 return !(part&&no&&part!==no)
}
async function lookup103(b,links,old,render,signal,needed=['ol','gb']){
 const code=photoISBN(b.isbn),ids=[...new Set([code,...links.map(x=>photoISBN(x.isbn))].filter(Boolean))]
 const names=[...new Set([b.originalTitle,...links.map(x=>x.originalTitle),...links.map(x=>x.title),b.title].filter(Boolean))]
 const author=byline(b.author),enc=encodeURIComponent
 const result={...old},errors={}
 let googleUntil=0
 async function get(url,k){
  try{
   if(signal.aborted||errors[k]===429||k==='other'&&errors.ol===429)return {}
   const r=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(7000)]),referrerPolicy:'no-referrer'})
   if(r.status===404)return {}
   if(r.status===429){if(k==='other')k='ol';errors[k]=429;try{localStorage['limit1031:'+k]=Date.now()+900000}catch{};return {}}
   if(!r.ok)throw Error()
   if(k==='gb'){
    const cc=r.headers.get('cache-control')||''
    const seconds=Number(cc.match(/(?:^|,|\s)max-age=(\d+)/i)?.[1]||0)
    googleUntil=/no-store|no-cache/i.test(cc)?0:Date.now()+1000*Math.max(0,Math.min(seconds-Number(r.headers.get('age')||0),86400))
   }
   const json=await r.json()
   if(k==='gb'||k==='ol'||k==='other')try{localStorage.removeItem('limit1031:'+(k==='other'?'ol':k))}catch{}
   return json
  }catch{errors[k]??=true;return {}}
 }
 const ol='https://openlibrary.org',google='https://www.googleapis.com/books/v1/volumes?q='
 async function open(){
  let id=ol103(b.work)||links.map(x=>ol103(x.work)).find(Boolean)||ol103(old.ol?.id)
  for(const isbn of ids.slice(0,3)){
   if(id||signal.aborted)break
   const ed=await get(ol+'/isbn/'+isbn+'.json','ol')
   if(ed.works?.length===1)id=ol103(ed.works[0].key)
  }
  let hit
  for(const name of names.slice(0,4)){
   if(id||!author||signal.aborted)break
   const docs=(await get(ol+'/search.json?title='+enc(name.replace(/^the (?=.+ .+)/i,''))+'&author='+enc(author)+'&fields=key,title,author_name,first_publish_year,ratings_average,ratings_count&limit=10','ol')).docs||[]
   let ok=docs.filter(x=>match103(b,names,x.title,x.author_name,x.first_publish_year)&&ol103(x.key))
   const strict=ok.filter(x=>x.title.toLowerCase().replaceAll('’',"'")===name.toLowerCase().replaceAll('’',"'"))
   if(strict.length===1)ok=strict
   if(ok.length===1){hit=ok[0];id=ol103(hit.key)}
  }
  let avg=hit?.ratings_average,count=hit?.ratings_count,title=hit?.title
  if(id){
   const path=ol+'/works/'+id
   if(!title)title=(await get(path+'.json','ol')).title
   {
    const summary=(await get(path+'/ratings.json','ol')).summary
    if(summary?.average){avg=summary.average;count=summary.count}
   }
   if(title&&!names.includes(title))names.unshift(title)
  }
  // Finnish editions may be separate OL works. MARC 240$a is a uniform title.
  let original=b.originalTitle||links.find(x=>x.originalTitle)?.originalTitle
  if(!original&&author&&!signal.aborted&&(!avg||/^(fi|fin|suomi|finnish)$/i.test(b.language||''))){
   const fin=await get('https://api.finna.fi/v1/search?limit=6&type='+(code?'ISN':'Title')+'&lookfor='+enc(code||b.title)+'&field[]=title&field[]=nonPresenterAuthors&field[]=fullRecord','fin')
   const titles=new Map()
   for(const rec of fin.records||[]){
    if(!match103(b,[b.title],rec.title,rec.nonPresenterAuthors?.map(a=>a.name))||typeof rec.fullRecord!=='string')continue
    const xml=new DOMParser().parseFromString(rec.fullRecord,'application/xml')
    const field=xml.querySelector('datafield[tag="240"]')
    if(!field||field.querySelector('subfield[code="n"],subfield[code="p"]'))continue
    const str=field.querySelector('subfield[code="a"]')?.textContent?.trim().replace(/[. ]+$/,'')
    if(str&&str.length<300)titles.set(norm103(str),str)
   }
   if(titles.size===1)original=[...titles.values()][0]
  }
  if(original&&norm103(original)!==norm103(b.title)&&!signal.aborted){
   if(!names.includes(original))names.unshift(original)
   const other=await get(ol+'/search.json?title='+enc(original.replace(/^the (?=.+ .+)/i,''))+'&author='+enc(author)+'&fields=key,title,author_name,first_publish_year,ratings_average,ratings_count&limit=10','other')
   const safe=(other.docs||[]).filter(x=>match103(b,[original],x.title,x.author_name)&&ol103(x.key))
   const strict=safe.filter(x=>x.title.toLowerCase().replaceAll('’',"'")===original.toLowerCase().replaceAll('’',"'"))
   const best=strict.length===1?strict[0]:safe.length===1?safe[0]:null
   if(best&&ol103(best.key)!==id){
    const candidate=ol103(best.key)
    const summary=(await get(ol+'/works/'+candidate+'/ratings.json','other')).summary
    const value=summary?.average||best.ratings_average
    const votes=summary?.count||best.ratings_count
    if(value&&(!avg||votes>count)){id=candidate;title=best.title;avg=value;count=votes}
   }
   if(!avg&&errors.other)errors.ol=errors.other
  }
  if(avg&&errors.ol!==429)delete errors.ol
  if(avg||!errors.ol)result.ol={id,avg,count,title,at:Date.now()}
  else if(id)result.ol={...old.ol,id,title:title||old.ol?.title}
  render(result,errors,'ol')
 }
 async function booksApi(){
  const queries=[...ids.slice(0,2).map(i=>'isbn:'+i),...names.slice(0,3).filter(()=>author).map(n=>'intitle:"'+n+'" inauthor:"'+author+'"')]
  let best
  for(const q of queries){
   if(signal.aborted)return
   const json=await get(google+enc(q),'gb')
   if(errors.gb)break
   for(const v of json.items||[]){
    const x=v.volumeInfo
    if(!x?.averageRating||!v.id)continue
    const exact=x.industryIdentifiers?.some(i=>ids.includes(photoISBN(i.identifier)))
    if(!exact&&!match103(b,names,x.title,x.authors))continue
    if(!exact&&/omnibus|box set|collection|yhteisnide|vol\. ?\d/i.test(x.subtitle||''))continue
    if(!best||+x.ratingsCount>+best.count)best={avg:x.averageRating,count:x.ratingsCount,id:v.id}
   }
   if(best)break
  }
  if(best||!errors.gb)result.gb={...best,at:Date.now(),until:googleUntil}
  render(result,errors,'gb')
 }
 if(needed.includes('ol'))await open()
 else if(old.ol?.title&&!names.includes(old.ol.title))names.unshift(old.ol.title)
 if(!signal.aborted&&needed.includes('gb'))await booksApi()
 return result
}
function panel103(b){
 return '<section id="scores103"><button class="wide" id="mine103">'+t('Oma arvosana','My rating')+' · '+svg104('star',true)+' '+(b.rating?num103(b.rating):'—')+' ›</button><details><summary id="community103">Kokoaite</summary><div id="plot103"></div></details><div id="votes103"></div><div hidden id="ol103"></div><div hidden id="gb103"></div><details><summary>'+t('Arvosanojen haku','Rating lookup')+'</summary><small>'+t('Haku välittää ISBN:n, teostunnisteen, nimen ja tekijän Finnalle, Open Librarylle ja Google Booksille. Open Libraryn julkiset teostiedot voidaan tallentaa yhteiseen välimuistiin. Asetus koskee tätä selainta ja tiliä.','Lookup sends ISBN, work ID, title and author to Finna, Open Library and Google Books. Public Open Library metadata may be cached across accounts. Setting applies to this browser and account.')+'</small><label><input id="auto103" type="checkbox">'+t('Hae automaattisesti','Look up automatically')+'</label></details><button class="wide" id="refresh103">'+t('Hae tai päivitä arvosanat','Fetch or refresh ratings')+'</button></section>'
}
// A service response never accepts or changes the user's private vote key.
async function shared72(b,code,signal){
 if(!uid||!code||!db?.functions||!books.some(x=>x.id===b.id&&valid106(x)&&photoISBN(x.isbn)===code))return
 try{
  const owner=uid
  const {data,error}=await memo1175('rating:'+code,()=>db.functions.invoke('work-cache-1072',{body:{isbn:code},signal:AbortSignal.timeout(15000)}),()=>0)
  if(owner!==uid)return
  if(error||signal.aborted||!data||data.state==='skip')return
  if(data.state==='later')return {retry:true}
  if(data.state!=='hit')return
  const x=data.data||{},id=ol103(x.id)
  if(!id)return {empty:true,ttl:data.ttl}
  return {id,title:x.title,year:x.year,avg:x.avg,count:x.count,at:Date.now(),until:Date.now()+1000*Math.max(1,Math.min(+data.ttl||1,604800)),shared:true}
 }catch{return}
}
async function scores103(b){
 const root=$('#scores103'),owner=uid,links=related103(b),code=photoISBN(b.isbn)
 const alive=()=>dialog.open&&root.isConnected&&uid===owner
 const auto=$('#auto103'),refresh=$('#refresh103'),pref='koAuto103:'+(owner||'demo')
 const cacheKey=await hash103(JSON.stringify(['v32',owner,workKey(b),b.part,b.originalYear,links.map(x=>[x.title,x.originalTitle,x.isbn,x.work])]))
 if(!alive())return
 let cache={}
 try{
  cache=JSON.parse(localStorage['scores103:'+cacheKey]||'{}')||{}
  if(cache.gb){delete cache.gb;localStorage['scores103:'+cacheKey]=JSON.stringify(cache)}
  if(cache.ol?.until&&cache.ol.until<=Date.now())cache.ol={voteId:cache.ol.voteId}
 }catch{}
 const memory=ratings51.get(b)
 if(memory?.gb?.until>Date.now())cache.gb=memory.gb
 const current=$('#community103'),plot=$('#plot103'),votes=$('#votes103')
 const primary=links.find(x=>x.originalTitle)?.originalTitle||b.originalTitle||b.title
 const raw=b.work&&!ol103(b.work)?workKey(b):[author103(b.author),norm103(primary),String(b.part||''),!b.author?(code||b.id):''].join('|')
 const fallback=await hash103(raw)
 if(!alive())return
 let key,legacy=false,seq=0,busy=false
 const format=x=>x?.avg>0&&x.avg<=5?num103(x.avg)+' / 5'+(x.count?' · '+num103(x.count)+' '+t('arviota','ratings'):''):t('Ei arvioita','No ratings')
 const action=(label,fn)=>control101(votes,label,fn)
 async function community(q=null,withParts=false){
  if(!owner||!db||!alive()||busy)return
  const serial=++seq
  busy=q!==null
  votes.replaceChildren();plot.replaceChildren()
  current.textContent='Kokoaite · …'
  try{
   const cats=withParts?Object.fromEntries(Object.entries(current103(b).cats||{}).filter(([k])=>/^c\d+$/.test(k)&&+k.slice(1)<16)):{}
   const {data:x,error}=await db.rpc('ko_work103',{w:key,q,cats,replace_isbn:legacy&&q>0?code:null,previous_key:key!==fallback?fallback:null})
   if(error||!x)throw Error()
   if(!alive()||serial!==seq)return
   if(q>0){legacy=false;try{localStorage['vote103:'+owner+':'+key]=b.title}catch{}}
   current.textContent='Kokoaite · '+(x.count?format(x):t('Alle 5 arviota','Under 5 ratings'))
   plot.textContent=x.count?t('Tähtijakauma · neljännekset pyöristetty ylöspäin','Distribution · quarters rounded up'):t('Tilastot näkyvät viidestä jaetusta arviosta alkaen.','Statistics appear from five shared votes.')
   const bar=(label,value,max,tail)=>{const row=document.createElement('div');row.className='bar103';row.innerHTML='<span>'+esc(label)+'</span><progress></progress><span>'+esc(tail)+'</span>';const p=row.querySelector('progress');p.max=max;p.value=value;plot.append(row)}
   if(x.bars)for(let i=5;i;i--)bar(i+' / 5',x.bars[i]||0,x.count,Math.round(100*(x.bars[i]||0)/x.count)+' %')
   if(x.parts){
    plot.append(t('Yhteisö / oma','Community / mine'))
    for(const [k,v] of Object.entries(x.parts))bar(t(...categories103[+k.slice(1)]),v,5,num103(v)+' / '+(current103(b).cats?.[k]?num103(current103(b).cats[k]/4):'—'))
   }
   if(key!==fallback&&!x.mine){
    const prev=await db.rpc('ko_work103',{w:fallback})
    if(serial!==seq||!alive())return
    if(prev.data?.mine)action(t('Peru aiempi nimellä jaettu arvio','Unshare earlier title rating')+' · '+num103(prev.data.mine/4),async()=>{
     const z=await db.rpc('ko_work103',{w:fallback,q:0});if(z.error)throw Error();community()
    })
   }
   if(x.mine)action(t('Peru jako','Unshare')+' · '+num103(x.mine/4),()=>community(0))
   if(b.rating>0){
    action(t('Jaa vain kokonaisarvosana','Share overall only')+' · '+num103(b.rating),()=>community(Math.round(b.rating*4)))
    if(Object.keys(current103(b).cats||{}).some(k=>+k.slice(1)<16))action(t('Jaa myös teoksen kategoriat','Share with work categories'),()=>community(Math.round(b.rating*4),true))
   }
   if(legacy)action(t('Peru aiempi ISBN-jako','Unshare previous ISBN vote'),async()=>{
    if(!alive())return
    const r=await db.rpc('ko_rating',{p_isbn:code,p_quarters:0})
    if(!r.error){legacy=false;community()}else notice101(t('Virhe','Error'))
   })
  }catch{if(alive()&&serial===seq){current.textContent='Kokoaite · '+t('Ei yhteyttä','Unavailable');action(t('Yritä uudelleen','Try again'),()=>community())}}
  finally{if(serial===seq)busy=false}
 }
 function display(data,errors={},only){
  if(!alive())return
  for(const k of only?[only]:['ol','gb']){
   const x=data[k],node=$('#'+k+'103'),name=k==='ol'?'Open Library':'Google Books'
   const url=k==='ol'?'https://openlibrary.org/works/'+encodeURIComponent(x?.id):'https://books.google.com/books?id='+encodeURIComponent(x?.id)
   node.hidden=!!errors[k]||!(x?.avg>0&&x.avg<=5)
   node.innerHTML=node.hidden?'':'<b>'+(x.id?'<a target="_blank" rel="noreferrer" href="'+url+'">'+name+' ↗</a>':name)+'</b> · '+format(x)+(k==='gb'?google1179(b.title):'')
  }
  const title=!errors.ol&&data.ol?.title
  if(!b.originalTitle)$('#original103').textContent=title&&norm103(title)!==norm103(b.title)?'Open Library · '+[title,data.ol.year].filter(Boolean).join(' · '):''
 }
 if(!owner)current.textContent=t('Kokoaite · Kirjaudu sisään','Kokoaite · Sign in')
 const id=ol103(cache.ol?.voteId||(!cache.ol?.shared&&cache.ol?.id))||ol103(b.work)
 key=id?.toLowerCase()||fallback
 ratings51.set(b,cache)
 display(cache)
 auto.checked=localStorage[pref]!=='0'
 let pendingAuto
 async function run(needed){
  if(refresh.disabled||!alive()||!books.some(x=>x.id===b.id&&valid106(x)))return
  refresh.disabled=true;const label=refresh.textContent;refresh.textContent=t('Haetaan…','Looking up…')
  const ctrl=new AbortController(),watch=setInterval(()=>{if(!alive()){clearInterval(watch);ctrl.abort()}},350)
  try{
   if(needed)pendingAuto=ctrl
   let todo=needed||['ol','gb']
   if(todo.includes('ol')){
    const hit=await shared72(b,code,ctrl.signal)
    if(!alive()||ctrl.signal.aborted)return
    if(hit&&!(hit.empty&&(!needed||ol103(b.work)))){
     todo=todo.filter(k=>k!=='ol')
     if(hit.retry){
      cache.ol={at:Date.now(),until:Date.now()+60000,shared:true}
     }else if(hit.empty){
      cache.ol={at:Date.now(),until:Date.now()+1000*Math.max(1,Math.min(+hit.ttl||1,43200)),shared:true}
     }else cache.ol=hit
     if(id)cache.ol.voteId=id
     display(cache,{},'ol')
    }
   }
   if(todo.length)cache=await lookup103(b,links,cache,display,ctrl.signal,todo)
   if(!alive()||ctrl.signal.aborted)return
   ratings51.set(b,cache)
   try{localStorage['scores103:'+cacheKey]=JSON.stringify({ol:cache.ol})}catch{}
   const next=!cache.ol?.shared&&ol103(cache.ol?.id)?.toLowerCase()
   if(next&&key!==next&&!busy){key=next;community()}
  }finally{clearInterval(watch);refresh.disabled=false;refresh.textContent=label}
 }
 refresh.onclick=()=>run()
 auto.onchange=()=>{localStorage[pref]=auto.checked?'1':'0';if(auto.checked)run(['ol','gb']);else pendingAuto?.abort()}
 const recentLimit={}
 const due=['ol','gb'].filter(k=>{
  if(+localStorage['limit1031:'+k]>Date.now()){recentLimit[k]=429;return false}
  return cache[k]?.until?Date.now()>=cache[k].until:Date.now()-(cache[k]?.at||0)>=7*86400000
 })
 if(auto.checked&&Object.keys(recentLimit).length)display(cache,recentLimit)
 if(auto.checked&&due.length&&books.some(x=>x.id===b.id&&!x.nook&&!x.decor&&!x.decoration))run(due)
 if(owner&&code){
  const r=await db.rpc('ko_my_ratings')
  legacy=!!r.data?.some(x=>x.isbn===code)
 }
 community()
}
function detail103(b){
 const root=dialog.querySelector('.details'),hero=dialog.querySelector('.hero'),cover=hero.querySelector('.book')
 root.classList.add('detail103')
 const r=current103(b),status=stateOf(b),author=byline(b.author),s=seriesLabel(b)
 const others=books.filter(x=>x.id!==b.id&&!x.nook&&!x.decor&&!x.decoration)
 const by=others.filter(x=>author&&author103(x.author)===author103(b.author))
 const series=others.filter(x=>s.series&&normSeries(seriesLabel(x).series)===normSeries(s.series)).sort((a,b)=>String(seriesLabel(a).part||'9999').localeCompare(String(seriesLabel(b).part||'9999'),'fi',{numeric:true}))
 const row=(name,list,parts=false)=>list.length?'<h3>'+name+'</h3><div class="strip103">'+list.slice(0,30).map(x=>'<div>'+book(x,Math.min(96/x.w,139/x.h),false)+'<small>'+esc([parts&&seriesLabel(x).part,x.title].filter(Boolean).join(' · '))+'</small></div>').join('')+'</div>':''
 const list=(name,items)=>modal(name,btn('show'+b.id,t('Takaisin kirjaan','Back to book'),'wide')+items.map(x=>btn('show'+x.id,esc(x.title),'wide')).join(''))
 const head=root.querySelector('h2')
 head.innerHTML='<small id="original103">'+esc(b.originalTitle)+'</small>'+(author?'<button class="plain" id="author103">'+esc(author)+' ›</button>':'')+'<button id="share103" class="plain">'+t('Jaa','Share')+' <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M12 15V3m-5 5 5-5 5 5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></button>'
 if(author)$('#author103').onclick=()=>author106(author,[b,...by],b)
 $('#share103').onclick=async()=>{
  const text=[b.title,author,b.isbn].filter(Boolean).join(' · ')
  try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);notice101(t('Kopioitu','Copied'))}}catch(e){if(e.name!=='AbortError')notice101(text)}
 }
 hero.classList.add('cover103')
 const tint=c=>{if(/^#[0-9a-f]{6}$/i.test(c))hero.style.setProperty('--tone103',c)}
 tint(b.tone||b.color)
 if(!b.tone&&b.cover)coverTone(b.cover).then(tint)
 cover.onclick=e=>{e.stopPropagation();hero.classList.toggle('zoom103');cover.setAttribute('aria-pressed',String(hero.classList.contains('zoom103')))}
 const tags=root.querySelector('.tags')
 const fav=control101(tags,b.favorite1031?t('Suosikki','Favourite'):t('Suosikiksi','Add favourite'),async()=>{
  if(active!==b)return
  if(await change({favorite1031:!b.favorite1031})&&!dialog.open)show(books.find(x=>x.id===b.id))
 })
 fav.insertAdjacentHTML('afterbegin',svg104('star',!!b.favorite1031)+' ');fav.className='plain';fav.style.marginTop='0';fav.setAttribute('aria-pressed',String(!!b.favorite1031))
 fav.title=t('Yksityinen suosikki','Private favourite')
 tags.insertAdjacentHTML('beforeend','<span>'+esc(b.wish?t('Toive','Wish'):holdingLabels()[holdingOf(b)])+'</span>')
 const tools=root.querySelector('.tools'),primary=document.createElement('div')
 primary.className='quick103'
 primary.innerHTML='<button class="primary"></button>'
 tools.classList.add('bookActions1044')
 tags.after(primary)
 primary.after(tools)
 const journalAction=()=>{journal(b);if(['unread','paused'].includes(status)){const sel=$('#journal').elements.status;sel.value='reading';sel.onchange()}}
 let [label,fn]=b.loan?[t('Merkitse palautetuksi','Mark returned'),()=>tools.querySelector('[data-a="loan"]').click()]:
 holdingOf(b)==='borrowed'?[t('Merkitse palautetuksi','Mark returned'),async()=>{if(await confirm101(t('Merkitäänkö laina palautetuksi?','Return borrowed book?'))&&active===b)change({holding:'other',copies:0})}]:
 b.wish?[t('Merkitse hankituksi','Mark acquired'),()=>tools.querySelector('[data-a="own"]').click()]:
 !copiesOf(b)&&status==='unread'?[t('Lisää kokoelmaan','Add to collection'),()=>tools.querySelector('[data-a="own"]').click()]:
 b.read?[b.rating?t('Näytä lukukokemus','View reading experience'):t('Arvostele kirja','Review book'),()=>review103(b)]:
 [status==='paused'?t('Jatka lukemista','Resume reading'):status==='reading'?t('Päivitä edistymistä','Update progress'):t('Aloita lukeminen','Start reading'),journalAction]
 primary.firstChild.textContent=label;primary.firstChild.onclick=fn
 // If the main action already changes ownership or returns a loan, show it only once.
 if(b.loan||holdingOf(b)!=='borrowed'&&(b.wish||!copiesOf(b)&&status==='unread')){
  const duplicate=tools.querySelector('[data-a="own"],[data-a="loan"]')
  if(duplicate)duplicate.hidden=true
 }
 $('#mine103').onclick=()=>review103(b)
 const desc=$('#desc103')
 if(desc&&b.description.length>220){
  const text=document.createElement('span');text.textContent=b.description.slice(0,220)+'…';desc.append(text)
  let expanded=false
  const toggle=control101(desc,t('Lue lisää','Read more'),()=>{expanded=!expanded;text.textContent=expanded?b.description:b.description.slice(0,220)+'…';toggle.textContent=expanded?t('Näytä vähemmän','Show less'):t('Lue lisää','Read more')})
 }else if(desc)desc.append(b.description)
 const extra=$('#related103')
 extra.innerHTML=row(t('Samasta sarjasta','In this series'),series,true)+row(t('Samalta kirjailijalta','By this author'),by)+
 (b.genre?'<button id="genre103">'+esc(b.genre)+' ›</button>':'')
 if(b.genre)$('#genre103').onclick=()=>list(b.genre,[b,...others.filter(x=>x.genre===b.genre)])
 editions71(extra,b)
 const own=$('#experience103')
 own.insertAdjacentHTML('afterbegin','<strong>'+esc(r.heading)+'</strong> '+esc(dateText(r.day))+(r.secret?'<details><summary>'+t('Juonipaljastukset','Spoilers')+'</summary><p>'+esc(r.secret)+'</p></details>':''))
 for(const x of records103(b))if(x.key!=='book')control101(own,[x.day,x.heading||t('Lukukerta','Reading session'),x.rating?num103(x.rating)+' / 5':''].filter(Boolean).join(' · '),()=>review103(b,x.key))
 scores103(b).catch(()=>{if(root.isConnected)$('#community103').textContent=t('Arvosanojen haku epäonnistui','Could not load ratings')})
}

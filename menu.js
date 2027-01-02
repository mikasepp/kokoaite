// Groups and actions are built per session so search and shortcuts follow the same permissions.
function groups988(){
 const all=books.filter(b=>!b.nook&&!b.decor&&!b.decoration)
 const count=f=>all.filter(f).length
 const entries=[]
 let group
 function section(id,fi,eng,d){
  group={id,name:t(fi,eng),d,items:[]};entries.push(group)
 }
 function item(id,fi,eng,extra='',n=null){
  group.items.push({id,label:t(fi,eng),extra,n,group:group.name})
 }
 section('library','Oma kirjasto','My library','M3 4h4v16H3z M9 4h4v16H9z M15 5l4-1 3 15-4 1z')
 item('rooms','Omat kirjahyllyt','My shelves','uusi luo ulkoasu create new appearance')
 item('pick985','Lisää omasta kirjastosta','Add from library')
 item('visibleShelves','Hyllyjen näkyvyys','Shelf visibility')
 item('layouts','Tallennetut järjestykset','Saved layouts')
 item('authors','Kirjailijat','Authors')
 item('series','Kirjasarjat','Series')
 item('tags988','Omat tunnisteet','My tags','tagit tag')
 item('loans','Lainat','Loans')
 item('wish','Toivelista','Wishlist')
 item('duplicates','Kaksoiskappaleet','Duplicates','sama isbn')
 if(uid&&protectedShelf)item('trash','Roskakori','Trash')
 section('reading','Lukeminen ja tilastot','Reading and stats','M3 3v18h18 M7 17v-6 M12 17V5 M17 17V8')
 item('journal988','Lukupäiväkirja','Reading journal')
 item('stats','Lukutilastot','Reading stats','genret kielet sivut genres languages pages')
 item('goal988','Lukutavoitteet','Reading goals')
 item('authors992','Kirjailijatilastot','Author statistics')
 item('draw992','Arvo seuraava kirja','Pick my next book')
 item('budget992','Kirjabudjetti','Book budget')
 item('past988','Lukuhistoria','Reading history')
 item('value988','Kirjaston arvo','Collection value')
 item('saving988','Kirjastolainojen säästöt','Library savings')
 item('dashboard985','Muokkaa kotisivua','Customise Home')
 section('fill','Täydennä kokoelmaa','Complete details','M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M7 10h6 M10 7v6')
 item('quality993','Tarkista kirjatiedot','Check book details')
 item('ratio993','Tarkista mittasuhteet','Check proportions')
 item('missing','Puuttuvat kirjatiedot','Missing details','kuvaus tekijä description',count(b=>missingFields988(b).length))
 item('cvBatch','Hae puuttuvat kansikuvat','Find missing covers','kansi kuvat',count(needsCover))
 item('noisbn988','Puuttuvat tai virheelliset ISBN:t','Missing or invalid ISBNs','',count(b=>!photoISBN(b.isbn)))
 item('fill97','Täydennä ISBN-tiedot','Fill edition details')
 item('genres989','Täydennä genret','Fill genres','genre')
 item('langs989','Täydennä lukukielet','Fill languages','kieli')
 item('size988','Täydennä kirjojen mitat','Fill book dimensions','koko size',count(auto97))
 item('prices985','Hintahaku','Price lookup','hinnat hinta vertailuhinta',count(b=>!Number.isFinite(value989(b))))
 if(uid){
  item('news97','Painospäivitykset','Edition updates','',unread97())
  item('checkCatalog','Tarkista yhteinen luettelo','Check shared catalog')
 }
 section('scan','Skannaus ja inventointi','Scan and inventory','M3 8V4h5 M16 4h5v4 M21 16v4h-5 M8 20H3v-4 M7 8v8 M10 8v8 M14 8v8 M17 8v8')
 item('scan988','Skannaa viivakoodi','Scan barcode')
 item('batch','Sarjaskannaus','Batch scan')
 item('shop','Kirjakauppatila','Bookshop mode')
 item('inventory','Inventointi','Inventory','hyllykuva raportit jatka shelf photo reports resume')
 item('places988','Kirjojen fyysiset sijainnit','Book locations')
 section('community','Yhteisö','Community','M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M6 20v-2a6 5 0 0 1 12 0v2 M18 5a3 3 0 0 1 0 6 M19 13q3 1 3 5 M6 5a3 3 0 0 0 0 6 M5 13q-3 1-3 5')
 if(uid){
  item('clubs11','Kirjakerhot','Book clubs','kerho kutsu lukupiiri invite club')
  item('profile10','Oma profiili','My profile','käyttäjänimi kuva yksityisyys username privacy')
  item('inbox102','Ilmoitukset','Notifications','asetukset suositukset settings recommendations')
  item('shelves102','Kavereiden hyllyt','Friends’ shelves','vertailu compare')
  item('sharing101','Hyllyjen jakaminen','Shelf sharing','esikatselu yksityisyys preview privacy')
  item('directory101','Julkiset hyllyt','Public shelves')
  item('friends10','Kaverit','Friends','pyynnöt estot requests blocks')
  item('search10','Etsi kavereita','Find friends')
  item('myPhotos','Omat jaetut kuvat','My shared photos','kansi kannet selkämykset covers spines')
  item('votes988','Omat jaetut arvosanat','My shared ratings','arvostelut tähdet')
  item('myProps','Omat tietoehdotukset','My proposals')
  item('catalog988','Yhteinen kirjaluettelo','Shared catalog')
 }
 item('rules988','Yhteisön pelisäännöt','Community guidelines')
 section('data','Tuonti ja vienti','Import and export','M3 7h17l-4-4 M21 17H4l4 4 M16 11l4-4 M8 13l-4 4')
 item('sgImport','Tuo StoryGraphista','Import StoryGraph','csv')
 item('imports118','Tuontihistoria','Import history','history')
 item('grImport','Tuo Goodreadsista','Import Goodreads','csv')
 item('csv','Vie CSV','Export CSV')
 item('html','Vie hylly HTML','Export shelf HTML')
 item('backup','Lataa varmuuskopio','Download backup','json')
 item('restore','Palauta kopio','Restore copy','json varmuuskopio backup')
 if(uid&&protectedShelf)item('history','Kirjaston versiohistoria','Library version history')
 section('settings','Asetukset','Settings','M3 6h4m4 0h10 M3 12h10m4 0h4 M3 18h4m4 0h10 M7 4h4v4H7z M13 10h4v4h-4z M7 16h4v4H7z')
 item('navSettings46','Alavalikko','Bottom navigation','Samsung selain vieritys nuoli plus')
 item('searchPrefs104','Haku ja pikatoiminnot','Search and shortcuts','historia painokset history')
 item('unread1031','Lukematta-hylly','Unread shelf','lukematon hyllyt rajaukset omistetut')
 item('lookup1031','Arvosanahaku','Rating lookup','arvosanat automaattinen ratings')
 item('region11','Alue ja analytiikka','Region and analytics')
 if(uid){
  item('account','Oma tili','My account')
  item('password','Vaihda salasana','Change password')
 }
 item('language','Kieli · English','Language · Suomi')
 if(uid)item('logout','Kirjaudu ulos','Sign out')
 item('dashboard985','Muokkaa kotisivua','Customise Home')
 item('visibleShelves','Hyllyjen näkyvyys','Shelf visibility')
 item('rooms','Kirjahyllyjen ulkoasu','Shelf appearance')
 item('storage988','Kuvien tallennustila','Image storage','kuvat storage')
 if(uid)item('privacy','Tietosuojaseloste','Privacy notice')
 item('personal988','Omien tietojen hallinta','Manage my data')
 if(!uid)item('reset','Palauta esimerkkikirjat','Restore sample books')
 if(!uid||protectedShelf)item(uid?'clear97':'clear',uid?'Tyhjennä oma kirjasto':'Tyhjennä demohylly',uid?'Clear my library':'Clear demo shelf')
 section('help','Ohjeet ja palaute','Help and feedback','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2l-2 2v1 M12 17v.2')
 item('help98','Käyttöohjeet','Help','ohjeet')
 item('start988','Pikaopas','Quick start')
 item('releaseNotes','Muutoshistoria','Release notes','versio päivitykset')
 if(uid){
  item('feedback','Anna palautetta','Send feedback')
  item('bug988','Ilmoita virheestä','Report a bug','virheilmoitus')
 }
 item('about988','Tietoa Kokoaiteesta','About Kokoaite','tietolähteet sources')
 if(uid&&tester531===uid){
  section('qa','Testaus','Testing','M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 13l3 3 5-6')
  item('qa531','Omat testit','My tests','testaus testing')
 }
 if(uid&&pilotAdmin){
  section('admin','Ylläpito','Administration','M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-6')
  item('report11','Analytiikka ja raportointi','Analytics and reports')
  item('manage','Pilotin hallinta ja kutsut','Pilot and invitations','käyttäjät')
  item('reviewProps','Tietoehdotusten tarkistusjono','Proposal review queue')
  item('photoReview','Kuvailmoitukset ja laadunhallinta','Photo reports and moderation')
  item('notes988','Käyttäjäpalautteet','User feedback')
  item('bugs988','Virheilmoitukset','Bug reports')
 }
 return entries
}
const menuStyle988=document.createElement('style')
menuStyle988.textContent=`
#more988 input{margin:4px 0 12px;width:100%;font-size:16px}
.tiles988{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.tiles988 button{display:flex;position:relative;align-items:center;justify-content:center;flex-direction:column;gap:7px;min-height:88px;padding:11px 5px;font-size:15px;line-height:1.2;overflow-wrap:anywhere;hyphens:auto}
.tiles988 svg{width:26px;height:26px}
.tiles988 button:last-child:nth-child(odd){grid-column:span 2;flex-direction:row;min-height:48px}
.tiles988 b,.line988 b{border-radius:1em;padding:3px 7px;background:#a3372d;color:white;font-size:12px}
.tiles988 b{position:absolute;right:5px;top:5px}
.line988{display:flex;align-items:center;gap:6px;border-bottom:1px solid #8884}
.line988 button{background:transparent;color:inherit;border:0;text-align:left;overflow-wrap:anywhere;padding:10px 4px;min-height:46px}
.line988 button:first-child{flex:1}
.line988 button:last-child:not(:first-child){width:44px;text-align:center;font-size:22px}
.line988 button[aria-pressed=true]{color:#ac771b}
.line988 button[data-a=clear97],.line988 button[data-a=clear]{color:#b43425}
.line988 small{display:block;font-weight:400}
#more988 .quick988{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.quick988 button{font-size:14px;padding:7px 10px;overflow-wrap:anywhere}
#more988 .version988{display:block;margin:10px auto 0;background:none;color:inherit;border:0;font-size:13px;font-weight:400}
`
document.head.append(menuStyle988)
function menu988(category=''){
 const groups=groups988(),group=groups.find(g=>g.id===category),items=groups.flatMap(g=>g.items)
 const key='koPins988:'+(uid||'demo')
 const allowed=id=>!['logout','clear','clear97','reset'].includes(id)&&items.some(x=>x.id===id)
 function pins(){
  try{return [...new Set(JSON.parse(localStorage.getItem(key)||'[]'))].filter(allowed).slice(0,4)}catch{return []}
 }
 modal(group?.name||t('Lisää','More'),'<div id="more988">'+(group?'':'<input type="search" id="find988" placeholder="'+t('Hae toimintoa…','Find a feature…')+'" aria-label="'+t('Hae toimintoa','Find a feature')+'"><div id="quick988"></div>')+'<div id="list988"></div><small role="status" id="notice988"></small></div>')
 const root=$('#more988'),list=$('#list988'),search=$('#find988'),notice=$('#notice988'),badges={news97:uid?unread97():0}
 function action(x,quick=false){
  return btn(x.id,esc(x.label)+(quick?'':(x.n!=null?' · '+x.n:'')+(search?'<small>'+esc(x.group)+'</small>':'')))
 }
 function render(){
  root.append(notice);notice.textContent='';const saved=pins(),q=coverNorm(search?.value||'')
  if(search){
   root.querySelector('#quick988').innerHTML=q||!saved.length?'':'<div class="quick988">'+saved.map(id=>action(items.find(x=>x.id===id),true)).join('')+'</div>'
   if(!q){
    list.innerHTML='<div class="tiles988">'+groups.map(g=>'<button data-group988="'+g.id+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+g.d+'"/></svg>'+esc(g.name)+'<span data-count988="'+g.id+'"></span></button>').join('')+'</div>'+btn('releaseNotes',pilotLabel+' · 8bit Media','version988')+(!uid?'<small>'+t('Paikallinen demo · muutokset tallentuvat tähän selaimeen.','Local demo · changes stay in this browser.')+'</small>':'')
    paintCounts();return
   }
  }
  const seen=new Set()
  const rows=(group?group.items:items.filter(x=>coverNorm(x.label+' '+x.extra+' '+x.group).includes(q))).filter(x=>!seen.has(x.id)&&seen.add(x.id))
  const headings={account:t('Käyttäjätili','Account'),sgImport:t('Tuonti','Import'),dashboard985:t('Ulkoasu','Appearance'),storage988:t('Tallennustila','Storage'),privacy:t('Tietosuoja','Privacy'),clear:t('Vaaravyöhyke','Danger zone'),clear97:t('Vaaravyöhyke','Danger zone'),backup:t('Varmuuskopiot ja palautus','Backup and recovery'),csv:t('Vienti','Export')}
  list.innerHTML=rows.map(x=>{
   const on=saved.includes(x.id)
   const head=group&&['settings','data'].includes(category)&&headings[x.id]
   return (head?'<h3>'+head+'</h3>':'')+'<div class="line988">'+action(x)+'<span data-count988="'+x.id+'"></span>'+(allowed(x.id)?'<button data-pin988="'+x.id+'" aria-pressed="'+on+'" aria-label="'+esc((on?t('Poista pikavalinta ','Unpin '):t('Kiinnitä ','Pin '))+x.label)+'">'+svg104('star',on)+'</button>':'')+'</div>'
  }).join('')||t('Ei osumia','No results')
  if(category==='data')list.insertAdjacentHTML('beforeend',safetyMenu())
  paintCounts()
 }
 function paintCounts(){
  for(const node of root.querySelectorAll('[data-count988]')){
   const id=node.dataset.count988,g=groups.find(x=>x.id===id)
   const n=g?g.items.reduce((s,x)=>s+(badges[x.id]||0),0):id==='news97'?0:badges[id]
   node.innerHTML=n?'<b>'+n+'</b>':''
  }
 }
 root.refresh988=render; if(search)search.oninput=render
 root.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  const id=button.dataset.pin988
  if(button.dataset.group988)return menu988(button.dataset.group988)
  if(!id)return
  const saved=pins(),on=saved.includes(id)
  if(!on&&saved.length>=4){notice.textContent=t('Neljä pikavalintaa käytössä. Poista ensin yksi tähti.','Four shortcuts in use. Unpin one first.');notice.style.display='block';button.parentElement.after(notice);return}
  localStorage.setItem(key,JSON.stringify(on?saved.filter(x=>x!==id):[...saved,id]))
  notice.textContent='';root.append(notice);render()
  root.querySelector('[data-pin988="'+id+'"]')?.focus({preventScroll:true})
 }
 render()
 if(uid&&pilotAdmin&&(!group||category==='admin')){
  pilotRpc('list').then(({notes})=>{badges.bugs988=notes.filter(x=>x.kind==='bug').length;badges.notes988=notes.length-badges.bugs988;paintCounts()}).catch(()=>{})
  proposalCall({action:'queue'}).then(({rows})=>{badges.reviewProps=rows.filter(x=>x.state==='pending').length;paintCounts()}).catch(()=>{})
 }
 if(uid&&(!group||category==='community'))proposalCall({action:'mine'}).then(({rows})=>{
  const done=rows.filter(x=>['approved','rejected'].includes(x.state)).map(x=>x.id+'-'+x.state)
  const k='koSeen988:'+uid
  badges.myProps=done.filter(x=>!JSON.parse(localStorage.getItem(k)||'[]').includes(x)).length
  paintCounts()
  root.addEventListener('click',e=>{if(e.target.closest('[data-a=myProps]')){localStorage.setItem(k,JSON.stringify(done));badges.myProps=0;paintCounts()}})
 }).catch(()=>{})
}
async function votes988(){
 modal(t('Omat jaetut arvosanat','My shared ratings'),'<div id="mine988" aria-live="polite">…</div>')
 const root=$('#mine988'),owner=uid
 try{
  const {data,error}=await db.rpc('ko_my_ratings')
  if(error||!Array.isArray(data))throw Error()
  root.replaceChildren()
  function empty(){if(!root.children.length)root.textContent=t('Ei jaettuja arvosanoja.','No shared ratings.')}
  const byISBN=new Map(books.filter(b=>!b.nook).map(b=>[photoISBN(b.isbn),b]))
  const extra103=await db.rpc('ko_work103',{w:'mine'})
  if(owner!==uid||!root.isConnected)return
  if(extra103.error)throw Error()
  for(const {isbn,quarters,w} of [...data,...extra103.data]){
   const b=w?books.find(x=>ol103(x.work)?.toLowerCase()===w):byISBN.get(isbn),el=document.createElement('article')
   el.innerHTML='<p><b>'+esc(b?.title||isbn||localStorage["vote103:"+owner+":"+w]||w.slice(0,12))+'</b> · '+svg104('star',true)+' '+(quarters/4).toLocaleString(en?'en':'fi')+'</p>'+(b?btn('show'+b.id,t('Avaa kirja','Open book')):'')+' <button type="button">'+t('Peru jako','Unshare')+'</button>'
   root.append(el)
   const cancel=el.lastElementChild
   cancel.onclick=async()=>{
    if(uid!==owner)return
    cancel.disabled=true
    try{
     const r=w?await db.rpc('ko_work103',{w,q:0}):await db.rpc('ko_rating',{p_isbn:isbn,p_quarters:0})
     if(r.error)throw Error()
     el.remove();empty()
    }catch{cancel.disabled=false;cancel.textContent=t('Yritä uudelleen','Try again')}
   }
  }
  empty()
 }catch{root.textContent=t('Listaa ei saatu. Tarkista yhteys ja 0.9.8.8-tietokantapäivitys. Voit perua jaon myös kirjakortilta.','List unavailable. Check connection and the 0.9.8.8 migration. You can also unshare from a book.')}
}
function tags988(){
 const all=new Map()
 for(const b of books)for(const tag of b.tags||[]){
  const k=tag.toLowerCase()
  if(!all.has(k))all.set(k,{tag,items:[]})
  all.get(k).items.push(b)
 }
 const tags=[...all.values()].sort((a,b)=>a.tag.localeCompare(b.tag,en?'en':'fi'))
 modal(t('Omat tunnisteet','My tags'),'<div id="tags988">'+(tags.length?'':t('Lisää ensimmäinen tagi kirjakortilta.','Add your first tag on a book.'))+'</div>')
 for(const {tag,items} of tags){
  const el=document.createElement('details')
  el.innerHTML='<summary style="cursor:pointer;padding:14px 0;overflow-wrap:anywhere">#'+esc(tag)+' · '+items.length+'</summary><button>'+t('Nimeä tai yhdistä','Rename or merge')+'</button> <button>'+t('Poista tagi','Delete tag')+'</button>'+items.map(b=>btn('show'+b.id,esc(b.title),'wide')).join('')
  $('#tags988').append(el)
  async function changeTag(remove){
   const raw=remove?'':(await input101(t('Uusi tai olemassa oleva tagi','New or existing tag'),tag))
   if(raw===null||raw===tag)return
   const names=parseTags(raw)
   if(!remove&&names.length!==1)return notice101(t('Anna yksi tunniste.','Enter one tag.'))
   const target=all.get(names[0]?.toLowerCase())
   const name=target&&target.tag!==tag?target.tag:names[0]
   if(!(await confirm101((remove?t('Poista tunniste','Remove tag'):t('Muuta tunnistetta','Change tag'))+' #'+tag+(remove?'':' → #'+name)+' ('+items.length+')?')))return
   if(await save(books.map(b=>!b.tags?.length?b:{...b,tags:parseTags(b.tags.map(x=>x.toLowerCase()===tag.toLowerCase()?name:x).filter(Boolean).join(','))}))){
    if(tagFilter?.toLowerCase()===tag.toLowerCase()){tagFilter=name?.toLowerCase()||'';draw()}
    tags988()
   }
  }
  const [rename,del]=el.querySelectorAll('button')
  rename.onclick=()=>changeTag(false);del.onclick=()=>changeTag(true)
 }
}
function reading988(a){
 const title=groups988()[1].items.find(x=>x.id===a).label
 const all=books.filter(b=>!b.nook)
 const events=all.flatMap(b=>logs(b).map(x=>({...x,b}))).sort((a,b)=>b.end.localeCompare(a.end))
 if(a==='journal988'||a==='past988'){
  const history=a==='past988'
  const rows=history?events.map(x=>[x.b,dateText(x.end)||'–']):all.filter(b=>!b.wish).map(b=>[b,progressOf(b)])
  modal(title,'<input type="search" id="bookQuery988" aria-label="'+t('Hae kirjaa','Find book')+'" placeholder="'+t('Hae kirjaa','Find book')+'"><div id="bookList988"></div>')
  const query=$('#bookQuery988'),list=$('#bookList988')
  query.oninput=()=>list.innerHTML=rows.filter(([b])=>coverNorm(b.title+' '+authorTerms(b.author)).includes(coverNorm(query.value))).map(([b,text])=>btn('log'+b.id,esc(b.title)+' · '+esc(text),'wide')).join('')||t('Ei osumia','No results')
  query.oninput();return
 }
 const year=new Date().getFullYear(),years=[...new Set([year,...years99(),...events.map(x=>Number(x.end.slice(0,4))).filter(Boolean)])].sort((a,b)=>b-a)
 modal(title,(a==='value988'?'':'<label>'+t('Vuosi','Year')+'<select id="year988">'+options(Object.fromEntries(years.map(y=>[y,y])),String(year))+'</select></label>')+'<div id="metric988"></div>')
 const select=$('#year988'),root=$('#metric988')
 function paint(){
  const y=+(select?.value||year),done=events.filter(x=>x.end.startsWith(y+'-'))
  if(a==='goal988'){
   root.innerHTML=goal989(done,+rooms[0].goals?.[y]||0)+'<button class="wide">'+(rooms[0].goals?.[y]?t('Muokkaa tavoitetta','Edit goal')+' · '+rooms[0].goals[y]:t('Aseta tavoite','Set goal'))+'</button>'
   root.innerHTML+=overview99(y)
   root.querySelector('button').onclick=()=>targets99(y)
   root.querySelector('[data-a="calendar99"]').onclick=e=>{e.stopPropagation();calendar99(y)}
  }else root.innerHTML=annual985(done,a==='value988'?'value':'saving')
 }
 if(select)select.onchange=paint
 paint()
}
function menuAction988(a){
 switch(a){
 case 'clubs11':clubs11();break
 case 'inbox102':open102();break
 case 'shelves102':shelves102();break
 case 'sharing101':sharing101();break
 case 'directory101':directory101();break
 case 'profile10':case 'friends10':case 'search10':social10(a.slice(0,-2));break
 case 'quality993':audit993();break
 case 'ratio993':audit993(true);break
 case 'authors992':authors992();break
 case 'draw992':draw992();break
 case 'budget992':budget992();break
 case 'region11':region11();break
 case 'report11':if(uid&&pilotAdmin)report11();break
 case 'tags988':tags988();break
 case 'votes988':if(uid)votes988();break
 case 'goal988':case 'value988':case 'saving988':case 'journal988':case 'past988':reading988(a);break
 case 'genres989':case 'langs989':fill97(false,a==='genres989'?'genre':'language');break
 case 'size988':fill97(true);break
 case 'scan988':add();scan();break
 case 'place54':if(books.includes(active))move54([active]);break
 case 'places988':locations54();break
 case 'noisbn988':{
  const items=books.filter(b=>!b.nook&&!photoISBN(b.isbn)).sort((a,b)=>invName(a).localeCompare(invName(b)))
  modal(t('Tarkista ISBN','Check ISBN'),items.map(b=>btn('show'+b.id,esc(b.title),'wide')).join('')||t('Ei kirjoja','No books'))
  break
 }
 case 'storage988':modal(t('Kuvien tallennustila','Image storage'),imageStatus());break
 case 'personal988':modal(t('Omien tietojen hallinta','Manage my data'),btn('backup',t('Lataa varmuuskopio','Download backup'),'wide')+btn('csv',t('Vie CSV','Export CSV'),'wide')+(uid?pilotPrivacy()+btn('votes988',t('Omat jaetut arvosanat','My shared ratings'),'wide')+btn('myPhotos',t('Omat jaetut kuvat','My shared photos'),'wide'):''));break
 case 'about988':modal(t('Tietoa Kokoaiteesta','About Kokoaite'),'<p>Kokoaite · '+pilotLabel+'<br>8bit Media</p><h3>'+t('Tietolähteet','Sources')+'</h3><p>Finna · Open Library · Google Books · Apple Books · Project Gutenberg / Gutendex · Kokoaite</p>'+btn('releaseNotes',t('Muutoshistoria','Release notes'),'wide')+(uid?pilotPrivacy():''));break
 case 'rules988':modal(t('Yhteisön pelisäännöt','Community guidelines'),'<p>'+t('Jaa vain omia kuviasi ja tarkista painoksen ISBN. Älä julkaise henkilötietoja. Anna oma arviosi kirjasta. Ilmoita vääristä kuvista kuvan yhteydessä.','Share only your own photos and verify the edition ISBN. Keep personal details private. Give your own rating. Report incorrect photos on the image.')+'</p>'+btn('help98',t('Käyttöohjeet','Help'),'wide'));break
 case 'catalog988':{
  if(!uid)break
  modal(t('Yhteinen kirjaluettelo','Shared catalog'),'<form id="catalog988"><input required type="search" placeholder="ISBN"><button>'+t('Hae','Search')+'</button></form><div id="found988"></div>')
  const form=$('#catalog988'),out=$('#found988')
  let seq=0
  form.onsubmit=async e=>{
   e.preventDefault();const n=++seq
   out.textContent='…'
   const hits=await sharedBooks(form.querySelector('input').value)
   if(!out.isConnected||n!==seq)return
   results=hits||[]
   out.innerHTML=hits===null?t('Luettelo ei vastaa','Catalog unavailable'):hits.map((b,i)=>btn('hit'+i,esc([b.title,b.author,b.isbn].filter(Boolean).join(' · ')),'wide')).join('')||t('Ei osumia','No matches')
  };break
 }
 case 'qa531':testing531();break
 case 'bug988':case 'feedback':if(uid){feedback();$('#pilot select').value=a==='bug988'?'bug':'other'}break
 case 'notes988':case 'bugs988':if(pilotAdmin)pilotManage('list','',a==='bugs988'?'bug':'other');break
 case 'start988':showHelp('start');break
 default:return false
 }
 return true
}

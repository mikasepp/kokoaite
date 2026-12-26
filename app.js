const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
let en=localStorage.koLang?localStorage.koLang==='en':!navigator.language.startsWith('fi')
const t=(fi,eng)=>en?eng:fi, esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const colors=['#142d46','#803823','#175750','#794020','#203658','#344427','#661e27','#015365','#173f2c','#885917','#3f495a','#64442a']
const titles=['Salamurhaajan oppipoika','Kuninkaan salamurhaaja','Salamurhaajan taival','Dyyni','Dyynin messias','Hobitti','Taikuuden laiva','Hullu laiva','Kohtalon laiva','Taru sormusten herrasta','Majakka','Book Nook']
function seed(){return [0,1,2,3,11,4,6,7,8,5,9].map(i=>({id:i+1,art:i,nook:i===11,title:titles[i],color:colors[i],author:i===11?'':i===5||i===9?'J. R. R. Tolkien':i===3||i===4?'Frank Herbert':'Robin Hobb',series:i<3?'Näkijän taru':i<5?'Dyyni':i>=6&&i<=8?'Elolaivat':'',part:[1,2,3,1,2,'',1,2,3][i],genre:[3,4].includes(i)?'Sci-fi':'Fantasia',read:i<3,added:new Date().toISOString().slice(0,10),w:[144,147,150,155,121,129,148,148,148,158,145,98][i],h:[217,220,223,230,188,195,220,220,220,239,213,209][i],d:[34,42,52,48,21,24,44,47,51,64,32,89][i]}))}
let books=config.url?[]:JSON.parse(localStorage.koDemo||'null')||seed(), spine=localStorage.koView==='1',sort=localStorage.koSort||'manual',page='home',term='',db,uid,version=0,stream,reader
const paths=['M3 21V4h4v17z M10 21V3h4v18z M16 5l4-1 3 16-4 1z','M12 21L3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z','M12 2V22M2 12H22','M3 7H21L16 2M21 17H3L8 22','M4 20V10M12 20V3M20 20V6']
function icon(i){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'}
const btn=(a,b,c='')=>'<button class="'+c+'" data-a="'+a+'">'+b+'</button>'
function modal(title,html){stop();dialog.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close','✕','plain')+'</div>'+html;dialog.showModal();dialog.scrollTop=0}
function stop(){stream?.getTracks().forEach(x=>x.stop());reader?.stop();reader=null;stream=null}
dialog.onclose=stop
function options(obj,val){return Object.entries(obj).map(([k,v])=>'<option value="'+k+'" '+(val===k?'selected':'')+'>'+v+'</option>').join('')}
function draw(){
 document.documentElement.lang=en?'en':'fi';$('#lang').textContent=en?'FI':'EN'
 let labels=[t('Kirjahylly','Bookshelf'),t('Toiveet','Wishlist'),t('Lisää','Add'),t('Lainat','Loans'),t('Tilastot','Stats')]
 $('nav').innerHTML=['home','wish','add','loans','stats'].map((a,i)=>btn(a,icon(i)+(i===2?'':labels[i]),i===2?'plus':a===page?'current':'')).join('')
 let all=books.filter(b=>!b.nook&&!b.wish),count=all.filter(b=>b.read).length
 let title=labels[['home','wish','add','loans','stats'].indexOf(page)]
 main.innerHTML='<div class="pad"><div class="row"><h1>'+title+'</h1><small>'+(uid?'☁':t('Paikallinen demo','Local demo'))+'</small></div>'+
 (page==='stats'?'<h2>'+count+' / '+all.length+' '+t('luettu','read')+'</h2><progress style="width:100%" value="'+count+'" max="'+(all.length||1)+'"></progress><p>'+t('Hyllytilaa','Shelf space')+' ≈ '+(all.reduce((a,b)=>a+Number(b.d),0)/1000).toFixed(2)+' m</p>'+[...new Set(all.map(b=>b.author).filter(Boolean))].map(a=>'<p>'+esc(a)+' · '+all.filter(b=>b.author===a).length+'</p>').join(''):
 '<input type="search" id="search" placeholder="'+t('Hae kirjaa, kirjailijaa tai sarjaa…','Search books, authors or series…')+'" value="'+esc(term)+'"><div class="tools"><div class="switch">'+btn('covers',t('Kannet','Covers'),spine?'':'on')+btn('spines',t('Selkämykset','Spines'),spine?'on':'')+'</div><select id="sort">'+options({manual:t('Oma järjestys','Custom order'),author:t('Kirjailija','Author'),title:'A–Ö',genre:t('Genre','Genre'),series:t('Sarja','Series'),color:t('Väri','Colour'),added:t('Uusimmat','Newest'),read:t('Lukemattomat ensin','Unread first')},sort)+'</select></div>')+'</div><div id="rack"></div>'
 if($('#search')){$('#search').oninput=e=>{term=e.target.value;racks()};$('#sort').onchange=e=>{sort=localStorage.koSort=e.target.value;racks()};racks()}
}
function book(b,scale,side){
 let w=(side?b.d:b.w)*scale,h=b.h*scale,i=b.art,photo=side?b.back:b.cover
 let bg=photo?'background-image:url('+photo+')':(!side||b.nook)&&i!=null?'background-image:url(art.webp);background-size:400% 300%;background-position:'+i%4*100/3+'% '+Math.floor(i/4)*50+'%':''
 return '<button aria-label="'+esc(b.title)+'" data-a="show'+b.id+'" class="book '+(b.nook?'nook':'')+'" style="width:'+w+'px;height:'+h+'px;background-color:'+b.color+';'+bg+'">'+(photo||b.nook?'':side?'<span class="back">✦<span>'+esc(b.title)+'</span><b>'+esc(b.part||'◆')+'</b></span>':'<span class="face">'+esc(b.author)+'<strong>'+esc(b.title)+'</strong></span>')+'</button>'
}
function racks(){
 let el=$('#rack');if(!el||page==='stats')return
 let list=books.filter(b=>(page==='loans'?b.loan:page==='wish'?b.wish:!b.wish)&&[b.title,b.author,b.series,b.genre,b.isbn,b.loan].join(' ').toLowerCase().includes(term.toLowerCase()))
 if(sort!=='manual'){
 let sorted=list.filter(b=>!b.nook).sort((a,b)=>String(a[sort]||'').localeCompare(String(b[sort]||''),en?'en':'fi',{numeric:true})*(sort==='added'?-1:1)||(a.series&&a.series===b.series?a.part-b.part:0))
 list=list.map(b=>b.nook?b:sorted.shift())
 }
 if(!list.length){el.innerHTML='<div class="empty">'+t('Ei kirjoja tässä näkymässä','No books here')+'<p>'+btn('add',t('Lisää kirja','Add book'),'primary')+'</p></div>';return}
 let width=(el.clientWidth-14)*(spine?.93:.96),scale=Math.min(spine?1.14:.99,width/(spine?304:466),width/Math.max(...list.map(b=>spine?b.d:b.w)))
 let rows=[],row='',used=0
 for(let b of list){let size=(spine?b.d:b.w)*scale+(spine?0:3);if(row&&used+size>width){rows.push(row);row='';used=0}row+=book(b,scale,spine);used+=size}
 rows.push(row);el.innerHTML='<div class="shelf">'+rows.map(r=>'<div class="rack '+(spine?'spines':'')+'">'+r+'</div>').join('')+'</div>'
}
window.onresize=racks
let active
function show(b){
 active=b
 modal(b.nook?'Book Nook':b.title,'<div class="hero">'+book(b,Math.min(1.25,220/b.w,300/b.h),false)+'</div>'+
 (b.nook?'':'<h2>'+esc(b.author)+'</h2><p>'+[b.series,b.part,b.year,b.genre,b.pages&&b.pages+t(' s.',' pp.'),b.binding==='hard'?t('Kovakantinen','Hardcover'):b.binding==='soft'?t('Pehmeäkantinen','Paperback'):''].filter(Boolean).map(esc).join(' · ')+'</p><p>'+esc(b.description)+'</p><small>'+[b.isbn,b.w+' × '+b.h+' × '+b.d+' mm',b.acquired&&t('Hankittu ','Acquired ')+b.acquired,t('Lisätty ','Added ')+b.added,b.loan&&t('Lainassa · ','On loan · ')+b.loan].filter(Boolean).map(esc).join(' · ')+'</small><div class="tools">'+btn('read',b.read?t('✓ Luettu','✓ Read'):t('Merkitse luetuksi','Mark read'),b.read?'on':'')+btn('edit',t('Muokkaa','Edit'))+(b.wish?btn('own',t('Siirrä hyllyyn','Move to shelf')):btn('loan',b.loan?t('Palauta','Return'):t('Lainaa','Lend')))+'</div>')+
 '<p>'+t('Oma järjestys','Custom order')+'</p><div class="row">'+btn('left','← '+t('Siirrä','Move'))+btn('right',t('Siirrä','Move')+' →')+btn('remove',t('Poista','Delete'),'danger')+'</div>')
}
const field=(k,l,v='',type='text',extra='')=>'<label>'+l+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+extra+'></label>'
function edit(b){
 active=b
 let f=(k,l,type,extra)=>field(k,l,b[k],type,extra)
 modal(t('Kirjan tiedot','Book details'),'<form id="edit">'+f('title',t('Nimi','Title'),'text','required')+f('author',t('Kirjailija','Author'))+'<div class="grid">'+f('isbn','ISBN')+f('year',t('Julkaisuvuosi','Year'))+f('series',t('Sarja','Series'))+f('part',t('Osa','Part'))+f('genre','Genre')+f('pages',t('Sivuja','Pages'),'number','min="1"')+'</div><label>'+t('Sidos','Binding')+'<select name="binding">'+options({'':'—',hard:t('Kovakantinen','Hardcover'),soft:t('Pehmeäkantinen','Paperback')},b.binding)+'</select></label><label>'+t('Kuvaus','Description')+'<textarea name="description" rows="4">'+esc(b.description)+'</textarea></label>'+f('acquired',t('Hankittu','Acquired'),'date')+'<div class="grid">'+['w','h','d'].map((k,i)=>f(k,t(['Leveys','Korkeus','Paksuus'][i],['Width','Height','Thickness'][i])+' mm','number','required min="1" max="600"')).join('')+f('color',t('Väri','Colour'),'color')+'</div><small>'+t('Oletusmitat ovat arvioita.','Default dimensions are estimates.')+'</small>'+field('cover',t('Kansikuva','Cover photo'),'','file','accept="image/*"')+field('back',t('Selkämys','Spine photo'),'','file','accept="image/*"')+'<label><select name="wish">'+options({no:t('Kirjahylly','Bookshelf'),yes:t('Toiveet','Wishlist')},b.wish?'yes':'no')+'</select></label><button class="primary wide">'+t('Tallenna','Save')+'</button></form>')
 $('#edit').onsubmit=async e=>{
 e.preventDefault();let data=Object.fromEntries(new FormData(e.target)),next={...b}
 try{for(let k of ['cover','back']){if(data[k].size)next[k]=await photo(data[k]);delete data[k]}
 Object.assign(next,data,{wish:data.wish==='yes'});if(next.wish)next.loan=''
 await save(books.some(x=>x.id===b.id)?books.map(x=>x.id===b.id?next:x):[...books,next],next.wish?'wish':'home')
 }catch(err){alert(err.message)}
 }
}
async function photo(file){
 let img=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(1,720/Math.max(img.width,img.height))
 c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();return c.toDataURL('image/jpeg',.77)
}
function fresh(){return {id:Date.now(),w:145,h:215,d:32,color:colors[books.length%10],wish:page==='wish',added:new Date().toISOString().slice(0,10)}}
function add(){
 modal(t('Lisää kirja','Add book'),'<form class="row" id="lookup"><input required type="search" placeholder="'+t('ISBN tai nimi','ISBN or title')+'"><button class="primary">'+t('Hae','Search')+'</button></form>'+btn('scan',t('Skannaa viivakoodi','Scan barcode'),'wide')+'<section></section>'+btn('manual',t('Lisää käsin','Enter manually'),'wide')+btn('nook','+ Book Nook','wide'))
 $('#lookup').onsubmit=e=>{e.preventDefault();lookup($('#lookup input').value.trim())}
}
let results=[]
async function lookup(q){
 stop();let el=$('section');el.textContent=t('Haetaan…','Searching…')
 const isbn=q.replace(/[- ]/g,''),code=/^(\d{13}|\d{9}[\dX])$/i.test(isbn)
 const json=async url=>{let r=await fetch(url,{signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error();return r.json()}
 let hits=await Promise.allSettled([
 json('https://api.finna.fi/v1/search?limit=8&filter[]=~format%3A%220%2FBook%2F%22&type='+(code?'ISN':'Title')+'&lookfor='+encodeURIComponent(code?isbn:q)+'&field[]=title&field[]=nonPresenterAuthors&field[]=year&field[]=isbns&field[]=summary&field[]=physicalDescriptions').then(r=>r.records.map(x=>({title:x.title,author:x.nonPresenterAuthors?.[0]?.name||x.primaryAuthors?.[0]?.name,year:x.year,isbn:code?isbn:x.isbns?.[0],description:x.summary?.[0],pages:x.physicalDescriptions?.[0]?.match(/(\d+) s/)?.[1],source:'Finna'}))),
 json('https://openlibrary.org/search.json?limit=8&fields=title,author_name,first_publish_year,isbn,number_of_pages_median&'+(code?'isbn=':'title=')+encodeURIComponent(code?isbn:q)).then(r=>r.docs.map(x=>({title:x.title,author:x.author_name?.join(', '),isbn:code?isbn:'',source:'Open Library'})))])
 if(!el.isConnected)return
 results=hits.flatMap(r=>r.value||[]).filter(x=>x.title)
 el.innerHTML=results.length?'<small>'+t('Tarkista painos ennen tallennusta','Check edition before saving')+'</small>'+results.map((b,i)=>btn('hit'+i,esc([b.title,b.author,b.year,b.source].filter(Boolean).join(' · ')),'result')).join(''):'<p>'+t('Ei tuloksia tai hakupalvelu ei vastaa. Voit lisätä käsin.','No results or service unavailable. Try manual entry.')+'</p>'
}
function loadScript(src){return new Promise((ok,no)=>{let s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
async function scan(){
 stop();let el=$('section');el.innerHTML='<video playsinline muted></video>';let v=$('video')
 try{
 if(!window.ZXingBrowser)await loadScript('https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js')
 if(!v.isConnected||!dialog.open)return
 stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}})
 if(!v.isConnected||!dialog.open){stop();return}
 reader=await new ZXingBrowser.BrowserMultiFormatReader().decodeFromStream(stream,v,(r,e,c)=>{if(r&&/^97[89]\d{10}$/.test(r.getText())){c.stop();$('#lookup input').value=r.getText();lookup(r.getText())}})
 }catch{stop();el.textContent=t('Kamera ei käynnistynyt. Syötä ISBN.','Camera unavailable. Enter ISBN.')}
}
async function save(next,target=page){
 try{
 if(uid){
 let {data,error}=await db.from('shelves').update({items:next,version:version+1}).eq('owner',uid).eq('version',version).select('version').single()
 if(error)throw error
 version=data.version
 }else localStorage.koDemo=JSON.stringify(next)
 books=next;page=target;term='';dialog.close();draw()
 }catch{alert(t('Tallennus epäonnistui. Tarkista tallennustila ja yhteys tai lataa muutokset uudelleen.','Save failed. Check storage and connection or refresh to see changes.'))}
}
function change(values){return save(books.map(b=>b===active?{...b,...values}:b))}
function move(by){
 let arr=[...books],i=arr.indexOf(active),j=i+by
 while(arr[j]&&!!arr[j].wish!==!!active.wish)j+=by
 if(!arr[j])return
 arr.splice(i,1);arr.splice(j,0,active);sort=localStorage.koSort='manual';save(arr,active.wish?'wish':'home')
}
function csv(){
 const keys=['title','author','isbn','year','series','part','genre','pages','binding','description','added','acquired','w','h','d','read','wish']
 let rows=[keys,...books.filter(b=>!b.nook).map(b=>keys.map(k=>String(b[k]??'').replace(/^(?=\s*[=+@-])/,"'")))]
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Kokoaite.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('#lang').onclick=()=>{en=!en;localStorage.koLang=en?'en':'fi';if(config.url&&!uid)login();else draw()}
$('#menu').onclick=()=>modal('Kokoaite','<p>0.1 · 8bit Media</p><p>'+(uid?t('Oma kokoelma','My collection'):t('Paikallinen demo. Esimerkkikannet ja mitat ovat kuvitteellisia. Muutokset tallentuvat vain tähän selaimeen.','Local demo. Illustrative covers and sizes. Changes are saved only in this browser.'))+'</p>'+btn('html',t('Vie hylly HTML','Export shelf HTML'),'wide')+btn('csv',t('Vie CSV','Export CSV'),'wide')+btn(uid?'logout':'clear',uid?t('Kirjaudu ulos','Sign out'):t('Tyhjennä demohylly','Clear demo shelf'),'wide')+(!uid?btn('reset',t('Palauta esimerkkikirjat','Restore sample books'),'wide'):''))
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-a]')?.dataset.a;if(!a)return
 if(['home','wish','loans','stats'].includes(a)){page=a;term='';draw();scrollTo(0,0);return}
 if(a.startsWith('show'))return show(books.find(x=>x.id===Number(a.slice(4))))
 if(a.startsWith('hit'))return edit({...fresh(),...results[Number(a.slice(3))]})
 switch(a){
 case 'close':dialog.close();break
 case 'covers':case 'spines':spine=a==='spines';localStorage.koView=spine?'1':'0';draw();break
 case 'read':change({read:!active.read});break
 case 'left':move(-1);break
 case 'right':move(1);break
 case 'remove':if(confirm(t('Poistetaanko kohde?','Delete item?')))save(books.filter(b=>b!==active));break
 case 'edit':edit(active);break
 case 'own':change({wish:false});break
 case 'loan':{let loan=active.loan?'':prompt(t('Lainaajan nimi','Borrower name'));if(loan!==null)change({loan:loan.trim()});break}
 case 'add':add();break
 case 'scan':scan();break
 case 'manual':{let q=$('#lookup input').value;edit({...fresh(),...(/^\d/.test(q)?{isbn:q}:{title:q})});break}
 case 'nook':save([...books,{...seed().find(x=>x.nook),id:Date.now()}],'home');break
 case 'html':exportShelf();break;case 'csv':csv();break
 case 'logout':db.auth.signOut({scope:'local'}).then(()=>location.reload());break
 case 'clear':case 'reset':if(confirm(t('Korvataanko kaikki demotiedot?','Replace all demo data?')))save(a==='clear'?[]:seed(),'home')
 }
})
function login(){
 document.documentElement.lang=en?'en':'fi';$('#lang').textContent=en?'FI':'EN'
 $('#menu').hidden=true
 main.innerHTML='<form class="pad"><h1>'+t('Kirjaudu sisään','Sign in')+'</h1>'+field('email',t('Sähköposti','Email'),'','email','required')+field('password',t('Salasana','Password'),'','password','required')+'<button class="primary wide">'+t('Kirjaudu','Sign in')+'</button><p></p></form>'
 $('form').onsubmit=async e=>{e.preventDefault();let {error}=await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));if(error)$('form p').textContent=t('Kirjautuminen epäonnistui','Login failed');else location.reload()}
}
let stage='SDK'
async function init(){
 if(!config.url)return draw()
 $('#menu').hidden=true
 await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2')
 db=supabase.createClient(config.url,config.key)
 stage='AUTH'
 const {data:{user},error:authError}=await db.auth.getUser()
 if(!user){
  if(authError&&authError.name!=='AuthSessionMissingError'&&authError.status!==401&&authError.status!==403)throw authError
  return login()
 }
 async function readShelf(){
  stage='READ'
  const {data,error}=await db.from('shelves').select('items,version').eq('owner',user.id).limit(1)
  if(error)throw error
  return data[0]
 }
 let row=await readShelf()
 if(!row){
  stage='CREATE'
  const {error}=await db.from('shelves').insert({owner:user.id})
  if(error&&error.code!=='23505')throw error
  row=await readShelf()
  if(!row)throw {code:'NOT_VISIBLE'}
 }
 stage='VIEW'
 if(!Array.isArray(row.items))throw {code:'ITEMS'}
 uid=user.id;books=row.items;version=row.version;$('#menu').hidden=false
 db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')location.reload()});draw()
}
init().catch(err=>{
 const code=String(err?.code||err?.status||err?.name||'NETWORK').replace(/[^a-z0-9_]/gi,'').slice(0,32)
 const hint=['PGRST205','42P01'].includes(code)?t('Supabase ei löydä shelves-taulua. Tarkista SQL-asennus ja Data API.','Supabase cannot find shelves. Check SQL setup and Data API.'):
 ['42501','NOT_VISIBLE'].includes(code)?t('Tarkista shelves-taulun käyttöoikeudet ja RLS-säännöt.','Check shelves permissions and RLS policies.'):
 ['42703','PGRST204'].includes(code)?t('Hyllytaulun sarakkeet eivät vastaa sovellusta.','Check shelf columns.'):
 stage==='SDK'?t('Supabase-kirjasto ei latautunut.','Supabase library failed to load.'):
 stage==='AUTH'?t('Istunnon tarkistus epäonnistui.','Session check failed.'):
 t('Hyllyn avaaminen epäonnistui. Jos virhe toistuu, ilmoita alla oleva koodi.','Could not open shelf. If this persists, report the code below.')
 main.innerHTML='<div class="pad"><h2>'+t('Avaaminen keskeytyi','Unable to open')+'</h2><p>'+hint+'</p><code>0.1.1 · '+stage+' / '+code+'</code><button class="primary wide" id="retry">'+t('Yritä uudelleen','Try again')+'</button>'+(db?btn('logout',t('Kirjaudu ulos','Sign out'),'wide'):'')+'</div>'
 $('#retry').onclick=()=>location.reload()
})
async function exportShelf(){
 try{
 const art=await (await fetch('art.webp')).blob()
 const data=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(art)})
 const css=Array.from(document.styleSheets[0].cssRules,r=>r.cssText).join('\n')
 let clean=books.filter(b=>!b.wish).map(({loan,acquired,...b})=>b)
 let html='<!doctype html><html lang="'+document.documentElement.lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kokoaite</title><style>'+css+'.book{cursor:default}</style><main><div class="pad"><h1>Kokoaite</h1><input type="search" id="search" placeholder="'+t('Hae','Search')+'"><button class="wide" id="toggle">'+t('Kannet / Selkämykset','Covers / Spines')+'</button></div><div id="rack"></div></main><script>const books='+JSON.stringify(clean).replaceAll('<','\\u003c')+',en='+en+',page="home",sort='+JSON.stringify(sort).replaceAll('<','\\u003c')+',art='+JSON.stringify(data)+',esc='+esc.toString()+',t='+t.toString()+', $=q=>document.querySelector(q);let spine='+spine+',term="";'+book.toString().replace('url(art.webp)',"url('+art+')")+';'+racks.toString()+';document.getElementById("search").oninput=e=>{term=e.target.value;racks()};document.getElementById("toggle").onclick=()=>{spine=!spine;racks()};window.onresize=racks;racks()</script></html>'
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download='Kokoaite.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }catch{alert(t('Vienti epäonnistui','Export failed'))}
}

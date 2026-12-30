// Private edition metadata stays in the user's shelf snapshot.
function grParse(text){
 const rows=[]
 let row=[],cell='',quoted=false,closed=false
 text=text.replace(/^\uFEFF/,'')+'\n'
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(quoted){
   if(c!=='"')cell+=c
   else if(text[i+1]==='"'){cell+='"';i++}
   else{quoted=false;closed=true}
  }else if(c===','||c==='\n'||c==='\r'){
   row.push(cell);cell='';closed=false
   if(c!==','){
    if(row.some(x=>x.trim()))rows.push(row)
    row=[]
    if(c==='\r'&&text[i+1]==='\n')i++
   }
  }else if(closed||c==='"'&&cell)throw Error()
  else if(c==='"')quoted=true
  else cell+=c
 }
 const h=rows.shift()?.map(k=>k.trim())
 if(quoted||!h||new Set(h).size!==h.length||!['Book Id','Title','Author','Exclusive Shelf'].every(k=>h.includes(k)))throw Error()
 return rows.map((r,i)=>{
  if(r.length!==h.length)throw Error(String(i+2))
  const g=Object.fromEntries(h.map((k,j)=>[k,r[j]]))
  if(!/^\d+$/.test(g['Book Id'])||!g.Title.trim())throw Error(String(i+2))
  return g
 })
}
function grDate(s){
 const d=s?.trim().replaceAll('/','-')
 return /^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d)?d:''
}
function grBook(g){
 const isbn=grIsbn(g.ISBN13)||grIsbn(g.ISBN)
 const name=g.Title.trim()
 const m=name.match(/^(.+?)\s+\((.+?)(?:,\s*|\s+)(?:#|Series Number )(\d+(?:\.\d+)?(?:[-–]\d+(?:\.\d+)?)?)\)$/i)
 const v=name.match(/^(.+?),\s*Vol(?:ume|\.)?\s+(\d+)(?:\s*:.*)?$/i)
 const shelf=g['Exclusive Shelf'].trim(),read=shelf==='read',rating=Number(g['My Rating']?.replace(',','.'))
 const format=g.Binding||'',n=Number(g['Read Count'])
 const sessions=read?Array.from({length:Number.isInteger(n)&&n>0&&n<=100?n:1},()=>({start:'',end:''})):[]
 if(read)sessions.at(-1).end=grDate(g['Date Read'])
 return {...fresh(),...grMetadata(g),goodreads:g,title:m?.[1]||name,series:m?.[2]||v?.[1]||'',part:m?.[3]||v?.[2]||'',
 author:g.Author.trim().replace(/\s+/g,' '),isbn,year:g['Year Published']||'',added:grDate(g['Date Added']),
 binding:/hardcover/i.test(format)?'hard':/paperback/i.test(format)?'soft':'',
 pages:!/audio|audible/i.test(format)&&/^[1-9]\d*$/.test(g['Number of Pages'])?g['Number of Pages']:'',
 read,wish:shelf==='to-read'&&!(+g['Owned Copies']>0),sessions,
 status:read?'read':shelf==='currently-reading'?'reading':['did-not-finish','dnf'].includes(shelf)?'paused':'unread',
 rating:rating>0&&rating<=5?rating:0,review:(g['My Review']||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/?[a-z][^>]*>/gi,''),
 notes:g['Private Notes']||''}
}
function grIsbn(value){
 const s=String(value||'').replace(/[="\s-]/g,'').toUpperCase()
 return /^(97[89]\d{10}|\d{9}[\dX])$/.test(s)?s:''
}
function grShelfName(owned){
 return owned?t('Oma kokoelma','My collection'):t('Lukulista','Reading list')
}
function grStars(b){
 if(!b.grId||b.grStarsChecked)return b
 b={...b,grStarsChecked:true}
 if(typeof b.review!=='string')return b
 const match=b.review.trim().match(/^([0-5](?:[.,](?:00?|25|50?|75))?)\s*(?:⭐️?|★|\/\s*5)?$/u)
 if(!match)return b
 const n=Number(match[1].replace(',','.')),old=Number(b.rating)||0
 if(n<=0||n>5||old&&old!==n&&(!Number.isInteger(old)||Math.abs(old-n)>.5))return b
 return {...b,rating:n,review:''}
}
function grNormalize(b){
 if(!b.goodreads)return b
 const {goodreads:g,grTagsEnabled,...book}=b
 const source=grBook({...g,Title:g.Title||book.title||'',Author:g.Author||book.author||'','Exclusive Shelf':g['Exclusive Shelf']||''})
 const result={...source,...book,grId:g['Book Id']}
 delete result.goodreads
 if(!Object.hasOwn(book,'notes'))result.notes=''
 result.isbn=Object.hasOwn(book,'isbn')?(grIsbn(book.isbn)||String(book.isbn||'').replace(/[="]/g,'').trim()):source.isbn
 if(result.edition===g.Binding||!Object.hasOwn(book,'edition'))result.edition=/kindle/i.test(g.Binding)?'Kindle':/audible/i.test(g.Binding)?'Audible':/audio cd/i.test(g.Binding)?'CD':/mass market/i.test(g.Binding)?'Taskukirja':''
 if(g.Spoiler)result.spoiler=!/^(false|0|no)$/i.test(g.Spoiler.trim())
 const alt=grIsbn(g.ISBN)
 if(alt&&alt!==result.isbn&&isbnKey(alt)===isbnKey(result.isbn))result.isbn10=alt
 result.shelfPositions=Object.fromEntries((g['Bookshelves with positions']||'').split(',').map(x=>x.trim().match(/^(.+?) \(#(\d+)\)$/)).filter(Boolean).map(m=>[m[1],+m[2]]))
 return grTags(result,grNames(g),grTagsEnabled!==false)
}
function grStatus(b){
 return b.wish?t('Toive','Wishlist'):b.read?t('Luettu','Read'):b.status==='reading'?t('Kesken','Reading'):b.status==='paused'?t('Keskeytetty','Paused'):t('Lukematta','Unread')
}
function grImport(){
 const owner=uid,original=books
 modal(t('Tuo Goodreadsista','Import Goodreads'),'<p>'+t('Valitse alkuperäinen CSV. Kirjat lisätään erillisille hyllyille ja lukulista toiveisiin. Vanhat tiedot säilyvät.','Select the original CSV. Books go to separate shelves and to-read items to wishes. Existing records stay unchanged.')+'</p><input type="file" id="grFile" accept=".csv,text/csv"><div id="grPreview" aria-live="polite"></div>')
 const file=$('#grFile'),out=$('#grPreview')
 file.onchange=async()=>{
  const f=file.files[0];out.replaceChildren()
  if(!f)return
  try{
   if(f.size>15000000)throw Error()
   const rows=grParse(new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer())).map(grBook)
   if(!out.isConnected||file.files[0]!==f)return
   out.innerHTML='<select id="grScope"><option>'+t('Kaikki','All')+'</option><option>'+t('Vain omistetut','Owned only')+'</option><option>'+t('Vain luetut','Read only')+'</option></select><p><label><input style="width:auto" type="checkbox" id="grNotes"> '+t('Tuo yksityiset muistiinpanot (mukana myös omassa CSV-viennissä ja varmuuskopiossa)','Include private notes (also in personal CSV and backup)')+'</label></p><label><input type="checkbox" style="width:auto" id="grTags" checked> '+t('Luo tunnisteet','Create tags')+'</label><label><input type="checkbox" style="width:auto" id="grKeep" checked> '+t('Säilytä lukutilat ja lukuhistoria','Keep reading status and history')+'</label><label><input type="checkbox" style="width:auto" id="grCreate" checked> '+t('Luo omat Goodreads-hyllyt','Create custom Goodreads shelves')+'</label><div id="grList"></div>'
   const list=$('#grList'),scope=$('#grScope'),notes=$('#grNotes')
   function preview(){
    const ids=new Set(),isbns=new Set(),names=new Set(),add=[],skip=[],similar=[]
    const key=b=>[b.title,b.author].join('|').toLowerCase().replace(/\s+/g,' ')
    function index(b){
     if(b.grId||b.goodreads)ids.add(b.grId||b.goodreads['Book Id'])
     if(b.isbn)isbns.add(isbnKey(b.isbn))
     names.add(key(b))
    }
    original.forEach(index)
    for(const b of rows){
     if(scope.selectedIndex===1&&!(+b.goodreads['Owned Copies']>0)||scope.selectedIndex===2&&!b.read)continue
     if(ids.has(b.goodreads['Book Id'])||b.isbn&&isbns.has(isbnKey(b.isbn))){skip.push(b);continue}
     if(names.has(key(b)))similar.push(b)
     add.push(b);index(b)
    }
    const namesToAdd=[...new Set(add.flatMap(b=>grNames(b.goodreads)))]
    const group=(label,items)=>'<details><summary>'+label+' · '+items.length+'</summary>'+items.map(b=>'<p>'+esc([b.title,b.author,formats()[b.format],b.isbn,$('#grKeep').checked?grStatus(b):t('Lukematta','Unread')].filter(Boolean).join(' · '))+'</p>').join('')+'</details>'
    list.innerHTML='<p>'+t('Rivejä','Rows')+' '+rows.length+' · '+t('Omistus merkitty','Marked owned')+' '+add.filter(b=>+b.goodreads['Owned Copies']>0).length+'</p>'+
    '<p>'+['ebook','audio'].map(k=>formats()[k]+' · '+add.filter(b=>b.format===k).length).join(' / ')+'</p>'+
    ($('#grCreate').checked||$('#grTags').checked?'<small>'+esc(namesToAdd.join(', '))+'</small>':'')+
    group(t('Lisätään','Add'),add)+group(t('Ohitetaan (sama tunniste tai ISBN)','Skip (same ID or ISBN)'),skip)+group(t('Samannimiset, lisätään erikseen','Same title, added separately'),similar)+
    '<p>'+t('Päivää vailla olevat lukukerrat eivät kerrytä vuositavoitetta.','Undated reads do not count toward annual goals.')+'</p><button id="grSave" class="wide primary">'+t('Tuo kirjat','Import books')+' · '+add.length+'</button>'
    const button=$('#grSave')
    button.disabled=!add.length
    button.onclick=async()=>{
     if(uid!==owner||original!==books||!dialog.open)return notice101(t('Avaa tuonti uudelleen.','Reopen import.'))
     const set=rooms.slice()
     let id=books.reduce((n,b)=>Math.max(n,b.id+1),Date.now())
     const items=add.map((b,i)=>{
      const g={...b.goodreads}
      const privateNote=notes.checked?b.notes:'';delete g['Private Notes']
      const owned=+g['Owned Copies']>0
      const tag=owned?'gr-owned':'gr-history'
      if(!set.some(r=>r.id===tag))set.push({id:tag,name:grShelfName(owned)})
      const reading=$('#grKeep').checked?{}:{read:false,status:'unread',wish:false,sessions:[],started:'',position:0}
      return grStars(grNormalize(grAssign({...b,...reading,grTagsEnabled:$('#grTags').checked,id:id++,room:tag,goodreads:g,notes:privateNote,color:colors[i%colors.length]},set,$('#grCreate').checked)))
     })
     button.disabled=$('#grTags').disabled=$('#grKeep').disabled=$('#grCreate').disabled=file.disabled=scope.disabled=notes.disabled=true
     if(await save([...books,...items],'stats',set))notice101(t('Tuotu kirjoja: ','Imported books: ')+items.length)
     else button.disabled=$('#grTags').disabled=$('#grKeep').disabled=$('#grCreate').disabled=file.disabled=scope.disabled=notes.disabled=false
    }
   }
   $('#grKeep').onchange=$('#grTags').onchange=$('#grCreate').onchange=scope.onchange=preview;preview()
  }catch(e){out.textContent=t('Tarkista Goodreads-CSV (UTF-8, enintään 15 Mt). ','Check Goodreads CSV (UTF-8, max 15 MB). ')+(/^\d+$/.test(e.message)?t('Tietue ','Record ')+e.message:'')}
 }
}

function formats(){
 return {print:t('Painettu','Print'),ebook:t('E-kirja','E-book'),audio:t('Äänikirja','Audiobook'),unknown:t('Tuntematon','Unknown')}
}
function smartShelves(){
 return {...Object.fromEntries(saved51().map(s=>[s.id,s.name])),'@unread':t('Lukematta','Unread'),'@reading':t('Kesken','Currently reading'),'@paused':t('Keskeytetyt','Paused'),'@read':t('Luetut','Read'),'@favorites':t('Suosikit','Favourites'),'@ownedUnread':t('Omat lukemattomat','Owned unread'),'@lent':t('Lainassa muilla','Lent out'),'@owned':t('Omistetut','Owned'),'@borrowed':t('Lainassa minulla','Borrowed'),'@former':t('Aiemmin omistetut','Previously owned'),'@other':t('Ei omistuksessa','Not owned'),'@print':t('Painetut kirjat','Print books'),'@ebook':t('E-kirjat','E-books'),'@audio':t('Äänikirjat','Audiobooks')}
}
function copiesOf(b){return b.copies??(b.wish?0:1)}
function onShelf(b,id){
 if(smartId51(id))return onSmart51(b,id)
 if(id.startsWith('@')&&(b.nook||b.decor||b.decoration))return false
 if(id==='@unread')return unread1031(b)
 if(id==='@ownedUnread')return !b.wish&&copiesOf(b)>0&&stateOf(b)==='unread'
 if(['@read','@reading','@paused'].includes(id))return stateOf(b)===id.slice(1)
 if(id==='@favorites')return b.favorite1031===true
 if(id==='@lent')return !!b.loan
 if(id==='@borrowed'||id==='@former')return !b.nook&&!b.wish&&!copiesOf(b)&&b.holding===id.slice(1)
 if(id==='@owned'||id==='@other')return !b.nook&&(copiesOf(b)>0)===(id==='@owned')
 if(id.startsWith('@'))return !b.nook&&id==='@'+(b.format||'print')
 return roomOf(b)===id||b.shelfIds?.includes(id)
}
function grTags(b,names,enabled=true){
 if(!b.grId||b.grTagsChecked)return b
 const labels=names??grNames({Bookshelves:Object.keys(b.shelfPositions||{}).join(',')})
 return {...b,grTagsChecked:true,tags:enabled?parseTags([...(b.tags||[]),...labels].join(',')):(b.tags||[])}
}
function grNames(g){
 return [...new Set([...(g.Bookshelves||'').split(','),g['Exclusive Shelf']||''].map(s=>s.trim()).filter(s=>s&&!['read','currently-reading','to-read','did-not-finish','dnf'].includes(s)))]
}
function grMetadata(g){
 const binding=g.Binding||''
 return {acquisition:grNames(g).some(x=>/^(kirjasto|kirjastolaina|library-loan)$/i.test(x))?'library':'',copies:/^\d+$/.test(g['Owned Copies'])?Number(g['Owned Copies']):0,
 format:/audio|audible/i.test(binding)?'audio':/kindle|e-?book|epub|digital|nook/i.test(binding)?'ebook':/hardcover|paperback|board book|cloth/i.test(binding)?'print':'unknown',
 publisher:(g.Publisher||'').trim(),originalYear:g['Original Publication Year']||'',originalLanguage:g['Original Language']||'',language:g.Language||g['Language Code']||'',
 contributors:g['Additional Authors']||'',edition:binding,work:g['Work Id']?'GR '+g['Work Id']:''}
}
function grAssign(b,set,create=true){
 const shelfIds=new Set(b.shelfIds||[])
 if(create)for(const name of grNames(b.goodreads)){
  let r=set.find(x=>x.name?.trim().toLowerCase()===name.toLowerCase())
  if(!r){r={id:crypto.randomUUID(),name};set.push(r)}
  if(r.id!==roomOf(b))shelfIds.add(r.id)
 }
 return {...grMetadata(b.goodreads),...b,shelfIds:[...shelfIds]}
}
function workKey(b){
 return (b.work?.trim()||[b.author,b.title].join(' · ')).normalize('NFC').replace(/\s+/g,' ').toLowerCase()
}
function editionInfo(b){
 const others=related103(b).filter(x=>x.id!==b.id)
 return (others.length?'<details><summary>'+t('Muut mahdolliset painokset','Other possible editions')+' · '+others.length+'</summary>'+others.map(x=>btn('show'+x.id,esc([x.title,formats()[x.format||'print'],x.publisher,x.year,x.isbn].filter(Boolean).join(' · ')),'result')).join('')+'</details>':'')
}
function editionFields(b){
 return '<label>'+t('Muoto','Format')+'<select name="format">'+options(formats(),b.format||'print')+'</select></label>'+
 '<label>'+t('Omistus','Ownership')+'<select name="holding">'+options(holdingLabels(),holdingOf(b))+'</select></label>'+
 field('copies',t('Omia kappaleita (0 = ei omistusta)','Owned copies (0 = not owned)'),copiesOf(b),'number','min="0" max="99999" required')+
 field('contributors',t('Muut tekijät pilkulla eroteltuna','Contributors separated by commas'),b.contributors)+
 field('publisher',t('Kustantaja','Publisher'),b.publisher)+field('language',t('Julkaisukieli','Publication language'),b.language)+field('originalLanguage',t('Alkuperäiskieli','Original language'),b.originalLanguage)+
 '<label>'+t('Yhdistä saman teoksen painokseen','Link to another edition')+'<select id="linkWork"><option value="">'+t('Valitse kirja…','Choose book…')+'</option>'+books.map((x,i)=>x.nook||x.id===b.id?'':'<option value="'+i+'">'+esc([x.title,x.author,x.year,formats()[x.format||'print'],x.isbn].filter(Boolean).join(' · '))+'</option>').join('')+'</select></label>'+
 field('originalTitle',t('Alkuperäinen nimi','Original title'),b.originalTitle)+field('originalYear',t('Alkuperäinen julkaisuvuosi','Original publication year'),b.originalYear,'number')+
 field('edition',t('Painoksen tiedot','Edition details'),b.edition)+field('work',t('Teostunniste (valinnainen)','Work identifier (optional)'),b.work)+
 '<small>'+t('Sama tunniste yhdistää myös erikieliset painokset. Tyhjänä verrataan nimeä ja tekijää.','Use a shared identifier for translations. Blank compares title and author.')+'</small>'+
 shelfFields(b)
}
function shelfFields(b){
 return '<label>'+t('Päähylly','Primary shelf')+'<select name="room" id="targetRoom">'+roomOpts(roomOf(b))+'</select></label><details><summary>'+t('Lisähyllyt','Additional shelves')+'</summary>'+
 rooms.map(r=>'<label style="display:block"><input type="checkbox" style="width:auto" name="extraShelf" value="'+esc(r.id)+'" '+(b.shelfIds?.includes(r.id)?'checked':'')+'> '+esc(roomName(r))+'</label>').join('')+'</details>'
}
function selectedShelves(id){
 return [...dialog.querySelectorAll('[name=extraShelf]:checked')].map(e=>e.value).filter(x=>x!==id)
}

function holdingLabels(){
 return {owned:t('Omistan','Owned'),borrowed:t('Lainassa minulla','Borrowed'),former:t('Aiemmin omistettu','Previously owned'),other:t('Ei merkitty omaksi','Not marked owned')}
}
function holdingOf(b){
 return copiesOf(b)?'owned':['borrowed','former'].includes(b.holding)?b.holding:'other'
}

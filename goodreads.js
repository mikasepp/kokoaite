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
 const isbn=[g.ISBN13,g.ISBN].map(x=>(x||'').trim().replace(/^="(.*)"$/,'$1').replace(/[\s-]/g,'').toUpperCase()).find(x=>/^(?:97[89]\d{10}|\d{9}[\dX])$/.test(x))||''
 const name=g.Title.trim()
 const m=name.match(/^(.+?)\s+\((.+?)(?:,\s*|\s+)(?:#|Series Number )(\d+(?:\.\d+)?(?:[-–]\d+(?:\.\d+)?)?)\)$/i)
 const v=name.match(/^(.+?),\s*Vol(?:ume|\.)?\s+(\d+)(?:\s*:.*)?$/i)
 const shelf=g['Exclusive Shelf'].trim(),read=shelf==='read',rating=Number(g['My Rating']?.replace(',','.'))
 const format=g.Binding||'',n=Number(g['Read Count'])
 const sessions=read?Array.from({length:Number.isInteger(n)&&n>0&&n<=100?n:1},()=>({start:'',end:''})):[]
 if(read)sessions.at(-1).end=grDate(g['Date Read'])
 return {...fresh(),goodreads:g,title:m?.[1]||name,series:m?.[2]||v?.[1]||'',part:m?.[3]||v?.[2]||'',
 author:g.Author.trim().replace(/\s+/g,' '),isbn,year:g['Year Published']||'',added:grDate(g['Date Added']),
 binding:/hardcover/i.test(format)?'hard':/paperback/i.test(format)?'soft':'',
 pages:!/audio/i.test(format)&&/^[1-9]\d*$/.test(g['Number of Pages'])?g['Number of Pages']:'',
 read,wish:shelf==='to-read'&&!(+g['Owned Copies']>0),sessions,
 status:read?'read':shelf==='currently-reading'?'reading':['did-not-finish','dnf'].includes(shelf)?'paused':'unread',
 rating:rating>0&&rating<=5?rating:0,review:(g['My Review']||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/?[a-z][^>]*>/gi,''),
 notes:g['Private Notes']||''}
}
function grDetails(b){
 if(!b.goodreads)return ''
 return '<details style="overflow-wrap:anywhere"><summary>Goodreads · '+t('Tuodut tiedot','Imported details')+'</summary>'+
 Object.entries(b.goodreads).filter(([k,x])=>x&&k!=='Private Notes'&&k!=='My Review').map(([k,x])=>'<p><small>'+esc(k)+'</small><br>'+esc(x)+'</p>').join('')+'</details>'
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
   out.innerHTML='<select id="grScope"><option>'+t('Kaikki','All')+'</option><option>'+t('Vain omistetut','Owned only')+'</option><option>'+t('Vain luetut','Read only')+'</option></select><p><label><input style="width:auto" type="checkbox" id="grNotes"> '+t('Tuo yksityiset muistiinpanot (mukana myös omassa CSV-viennissä ja varmuuskopiossa)','Include private notes (also in personal CSV and backup)')+'</label></p><div id="grList"></div>'
   const list=$('#grList'),scope=$('#grScope'),notes=$('#grNotes')
   function preview(){
    const ids=new Set(),isbns=new Set(),names=new Set(),add=[],skip=[],similar=[]
    const key=b=>[b.title,b.author].join('|').toLowerCase().replace(/\s+/g,' ')
    function index(b){
     if(b.goodreads)ids.add(b.goodreads['Book Id'])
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
    const group=(label,items)=>'<details><summary>'+label+' · '+items.length+'</summary>'+items.map(b=>'<p>'+esc([b.title,b.author,b.goodreads.Binding,b.isbn,b.goodreads['Exclusive Shelf']].filter(Boolean).join(' · '))+'</p>').join('')+'</details>'
    list.innerHTML='<p>'+t('Rivejä','Rows')+' '+rows.length+' · '+t('Omistus merkitty','Marked owned')+' '+add.filter(b=>+b.goodreads['Owned Copies']>0).length+'</p>'+
    group(t('Lisätään','Add'),add)+group(t('Ohitetaan (sama tunniste tai ISBN)','Skip (same ID or ISBN)'),skip)+group(t('Samannimiset, lisätään erikseen','Same title, added separately'),similar)+
    '<p>'+t('Päivää vailla olevat lukukerrat eivät kerrytä vuositavoitetta.','Undated reads do not count toward annual goals.')+'</p><button id="grSave" class="wide primary">'+t('Tuo kirjat','Import books')+' · '+add.length+'</button>'
    const button=$('#grSave')
    button.disabled=!add.length
    button.onclick=async()=>{
     if(uid!==owner||original!==books||!dialog.open)return alert(t('Avaa tuonti uudelleen.','Reopen import.'))
     const set=rooms.slice()
     let id=books.reduce((n,b)=>Math.max(n,b.id+1),Date.now())
     const items=add.map((b,i)=>{
      const g={...b.goodreads}
      const privateNote=notes.checked?b.notes:'';delete g['Private Notes']
      const owned=+g['Owned Copies']>0
      const tag=owned?'gr-owned':'gr-history'
      if(!set.some(r=>r.id===tag))set.push({id:tag,name:'Goodreads · '+(owned?t('Omistetut','Owned'):t('Lukulista','Reading list'))})
      return {...b,id:id++,room:tag,goodreads:g,notes:privateNote,color:colors[i%colors.length]}
     })
     button.disabled=file.disabled=scope.disabled=notes.disabled=true
     if(await save([...books,...items],'stats',set))alert(t('Tuotu kirjoja: ','Imported books: ')+items.length)
     else button.disabled=file.disabled=scope.disabled=notes.disabled=false
    }
   }
   scope.onchange=preview;preview()
  }catch(e){out.textContent=t('Tarkista Goodreads-CSV (UTF-8, enintään 15 Mt). ','Check Goodreads CSV (UTF-8, max 15 MB). ')+(/^\d+$/.test(e.message)?t('Tietue ','Record ')+e.message:'')}
 }
}

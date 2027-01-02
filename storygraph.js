// StoryGraph adapter. Keep identifiers as strings, including long numeric UIDs.
const story118=(()=>{
 const clean=s=>String(s??'').trim()
 const lower=s=>clean(s).normalize('NFC').toLowerCase()
 function decode(s){
  return clean(s).replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(m,k)=>{
   if(k[0]!=='#')return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}[k.toLowerCase()]
   const n=k[1]==='x'?parseInt(k.slice(2),16):Number(k.slice(1))
   return n>0&&n<=0x10ffff?String.fromCodePoint(n):m
  })
 }
 function periods(g){
  let invalid=false,start=''
  const sessions=[]
  const date='(\\d{4}[/-]\\d{1,2}[/-]\\d{1,2})'
  const pattern=new RegExp('^'+date+'(?:\\s*[-–]\\s*'+date+'?)?$')
  for(const raw of clean(g['Dates Read']).split(/[,;\n]/).filter(clean)){
   const part=raw.trim(),m=part.match(pattern)
   if(!m){invalid=true;continue}
   const d=grDate(m[1].replace(/([/-])(\d)(?=[/-]|$)/g,'$1'+'0$2')),e=grDate(m[2])
   if(!d||m[2]&&(!e||d>e)){invalid=true;continue}
   if(part.endsWith('-')||part.endsWith('–'))start=d
   else sessions.push({start:e?d:'',end:e||d})
  }
  const last=grDate(g['Last Date Read'])
  if(!sessions.length&&last)sessions.push({start:'',end:last})
  sessions.sort((a,b)=>a.end.localeCompare(b.end))
  if(g['Last Date Read']&&(!last||last!==sessions.at(-1)?.end))invalid=true
  return {sessions,invalid,start}
 }
 function adapt(raw,valid){
  const g={...raw},title=decode(g.Title),author=decode(g.Authors||g['Author (last, first)']||g.Author)
  const uid=clean(g['ISBN/UID']||g.ISBN).replace(/^="(.*)"$/,'$1')
  const format=lower(g.Format),state=lower(g['Read Status']).replace(/[ _]+/g,'-')
  const owned=lower(g['Owned?']),id=uid?'id:'+uid.toUpperCase():'book:'+JSON.stringify([lower(title),lower(author),format])
  const p=periods(g)
  const mapped={Title:title,Author:author,'Book Id':id,'Additional Authors':decode(g.Contributors),ISBN:valid(uid),'Exclusive Shelf':state,'Date Added':g['Date Added'],'Date Read':p.sessions.at(-1)?.end||'','Read Count':g['Read Count'],'My Rating':g['Star Rating'],'My Review':decode(clean(g.Review).replace(/<br\s*\/?>|<\/p>/gi,'\n').replace(/<[^>]*>/g,'')),Bookshelves:g.Tags,'Owned Copies':/^(yes|true|1)$/.test(owned)?'1':/^(no|false|0)$/.test(owned)?'0':'',Binding:format==='audio'?'Audiobook':format==='digital'?'ebook':format}
  return {...mapped,story:{g,id,uid,p}}
 }
 const character=['Character- or Plot-Driven?','Strong Character Development?','Loveable Characters?','Diverse Characters?','Flawed Characters?']
 const questions=()=>[t('Tarinan rakenne','Narrative focus'),t('Kehittyvätkö hahmot?','Strong character development?'),t('Ovatko hahmot pidettäviä?','Loveable characters?'),t('Ovatko hahmot monimuotoisia?','Diverse characters?'),t('Onko hahmoilla heikkouksia?','Flawed characters?')]
 function convert(x,o,y){
  const {g,id,uid,p}=x.g.story
  const src={Title:g.Title,Authors:g.Authors||g['Author (last, first)']||g.Author,Contributors:g.Contributors,'ISBN/UID':uid,Format:g.Format,'Date Added':g['Date Added']}
  const keep=(flag,...fields)=>{if(o[flag])for(const k of fields)if(g[k])src[k]=g[k]}
  keep('ownership','Owned?');keep('history','Read Status','Dates Read','Last Date Read','Read Count')
  keep('review','Review');keep('rating','Star Rating');keep('tags','Tags');keep('moods','Moods');keep('pace','Pace');keep('characters',...character)
  keep('warnings','Content Warnings','Content Warning Description')
  delete y.grId;delete y.grSource;delete y.shelfPositions
  y.sgId=id;y.sgSource=src
  if(/^B[A-Z0-9]{9}$/i.test(uid))y.asin=uid.toUpperCase()
  if(o.history){
   const sessions=p.sessions.map(s=>({...s}))
   if(y.read||x.completed||o.completed){
    const missing=Math.max(0,y.sessions.length-sessions.length)
    sessions.unshift(...Array.from({length:missing},()=>({start:'',end:''})))
    y.sessions=sessions
   }else y.sessions=sessions.filter(s=>s.end&&x.n>0)
   if(p.start&&['reading','paused'].includes(y.status))y.started=p.start
  }
  if(o.review)y.review=x.g['My Review']
  const r={key:'book'}
  if(o.moods&&g.Moods)r.moods=[...new Set(g.Moods.split(',').map(s=>moods103.findIndex(m=>lower(m.split('|')[1])===lower(s))).filter(i=>i>=0).map(String))]
  const pace={slow:'0',medium:'2',fast:'3'}[lower(g.Pace)]
  if(o.pace&&typeof pace==='string')r.pace=pace
  if(o.characters)character.forEach((k,i)=>{if(g[k])r['story'+i]=g[k]})
  if(o.warnings){if(g['Content Warnings'])r.warnings=g['Content Warnings'];if(g['Content Warning Description'])r.warningText=g['Content Warning Description']}
  if(Object.keys(r).length>1)y.reviews103=[r]
  return y
 }
 function editor(r){
  return '<details><summary>'+t('Tarina ja henkilöhahmot','Story and characters')+'</summary>'+questions().map((l,i)=>{
   const values=i?[[t('Kyllä','Yes'),'Yes'],[t('Ei','No'),'No'],[t('Monitulkintainen',"It's complicated"),"It's complicated"]]:[[t('Hahmovetoinen','Character-driven'),'Character'],[t('Juonivetoinen','Plot-driven'),'Plot'],[t('Molempia','A mix'),'A mix']]
   const v=r['story'+i]
   if(v&&!values.some(a=>a[1]===v))values.push([v,v])
   return '<label>'+l+'<select name="story'+i+'"><option value="">—</option>'+values.map(([label,val])=>'<option value="'+esc(val)+'" '+(v===val?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>'
  }).join('')+'</details><details><summary>'+t('Sisältövaroitukset','Content warnings')+'</summary><label>'+t('Aiheet ja voimakkuus','Topics and severity')+'<textarea name="warnings">'+esc(r.warnings)+'</textarea></label><label>'+t('Tarkennukset','Details')+'<textarea name="warningText">'+esc(r.warningText)+'</textarea></label></details>'
 }
 function fields(data){return Object.fromEntries(['warnings','warningText',...character.map((_,i)=>'story'+i)].map(k=>[k,data.get(k)]).filter(a=>a[1]))}
 function details(b){
  const r=current103(b),g=b.sgSource
  const warnings=r.warnings||r.warningText?'<details><summary>'+t('Sisältövaroitukset','Content warnings')+'</summary><p>'+esc(r.warnings)+'</p><p>'+esc(r.warningText)+'</p></details>':''
  return warnings+(!g?'':'<details><summary>StoryGraph · '+t('Yksityiset lähdetiedot','Private source data')+'</summary>'+Object.entries(g).filter(([k,v])=>v).map(([k,v])=>/Review|Warning/.test(k)?'<details><summary>'+esc(k)+'</summary>'+esc(v)+'</details>':'<p>'+esc(k)+' · '+esc(v)+'</p>').join('')+'</details>')
 }
 return {adapt,convert,editor,fields,details,character}
})()

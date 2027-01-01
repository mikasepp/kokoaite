// User-initiated work lookup. Only store links to Open Library covers.
let next117=0
async function get117(path,valid){
 const wait=Math.max(0,next117-Date.now())
 if(wait>8000)throw Error('busy')
 next117=Date.now()+wait+1100
 if(wait)await new Promise(r=>setTimeout(r,wait))
 if(!valid())throw Error('stale')
 const r=await fetch('https://openlibrary.org'+path,{signal:AbortSignal.timeout(8500),referrerPolicy:'no-referrer'})
 if(r.status===404)return {}
 if(!r.ok)throw Error('source')
 return r.json()
}
function work117(panel,form,b,reset,add){
 const f=k=>form.elements.namedItem(k)?.value.trim()||''
 const host=el54(panel,'div')
 host.id='work117';host.style.cssText='display:grid;grid-template-columns:100%;gap:8px;margin-top:8px'
 const go=el54(host,'button',t('Hae muut painokset ja kielet','Find other editions and languages'),'wide')
 go.type='button'
 el54(host,'small',t('Haku lähettää ISBN:n tai nimen ja tekijän Open Libraryyn. Kansi säilyy verkkolinkkinä.','Sends ISBN or title and author to Open Library. Covers are saved as links.'))
 const links=el54(host,'details')
 el54(links,'summary',t('Etsi kansia ja kuvauksia verkosta','Search the web for covers and descriptions'))
 const group=el54(links,'div')
 function link(parent,title,url){
  const a=el54(parent,'a',title)
  a.href=url;a.rel='noopener noreferrer';a.target='_blank';a.style.cssText='display:block;padding:10px 0;text-decoration:underline'
 }
 function refresh(){
  group.replaceChildren()
  const q=[f('title'),byline(f('author'))].filter(Boolean).join(' ')||photoISBN(f('isbn'))
  if(!q)return el54(group,'small',t('Anna kirjan nimi tai ISBN.','Enter a title or ISBN.'))
  const e=encodeURIComponent(q)
  el54(group,'small',t('Haku avautuu uuteen välilehteen. Tarkista aineiston käyttöoikeudet.','Opens in a new tab. Check reuse rights.')+' · '+q)
  link(group,t('Google-kuvahaku','Google Images'),'https://www.google.com/search?udm=2&q='+e)
  link(group,'Bing Images','https://www.bing.com/images/search?q='+e)
  link(group,t('Google · kirjan kuvaus','Google · description'),'https://www.google.com/search?q='+e+'%20'+t('esittely','synopsis'))
  link(group,'Finna','https://www.finna.fi/Search/Results?lookfor='+e+'&type=AllFields')
  link(group,'Open Library','https://openlibrary.org/search?q='+e)
  link(group,'Goodreads','https://www.goodreads.com/search?q='+e)
 }
 refresh()
 for(const k of ['isbn','title','author','part'])form.elements.namedItem(k)?.addEventListener('input',refresh)
 go.onclick=async()=>{
  const {out,valid}=reset()
  const title=f('title'),author=byline(f('author')),isbn=photoISBN(f('isbn'))
  const unchanged=title===String(b.title||'').trim()&&author===byline(b.author||'')&&isbn===photoISBN(b.isbn)
  const part=f('part')||title.match(/(?:vol(?:ume)?\.?|osa|#|第)\s*(\d+)/i)?.[1]
  const names=[...new Set([title,unchanged&&b.originalTitle].filter(Boolean))]
  if(!isbn&&(!title||!author)){out.textContent=t('Anna ISBN tai nimi ja tekijä.','Enter ISBN or title and author.');return}
  go.disabled=true
  const status=el54(out,'p',t('Etsitään painoksia…','Looking for editions…'))
  let id=unchanged&&ol103(b.work),failed=false
  const get=async path=>{try{return await get117(path,valid)}catch{failed=true;return {}}}
  try{
   if(!id&&isbn){
    const ed=await get('/isbn/'+isbn+'.json')
    if(ed.works?.length===1)id=ol103(ed.works[0].key)
   }
   if(!id&&author&&names.length&&valid()){
    const params=new URLSearchParams({q:'('+names.map(n=>'title:"'+n.replace(/["\\]/g,' ')+'"').join(' OR ')+')',author,fields:'key,title,author_name,first_publish_year',limit:12})
    const res=await get('/search.json?'+params)
    const matches=(res.docs||[]).filter(x=>match103({author,part},names,x.title,x.author_name,x.first_publish_year))
    if(matches.length===1)id=ol103(matches[0].key)
   }
   if(!valid())return
   if(!id){status.textContent=failed?t('Lähde ei vastannut. Kokeile verkkohakua.','Source unavailable. Try web search.'):t('Teosta ei tunnistettu varmasti. Kokeile verkkohakua.','No unique match. Try web search.');return}
   link(out,t('Teoksen tiedot ja kuvaus · Open Library','Work details and description · Open Library'),'https://openlibrary.org/works/'+id)
   const result=await get('/works/'+id+'/editions.json?limit=100')
   if(!valid())return
   const seen=new Set(),rows=[]
   for(const ed of result.entries||[]){
    const no=ed.title?.match(/(?:vol(?:ume)?\.?|osa|#|第)\s*(\d+)/i)?.[1]
    if(part&&no&&Number(part)!==Number(no))continue
    const code=[...ed.isbn_13||[],...ed.isbn_10||[]].map(photoISBN).filter(Boolean)
    const same=isbn&&code.includes(isbn)
    const lang=ed.languages?.[0]?.key?.split('/').pop()||''
    const rank=same?2:lang&&langCode(lang)&&langCode(lang)===langCode(f('language'))?1:0
    for(const n of ed.covers||[])if(Number.isSafeInteger(n)&&n>0)rows.push({ed,n,same,lang,rank,code})
   }
   let count=0,pending=0
   function paint(){
    status.textContent=count?t('Valitse kansi ja tallenna. Tarkista painos ja osanumero. Muut tiedot säilyvät.','Choose a cover and save. Check the edition and volume. Other fields stay unchanged.'):pending?t('Tarkistetaan kuvia…','Checking images…'):failed?t('Lähde ei vastannut.','Source unavailable.'):t('Ei käyttökelpoisia kansia. Kokeile verkkohakua.','No usable covers. Try web search.')
   }
   for(const {ed,n,same,lang,code} of rows.sort((a,b)=>b.rank-a.rank)){
    if(seen.has(n))continue
    seen.add(n)
    const url='https://covers.openlibrary.org/b/id/'+n+'-L.jpg?default=false'
    if(url===b.coverUrl)continue
    const box=el54(out,'div')
    const row=el54(box,'label')
    row.style.cssText='display:none;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #85795055'
    const check=el54(row,'input');check.type='checkbox';check.style.width='22px'
    const img=el54(row,'img');img.width=74;img.referrerPolicy='no-referrer';img.alt=ed.title||title
    const match=same?t('Sama ISBN','Same ISBN'):t('Muu painos · tarkista','Other edition · verify')
    el54(row,'small',[match,ed.title,lang.toUpperCase(),ed.publishers?.[0],ed.publish_date,code[0]].filter(Boolean).join(' · '))
    pending++
    img.onload=img.onerror=()=>{
     if(!valid())return
     pending--
     if(img.naturalWidth>35&&img.naturalHeight>50){
      row.style.display='flex';count++;add(check,url,match)
     }else box.remove()
     paint()
    }
    img.src=url
    if(seen.size>=12)break
   }
   paint()
  }finally{go.disabled=false}
 }
}

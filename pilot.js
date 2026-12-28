let pilotUser, pilotAdmin=false
const pilotButton=(a,f,e)=>btn(a,t(f,e),'wide')
const pilotPrivacy=()=>pilotButton('privacy','Tietosuojaseloste','Privacy notice')
const pilotLabel='BETA · 0.9.8.1'
function pilotMenu(){
 return uid?pilotButton('myPhotos','Omat jaetut kuvat','My shared photos')+pilotButton('account','Oma tili','My account')+pilotButton('feedback','Palaute ja virheilmoitus','Feedback and bugs')+(pilotAdmin?pilotButton('manage','Pilotin hallinta','Pilot admin'):''):''
}
async function pilotRpc(op,val='',category='other'){
 const {data,error}=await db.rpc('ko_pilot',{op,val,category})
 if(error)throw error
 return data
}
function welcome(){
 localStorage['welcome:'+uid]='1'
 modal(t('Tervetuloa Kokoaitteeseen','Welcome to Kokoaite'),'<p>'+pilotLabel+'</p><p>'+t('1. Lisää ensimmäinen kirja pluspainikkeella. Skannaa viivakoodi tai hae nimellä.','1. Tap + to scan a barcode or search by title.')+'</p><p>'+t('2. Avaa kirja napauttamalla kantta ja seuraa lukemista lukupäiväkirjassa.','2. Tap a cover to open the reading journal.')+'</p><p>'+t('3. Löydät tilisi ja palautelomakkeen Lisää-valikosta.','3. Find account settings and feedback under More.')+'</p>'+pilotPrivacy()+btn('close',t('Aloita','Start'),'primary wide'))
}
async function privacy(){
 modal(t('Pilotin tietosuoja','Pilot privacy'),'<p id="contact"></p>'+[
 t('Käsittelemme sähköpostia, tunnistetta, kirjahyllyä, kuvia ja lukutietoja palvelun tarjoamiseksi pilottisopimuksen perusteella. Ilman tiliä palvelua ei voi käyttää.','We use email, account ID, shelves, photos and reading data to provide the pilot under our agreement. An account is required.'),
 t('Supabase tallentaa tiedot. Selain säilyttää istunnon ja asetukset. GitHub Pages ja käytetyt jakeluverkot saavat teknisiä yhteystietoja. Kirjahaku voi välittää ISBN:n, nimen ja tekijän Finnalle, Open Librarylle ja Google Booksille. Verkkokannet latautuvat lähdepalveluista.','Supabase stores data. Your browser keeps session and settings. GitHub Pages and CDNs receive connection data. Searches may send ISBN, title and author to Finna, Open Library and Google Books. Online covers load from their providers.'),
 t('Muut testaajat eivät saa pääsyä omaan hyllyysi. Ylläpito käsittelee vapaaehtoiset palautteet kehittämistä varten oikeutetun edun perusteella. Hyväksytyt luetteloehdotukset näkyvät muille. Älä lisää arkaluonteisia tietoja.','Shelves are private. Admins use optional feedback to improve the app based on legitimate interest. Approved catalog suggestions are shared. Avoid sensitive data.'),
 t('Äänet ja kuvailmoitukset tallennetaan tilikohtaisesti. Muut käyttäjät näkevät äänten määrät. Tunnisteet kuuluvat omaan kokoelmaan.','Votes and reports are linked to your account. Other users see vote totals. Tags belong to your personal collection.'),
 t('Kun annat luvan, muut kirjautuneet käyttäjät voivat kopioida jakamasi kansi- tai selkämyskuvan ISBN:n perusteella. Voit perua luvan kohdasta Lisää → Omat jaetut kuvat. Jo tallennetut kopiot säilyvät.','With your consent, signed-in users can copy shared cover or spine images by ISBN. Withdraw via More → My shared photos. Existing copies remain.'),
 t('Säilytämme tilitiedot ja palautteen pilotin ajan ja arvioimme poistotarpeen sen päättyessä. Hyllyn versiohistoria on käytettävissä 30 päivää.','Accounts and feedback are retained for the pilot and reviewed for deletion at its end. Shelf history is available for 30 days.'),
 t('Voit pyytää tietojen tarkastusta, oikaisua, poistoa, rajoitusta tai siirtoa sekä vastustaa käsittelyä ottamalla yhteyttä rekisterinpitäjään. Voit kannella tietosuojavaltuutetulle.','Contact the controller for access, correction, erasure, restriction, portability or objections. You can complain to the Finnish Data Protection Ombudsman.')
 ].map(s=>'<p>'+s+'</p>').join(''))
 const el=$('#contact')
 el.textContent=t('Rekisterinpitäjän tiedot eivät ole saatavilla. Ota yhteys kutsujaan.','Controller unavailable. Contact your inviter.')
 const {data}=await db.rpc('ko_contact')
 if(data)el.textContent=t('Rekisterinpitäjä · ','Controller · ')+data
}
function pilotForm(title,fields,label,send){
 modal(title,'<form id="pilot">'+fields+'<p role="status"></p><button class="primary wide">'+label+'</button></form>')
 const form=$('#pilot'),msg=form.querySelector('p[role]'),button=form.querySelector('button')
 form.onsubmit=async e=>{
  e.preventDefault()
  if(button.disabled)return
  button.disabled=true;msg.textContent='…'
  try{
   const result=await send(Object.fromEntries(new FormData(form)),form)
   if(result&&form.isConnected)modal(title,'<p>'+result+'</p>'+btn('close','OK','wide'))
  }catch(err){
   msg.textContent=typeof err==='string'?err:t('Toiminto epäonnistui. Tarkista tiedot ja yritä myöhemmin uudelleen.','Unable to complete. Check details and try again later.')
  }finally{button.disabled=false}
 }
}
function forgot(){
 pilotForm(t('Salasanan palautus','Reset password'),field('email',t('Tilin sähköposti','Account email'),'','email','required autocomplete="email"'),t('Lähetä palautuslinkki','Send reset link'),async ({email})=>{
  const {error}=await db.auth.resetPasswordForEmail(email.trim(),{redirectTo:location.origin+location.pathname})
  if(error&&error.status!==400)throw error
  return t('Jos osoitteella on tili, saat palautuslinkin sähköpostiin. Tarkista myös roskaposti.','If the account exists, check your inbox and spam folder for a reset link.')
 })
}
function passwordForm(link=false){
 const title=t('Aseta salasana','Set password')
 pilotForm(title,'<p>'+esc(pilotUser.email)+'</p>'+(link?'':field('old',t('Nykyinen salasana','Current password'),'','password','required autocomplete="current-password"'))+
 field('next',t('Uusi salasana (vähintään 12 merkkiä)','New password (12+ characters)'),'','password','required minlength="12" autocomplete="new-password"')+
 field('again',t('Toista salasana','Repeat password'),'','password','required autocomplete="new-password"'),t('Tallenna','Save'),async ({old,next,again})=>{
  if(next!==again)throw t('Salasanat eivät täsmää.','Passwords do not match.')
  if(!link){
   const check=supabase.createClient(config.url,config.key,{auth:{storageKey:'ko-pass-check',persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
   const result=await check.auth.signInWithPassword({email:pilotUser.email,password:old})
   if(result.error||result.data.user?.id!==pilotUser.id)throw t('Tarkista nykyinen salasana.','Check your current password.')
   await check.auth.signOut({scope:'local'})
  }
  const {data:{user}}=await db.auth.getUser()
  if(user?.id!==pilotUser.id)throw t('Kirjaudu uudelleen.','Sign in again.')
  const {error}=await db.auth.updateUser({password:next,...(link?{}:{current_password:old})})
  if(error)throw t('Tarkista salasana tai pyydä uusi palautuslinkki.','Check your password or request a new link.')
  if(link){await db.auth.signOut({scope:'local'}).catch(()=>{});main.innerHTML='<div class="pad"><p>'+t('Salasana tallennettu.','Password saved.')+'</p>'+pilotButton('resume','Jatka','Continue')+'</div>'}
  return t('Salasana tallennettu.','Password saved.')
 })
}
const noteTypes=()=>({bug:t('Virheilmoitus','Bug'),idea:t('Kehitysidea','Idea'),other:t('Palaute','Feedback')})
function feedback(){
 pilotForm(t('Lähetä palautetta','Send feedback'),'<select name="kind">'+Object.entries(noteTypes()).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><label>'+t('Viesti ylläpidolle (3–2000 merkkiä)','Message for admins (3–2000 characters)')+'<textarea required minlength="3" maxlength="2000" name="body"></textarea></label><small>'+t('Älä kirjoita salasanoja tai henkilötietoja. Viestiin liitetään käyttäjätunniste ja versio.','No passwords or personal details. Account ID and version are included.')+'</small>',t('Lähetä','Send'),async ({kind,body})=>{
  if(body.trim().length<3)throw t('Kirjoita pidempi viesti.','Please add details.')
  await pilotRpc('send',body.trim(),kind)
  return t('Kiitos palautteesta!','Thank you!')
 })
}
async function pilotManage(op='list',val=''){
 const title=t('Pilotin hallinta','Pilot admin')
 modal(title,'<section id="waiting">…</section>')
 const root=$('#waiting')
 try{
  const {passes,notes}=await pilotRpc(op,val)
  if(!root.isConnected)return
  pilotForm(title,'<p>'+t('Salli uuden tilin luonti 24 tunniksi. Lähetä kutsu erikseen Supabasen Users-näkymästä. Peruuttaminen poistaa vain käyttämättömän luvan.','Allow account creation for 24 hours. Invite separately from Supabase Users. Cancellation removes unused permission only.')+'</p>'+field('email',t('Sähköposti','Email'),'','email','required'),t('Salli tilin luonti','Allow account'),({email})=>pilotManage('allow',email))
  $('#pilot').insertAdjacentHTML('afterend',passes.map((p,i)=>'<p>'+esc(p)+'</p>'+btn('cancelPass'+i,t('Peru lupa','Cancel permission'),'wide')).join('')+pilotButton('photoReview','Kuvailmoitukset','Photo reports')+pilotButton('reviewProps','Tarkistusjono','Review queue')+'<h3>'+t('Avoimet palautteet','Open feedback')+' · '+notes.length+'</h3>'+notes.map((n,i)=>'<article style="overflow-wrap:anywhere"><strong>'+noteTypes()[n.kind]+' · '+esc(n.created.slice(0,10))+' · '+esc(n.version)+'</strong><p>'+esc(n.body)+'</p>'+btn('doneNote'+i,t('Merkitse käsitellyksi','Resolve'),'wide')+'</article>').join(''))
  passes.forEach((v,i)=>$('[data-a=cancelPass'+i+']').onclick=()=>pilotManage('cancel',v))
  notes.forEach((v,i)=>$('[data-a=doneNote'+i+']').onclick=()=>pilotManage('done',v.id))
 }catch(err){root.textContent=t('Tarkista käyttöoikeudet ja sähköpostiosoite. Tili saattaa olla jo olemassa.','Check access and email. Account may already exist.')}
}
function pilotAction(a){
 switch(a){
 case 'account':modal(t('Oma tili','My account'),'<p style="overflow-wrap:anywhere">'+esc(pilotUser.email)+'</p>'+btn('visibleShelves',t('Näkyvät hyllyt','Visible shelves'),'wide')+pilotButton('password','Vaihda salasana','Change password')+pilotButton('language','Kieli · English','Language · Suomi')+pilotButton('welcome','Aloitusohje','Quick start')+pilotPrivacy()+pilotButton('logout','Kirjaudu ulos','Sign out'));break
 case 'privacy':privacy();break
 case 'forgot':forgot();break
 case 'welcome':welcome();break
 case 'password':passwordForm();break
 case 'feedback':feedback();break
 case 'manage':pilotManage();break
 case 'resume':location.reload();break
 default:return false
 }
 return true
}

// Add the newest release first. Dates are local calendar dates in Finland.
const releaseDays=[
 ['2026-12-28',[
  ['0.9.8.1','Hae ohjeita ja avaa päivityksen nuolesta toimintojen sijainnit.','Search help and expand a release to find its features.'],
  ['0.9.8','Inventoi hylly skannaamalla tai käsin. Kokeile hyllykuvaa, merkitse sijainnit ja tallenna raportti.','Check shelves by barcode or by hand. Try shelf photos, record locations and save reports.'],
  ['0.9.7.2','Avaa sarjahylly kirjan sarjanimestä. Puuttuvat osat näkyvät haamukirjoina, joista voit lisätä toiveen.','Tap a series name to see its shelf. Tap a missing volume to add it to your wishlist.'],
  ['0.9.7.1','Täydennä tiedot hyllyittäin, valitse kaikki ehdotukset ja vertaa lähteitä. Mittoja haetaan myös Finnasta ja Google Booksista.','Fill gaps by shelf, select all and compare sources. Dimensions now include Finna and Google Books.'],
  ['0.9.7','Vertaile hakutuloksia ja kansia, yhdistä saman ISBN:n tietoja ja täydennä hyllyä. Kirjojen mitat arvioidaan. Lisää-valikossa voit tarkistaa painospäivitykset ja tyhjentää oman kirjastosi.','Compare covers, combine matching editions and fill gaps. Print sizes are estimated. Check edition updates or clear your own library under More.'],
  ['0.9.6','Merkitse lainatut ja aiemmin omistetut kirjat, yhdistä painokset ja muokkaa lukukertoja. Seuraa kuuntelua ajassa ja e-kirjoja prosentteina.','Track borrowed and previously owned books, link editions, edit reading history and track audio by time and e-books by percentage.'],
  ['0.9.5.3','Vertaa kansia rinnakkain ja valitse kansi napauttamalla. Tallennusta ei tarvitse enää kuitata.','Compare covers side by side and tap to select. Saving no longer requires a confirmation click.'],
  ['0.9.5.2','Tagit näkyvät pieninä tekstilinkkeinä. Voit lisätä tagin suoraan kirjakortilta.','Tags are compact text links. Add a tag directly from book details.'],
  ['0.9.5.1','Goodreads-hyllyistä muodostuu tunnisteita myös aiemmin tuoduille kirjoille. Napauta tunnistetta nähdäksesi kaikki sen kirjat.','Goodreads shelves become tags, including on earlier imports. Tap a tag to see all matching books.'],
  ['0.9.5','Voit arvioida yhteisökuvia, ilmoittaa asiattomista kuvista ja hakea kirjoja omilla tunnisteilla.','Vote on community photos, report inappropriate images and find books by personal tags.'],
  ['0.9.4','Voit jakaa omia kansi- ja selkämyskuvia saman painoksen lukijoille ja tallentaa yhteisön kuvia omaan hyllyysi.','Share cover and spine photos by edition and use community photos on your shelf.'],
  ['0.9.3.13','Näet sovelluksen päivitykset kohdasta Lisää → Muutoshistoria.','Find app updates under More → Release notes.'],
  ['0.9.3.12','Lukupäiväkirja näyttää lukutilan. Pienemmät tähdet ovat sen vieressä.','The reading journal shows your reading status alongside smaller stars.'],
  ['0.9.3.11','Voit valita arvosanan suoraan tähdistä. Näet arvon ennen kuin päästät irti.','Tap or drag across the stars to preview a rating before releasing.'],
  ['0.9.3.10','Voit antaa neljännestähtiä. Kirjakortti näyttää enemmän tietoja ilman muokkaustilaa.','Give quarter stars and see more book details without opening the editor.'],
  ['0.9.3.9','Goodreads-tuonnin tiedot näkyvät kirjan omissa kentissä. ISBN-tunnuksista poistettiin ylimääräiset merkit.','Goodreads imports now use standard book fields and clean ISBNs.'],
  ['0.9.3.8','Lisättiin Luettu- ja Lukematon-hyllyt. Voit piilottaa hyllyjä ja tallentaa nimettyjä järjestyksiä koristeineen.','New Read and Unread shelves. Hide shelves and save named layouts including decorations.']
 ]],
 ['2026-12-27',[
  ['0.9.3.7','Lajittele kirjat luku-, hankinta- tai julkaisupäivän mukaan kumpaan tahansa suuntaan.','Sort by completion, acquisition or publication date in either direction.'],
  ['0.9.3.6','Hae kansia kirjan nimellä ja kirjailijalla kirjakortilta tai puuttuvien kansien listalta.','Search by title and author from a book or the missing covers list.'],
  ['0.9.3.5','Voit valita useita puuttuvia kansia kerralla ja suodattaa kirjoja julkaisukielen mukaan.','Review missing covers in batches and filter books by publication language.'],
  ['0.9.3.3','E-kirjat ja äänikirjat saivat omat hyllyt. Kirja voi kuulua useaan hyllyyn. Omistus- ja painostiedot tarkentuivat.','New e-book and audiobook shelves. Add books to multiple shelves and record ownership and edition details.'],
  ['0.9.3.2','Tuo Goodreads-kirjasto CSV-tiedostosta. Esikatselussa näet mahdolliset kaksoiskappaleet.','Import a Goodreads CSV and preview possible duplicates.'],
  ['0.9.3.1','Suljettu pilotti alkoi. Lisättiin kutsut, aloitusopastus, tiliasetukset, salasanan palautus ja palaute.','The closed pilot introduced invitations, onboarding, account settings, password recovery and feedback.'],
  ['0.9.3','Voit ehdottaa painostietoja yhteiseen luetteloon tarkistettavaksi. Sovellus sai uuden Lehto-kuvakkeen.','Submit edition details for review in the shared catalog. The app got a new Lehto icon.'],
  ['0.9.2','Kirjahaku hyödyntää yhteistä luetteloa ja täydentää hakua muista lähteistä.','Book searches use the shared catalog and fall back to other sources.'],
  ['0.9.1','Sarjahaku tunnistaa osat aiempaa paremmin ja ehdottaa myös tulevia osia.','Series search better identifies volumes and suggests announced releases.'],
  ['0.9.0','Lisättiin lukupäiväkirja, lukutavoitteet, lukutilastot ja työkalut puuttuvien kirjojen ja kaksoiskappaleiden etsimiseen.','Added a reading journal, goals, reading stats and tools to find missing books and duplicates.']
 ]]
]

function photoISBN(raw){
 const s=String(raw||'').replace(/[\s-]/g,'').toUpperCase()
 if(/^\d{9}[\dX]$/.test(s)&&[...s].reduce((sum,c,i)=>sum+(10-i)*(c==='X'?10:+c),0)%11)return ''
 const code=isbnKey(s)
 return /^97[89]\d{10}$/.test(code)&&[...code].reduce((sum,c,i)=>sum+(i%2?3:1)*Number(c),0)%10===0?code:''
}
async function communityPhotos(book=null,side='cover',offset=0){
 const owner=uid,code=photoISBN(book?.isbn)
 if(!owner)return
 const label=k=>k==='cover'?t('Kansi','Cover'):t('Selkämys','Spine')
 const review=side==='review'
 const header=review?t('Kuvailmoitukset','Photo reports'):book?t('Yhteisön kuvat','Community photos'):t('Omat jaetut kuvat','My shared photos')
 modal(header,'<div id="community" style="overflow-wrap:anywhere"></div>')
 const root=$('#community'),live=()=>root.isConnected&&dialog.open&&uid===owner
 const add=(tag,txt='')=>{const el=document.createElement(tag);el.textContent=txt;root.append(el);return el}
 const action=(txt,fn,primary=false)=>{
  const button=add('button',txt);button.className=primary?'wide primary':'wide'
  button.onclick=async()=>{
   if(!live()||button.disabled)return
   button.disabled=true
   try{await fn()}catch{if(live())alert(t('Toiminto epäonnistui. Tarkista yhteys ja yritä uudelleen.','Action failed. Check your connection and try again.'))}
   finally{button.disabled=false}
  }
  return button
 }
 const preview=src=>{
  const img=add('img');img.alt=label(side);img.style.cssText='display:block;margin:12px auto;max-width:100%;height:180px;object-fit:contain';img.src=src;return img
 }
 const rpc=async args=>{
  const {data,error}=await db.rpc('ko_photos',args)
  if(error)throw error
  return data
 }
 const back=()=>book?show(book):$('#menu').click()
 const refresh=()=>communityPhotos(book,side)
 if(book){
  add('strong',book.title)
  add('p',[book.author,book.publisher,book.year,code&&'ISBN '+code].filter(Boolean).join(' · '))
  if(!code){
   add('p',t('Lisää kirjan tietoihin kelvollinen ISBN, jotta kuvat kohdistuvat oikeaan painokseen.','Enter a valid ISBN to match the edition.'))
   action(t('Muokkaa','Edit'),()=>edit(book));action(t('Takaisin','Back'),back);return
  }
  const tabs=add('div');tabs.className='row'
  for(const k of ['cover','back']){
   const tab=action(label(k),()=>communityPhotos(book,k),side===k)
   tab.style.width='48%';tab.setAttribute('aria-pressed',String(side===k));tabs.append(tab)
  }
 }
 const status=add('p',t('Haetaan…','Loading…'));status.role='status'
 const args=book?{p_isbn:code,p_side:side}:{}
 let rows
 try{rows=await rpc({...args,p_op:review?'review':book?'list':'mine',p_offset:offset})}
 catch{
  if(live()){
   status.textContent=t('Yhteisökuvat eivät ole käytettävissä. Omat kuvat säilyvät yksityisinä.','Community photos unavailable. Personal photos remain private.')
   action(t('Yritä uudelleen','Retry'),refresh);action(t('Takaisin','Back'),back)
  }
  return
 }
 if(!live())return
 status.textContent=rows.length?'':t('Ei jaettuja kuvia.','No shared photos.')
 if(book&&rows[0]?.up!=null)add('small',t('Peukuta kuvan laatua. Sama peukku peruu äänen.','Rate image quality. Tap again to undo.'))
 if(book){
  const src=book[side]
  if(/^data:image\/(jpeg|png|webp);base64,/i.test(src)&&!book.sources?.[side]){
   action(t('Esikatsele omaa kuvaa ennen jakoa','Preview my photo for sharing'),async()=>{
    const jpeg=await resizeImage(src,side)
    if(!live())return
    root.replaceChildren()
    add('strong',book.title+' · '+label(side));add('p','ISBN '+code)
    preview(jpeg)
    add('p',t('Jaat tämän kuvan kirjautuneille käyttäjille. Se korvaa saman painoksen aiemman jakamasi kuvan tässä kuvapaikassa. Voit lopettaa jakamisen, mutta jo tallennetut kopiot säilyvät.','Signed-in users can copy this image. It replaces your previous share for this edition and side. Stopping sharing keeps existing copies.'))
    const check=add('label',t('Olen ottanut kuvan itse, minulla on lupa jakaa se ja hyväksyn käytön muiden hyllyissä.','I took this photo, have permission to share it and allow others to use it on their shelves.'))
    const box=document.createElement('input');box.type='checkbox';box.style.cssText='width:22px;height:22px;vertical-align:middle;margin-right:8px';check.prepend(box)
    const publish=action(t('Jaa kuva','Share photo'),async()=>{
     if(!box.checked||!books.includes(book))return
     await rpc({...args,p_op:'publish',p_data:jpeg.split(',')[1],p_consent:true})
     if(live())await refresh()
    },true)
    publish.disabled=true;box.onchange=()=>publish.disabled=!box.checked
    action(t('Peruuta','Cancel'),refresh)
   })
  }else add('small',t('Voit jakaa itse ottamasi kuvan, kun olet lisännyt ja tallentanut sen Muokkaa-näkymässä.','To share your own photo, add and save it in Edit first.'))
 }
 for(const row of rows){
  add('hr')
  add('strong',label(row.side)+' · '+row.isbn+(row.mine?t(' · Oma',' · Mine'):''))
  const img=preview('data:image/jpeg;base64,'+row.data);img.alt=label(row.side)
  if(row.up!=null){
   const controls=add('div');controls.style.cssText='display:flex;gap:8px;justify-content:center;margin:10px 0'
   const update=async op=>{
    const top=dialog.scrollTop, opened=[...dialog.querySelectorAll('details')].map(x=>x.open)
    root.inert=true
    try{
     await rpc({p_op:op,p_id:row.id})
     if(live()){
      await communityPhotos(book,side,offset)
      dialog.scrollTop=top
     }
    }finally{root.inert=false}
   }
   for(const [key,n,icon,title] of [['up',1,'👍',t('Hyvä kuva','Helpful')],['down',-1,'👎',t('Heikko kuva','Poor quality')]]){
    const selected=row.vote===n
    const button=action(icon+' '+row[key],()=>update(selected?'clear':key),selected)
    button.disabled=row.mine||review
    button.setAttribute('aria-label',title+' · '+row[key])
    button.setAttribute('aria-pressed',String(selected))
    controls.append(button)
   }
   if(row.hidden)add('p',row.blocked?t('Ylläpito on piilottanut kuvan.','Hidden by admin.'):t('Piilotettu arvioiden perusteella.','Hidden based on votes.'))
   if(review){
    add('p',t('Ilmoituksia · ','Reports · ')+row.flags)
    action(row.blocked?t('Palauta näkyviin','Restore'):t('Piilota kuva','Hide photo'),()=>update(row.blocked?'unblock':'block'))
    if(row.flags)action(t('Kuittaa ilmoitukset','Dismiss reports'),()=>update('dismiss'))
   }else if(!row.mine){
    if(row.reported)add('small',t('Ilmoitettu ylläpidolle','Reported to admin'))
    else action(t('Ilmoita ylläpidolle','Report photo'),()=>confirm(t('Ilmoitetaanko väärä tai asiaton kuva ylläpidolle?','Report an incorrect or inappropriate image?'))&&update('report'))
   }
  }
  if(book)action(t('Käytä omassa hyllyssä','Use on my shelf'),async()=>{
   if(!confirm(t('Tallennetaanko kuva omaan hyllyyn? Se korvaa nykyisen kuvan.','Save to your shelf and replace the current image?')))return
   const jpeg=await resizeImage(img.src,side)
   const next={...book,[side]:jpeg,[side+'Fmt']:1,sources:{...book.sources,[side]:{source:'Kokoaite',match:'ISBN'}}}
   delete next[side+'Path']
   if(side==='cover'){
    delete next.coverUrl;delete next.art
    if(!book.colorManual)next.tone=await coverTone(jpeg)
   }
   if(!live()||!books.includes(book))return
   if(await save(books.map(b=>b===book?next:b)))show(books.find(b=>b.id===book.id))
  },true)
  if(row.mine)action(t('Lopeta jakaminen','Stop sharing'),async()=>{
   if(!confirm(t('Poistetaanko kuva ehdotuksista? Hyllyihin tallennetut kopiot säilyvät.','Remove this suggestion? Saved copies remain.')))return
   await rpc({p_op:'remove',p_id:row.id})
   if(live())await refresh()
  })
 }
 if(offset)action(t('Edelliset','Previous'),()=>communityPhotos(book,side,offset-4))
 if(rows.length===4)action(t('Seuraavat','Next'),()=>communityPhotos(book,side,offset+4))
 action(t('Takaisin','Back'),back)
}

// Topic key, paths, short instructions and related topic keys.
const guide98 = `
help|Lisää → Ohjeet|More → Help|Hae aihetta tai avaa ohje nuolesta. Linkit avaavat lisää ohjeita.|Search or expand a topic. Links open related instructions.|notes
notes|Lisää → Muutoshistoria|More → Release notes|Avaa version nuoli nähdäksesi nykyiset valikkopolut.|Expand a version for current menu paths.|help
goal|Koti → Lukutavoite → Aseta tavoite|Home → Reading goal → Set goal|Valitse vuosi ja kirjojen määrä. Nolla poistaa tavoitteen.|Choose a year and book count. Zero removes the goal.|stats
stats|Lisää → Lukutilastot|More → Reading stats|Tarkastele lukemistasi. Tarkista puuttuvat lukupäivät lukupäiväkirjasta.|Review your reading. Check missing dates in the journal.|journal goal
authors|Lisää → Kirjailijat|More → Authors|Valitse kirjailija nähdäksesi hänen kirjansa.|Choose an author to see their books.|filter
filter|Hyllyt → Suodata|Shelves → Filter|Rajaa kielen, tagin tai lukutilan mukaan. Suurennuslasilla haet nimeä, tekijää tai sarjaa.|Filter by language, tag or status. Search by title, author or series with the magnifier.|tags series
view|Hyllyt → Kannet / Selkämykset|Shelves → Covers / Spines|Vaihda näkymää ja avaa kirja napauttamalla sitä.|Switch views and tap a book to open it.|book sort
shelf|Hyllyt → Hylly|Shelves → Shelf|Valitse oma tai automaattinen hylly, kuten Luettu, Lukematon, E-kirjat tai Äänikirjat.|Choose a custom or automatic shelf such as Read, Unread, E-books or Audiobooks.|rooms format
rooms|Lisää → Omat hyllyt|More → My shelves|Luo hylly painamalla + Uusi hylly. Valitse Näkyvät hyllyt -kohdasta näytettävät hyllyt.|Use + New shelf to create one. Choose which to show under Visible shelves.|book shelf
sort|Hyllyt → Lajittelu|Shelves → Sort|Valitse esimerkiksi luku-, hankinta- tai julkaisupäivä ja järjestyksen suunta.|Choose a date read, acquired or published and the sort direction.|layout
layout|Hyllyt → Järjestykset|Shelves → Layouts|Järjestä kirjat ja koristeet kohdasta Siirrä → Valmis. Tallenna sitten järjestys nimellä.|Use Arrange → Done for books and decorations. Then save a named layout.|nook sort
nook|+ → Book Nook|+ → Book Nook|Lisää koriste ja järjestä se kirjojen väliin.|Add a decoration and position it between books.|layout
add|+ → ISBN tai nimi → Hae|+ → ISBN or title → Search|Avaa osuma ja valitse painos. Vain kannelliset rajaa tulokset. Yhdistä parhaat vahvistetut tiedot täydentää saman ISBN:n tietoja.|Expand a match and select an edition. Filter to covers only or merge verified details for the same ISBN.|manual scan isbn
manual|+ → Lisää käsin|+ → Enter manually|Täytä kirjan tiedot ja tallenna. Käytä tätä myös ilman ISBN:ää.|Enter details and save, even without an ISBN.|book
scan|+ → Skannaa viivakoodi|+ → Scan barcode|Salli kamera ja kohdista se kirjan ISBN-viivakoodiin. Tarkista painos.|Allow camera access, aim at the ISBN barcode and check the edition.|batch inventory
batch|Lisää → Sarjaskannaus|More → Batch scan|Skannaa usean kirjan viivakoodit peräkkäin ja tarkista lista.|Scan several barcodes in sequence and review the list.|scan duplicates
shop|+ → Kirjakauppatila|+ → Bookshop|Tarkista ennen ostoa, onko kirja jo kokoelmassasi.|Check your collection before buying.|wish
book|Hyllyt → Kirja → Muokkaa|Shelves → Book → Edit|Katso tiedot kirjakortilta. Muokkaa tietoja, valitse yksi tai useita hyllyjä ja tallenna.|Read the book card, then edit details, choose one or more shelves and save.|format size location tags
format|Kirja → Muokkaa → Muoto / Omistus|Book → Edit → Format / Ownership|Merkitse painettu, e- tai äänikirja sekä omistus, esimerkiksi lainattu tai aiemmin omistettu.|Set print, e-book or audio and ownership such as borrowed or previously owned.|shelf loans
edition|Kirja → Muokkaa → Yhdistä saman teoksen painokseen|Book → Edit → Link to another edition|Valitse saman teoksen toinen painos. Painoksilla säilyvät omat tiedot.|Select another edition of the same work. Each retains its details.|duplicates
size|Kirja → Muokkaa → Mitat|Book → Edit → Dimensions|Anna leveys, korkeus ja paksuus millimetreinä. Oma mittaus korvaa arvion.|Enter width, height and thickness in mm to replace estimates.|isbn
tags|Kirja → Lisää tagi|Book → Add tag|Lisää tunniste. Napauta tagia nähdäksesi samalla tunnisteella merkityt kirjat.|Add a tag. Tap it to find other books with that tag.|filter import
journal|Kirja → Lukupäiväkirja|Book → Reading journal|Vaihda lukutila, kirjaa eteneminen sivuina tai prosentteina ja lisää arvio tai muistiinpano. Hallitse lukukertoja avaa aiemmat lukukerrat.|Set status, record pages or percentage and add a review or notes. Manage completed reads opens earlier reads.|stars stats
stars|Kirja → Lukupäiväkirjan vieressä olevat tähdet|Book → Stars beside Reading journal|Liu’uta sormea tähtien päällä ja vapauta haluamasi arvon kohdalla. Tarkkuus on 0,25 tähteä.|Slide across the stars and release at the desired quarter star.|journal
loans|Kirja → Lainaa / Palauta|Book → Lend / Return|Kirjaa laina ja merkitse palautus. Kaikki lainat löytyvät kohdasta Lisää → Lainat.|Record a loan and mark its return. See all under More → Loans.|format
wish|Toiveet → Kirja → Siirrä hyllyyn|Wishlist → Book → Move to shelf|Kun saat toivomasi kirjan, siirrä se kokoelmaan. Uuden toiveen voit merkitä kirjaa lisätessä.|Move a wish to your collection when acquired. Mark a new wish while adding a book.|add series
series|Kirja → Sarjan nimi|Book → Series name|Avaa sarjahylly. Napauta puuttuvan osan haamukirjaa lisätäksesi sen toiveisiin.|Open the series shelf. Tap a missing volume’s ghost to add a wish.|finna wish
finna|Lisää → Kirjasarjat → Hae sarjan nimellä Finnasta|More → Series → Search Finna by series name|Tarkista osanumerot ja etsi lisää osia sarjan nimellä.|Check volume numbers and look up further volumes.|series
compare|Kirja → Täydennä|Book → Compare|Vertaa löytyneitä tietoja kirjan nykyisiin tietoihin ennen tallennusta.|Compare results with current details before saving.|isbn
isbn|Lisää → Täydennä ISBN-tiedot|More → Fill edition details|Valitse hylly ja paina Hae. Tarkista lähteet ja mitat. Ruksi ehdotukset tai Valitse kaikki ja paina Tallenna valitut.|Choose a shelf and search. Check sources and dimensions. Tick suggestions or select all and save selected.|size compare updates
updates|Lisää → Painospäivitykset|More → Edition updates|Tarkista saman ISBN:n uudet tiedot ja valitse hyväksyttävät muutokset.|Review new details for the same ISBN and choose changes to accept.|isbn
missing|Lisää → Täydennä kokoelmaa|More → Complete details|Etsi puutteellisia tietoja ja avaa korjattava kirja.|Find incomplete records and open a book to correct it.|covers compare
covers|Lisää → Täydennä kokoelmaa → Hae puuttuvat kannet|More → Complete details → Find missing covers|Vertaa kansikuvia rinnakkain, napauta sopivia ja paina Tallenna valitut. Hae käsin avaa oman haun.|Compare covers side by side, tap matches and save selected. Use manual search for more options.|cover photos
cover|Kirja → Hae kansi käsin|Book → Search for a cover|Jos kansi puuttuu, kokeile nimeä ja tekijää. Voit myös lisätä oman kuvan muokkaustilassa.|For a missing cover, try title and author. You can also add your own photo in Edit.|covers photos
photos|Kirja → Yhteisön kuvat|Book → Community photos|Valitse kansi tai selkämys. Käytä sopivaa kuvaa, peukuta tai ilmoita ongelmasta. Jaa oma kuvasi vain suostumuksella samalle ISBN:lle.|Choose cover or spine. Use a photo, vote or report a problem. Sharing your own photo for the same ISBN requires consent.|shared cover
shared|Lisää → Omat jaetut kuvat|More → My shared photos|Valitse Lopeta jakaminen. Jo tallennetut kopiot säilyvät muilla.|Stop sharing a photo. Copies already saved by others remain.|photos
catalog|Kirja → Ehdota luetteloon|Book → Suggest details|Lähetä painostiedot tarkistukseen. Seuraa kohdasta Lisää → Omat ehdotukset. Lisää → Tarkista yhteinen luettelo hakee täydennyksiä.|Submit edition details for review. Track under More → My proposals. Use More → Check shared catalog for updates.|updates
duplicates|Lisää → Sama ISBN|More → Same ISBN|Vertaa saman tunnuksen kirjoja. Tarkista kappaleet ennen poistamista.|Compare matching ISBNs. Check copies before deleting.|edition trash
location|Kirja → Muokkaa → Fyysinen sijainti|Book → Edit → Physical location|Kirjaa huone, kirjahylly ja hyllytaso.|Enter room, bookcase and shelf level.|inventory
inventory|Lisää → Inventointi|More → Inventory|Rajaa omat painetut kirjat. Skannaa ISBN tai merkitse löydöt käsin. Jatka keskeneräistä työtä samassa selaimessa.|Choose owned print books. Scan ISBNs or mark finds manually. Resume in the same browser.|photo report location
photo|Lisää → Inventointi → Hyllykuva β|More → Inventory → Shelf photo β|Kuvaa selkämykset hyvässä valossa. Tarkista laitteen tunnistamat nimet ennen hyväksymistä.|Photograph spines in good light. Verify titles recognised on your device before accepting.|inventory report
report|Lisää → Inventointi → Tarkista raportti|More → Inventory → Review report|Tarkista löytyneet ja puuttuvat kirjat. Tallenna raportti historiaan.|Check found and missing books and save the report to history.|inventory
import|Lisää → Tuo Goodreadsista|More → Import Goodreads|Valitse CSV, tarkista kaksoiskappaleet ja hyllyt esikatselussa ja vahvista tuonti. Omat Goodreads-hyllyt näkyvät myös tageina.|Choose a CSV, review duplicates and shelves and confirm import. Custom Goodreads shelves also appear as tags.|tags shelf covers
backup|Lisää → Lataa varmuuskopio / Palauta kopio|More → Download backup / Restore copy|Säilytä JSON turvallisesti. Palautus lisää kopioita, joten tarkista mahdolliset kaksoiskappaleet.|Keep the JSON safe. Restoring adds copies, so check for duplicates.|duplicates export
export|Lisää → Vie CSV / Vie hylly HTML|More → Export CSV / Export shelf HTML|Valitse CSV taulukkolaskentaan tai HTML hyllyn katseluun.|Choose CSV for spreadsheets or HTML to view a shelf.|backup
trash|Kirja → Poista · Lisää → Roskakori|Book → Delete · More → Trash|Palauta vahingossa poistettu kirja roskakorista.|Restore a deleted book from Trash.|history
history|Lisää → Versiohistoria|More → Version history|Kun historia on käytössä, tarkista kirjan aiemmat versiot 30 päivän ajalta.|When enabled, check earlier book versions from the last 30 days.|backup trash
clear|Lisää → Tyhjennä oma kirjasto|More → Clear my library|Lataa ensin varmuuskopio. Tarkista käyttäjätili ennen vahvistusta. Tyhjennys koskee omaa kirjastoa.|Download a backup first. Check the account before confirming. Only your library is cleared.|backup
account|Lisää → Oma tili|More → My account|Vaihda salasana, avaa aloitusohje tai lue tietosuojaseloste. Kirjaudu ulos Lisää-valikosta.|Change password, revisit onboarding or read the privacy notice. Sign out from More.|password language
password|Kirjautuminen → Unohditko salasanan?|Login → Forgot password?|Anna tilin sähköpostiosoite ja avaa palautuslinkki sähköpostista.|Enter your account email and open the recovery link in your inbox.|account
language|Lisää → Kieli|More → Language|Vaihda suomen ja englannin välillä.|Switch between Finnish and English.|account
feedback|Lisää → Palaute ja virheilmoitus|More → Feedback and bugs|Kerro mitä teit ja mitä tapahtui. Älä liitä salasanoja.|Describe your steps and what happened. Never include passwords.|account
admin|Lisää → Pilotin hallinta|More → Pilot admin|Vain ylläpitäjälle. Hallitse kutsuja, tarkistusjonoa ja kuvailmoituksia.|Admins only. Manage invitations, review queue and photo reports.|catalog photos
`.trim().split('\n').map(line=>line.split('|'))
const paths98={
 '8.1':'help notes','8':'inventory photo location report','7.2':'series','7.1':'isbn size','7':'add isbn size updates clear',
 '6':'format edition journal','5.3':'covers','5.2':'tags','5.1':'import tags','5':'photos tags','4':'photos shared',
 '3.13':'notes','3.12':'journal stars','3.11':'stars','3.10':'stars book','3.9':'import book','3.8':'shelf rooms layout',
 '3.7':'sort','3.6':'cover covers','3.5':'covers filter','3.3':'format shelf book','3.2':'import',
 '3.1':'account password feedback admin','3':'catalog','2':'add','1':'finna','0':'journal goal stats missing duplicates'
}
function guideLinks(ids){
 return ids.split(' ').map(id=>{
  const [,fi,eng]=guide98.find(row=>row[0]===id)
  return '<a style="display:block;color:inherit;padding:9px 0;text-underline-offset:3px" href="#guide-'+id+'">'+esc(t(fi,eng))+'</a>'
 }).join('')
}
function guideNavigation(back){
 dialog.querySelectorAll('a[href^="#guide-"]').forEach(link=>link.onclick=e=>{
  e.preventDefault()
  const top=dialog.scrollTop, opened=[...dialog.querySelectorAll('details')].map(x=>x.open)
  showHelp(link.hash.slice(7),()=>back(top,opened))
 })
}
function showHelp(target='',back=null){
 const label=t('Hae ohjeista','Search help')
 modal(t('Ohjeet','Help'),(back?'<button id="guideBack">← '+t('Takaisin','Back')+'</button>':'')+
 '<p>'+t('Avaa aihe nuolesta. Alleviivatut linkit vievät toisiin ohjeisiin. Osa toiminnoista edellyttää kirjautumista.','Expand a topic. Underlined links open related help. Some features require sign-in.')+'</p>'+
 '<input type="search" id="guideQuery" aria-label="'+label+'" placeholder="'+label+'" style="width:100%"><p role="status" id="guideEmpty" hidden>'+t('Ei osumia','No results')+'</p>'+
 guide98.map(([id,fi,eng,a,b,links])=>'<details id="guide-'+id+'" style="border-bottom:1px solid #8885;line-height:1.45"><summary style="cursor:pointer;padding:13px 0;font-weight:600">'+esc(t(fi,eng))+'</summary><p>'+esc(t(a,b))+'</p><small>'+t('Katso myös','See also')+'</small>'+guideLinks(links)+'</details>').join('')+
 btn('releaseNotes',t('Muutoshistoria','Release notes'),'wide')+btn('backToMore',t('Takaisin Lisää-valikkoon','Back to More'),'wide'))
 const input=$('#guideQuery'), items=[...dialog.querySelectorAll('details')]
 if(back)$('#guideBack').onclick=back
 input.oninput=()=>{
  const words=input.value.toLowerCase().trim().split(/\s+/)
  items.forEach((item,i)=>{
   const [,fi,eng,a,b]=guide98[i],s=t(fi+' '+a,eng+' '+b).toLowerCase()
   item.hidden=!words.every(w=>s.includes(w))
  })
  $('#guideEmpty').hidden=items.some(item=>!item.hidden)
 }
 if(target){
  const item=$('#guide-'+target)
  item.open=true
  item.parentNode.insertBefore(item,items[0])
  item.querySelector('summary').focus({preventScroll:true})
 }
 guideNavigation(top=>{
  const opened=items.filter(x=>x.open).map(x=>x.id)
  showHelp(target,back)
  $('#guideQuery').value=input.value
  $('#guideQuery').oninput()
  dialog.querySelectorAll('details').forEach(x=>x.open=opened.includes(x.id))
  dialog.scrollTop=top
 })
}
function showReleaseNotes(){
 const date=new Intl.DateTimeFormat(en?'en-GB':'fi-FI',{day:'numeric',month:en?'long':'numeric',year:'numeric'})
 modal(t('Muutoshistoria','Release notes'),'<small>'+t('Avaa nuolesta valikkopolut ja ohjeet.','Expand for menu paths and help.')+'</small>'+releaseDays.map(([day,entries])=>
  '<section class="releaseDay"><h3>'+date.format(new Date(day+'T12:00:00'))+'</h3>'+
  entries.map(([version,fi,english])=>'<details style="border-top:1px solid #8885;line-height:1.45"><summary style="cursor:pointer;padding:12px 0"><strong>'+esc(version)+'</strong><br>'+esc(t(fi,english))+'</summary><small>'+t('Avaa ohje','Open help')+'</small>'+guideLinks(paths98[version.slice(4)]||'help')+'</details>').join('')+'</section>'
 ).join('')+btn('backToMore',t('Takaisin Lisää-valikkoon','Back to More'),'wide'))
 guideNavigation((top,opened)=>{
  showReleaseNotes()
  dialog.querySelectorAll('details').forEach((x,i)=>x.open=opened[i])
  dialog.scrollTop=top
 })
}

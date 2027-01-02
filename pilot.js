let pilotUser, pilotAdmin=false
const pilotButton=(a,f,e)=>btn(a,t(f,e),'wide')
const pilotPrivacy=()=>pilotButton('privacy','Tietosuojaseloste','Privacy notice')
const pilotLabel='BETA · 0.11.8.1.1'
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
 t('Testauksen tulokset, kommentit, sovellusversio sekä selain- ja käyttöjärjestelmätiedot tallentuvat ylläpitoa varten. Erikseen hyväksytty kuvakaappaus sekä testin tunniste, aika, versio ja laitetiedot näkyvät myös muille testiryhmän jäsenille. Jakaja ja ylläpito voivat poistaa kuvan.','Test results, comments, build, browser and OS are stored for administrators. Screenshots you confirm, with test ID, time, build and device details, are visible to other group members. Uploaders and admins can remove images.'),
 t('Käsittelemme sähköpostia, tunnistetta, kirjahyllyä, kuvia ja lukutietoja palvelun tarjoamiseksi pilottisopimuksen perusteella. Ilman tiliä palvelua ei voi käyttää.','We use email, account ID, shelves, photos and reading data to provide the pilot under our agreement. An account is required.'),
 t('Supabase tallentaa tiedot. Selain säilyttää istunnon ja asetukset. GitHub Pages ja käytetyt jakeluverkot saavat teknisiä yhteystietoja. Yleishaun Kaikki- ja Kirjat-välilehdet lähettävät hakutekstin automaattisesti kolmen merkin jälkeen. Kirjahaku voi välittää ISBN:n, nimen ja tekijän Finnalle, Open Librarylle ja Google Booksille. Kansien käsihaku lähettää nimen Gutendexiin ja hintahaku ISBN:n Googlelle ja Applelle. Valinnaiset yhteisöarvosanat tallennetaan teostunnisteen ja tilin yhteyteen. Kirjaa avattaessa automaattihaku voi lähettää myös alkuperäisen nimen ja teostunnisteen. Supabase tarkistaa ISBN:n omalta listaltasi. Open Libraryn julkinen teostunniste, nimi, ensijulkaisuvuosi ja arvosanat voidaan jakaa välimuistista seitsemäksi päiväksi. Arvosanaton tulos tarkistetaan uudelleen 12 tunnin kuluttua. Google Booksin tuloksia ei jaeta. Voit estää automaattihaun asetuksista. Verkkokannet latautuvat lähdepalveluista.','Supabase stores data. Your browser keeps session and settings. GitHub Pages and CDNs receive connection data. All and Books send search text automatically from three characters. Searches may send ISBN, title and author to Finna, Open Library and Google Books. Manual cover searches send titles to Gutendex and price lookups send ISBNs to Google and Apple. Optional shared scores are stored by work and account. Opening a book may also send its original title and work ID automatically. Supabase checks the ISBN against your list. Public Open Library work IDs, titles, first publication years and ratings may be reused across accounts for seven days. Unrated results are checked again after 12 hours. Google Books results are not shared. You can disable automatic lookup in Settings. Online covers load from their providers.'),
 t('Hyllyt ovat yksityisiä, ellet jaa niitä. Ylläpito käsittelee vapaaehtoiset palautteet kehittämistä varten oikeutetun edun perusteella. Hyväksytyt luetteloehdotukset näkyvät muille. Älä lisää arkaluonteisia tietoja.','Shelves are private unless shared. Admins use optional feedback to improve the app based on legitimate interest. Approved catalog suggestions are shared. Avoid sensitive data.'),
 t('Jako näyttää käyttäjänimen, hyllyn nimen, näkyvien kirjojen nimen, tekijän, ISBN:n, vuoden, tuetun verkkokannen ja erikseen valitut suosikki- ja lukumerkinnät. Hyllyn ulkoasu ja mitat näkyvät. Omien kuvien pienoiskuvat jaetaan vain hyllykohtaisella luvalla. Kaverilista on yksityinen. Voit perua jaon. Aiemmin kopioidut kirjatiedot eivät poistu muilta.','Shelf appearance and dimensions are visible. Photo thumbnails require shelf-specific permission. Sharing shows your handle, shelf name, visible titles, authors, ISBNs, years, supported online covers and optional favourite and reading labels. Friend lists are private. Revoking sharing cannot remove previously copied data.'),
 t('Suosituksessa kaveri saa käyttäjänimesi, kirjan nimen, tekijän, ISBN:n ja saatteen. Vastaanottaja voi poistaa suosituksen. Kaveruuden päättyessä suositukset poistuvat. Tallennetut kirjat säilyvät.','Friends receive your handle, title, author, ISBN and note. Recipients can delete recommendations. Ending a friendship removes recommendations but keeps saved books.'),
 t('Avoimen äänestyksen valinnat näkyvät kerhon jäsenille nimellä myös historiassa. Salaisen äänestyksen yksittäiset äänet poistetaan tuloksen vahvistuessa. Kerhossa ehdotukset ja kommentit näkyvät käyttäjänimellä. Vapaaehtoisista lukumerkinnöistä näytetään lukumäärä. Kerhon jäsenet näkevät yhteisten kirjojen tiedot, erikseen jaetut kannet ja jäsenien käyttäjänimet sekä kerhon kuvat ja kuvauksen. Kutsun sähköposti tallennetaan vastaanottajan tarkistusta varten. Yhteisöprofiili on vapaaehtoinen. Käyttäjänimi näkyy kavereille sekä pyyntöjen osapuolille. Kaverit näkevät kuvasi ja esittelysi. Lukijaprofiilin tiedot tallennetaan tilillesi ja vain valitsemasi kentät näkyvät kavereille. Voit sallia hakunäkyvyyden kirjautuneille profiilin luoneille käyttäjille. Profiilin poistaminen poistaa myös kaverisuhteet, pyynnöt ja estot.','Open ballots are visible by name to members, including in history. Individual secret ballots are deleted when results are finalized. Club suggestions and comments show your username. Voluntary read marks are shown as a count. Club members see shared book details, explicitly shared covers, usernames, club images and description. Invitation emails are stored to verify recipients. Community profiles are optional. Friends and request participants see your username. Friends see your photo and bio. Reader details are saved to your account. Only fields you select are visible to friends. You may allow signed-in profile holders to find you. Deleting your profile removes friendships, requests and blocks.'),
 t('Äänet ja kuvailmoitukset tallennetaan tilikohtaisesti. Muut käyttäjät näkevät äänten määrät. Tunnisteet kuuluvat omaan kokoelmaan.','Votes and reports are linked to your account. Other users see vote totals. Tags belong to your personal collection.'),
 t('Kun annat luvan, muut kirjautuneet käyttäjät voivat kopioida jakamasi kansi- tai selkämyskuvan ISBN:n perusteella. Voit perua luvan kohdasta Lisää → Yhteisö → Omat jaetut kuvat. Jo tallennetut kopiot säilyvät.','With your consent, signed-in users can copy shared cover or spine images by ISBN. Withdraw via More → Community → My shared photos. Existing copies remain.'),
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
  await pilotRpc('send',body.trim(),kind);track11('feedbackType',['bug','idea'].includes(kind)?kind:'other')
  return t('Kiitos palautteesta!','Thank you!')
 })
}
async function pilotManage(op='list',val='',filter=''){
 const title=t('Pilotin hallinta','Pilot admin')
 modal(title,'<section id="waiting">…</section>')
 const root=$('#waiting')
 try{
  const {passes,notes}=await pilotRpc(op,val)
  if(filter){
   if(!root.isConnected)return
   const rows=notes.filter(x=>(x.kind==='bug')===(filter==='bug'))
   root.innerHTML='<h3>'+t('Avoimet','Open')+' · '+rows.length+'</h3>'
   for(const n of rows){
    const row=document.createElement('article')
    row.innerHTML='<b>'+esc(noteTypes()[n.kind])+' · '+esc(n.created.slice(0,10))+' · '+esc(n.version)+'</b><p>'+esc(n.body)+'</p><button>'+t('Merkitse käsitellyksi','Resolve')+'</button>'
    row.querySelector('button').onclick=()=>pilotManage('done',n.id,filter)
    root.append(row)
   }
   return
  }
  if(!root.isConnected)return
  const {data:owner112,error:roleError}=await db.rpc('ko_owner112')
  if(!root.isConnected)return
  if(roleError)throw roleError
  if(owner112===true){
   pilotForm(title,'<p>'+t('Kutsu uusi käyttäjä suljettuun pilottiin. Vastaanottaja saa sähköpostitse henkilökohtaisen linkin salasanan asettamiseen. Kirjakerhoon kutsutaan erikseen.','Invite a new pilot user by email. The recipient gets a personal link to set a password. Club invitations are separate.')+'</p>'+field('email',t('Sähköposti','Email'),'','email','required maxlength="254"'),t('Lähetä pilottikutsu','Send pilot invitation'),async({email},form)=>{
    const address=email.trim().toLowerCase()
    if(!await confirm101(t('Lähetetäänkö henkilökohtainen pilottikutsu osoitteeseen ','Send a personal pilot invitation to ')+address+'?',t('Lähetä kutsu','Send invitation'))){form.querySelector('[role=status]').textContent='';return}
    if(!form.isConnected)return
    const {data,error}=await db.functions.invoke('pilot-invite-owner',{body:{email:address}})
    if(error||data?.status!=='sent'){
     const reasons={exists:t('Osoitteella on jo tili. Käyttäjä voi palauttaa salasanan kirjautumissivulla.','Account exists. Reset the password on the login screen.'),denied:t('Ei kutsuoikeutta.','Not authorized.'),limit:t('Lähetysraja saavutettu. Yritä myöhemmin.','Sending limit reached. Try later.'),busy:t('Kutsua käsitellään jo.','Invitation in progress.'),invalid:t('Tarkista sähköpostiosoite.','Check email address.')}
     throw reasons[data?.status]||t('Lähetystä ei voitu vahvistaa. Tarkista tilanne ennen uutta yritystä.','Sending could not be confirmed. Check before retrying.')
    }
    return t('Pilottikutsu lähetetty osoitteeseen ','Pilot invitation sent to ')+esc(address)
   })
  }else modal(title,'<div id="pilot"></div>')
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
 ['2027-01-02',[['0.11.8.1.1','Omien muutosten ja hyllyjärjestyksen suojaus sekä kenttäkohtainen kumoaminen','Protected edits and shelf order, field-level import undo'],['0.11.8.1','StoryGraph-tuonti, palveluiden välinen vertailu ja yhteinen tuontihistoria','StoryGraph import, cross-service comparison and shared import history'],['0.11.8.0','Goodreads-tuonnin vertailu, hyllyt ja kumoaminen','Goodreads comparisons, shelf mapping and undo'],['0.11.7.9','Kannen ja selkämyksen omat värit, kuvaukset ja lähdelinkit','Separate cover and spine colours, descriptions and source links']]],
 ['2027-01-01',[['0.11.7.8','Värijärjestys kuvista ja tietolähteiden ohje','Photo colour sorting and source guidance'],['0.11.7.7','Hyllyjen ja sarjojen kansien ja kuvausten massatäydennys','Batch cover and description lookup for shelves and series'],['0.11.7.6','Varahaku puuttuville kansille ja selkämysten verkkohaku','Fallback covers and spine image searches'],['0.11.7.5','Yhteinen painosvälimuisti ja hakujen nopeutus','Shared edition cache and faster repeat searches'],['0.11.7.4','Alkuteosten tunnistus ja mangan kieliversiot','Original titles and manga editions'],['0.11.7.3','Suomalaiset lähteet ja vanhat painokset','Finnish sources and older editions'],['0.11.7.2','Kuvausten vertailu ja muokattava luonnos','Compare descriptions and edit a draft'],['0.11.7.1','Kansikuvagalleria ja kuvakoon vertailu','Cover gallery and image size comparison'],['0.11.7','Muiden painosten kannet ja verkkohaku','Other edition covers and web search'],['0.11.6','Kerhojen arviot, lukuvuosi ja sivujen automaattinen laskenta','Club ratings, reading year and automatic page counts'],['0.11.5','Kerhokeskustelut ja spoilerisuojaus','Club discussions and spoiler protection'],['0.11.4','Kirjakerhojen tapaamiset ja aikataulut','Book club meetings and scheduling'],['0.11.3.3','Koko hylly yhdellä silmäyksellä','Full shelf at a glance']]],
 ['2026-12-31',[['0.11.3.2','Kirjahyllyn zoomaus','Bookshelf zoom'],['0.11.3.1','Kirjahyllyn nopeampi avaus','Faster shelf startup'],['0.11.3','Kirjakerhojen äänestykset ja arvonta','Book club polls and draws'],['0.11.2','Lukuehdotukset ja kommentit','Reading suggestions and comments'],['0.11.1.1','Pilottikutsut ja kirjakerhojen ilmoitukset','Pilot invitations and book club alerts'],['0.11.1','Kirjakerhon etusivu ja yhteinen kirjahylly','Club home and shared bookshelf'],['0.11.0','Yksityiset kirjakerhot, kutsut ja jäsenhallinta','Private book clubs, invitations and roles'],['0.10.8','Lukijaprofiili ja tietojen näkyvyys kavereille','Reader profile and visibility for friends'],['0.10.7.3','Painosten korjaukset ja tarkistus','Edition corrections and review'],['0.10.7.2','Teoskohtainen Open Library -välimuisti','Shared Open Library work cache'],['0.10.7.1','Teoksen kielet ja painokset','Languages and editions of a work'],['0.10.7','Yhteinen kirja- ja sarjaluettelo','Shared book and series catalogue'],['0.10.6.2','Uusien sarjojen tunnistus ja nimivaihtoehdot','Series detection and alternative titles'],['0.10.6.1','Mangan tunnistus sekä japanilaiset ja englanninkieliset painokset','Manga detection and Japanese and English editions'],['0.10.6','Sarja- ja kirjailijasivut, lukemisen edistyminen ja kansihaku','Series and author pages, reading progress and cover search'],['0.10.5.4','Kirjojen sijaintihaku, siirrot ja hyllyn reunat','Book locations, bulk moves and shelf edges'],['0.10.5.3.3','Testiraportit, virheiden hallinta ja pakatut kuvakaappaukset','Test reports, issue management and compressed screenshots'],['0.10.5.3.2','Testien ryhmittely, haku ja jatkaminen','Test groups, search and resume'],['0.10.5.3.1','Pilotin testaus ja henkilökohtaiset tulokset','Pilot testing and personal results'],['0.10.5.3','Hyllykohtaiset tilastot ja kirjalistat','Shelf statistics and book lists']]],
 ['2026-12-30',[['0.10.5.2','Kirjojen yhteisvalinta ja hyllytoiminnot','Multi-select and bulk shelf actions'],['0.10.5.1','Omat älyhyllyt, valmiit pohjat ja sääntöjen esikatselu','Custom smart shelves, templates and live preview'],['0.10.5','Uudistetut kirjahyllyt, kiinnitykset ja hyllykortit','Shelves, pins and shelf cards'],['0.10.4.6','Täydennys Muokkaa-näkymässä ja alavalikon väistöasetukset','Manual lookup in Edit and navigation spacing settings'],['0.10.4.5','Alavalikko väistää Samsung Internetin nuolta sivun lopussa','Make room for the Samsung Internet scroll button at the bottom'],['0.10.4.4','Kansikuvat ensin ja kirjatoiminnot yhdessä','Covers first and grouped book actions'],['0.10.4.3','Täydennä suoraan kirjan tietosivulla','Compare directly from book details'],['0.10.4.2','Kirjakauppatila, jatkuva skannaus ja yhteenveto','Bookshop, continuous scanning and summary'],['0.10.4.1','Haun rajaukset, lajittelu, lähiosumat ja painosten tunnistus','Search filters, sorting, close matches and edition matching'],['0.10.4','Yleishaku, teosryhmät ja pikatoiminnot','Global search, work groups and quick actions'],['0.10.3.2','Hylly avautuu ennen kuvia. Arvosanat löytyvät myös alkukielisellä nimellä.','Shelves open before images. Ratings also use original titles.'],['0.10.3.1','Lukematta-hyllyn rajaukset, älyhyllyt ja automaattiset arvosanat','Unread filters, smart shelves and automatic rating lookup'],['0.10.3','Kirjan tietosivu, teosarviot ja lukukertojen omat arviot','Book details, work ratings and private reviews per read'],['0.10.2.6','Pokkarien kansien leveys','Paperback cover width'],['0.10.2.5','Kansikuvien mittasuhteet','Cover proportions'],['0.10.2.4','Viivakoodilukijan käynnistys','Barcode scanner startup']]],
 ['2026-12-29',[['0.10.2.3','Viivakoodilukija ja tekstintunnistus','Barcode scanner and text recognition'],['0.10.2.2','Toiveisiin tai omaan kirjastoon','Wishlist or library'],['0.10.2.1','Toivelista ja kirjastojen vertailu','Wishlist and library comparison'],['0.10.2','Ilmoitukset, kaverihyllyt ja suositukset','Notifications, shelves and recommendations'],['0.10.1.3','Jaettujen kuvien tarkistus','Shared image checks'],['0.10.1.2','Skannaus ja kirjan mitat','Scanning and dimensions'],['0.10.1.1','Jaetut kuvat ja ilmoitukset','Shared photos and notifications'],['0.10.1','Hyllyjen jakaminen ja profiilit','Shelf sharing and profiles'],['0.10.0.1','Profiilikuvan valinnan peruminen','Cancelling profile photo selection'],['0.10.0','Oma profiili ja kaverit','Profiles and friends'],['0.9.9.4','Hyllyn selauskohta säilyy','Shelf scroll position retained'],['0.9.9.3','Kirjatietojen tarkistus, kuvat ja luonnokset','Book checks, photos and drafts'],['0.9.9.2','Lukumuistot, kirjailijatilastot, arvonta ja budjetti','Reading notes, author stats, random picks and budget'],['0.9.9.1','Kirjailijat sukunimen mukaan','Sort authors by surname'],['0.9.9','Lukukalenteri, lukutuokiot ja tavoitteet','Reading calendar, sessions and goals'],['0.9.8.12','Raportointi ensimmäisestä osallistujasta','Reports from the first participant'],['0.9.8.11','Kuvat, alueasetukset ja raportointi','Photos, regional settings and reporting']]],
 ['2026-12-28',[
  ['0.9.8.10','Kuvien rajaus ja nojaavat kirjat','Photo cropping and leaning books'],
  ['0.9.8.9','Lukuvuosi ja kirjojen arvo','Reading year and book values'],
  ['0.9.8.8','Lisää-valikko ja pikavalinnat','More menu and shortcuts'],
  ['0.9.8.7','Ajantasaiset ohjeet ja erilliset hinnat','Current help and separate prices'],
  ['0.9.8.6','Arvosanat ja muutoshistoria','Ratings and release notes'],
  ['0.9.8.5','Lisää useita kirjoja hyllyyn, valitse vuositilastot ja vertaile hintoja. Takaisin-painike, kuvan tekstintunnistus ja kansihaku paranivat.','Add books to shelves in bulk, choose annual stats and compare prices. Improved back navigation, text recognition and cover search.'],
  ['0.9.8.4','Valitse ohje lyhyestä otsikosta. Valikkopolku ja työvaiheet näkyvät sen alla.','Choose a short topic title to see the menu path and steps.'],
  ['0.9.8.3','Lue takakannen kuvaus kameralla tai kuvasta ja tarkista teksti ennen tallennusta.','Scan the back-cover description or choose a photo and review the text before saving.'],
  ['0.9.8.2','Ohjeissa on nyt pikaopas, aihealueet ja suurennettavat kuvat.','Help now includes a quick start, categories and expandable screenshots.'],
  ['0.9.8.1','Hae ohjeita ja avaa päivityksen nuolesta toimintojen sijainnit.','Search help and expand a release to find its features.'],
  ['0.9.8','Inventoi hylly skannaamalla tai käsin. Kokeile hyllykuvaa, merkitse sijainnit ja tallenna raportti.','Check shelves by barcode or by hand. Try shelf photos, record locations and save reports.'],
  ['0.9.7.2','Avaa sarjahylly kirjan sarjanimestä. Puuttuvat osat näkyvät haamukirjoina, joista voit lisätä toiveen.','Tap a series name to see its shelf. Tap a missing volume to add it to your wishlist.'],
  ['0.9.7.1','Täydennä tiedot hyllyittäin, valitse kaikki ehdotukset ja vertaa lähteitä. Mittoja haetaan myös Finnasta ja Google Booksista.','Fill gaps by shelf, select all and compare sources. Dimensions now include Finna and Google Books.'],
  ['0.9.7','Vertaile hakutuloksia ja kansia, yhdistä saman ISBN:n tietoja ja täydennä hyllyä. Kirjojen mitat arvioidaan. Lisää-valikossa voit tarkistaa painospäivitykset ja tyhjentää oman kirjastosi.','Compare covers, combine matching editions and fill gaps. Print sizes are estimated. Check edition updates or clear your own library under More.'],
  ['0.9.6','Merkitse lainatut ja aiemmin omistetut kirjat, yhdistä painokset ja muokkaa lukukertoja. Seuraa kuuntelua ajassa ja e-kirjoja prosentteina.','Track borrowed and previously owned books, link editions, edit reading history and track audio by time and e-books by percentage.'],
  ['0.9.5.3','Vertaa kansia rinnakkain ja valitse kansi napauttamalla. Tallennusta ei tarvitse enää kuitata.','Finnish searches also try short ISBNs and title with author. ~ Compare covers side by side and tap to select. Saving no longer requires a confirmation click.'],
  ['0.9.5.2','Tagit näkyvät pieninä tekstilinkkeinä. Voit lisätä tagin suoraan kirjakortilta.','Tags are compact text links. Add a tag directly from book details.'],
  ['0.9.5.1','Goodreads-hyllyistä muodostuu tunnisteita myös aiemmin tuoduille kirjoille. Napauta tunnistetta nähdäksesi kaikki sen kirjat.','Goodreads shelves become tags, including on earlier imports. Tap a tag to see all matching books.'],
  ['0.9.5','Voit arvioida yhteisökuvia, ilmoittaa asiattomista kuvista ja hakea kirjoja omilla tunnisteilla.','Vote on community photos, report inappropriate images and find books by personal tags.'],
  ['0.9.4','Voit jakaa omia kansi- ja selkämyskuvia saman painoksen lukijoille ja tallentaa yhteisön kuvia omaan hyllyysi.','Share cover and spine photos by edition and use community photos on your shelf.'],
  ['0.9.3.13','Näet sovelluksen päivitykset kohdasta Lisää → Ohjeet ja palaute → Muutoshistoria.','Find app updates under More → Help and feedback → Release notes.'],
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
   try{await fn()}catch{if(live())notice101(t('Toiminto epäonnistui. Tarkista yhteys ja yritä uudelleen.','Action failed. Check your connection and try again.'))}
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
   for(const [key,n,icon,title] of [['up',1,'up',t('Hyvä kuva','Helpful')],['down',-1,'down',t('Heikko kuva','Poor quality')]]){
    const selected=row.vote===n
    const button=action(String(row[key]),()=>update(selected?'clear':key),selected)
    button.insertAdjacentHTML('afterbegin',svg104(icon)+' ')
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
    else action(t('Ilmoita ylläpidolle','Report photo'),async ()=>(await confirm101(t('Ilmoitetaanko väärä tai asiaton kuva ylläpidolle?','Report an incorrect or inappropriate image?')))&&update('report'))
   }
  }
  if(book)action(t('Käytä omassa hyllyssä','Use on my shelf'),async()=>{
   if(!(await confirm101(t('Tallennetaanko kuva omaan hyllyyn? Se korvaa nykyisen kuvan.','Save to your shelf and replace the current image?'))))return
   const jpeg=await resizeImage(img.src,side)
   const next={...book,...replace993(book,side,'community'),[side]:jpeg,[side+'Fmt']:1,sources:{...book.sources,[side]:{source:'Kokoaite',match:'ISBN'}}}
   delete next[side+'Path']
   if(side==='cover'){
    delete next.coverUrl;delete next.art
   }
   if(side==='back'||!next.back){
    next.tone=await coverTone(jpeg)
    if(next.tone)next.colorManual=false
   }
   if(!live()||!books.includes(book))return
   if(await save(books.map(b=>b===book?next:b)))show(books.find(b=>b.id===book.id))
  },true)
  if(row.mine)action(t('Lopeta jakaminen','Stop sharing'),async()=>{
   if(!(await confirm101(t('Poistetaanko kuva ehdotuksista? Hyllyihin tallennetut kopiot säilyvät.','Remove this suggestion? Saved copies remain.'))))return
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
zoom1132|Hyllyt → Hyllyn yläreuna|Shelves → Above the shelf|Valitse Koko hylly nähdäksesi kaikki rajauksen kirjat kerralla. Kokeile ensin Väri-lajittelua. Napauta kirjaa tai palaa Sulje-painikkeella aiempaan zoomaukseen. ~ Levitä kahta sormea hyllyllä lähentääksesi tai nipistä loitontaaksesi. Rivijako muuttuu, kun nostat sormet. ~ Voit käyttää myös suurennuslaseja. Palauta 100 % napauttamalla prosenttilukua. Kirjat sovitetaan hyllyn leveyteen. ~ Oma, jaettu ja kerhon hyllynäkymä muistavat kokonsa erikseen tällä selaimella. Lopeta siirtotila ennen zoomausta.|Choose Full shelf to see all matching books at once. Try sorting by colour first. Tap a book or choose Close to return to the previous zoom. ~ Spread two fingers on the shelf to zoom in or pinch to zoom out. Release to reflow the books. ~ You can also use the magnifiers. Tap the percentage to reset to 100%. Books fit within the shelf. ~ Personal, shared and club shelves remember separate sizes in this browser. Finish arranging before zooming.|look move
smart53|Hyllyt → Hallitse → Älyhyllyt|Shelves → Manage → Smart shelves|Valitse valmis pohja tai määritä ehdot itse. Valitse, pitääkö kaikkien vai vähintään yhden ehdon täyttyä. ~ Tarkista esikatselu ja tallenna. Muuta sääntöjä hyllyn Muokkaa ehtoja -painikkeesta. Kirjat päivittyvät ehtojen mukaan.|Choose a template or create rules. Decide whether all rules or any rule should match. ~ Preview and save. Use Edit rules on the shelf to adjust the criteria. Matching books update automatically.|rooms mass53
mass53|Hyllyt → Valitse → Hyllyt|Shelves → Select → Shelves|Paina kirjaa pitkään tai napauta Valitse. Valitse näkyvät tai valitse yksi osa ja sitten Sarja. Sarja voi sisältää kirjoja muiltakin hyllyiltä ja toiveista. ~ Valitse Hyllyt ja lisää, siirrä tai poista jäsenyys. Tarkista muuttuvat kirjat ennen tallennusta. Päähyllylle tarvitaan korvaaja. Hyllyltä poistettu kirja säilyy kirjastossa.|Hold a book or tap Select. Select visible books or choose a volume and tap Series. The series can include other shelves and wishes. ~ Tap Shelves to add, move or remove memberships. Review changes before saving. Replace a primary shelf when removing it. Books stay in your library.|smart53 shelfstats53
shelfstats53|Hyllyt → Tilastot|Shelves → Stats|Haku ja suodattimet vaikuttavat lukuihin. Napauta lukutilaa, kieltä, genreä, tekijää tai sarjaa päästäksesi kirjoihin. ~ Kirjalista näyttää rajauksen kirjat. Hae nimellä, tekijällä tai ISBN:llä. Arvosanojen keskiarvo ohittaa arvioimattomat kirjat.|Search and filters affect the totals. Tap a status, language, genre, author or series to browse matches. ~ Search the Book list by title, author or ISBN. Unrated books do not affect the average.|shelf smart53
qa53|Lisää → Testaus → Omat testit|More → Testing → My tests|Vain testiryhmälle. Rajaa ryhmään ja valitse Testaamatta. Voit hakea myös koodilla. Merkitse keskeneräiseksi säilyttää yhden jatkokohdan tällä laitteella. ~ Kokeile ohje testikirjoilla. Palaa Jatka-painikkeesta, valitse tulos ja tallenna. Käytä Ei testattavissa, jos edellytykset puuttuvat. Se ei kasvata testattujen määrää. ~ Minulle näyttää sinulle osoitetut testit. Uusintatestit näyttää uudelleen kokeiltavat virheet. Poista rajaus samalla painikkeella.|Test group only. Choose a group and Not tested or search by code. Mark in progress bookmarks one case on this device. ~ Follow the steps with sample books. Tap Resume, select a result and save. Blocked cases do not count as executed. ~ Assigned shows your assignments. Retests lists fixes to verify. Tap the active filter again to clear.|shot53 report53
shot53|Omat testit → Testi → Liitä kuvakaappaus|My tests → Case → Attach screenshot|Ota kuvakaappaus laitteella ja peitä henkilötiedot ennen valintaa. Valitse yksi PNG-, JPEG- tai WebP-kuva, enintään 20 Mt. Tarkista pakattu esikatselu, hyväksy jakaminen ja tallenna tulos. ~ Testiryhmän kuvat näyttää kaikkien jakamat kuvat. Testin kuvat rajaa listan yhteen testiin. Napauta avattua kuvaa suurentaaksesi. Jakaja ja ylläpito voivat poistaa kuvan koko ryhmältä. ~ Kuvia ei liitetä automaattisesti uusiin tuloksiin. Poista vanha kuva galleriasta erikseen.|Take a screenshot and hide personal details before choosing it. Select one PNG, JPEG or WebP up to 20 MB. Review the compressed preview, confirm sharing and save the result. ~ Group screenshots shows shared images. Case images filters by test. Tap an open image to zoom. The uploader and admins can delete an image for everyone. ~ A new result does not remove a previous screenshot. Delete it separately from the gallery.|qa53
report53|Omat testit → Raportit ja virheet|My tests → Reports and issues|Anna vahvistetulle tilille pääsy kohdassa Hallitse testaajia. Päivitä sivu. Raportin Jaa testejä -kohdassa voit nimetä yhden vastuuhenkilön testille. ~ Ei toimi ja Toimii osittain avaavat virheen. Valitse vakavuus ja tila. Kun korjaus on julkaistu, valitse Uusintatesti. ~ Kun alkuperäinen testaaja tallentaa toimivan tuloksen, uusintatestin virhe sulkeutuu. Uusi epäonnistuminen avaa sen uudelleen.|Grant access to a confirmed account in Manage testers. Reload. Assign tests designates one responsible tester per case. ~ Failed and partial results open issues. Choose severity and stage. After releasing a fix, choose Retest. ~ A pass by the original reporter closes a pending retest. Another failure reopens it.|qa53 shot53
nav53|Lisää → Asetukset → Alavalikko|More → Settings → Bottom navigation|Jos selaimen nuoli peittää pluspainikkeen, valitse Aina. Ei koskaan palauttaa keskitetyn näkymän. Asetus on laitekohtainen.|If the browser arrow covers Add, choose Always. Never restores the centered layout. This setting is local to this device.|shelf
inbox12|Lisää → Yhteisö → Ilmoitukset tai kellokuvake|More → Community → Notifications or bell icon|Käyttäjänimellä tai vahvistetulla sähköpostilla saatu kirjakerhokutsu näkyy kellossa ja Kirjakerhot-näkymässä. Pelkkä linkki avataan viestistä. Avaa ilmoitus tai merkitse kaikki luetuiksi. Ilmoitusasetuksissa valitset tällä laitteella näkyvät ilmoitukset ja automaattisen painostarkistuksen (avattaessa enintään 10 ISBN-numeroa kerran tunnissa). ~ Tarkista painokset ja kuvat avaa myös koko kirjaston tarkistuksen. Uudet kuvat löytyvät yhteisökuvista ISBN:n avulla. ~ Suositusten vastaanoton voit sulkea kaikilla laitteilla.|Club invitations to your username or verified email appear in the bell and Book clubs. Open shared links from the message. Open an alert or mark all read. Notification settings control this device’s alerts and automatic checks (up to 10 ISBNs on launch, at most hourly). ~ Check editions and photos opens a full library check. New community images are matched by ISBN. ~ Disable incoming recommendations across devices if desired.|friends10 updates tip102
shelves102|Lisää → Yhteisö → Kavereiden hyllyt|More → Community → Friends’ shelves|Valitse kaverin hylly. Näet vain sinulle näkyvät hyllyt ja kirjat.|Choose a friend’s shelf. You only see shelves and books shared with you.|visit101 share101
tip102|Kirja → Suosittele kaverille|Book → Recommend to a friend|Valitse kaveri, lisää halutessasi saate ja vahvista lähetys. Vain nimi, tekijä, ISBN ja saate lähetetään käyttäjänimesi kanssa. ~ Avaa saatu suositus kellosta. Lisää toiveisiin tallentaa kirjan heti yksityisesti. Lisää omaan kirjastoon avaa kirjan tiedot. Tarkista hylly ja omistus ja tallenna. Vahvista jaetulle hyllylle lisääminen.|Choose a friend, optionally add a note and confirm. Only title, author, ISBN and note are sent with your handle. ~ Open a recommendation from the bell. Add to wishlist saves privately in one tap. Add to my library opens the book details. Check shelf and ownership, save and confirm any shared shelves.|inbox12 friends10
share101|Lisää → Yhteisö → Hyllyjen jakaminen|More → Community → Shelf sharing|Avaa oma hylly. Valitse yksityinen, kaverit, valitut kaverit tai kaikki kirjautuneet. Valitse halutessasi omat kansi- ja selkämyskuvat ja tallenna jako. Päivitä jaetut kuvat tarkistaa pienoiskuvat. Epäonnistuneet lähetykset yritetään uudelleen ja jäljelle jäävät kirjat luetellaan. Myös myöhemmin lisätyt kirjat tulevat näkyviin. ~ Valitse alta katsoja ja esikatsele tallennettua jakoa. Peru jako tallentamalla Yksityinen. Aiemmat kopiot säilyvät.|Open a shelf, choose private, friends, selected friends or all signed-in users and optionally enable photos before saving. Refresh shared photos retries uploads and lists remaining failures. New books are included. ~ Select a viewer below and preview. Save Private to stop sharing. Earlier copies remain.|hidden101 visit101
hidden101|Kirja → Näkyvyys jaetuilla hyllyillä|Book → Shared shelf visibility|Valitse Piilota muilta ja tallenna ennen jakoa. Piilotus koskee tätä kirjaa kaikilla hyllyillä. ~ Voit merkitä näkyvän kirjan erikseen suosikiksi tai parhaillaan luettavaksi. Lukupäiväkirjaa ei jaeta.|Hide and save before sharing. This hides the entry on every shelf. ~ Optionally label a visible book as favourite or currently reading. Your journal stays private.|share101
visit101|Lisää → Yhteisö → Julkiset hyllyt tai Kaverit → Katso profiilia|More → Community → Public shelves or Friends → View profile|Valitse hylly ja vaihda kansien ja selkämysten välillä. Omia kuvia näkyy vain jakajan luvalla. Latausvirheet näkyvät hyllyn yläpuolella. ~ ✓ osoittaa yhteiset kirjat ISBN:n tai nimen ja tekijän mukaan. Prosentti kertoo yhteisten osuuden oman kirjaston ja näkyvien kirjojen yhdistelmästä. ~ Avaa Vertaa kirjastoja ja valitse yhteiset, puuttuvat tai toivelistasi kirjat. Avaa kirja. Lisää toiveisiin tallentaa heti. Lisää omaan kirjastoon avaa tiedot tarkistettaviksi ennen tallennusta. Eri painokset tunnistetaan myös samalla nimellä ja tekijällä.|Select a shelf and switch covers or spines. Photos appear only if enabled. Failed loads appear above the shelf. ~ ✓ marks matches by ISBN or title and author. The percentage is the intersection divided by the union of your library and visible titles. ~ Compare libraries filters common, missing and wished-for books. Open a book. Add to wishlist saves immediately. Add to my library lets you review details before saving. Editions also match by title and author.|friends10 share101
dialogs101|Muokkaus → Takaisin|Edit → Back|Valitse Jatka muokkaamista säilyttääksesi muutokset tai Hylkää muutokset poistuaksesi tallentamatta.|Keep editing to preserve changes or discard to exit without saving.|book
polls113|Lisää → Yhteisö → Kirjakerhot → Äänestykset|More → Community → Book clubs → Polls|Ylläpitäjä valitsee vähintään kaksi lukuehdotusta. Valitse yksi kirja, rajattu monivalinta, pisteytys (3, 2 ja 1 pistettä valintajärjestyksessä), hyväksyntä kaikille sopiville kirjoille tai heti tehtävä arvonta. ~ Tarkista näkyvyys ennen äänestämistä. Salaisessa äänestyksessä näytetään vain yhteistulos. Avoimessa valinnat näkyvät nimellä. Välitulokset voi piilottaa. Tallenna valintasi uudelleen vaihtaaksesi ääntä ennen sulkeutumista. ~ Määräaika näytetään paikallisena aikana. Avaa äänestykset tai päivitä tulos määräajan jälkeen. Ylläpito voi päättää kierroksen etuajassa, ratkaista tasatilanteen arvonnalla tai uusinnalla ja siirtää voittajan Seuraavaksi-hyllyyn. Jos ääniä ei annettu, aloita uusi kierros.|Admins choose at least two suggestions. Use one vote, limited multiple choice, ranking (3, 2 and 1 points in selection order), approval of any suitable titles or an immediate draw. ~ Check visibility before voting. Secret polls show totals only. Open polls show choices by name. Interim results may be hidden. Save again to change your vote before closing. ~ Deadlines use local time. Reopen or refresh after closing. Admins may close early, resolve a tie by draw or runoff and move the winner to Up next. Start another poll if nobody voted.|clubs11
tone1178|Hyllyt → Väri → Koko hylly|Shelves → Colour → Fit shelf|Valitse Kannet tai Selkämykset. Väri määräytyy näkyvän puolen mukaan myös Koko hylly -näkymässä. Jos väriä ei saada, käytetään toisen puolen väriä tai tallennettua sävyä. Valitse kuvaus kohdasta Muokkaa → Täydennä tiedot ja hae kansi tai massatäydennyksessä ja vahvista käyttöoikeus. Kuvat käsitellään laitteella ja järjestys tarkentuu niiden latauduttua. Hakutulos ei anna julkaisulupaa. Tarkista kannen ja kuvauksen oikeudet ennen tallentamista tai jakamista. Finnan vapaat perustiedot eivät kata kaikkia kansia ja takakansitekstejä.|Choose Covers or Spines. Sorting follows the visible side, including Fit shelf. If unavailable, the other side or the saved colour is used. Select descriptions via Edit → Find details and cover or batch lookup and confirm permission. Photos are processed locally and the order updates after loading. A search result does not grant publishing rights. Check cover and description rights before saving or sharing. Free Finna metadata does not include all covers and blurbs.|bulk1177
bulk1177|Puuttuvat kannet tai Täydennä ISBN-tiedot → Täydennä hyllyn kannet ja kuvaukset|Missing covers or Fill edition details → Fill shelf covers and descriptions|Valitse hylly tai avaa kirjasarjan sivulta Täydennä sarjan kannet ja kuvaukset. Haku käsittelee vain kirjastoon tai toiveisiin lisättyjä kirjoja. Rajaa haku puuttuviin kansiin, kuvauksiin tai molempiin. ~ Aloita haku. Tauko pysäyttää seuraavan kirjan haun. Jatka enintään kahdeksan kirjan erissä. Pidä näkymä auki. Valinnat säilyvät erien välillä. ~ Tarkista kannet ja osanumerot. Voit valita tarkat ISBN-kannet kerralla. Hyväksy muut kannet ja käyttöoikeudeltaan sopivat kuvaukset erikseen. Tallenna valitut kirjat tauolla tai erän jälkeen. Olemassa olevat kuvat ja tekstit säilyvät.|Choose a shelf or open Fill series covers and descriptions on a series page. Only books in your library or wishlist are included. Choose missing covers, descriptions or both. ~ Start the search. Pause after the current book. Continue in batches of up to eight. Keep the dialog open to retain choices between batches. ~ Check covers and volume numbers. Select exact ISBN covers together. Approve other covers and permitted descriptions individually. Save selected books when paused or after a batch. Existing images and text are preserved.|images1176 desc1172
images1176|Lisää kirja → ISBN tai Kirja → Muokkaa|Add book → ISBN or Book → Edit|Kun ISBN-haussa löytyy nimi ja tekijä mutta ei kantta, sovellus etsii vaihtoehtoja Open Librarysta ja tarvittaessa alkuteoksen nimeä Finnasta. Näihin palveluihin välitetään ISBN tai nimi ja tekijä. Nimihakutuloksen voi avata ja käynnistää haun itse. Tarkista painos. Kannen valinta avaa alkuperäisen kirjan muokattavaksi. Tallenna lopuksi. ~ Valitse Etsi kansi tai selkämys verkosta. Rajaa haku esimerkiksi vuoteen, ISBN:ään tai alkuteokseen. Valitse etukansi, selkämys tai takakansi. Linkki avaa verkkopalvelun. Tarkista kuvan käyttöoikeudet ennen käyttöä.|If an ISBN result has a title and author but no cover, alternatives are requested from Open Library. Finna may provide the original title. These services receive the ISBN or title and author. For a title search, expand a result to start manually. Check the edition and select a cover to edit the original book. Save to finish. ~ Choose Find cover or spine online. Search by edition, ISBN or original title. Choose front, spine or back. Links open external sites. Check image rights first.|work117 domestic1173
cache1175|Kirja → Muokkaa → Hae muut painokset ja kielet|Book → Edit → Find other editions and languages|Omalla kirjalistalla olevan ISBN:n Open Library -tunnisteet, kansikuvien numerot ja kielikoodi voidaan jakaa palvelun välimuistissa 12 tunniksi. Myös puuttuva ISBN-osuma voi säilyä 12 tuntia. Kirjalistoja, kuvia ja kuvaustekstejä ei tallenneta tähän yhteiseen välimuistiin. ~ Samat painoshaut voivat käyttää välilehden muistia enintään viisi minuuttia. Uudelleenlataus tyhjentää tämän lyhyen muistin. Hakurajan täyttyessä kokeile myöhemmin uudelleen. Arvosanoilla on erillinen välimuisti.|For ISBNs on your list, Open Library identifiers, cover IDs and language codes may be shared for 12 hours. Missing ISBN results can also be retained for 12 hours. This shared cache contains no reading lists, images or descriptions. ~ Repeat edition searches can reuse tab memory for up to five minutes. Reload to clear tab memory. Retry later if the provider rate limit is reached. Ratings have a separate cache.|work117 world1174
world1174|Kirja → Muokkaa → Alkuteos, manga ja kansainväliset lähteet|Book → Edit → Original title, manga and international sources|Hae muut painokset ja kielet käyttää tarvittaessa alkuperäistä nimeä. Jos teos ei löydy tunnisteella, Finna voi tunnistaa alkuteoksen nimen ja tekijän perusteella. Nimiehdotusta ei tallenneta kirjaan automaattisesti. ~ Valitse vaihtoehtoinen nimi tai hae sarjan nimiä Wikidatasta. Tarkista tekijä ja osanumero. Valitse Hae tällä nimellä. Tunnetuille osille voi olla erillinen japanin- ja englanninkielinen ISBN. Kustantajalinkit avaavat rajatun Google-haun. Varmista käyttöoikeudet.|Find other editions and languages can use the original title. If no work ID is found, Finna can identify a translation by title and author. Suggestions do not change your book automatically. ~ Choose an alternative or look up series names on Wikidata. Check author and volume before selecting Search this title. Some volumes have Japanese and English ISBNs. Publisher links open a Google site search. Check reuse rights.|work117 domestic1173
domestic1173|Kirja → Muokkaa → Suomalaiset lähteet ja vanhat painokset|Book → Edit → Finnish sources and older editions|Valitse Etsi painoksia Finnasta. Haku käyttää ISBN:ää sekä nimeä ja tekijää saatavuuden mukaan. Sama ISBN näytetään ensin. Tarkista muiden osumien tekijä ja sarjan osa. Avaa tietue Finnassa nähdäksesi alkuperäiset tiedot. ~ Kustantajan linkki perustuu kirjan tietoihin tai ISBN-osumaan. Valitse verkkolinkkien rajaukseksi esimerkiksi nimi ja vuosi tai vain nimi. Google-merkintä tarkoittaa kyseiselle sivustolle rajattua hakua. Linkit avautuvat uuteen välilehteen. Tietoja ei siirretä kirjaan automaattisesti. Tarkista käyttöoikeudet.|Choose Find editions in Finna. Search uses ISBN and title with author when available. Matching ISBN comes first. Check the author and volume for other results. Open a record for source details. ~ Publisher shortcuts use your book data or an ISBN match. Scope web links by title and year or title alone. Google marks a site-specific search. Links open in a new tab. No data is imported automatically. Check reuse rights.|work117 desc1172
desc1172|Kirja → Muokkaa → Kuvaukset|Book → Edit → Descriptions|Valitse Täydennä tiedot ja hae kansi tai Hae muut painokset ja kielet. Kuvaukset näkyvät, kun löytyy omasta tekstistäsi eroava vaihtoehto. Sama ISBN ja kirjan kieli saavat etusijan. Kielimerkintä kertoo painoksen kielen. ~ Avaa ehdotus ja vertaa omaan kuvaukseen. Vahvista käyttöoikeus vain, jos sinulla on oikeus käyttää tekstiä. Valitse kuvaus, muokkaa luonnosta ja tallenna kirja. Peru valinta säilyttää oman tekstin. Oman kuvauskentän muokkaus tai kirjan tunnistetietojen vaihtaminen peruu valinnan.|Use Find details and cover or Find other editions and languages. Descriptions appear when a different text is found. Same ISBN and book language are prioritised. Language refers to the edition. ~ Open a suggestion and compare with your text. Confirm only if you have permission to reuse the text. Choose a description, edit the draft and save the book. Cancel to keep your text. Editing the original field or changing book identity cancels the selection.|work117
work117|Kirja → Muokkaa → Hae muut painokset ja kielet|Book → Edit → Find other editions and languages|Anna ISBN tai nimi ja tekijä. Haku tarkistaa Open Librarysta saman teoksen eri painoksia. Tarkista erityisesti sarjan osa. Rajaa galleria ISBN:n, muiden painosten tai muun kielen mukaan. Kielirajaus edellyttää tunnistettua kieltä molemmille kirjoille. Kansien alla näkyy leveys pikseleinä. Järjestys suosii samaa ISBN:ää, kieltä, suurta kokoa ja pystymuotoa. Napauta kuvaa, vertaa nykyiseen ja valitse Käytä tätä kantta. Voit perua valinnan avaamalla kuvan uudelleen. Tallenna kirja. Vain kansi vaihtuu, ja kuvan näkyminen vaatii yhteyden lähteeseen. Uusi haku tyhjentää edelliset ehdotukset. ~ Avaa Etsi kansia ja kuvauksia verkosta käyttääksesi ulkopuolisia hakupalveluja. Hakusanat välitetään valitsemaasi palveluun avatessasi linkin. Tarkista käyttöoikeudet ennen sisällön kopiointia.|Enter ISBN or title and author. Open Library is checked for editions. Verify the volume number. Filter by ISBN, other editions or different known languages. Width is shown in pixels. Sorting favours ISBN, language, size and portrait shape. Tap to preview, compare and select Use this cover. Reopen to deselect. Save the book. Only the cover changes. It requires the source to be online. Starting another search clears prior suggestions. ~ Expand Search the web for covers and descriptions. Opening a link sends search terms to that service. Check rights before copying content.|quality993
reviews116|Kirjakerhot → Kerho → Arviot ja tilastot|Book clubs → Club → Reviews and statistics|Valitse kirja ja anna arvosana 1–5 neljännestähden välein. Voit kirjoittaa arvostelun, muokata sitä tai poistaa sen. Kerholaiset näkevät nimimerkkisi ja voivat avata tekstin erikseen. Päiväkirjan arvio ei siirry kerhoon. ~ Näet keskiarvon, jakauman ja viisi parasta kirjaa. Tasatilanteessa useampi arvio ratkaisee. Vuosirajaus käyttää ensimmäisen arvion tallennusvuotta kullekin arvioijalle ja nykyisten luettujen kirjojen Luettu-hyllylle siirtovuotta versiosta 0.11.6 alkaen. Jäsenyyden tai kerhokirjan poistaminen poistaa siihen liittyvät arviot.|Choose a book and rate it from 1 to 5 in quarter steps. Add, edit or remove your review. Members see your handle and can expand the text. Journal ratings stay separate. ~ View the average, distribution and top five. More ratings break ties. Years use each rating’s first save and the move to Read for current Read books since 0.11.6. Removing a member or book deletes related ratings.|clubs11 chat115
chat115|Kirjakerhot → Kerho → Keskustelut|Book clubs → Club → Discussions|Valitse yleiskeskustelu tai kirja. Voit avata keskustelun myös kerhon kirjan sivulta. Aiemmat ehdotuskommentit ovat erillisiä. Uusimmat viestit näkyvät ensin. Päivitä keskustelu nähdäksesi uudet viestit. ~ Tallenna kirjalle oma lukukohta 0–100 %. Oletus on 0 %. Tämä tieto on yksityinen eikä muuta lukupäiväkirjaa. Kirjoittaja merkitsee viestin rajan. Pelkkä teksti ei tunnista juonipaljastuksia automaattisesti. ~ Vastaus perii vähintään alkuperäisen rajan. Aina piilossa -viesti avataan erikseen. Yhden viestin avaaminen ei siirrä lukukohtaa. Kirjoittaja ja ylläpito voivat poistaa viestin. Kirjan poistaminen kerhosta poistaa myös sen keskustelun.|Choose general discussion or a club book. Suggestion comments remain separate. Refresh to see new messages. ~ Set private progress from 0 to 100%. The default is 0%. This does not change your journal. Authors label spoilers manually. ~ Replies inherit at least the original protection. Always hidden messages require manual reveal. Revealing one does not change progress. Authors and admins can delete posts. Removing a club book deletes its discussion.|clubs11 meet114
meet114|Kirjakerhot → Kerho → Tapaamiset|Book clubs → Club → Meetings|Omistaja tai ylläpitäjä luo tapaamisen ja voi liittää kerhon kirjan, paikan tai etälinkin. Yksi aika vahvistetaan heti. Jos aikoja on 2–12, jäsenet valitsevat kaikki sopivat ajat ja ylläpito vahvistaa yhden. Ajat näkyvät laitteesi aikavyöhykkeessä. ~ Ilmoittaudu vahvistettuun tapaamiseen erikseen. Nimesi ja vastauksesi näkyvät jäsenille. Voit muuttaa vastausta alkuun asti. ~ Vie .ics-tiedosto kalenteriin. Poista peruttu tapahtuma kalenterista itse. Kellossa näkyy muistutus 24 tunnin ja tunnin sisällä, kun avaat sovelluksen. Kieltäytyneitä ei muistuteta. Katso aiemmat tapaamiset historiasta.|Book clubs can schedule meetings with a book, location or online link. Owners and admins can confirm one time directly or propose 2–12 times. Choose all suitable options. An admin confirms the time. Times use your local zone. ~ RSVP separately before the meeting. Members see your name and response. ~ Import the .ics file and remove cancelled events manually. In-app reminders appear within 24 hours and one hour unless you decline. See past meetings in history.|clubs11 inbox12
clubs11|Lisää → Yhteisö → Kirjakerhot|More → Community → Book clubs|Luo yhteisöprofiili ja perusta yksityinen kerho. Lisää halutessasi kuvaus, kansi ja tunnuskuva. ~ Avaa kerho ja valitse hylly. Napauta kantta nähdäksesi tiedot ja kopioidaksesi kirjan omaan hyllyyn tai toiveisiin. Vahvista tallennus lomakkeella. Omistaja ja ylläpitäjät voivat lisätä kirjoja, siirtää niitä hyllyltä toiselle ja poistaa niitä kerhosta. Jäsenet ja hallinta avaa kutsut ja roolit. ~ Valitse Ehdota kirjaa. Etsi omista kirjoista ja toiveista tai käytä kirjahakua. Tarkista tiedot, lisää halutessasi perustelu ja lähetä. Avaa ehdotus kannesta kommentoidaksesi, peruuttaaksesi oman ehdotuksen tai ilmoittaaksesi lukeneesi kirjan. Ylläpito asettaa avoimien ehdotusten jäsenkohtaisen rajan ja määräajan Lukuehdotukset-hyllyllä. Tyhjä kenttä poistaa rajoituksen. ~ Kutsu käyttäjänimellä, vahvistetulla sähköpostilla tai kertakäyttölinkillä. Sähköpostiviestin lähetät itse. Linkin voi käyttää ensimmäinen hyväksyjä. Kutsu on voimassa 7 päivää ja vaatii pilotin tilin. Hyväksy tai hylkää Kirjakerhot-näkymässä. ~ Ylläpitäjä voi muokata kerhoa, hallita kutsuja ja poistaa tavallisia jäseniä. Omistaja voi vaihtaa rooleja, siirtää omistajuuden tai poistaa kerhon. Siirrä omistajuus ennen eroamista tai profiilin poistamista.|Create a community profile and a private club. Optionally add a description, cover and icon. ~ Open a club and choose a shelf. Tap a cover to view details or copy the book to your library or wishlist. Confirm in the editor. Owners and admins can add, move and remove club books. Open Members and settings for invitations and roles. ~ Choose Suggest a book. Search your library, wishlist or external sources. Review the details, optionally explain your choice and submit. Tap a cover to comment, withdraw your suggestion or mark it as already read. Admins set the active suggestion limit per member and deadline under Suggestions. Clear either field to remove that restriction. ~ Invite by username, verified email or single-use link. Send email yourself. First to accept can use a link. Invitations last 7 days and require pilot access. Join or decline in Book clubs. ~ Admins can edit the club, manage invitations and remove regular members. Owners can change roles, transfer ownership or delete the club. Transfer ownership before leaving or deleting your profile.|profile10 friends10
profile10|Lisää → Yhteisö → Oma profiili|More → Community → My profile|Valitse käyttäjänimi. Lisää halutessasi esittely ja kuva. Kuvasta tallennetaan pieni neliö keskeltä. Kuvavalinnan voi perua menettämättä muutoksia. ~ Jos haluat vastaanottaa pyyntöjä, salli sekä hakunäkyvyys että kaveripyynnöt. Kuva ja esittely näkyvät kavereille sekä halutessasi haussa. Avaa Lukijaprofiili. Kirjoita suosikkisi, lukukielesi, lukutapasi, vuositavoitteesi ja kirjakerhotoiveesi. Valitse erikseen kavereille näkyvät kentät. Tarkista esikatselu ja paina Tallenna profiili. Tyhjennä kenttä ja tallenna poistaaksesi tiedon. Tavoite on oma ilmoituksesi eikä muuta lukutilastoja. ~ Poista yhteisöprofiili poistaa myös pyynnöt, kaveruudet ja estot. Kirjat ja tili säilyvät.|Choose a username. Optionally add a bio and photo. A small centre square is saved. Cancelling photo selection keeps your edits. ~ Enable both search visibility and requests to receive invitations. Friends see your photo and bio. You can also show them in search. Open Reader profile to enter favourites, languages, formats, your annual goal and book club interests. Choose which fields friends see. Preview and save. Clear a field and save to remove it. The goal is self-reported and does not change statistics. ~ Deleting the profile removes friendships, requests and blocks. Your account and books stay.|search10 friends10 privacy
search10|Lisää → Yhteisö → Etsi kavereita|More → Community → Find friends|Kirjoita vähintään kolme merkkiä käyttäjänimen alusta ja paina Hae. Näet enintään 20 osumaa. ~ Lähetä kaveripyyntö. Vastaanottaja näkee käyttäjänimesi, vaikka et itse näkyisi haussa.|Enter at least three initial characters and search. Up to 20 results appear. ~ Send a friend request. The recipient sees your username even if hidden from search.|friends10 profile10
friends10|Lisää → Yhteisö → Kaverit|More → Community → Friends|Päivitä lista. Hyväksy tai hylkää saapunut pyyntö tai peru lähettämäsi pyyntö. Kaverilista näkyy vain sinulle. Katso profiilia avaa sinulle jaetut hyllyt. ~ Estä poistaa kaveruuden ja pyynnöt sekä piilottaa teidät toisiltanne haussa. Eston poisto ei palauta kaveruutta.|Refresh the list. Accept or decline incoming requests or cancel yours. Only you see your friend list. View profile opens shelves shared with you. ~ Blocking removes requests and friendships and hides both profiles from each other in search. Unblocking does not restore friendship.|profile10 search10
quality993|Lisää → Täydennä kokoelmaa → Tarkista kirjatiedot|More → Complete details → Check book details|Valitse hylly. Tarkista huomautukset ja avaa kirja. Vertaa tietoja lähteisiin tai korjaa nimi ja tekijä itse. Tallenna muutokset.|Choose a shelf. Review the warnings and open a book. Compare sources or correct the title and author yourself. Save changes.|compare book
ratio993|Lisää → Täydennä kokoelmaa → Tarkista mittasuhteet|More → Complete details → Check proportions|Valitse hylly. Käsittele vain itse kuvattuja kuvia. Jaa alkuperäisen kannen leveys tai selkämyksen paksuus korkeudella. Syötä suhde ja vertaa kuvia. Valitse Käytä arviota. Voit kumota samasta kohdasta. Korjattu kuvasuhde ohittaa kuvatiedoston mittasuhteet.|Choose a shelf. A corrected ratio takes priority over the image file. Only adjust your own photos. Divide the original width or spine thickness by height, enter the ratio and compare. Apply the estimate or undo it here.|crop book
memory992|Kirja → Lukupäiväkirja → Lainaukset, muistiinpanot ja tunnelmat|Book → Reading journal → Quotes, notes and moods|Valitse Lisää merkintä. Kirjaa lainaus tai ajatus, sen sijainti ja tunnelma. Avaa vanha merkintä muokataksesi sitä. ~ Merkitse tarvittaessa juonipaljastus merkinnälle tai arviolle. Tallenna päiväkirja. Kirjakortilla piilotettu teksti avautuu napauttamalla.|Add an entry, location and mood. Expand an entry to edit it. ~ Mark spoilers separately for each entry or review. Save the journal. Tap to reveal spoilers on the book card.|journal
writers992|Lisää → Lukeminen ja tilastot → Kirjailijatilastot|More → Reading and stats → Author statistics|Valitse vuosi tai kaikki vuodet. Avaa päätekijän tiedot ja kirjat. Päiväämättömät lukukerrat näkyvät vain kaikkien vuosien koosteessa.|Choose a year and expand a primary author. Undated completions appear only under all years.|authors journal
lucky992|Lisää → Lukeminen ja tilastot → Arvo seuraava kirja|More → Reading and stats → Pick my next book|Avaa ehdotus tai arvo uudelleen. Mukana ovat aloittamattomat kirjat toivelistan ulkopuolelta.|Open the suggestion or draw again. Only unstarted books outside the wishlist qualify.|journal
spending992|Lisää → Lukeminen ja tilastot → Kirjabudjetti|More → Reading and stats → Book budget|Valitse vuosi ja tallenna budjetti. Merkitse kirjan tietoihin Ostettu, hankintapäivä ja koko ostoksen hankintahinta. ~ Arviot eivät kuluta budjettia. Tarkista puuttuvien tietojen lista. Budjetin valuutta säilyy, kunnes poistat tavoitteen nollalla.|Choose a year and save a budget. Set Purchased, acquisition date and total paid per record. ~ Estimates are excluded. Check missing data. Enter zero to clear the budget before changing currency.|book region
bulkvalue|Koti → Kokoelman arvioitu arvo|Home → Estimated collection value|Napauta tekstiä Määritä arvo. Rajaa hyllyllä ja valitse kirjat. ~ Anna yhteinen hinta kappaleelta tai kirjoita oma hinta kirjan riville. Rivihinta ohittaa yhteisen hinnan. Tallenna valitut. ~ Hinnat tallentuvat omiksi vertailuhinnoiksi. ISBN:ää ei tarvita. Pääset samaan näkymään myös kohdasta Lisää → Lukeminen ja tilastot → Kirjaston arvo.|Tap Set a value. Filter by shelf and select books. ~ Set a default price per copy or override it on each row. Save selected books. ~ Prices become manual comparison prices. No ISBN needed. Also available via More → Reading and stats → Collection value.|prices dashboard
breakdown|Koti → Genret tai Lukukielet|Home → Genres or Languages|Napauta riviä nähdäksesi kirjat. Tuntematon-riviltä voit täydentää puuttuvia tietoja käsin tai ISBN:llä. ~ Jos genre puuttuu, tilasto hyödyntää tunnistettuja tageja ja hyllyjä muuttamatta kirjan tietoja. Useampi genre jakaa lukukerran painon. ~ Koko kirjaston haku löytyy kohdasta Lisää → Täydennä kokoelmaa → Täydennä genret tai Täydennä lukukielet.|Tap a row for books. Fill unknowns manually or by ISBN. ~ Recognised shelf and tag names supply missing genres for statistics only. Multiple genres split one read. ~ For the whole library use More → Complete details → Fill genres or Fill languages.|dashboard tags isbn
moremenu|Lisää|More|Valitse pääluokka tai kirjoita hakukenttään esimerkiksi kansi. Numero kertoo lukemattomista painospäivityksistä, käsitellyistä ehdotuksista tai ylläpidon avoimista tehtävistä. ~ Avaa muutoshistoria versionumerosta.|Pick a category or search for a feature. Badges show unread edition updates, proposal decisions or open admin tasks. ~ Tap the version for release notes.|pins notes
pins|Lisää → Valitse pääluokka|More → Select a category|Napauta toiminnon vieressä olevaa tähteä. Poista pikavalinta napauttamalla uudelleen. Voit valita neljä pikavalintaa tiliä ja selainta kohti.|Tap a star beside a feature. Tap again to unpin. You can pin four actions per account in this browser.|moremenu
tagsmanage|Lisää → Oma kirjasto → Omat tunnisteet|More → My library → My tags|Avaa tunniste. Anna uusi nimi tai yhdistä tunnisteet antamalla olemassa oleva nimi. Poisto irrottaa tunnisteen kaikista kirjoista.|Expand a tag. Rename it or merge by entering an existing name. Deleting a tag removes it from all books.|tags
voteslist|Lisää → Yhteisö → Omat jaetut arvosanat|More → Community → My shared ratings|Voit perua jaon myös kokoelmasta poistetulta kirjalta. Oma tähtiarvio säilyy.|Unshare even after removing a book. Your private rating stays unchanged.|ratings
locationslist|Lisää → Skannaus ja inventointi → Kirjojen fyysiset sijainnit|More → Scan and inventory → Book locations|Valitse kirja ja muokkaa sen sijaintia kirjan tiedoissa.|Open a book and edit its location.|location inventory
dimensionslist|Lisää → Täydennä kokoelmaa → Täydennä kirjojen mitat|More → Complete details → Fill book dimensions|Valitse hylly ja hae mitat ISBN:llä. Hyväksy haluamasi mitat. Muut kentät säilyvät.|Select a shelf and look up dimensions by ISBN. Approve only the sizes you want. Other fields stay unchanged.|size isbn
readingmenu|Lisää → Lukeminen ja tilastot|More → Reading and stats|Avaa lukupäiväkirja, lukuhistoria tai tavoite. Arvo ja säästöt näkyvät täällä myös silloin, kun piilotat ne kotisivulta.|Open the journal, history or goals. Value and savings remain available when hidden on Home.|dashboard journal goal
catalogmenu|Lisää → Yhteisö → Yhteinen kirjaluettelo|More → Community → Shared catalog|Hae ISBN:llä ja avaa tulos. Tarkista tiedot ennen tallennusta.|Search by ISBN. Open a result and check details before saving.|catalog add
ratings|Kirja → Oma arvosana|Book → My rating|Valitse tähdet. Jaa arvosana yhteisölle vain halutessasi. Jaettu arvosana säilyy erikseen, kunnes päivität sen tai valitset Peru jako. Tarkista jaot myös Yhteisö-valikosta. ~ Avaa Oma arvosana ja valitse kirja tai lukukerta. Tekstit pysyvät yksityisinä. Jaa halutessasi tähdet tai myös teoksen kategoriat. Automaattihaku on oletuksena päällä. Vaihda asetusta kohdassa Lisää → Asetukset → Arvosanahaku. Päivityspainike käyttää voimassa olevaa yhteistä tulosta. Supabase tarkistaa ISBN:n omalta listaltasi. Open Libraryn julkinen teostunniste, nimi, ensijulkaisuvuosi ja arvosanat voidaan jakaa välimuistista seitsemäksi päiväksi. Arvosanaton tulos tarkistetaan uudelleen 12 tunnin kuluttua. Google Booksin tuloksia ei jaeta.|Choose stars. Sharing is optional. Shared ratings persist separately until updated or unshared. Review shares in Community. ~ Tap My rating for a private review of the book or a reading session. Share overall or also work categories. Automatic lookup is on by default. Change it in More → Settings → Rating lookup or refresh manually. Refresh reuses valid cached results. Supabase checks the ISBN against your list. Public Open Library work IDs, titles, first publication years and ratings may be reused across accounts for seven days. Unrated results are checked again after 12 hours. Google Books results are not shared.|stars book privacy voteslist
pick|+ → Lisää omasta kirjastosta|+ → Add from library|Valitse kohdehylly. ~ Rajaa lähdehyllyllä tai haulla. Valitse kirjoja tai kaikki näkyvät. Valinnat säilyvät haun vaihtuessa. ~ Lisää valitut. Päähylly ja lukuhistoria säilyvät.|Choose a destination. ~ Filter by shelf or query and tick books or all visible. Selections persist across searches. ~ Add selected. The primary shelf and reading history stay unchanged.|rooms layout
nav|Ikkunan yläreuna → Takaisin|Top of dialog → Back|Palaa edelliseen näkymään nuolesta tai selaimen takaisin-toiminnolla. X sulkee ikkunaketjun.|Use Back or your browser to return. X closes stacked dialogs.|book shelf
dashboard|Koti → Muokkaa kotisivua|Home → Customise Home|Valitse vuosi ja näkyvät tilastot. Muuta järjestystä nuolilla. ~ Sivut lasketaan päivätyistä lukukerroista ilman äänikirjoja. Useat genret jakavat yhden lukukerran. Säästöön lasketaan kirjastokirjan vertailuhinta kerran vuodessa. Keskiarvo lasketaan lukukerroista, joiden sivumäärä tiedetään. Tilastoissa käytetään ensin omaa vertailuhintaa, sitten arviota ja ostetulle kirjalle viimeisenä hankintahintaa.|Choose a year and visible stats. Reorder with arrows. ~ Dated reads count pages except audio. Genres split credit. Each library book counts once per year for savings. The page average uses reads with a known page count. Statistics prefer your manual price, then the estimate, then the amount paid for purchased books.|prices journal
prices|Kirja → Muokkaa → Hankintatapa · Lisää → Täydennä kokoelmaa → Hintahaku|Book → Edit → Acquisition · More → Complete details → Price lookup|Merkitse kirjastolaina ja anna vertailuhinta tai käytä kirjakortin Hae hinta -painiketta. ~ Valitse massahaussa kirjat ja hyväksy hinnat erikseen. Painetulle kirjalle voit avata verkkohaun ja syöttää hinnan itse. Hakupalvelut saavat ISBN:n. Oma vertailuhinta ja haettu arvio näkyvät erikseen. Muuta omaa hintaa kirjan muokkausnäkymässä. Hankintahinta on todellinen maksu.|Mark library loans and enter a comparison price or use Find price on the book card. ~ Select books for bulk lookup and approve prices individually. For print prices, open the web search and enter a price manually. Providers receive ISBNs. Your comparison price stays separate from the estimate. Edit your price on the book form. Paid is the actual cost.|dashboard book
start|Näin pääset alkuun|Getting started|Hitaalla yhteydellä näet lataustekstin. ~ Avaa kutsulinkki ja aseta salasana. ~ Lisää ensimmäinen kirja alareunan + -painikkeesta tai tuo Goodreads-kokoelma. ~ Avaa Hyllyt ja napauta kirjaa. Merkitse eteneminen lukupäiväkirjaan. ~ Katso edistyminen Koti-välilehdeltä. Kolmen pisteen Lisää-valikosta löydät työkalut ja ohjeet.|A loading message appears on slower connections. ~ Open the invitation and set your password. ~ Tap + at the bottom to add a book or import Goodreads. ~ Open Shelves, tap a book and record progress in the reading journal. ~ Check Home for progress. The three-dot More menu contains tools and help.|add import journal stats account
look|Lisää → Oma kirjasto → Omat kirjahyllyt → Valaistus ja köynnös|More → My library → My shelves → Lighting and vine|Valitse hylly ja nimeä se. Vaihda valaistusta ja köynnöksen paikkaa. Paina Tallenna. Hyllyn poistaminen siirtää sisällön ensimmäiseen hyllyyn.|Select and name the shelf. Choose lighting and vine position, then save. Removing a shelf moves its contents to the first shelf.|rooms layout
move|Kirja → Hylly / Oma järjestys|Book → Shelf / Custom order|Kun hyllyjä on useita, vaihda hyllyä Hylly-painikkeesta. Siirrä kirjaa yksi paikka kerrallaan nuolilla.|With multiple shelves, use Shelf to move the book. Move one position at a time with the arrows.|layout rooms
world|Hyllyt → Book Nook → Koristeen tiedot|Shelves → Book Nook → Decoration details|Avaa pienoismaailma napauttamalla koristetta. Vedä näkymää tai käytä nuolinäppäimiä. Kokeile kallistusta tuetulla laitteella. Tauko pysäyttää liikkeen. Koristeen tiedoista voit siirtää tai poistaa sen.|Tap the decoration to enter. Drag or use arrow keys. Try tilt on supported devices. Pause stops motion. Open decoration details to move or remove it.|nook layout
lean|Kirja → Muokkaa → Asento selkämysnäkymässä|Book → Edit → Spine view position|Valitse suunta ja tallenna kirja. ~ Katso hyllyä selkämysnäkymässä. Kirja nojaa vain saman rivin pystykirjaan tai reunaan. Jos tuki puuttuu, kirja pysyy pystyssä. ~ Valitse Pystyssä poistaaksesi asetuksen.|Choose a direction and save. ~ In spine view the book needs an upright neighbour or the shelf wall in the same row. Otherwise it stays upright. ~ Choose Upright to reset.|view layout
region|Lisää → Asetukset → Alue ja analytiikka|More → Settings → Region and analytics|Valitse tilastojen valuutta ja mitat tällä laitteella. Tallenna päivittää viitekurssit. Vanhat hinnat ja hakuarviot ovat euroissa. Kirjan omalla hinnalla voi olla eri valuutta. ~ Käyttöanalytiikka on vapaaehtoista. Hyväksy uudet ehdot laitekohtaisesti. Pienessä ryhmässä toiminnasta voi tunnistaa käyttäjän. Poista valinta ja tallenna poistaaksesi analytiikkatiedot. Tarkista valinta muillakin laitteilla.|Choose currency and units on this device. Save to refresh rates. Legacy prices and search estimates are in euros. Each manual price can use its own currency. ~ Analytics is optional. Renew consent on each device. Individuals may be identifiable in small groups. Uncheck and save to erase metrics. Check other devices as well.|privacy prices
reports|Lisää → Ylläpito → Analytiikka ja raportointi|More → Administration → Analytics and reports|Valitse ajanjakso ja versio. Lista päivittyy kerätyistä tapahtumista. Kooste näkyy jo yhdestä osallistujasta uuden suostumuksen jälkeen. Vertailu kattaa edellisen vastaavan jakson, kun se mahtuu 90 päivään. ~ Syötä kuukauden kulut euroina. Arviot ja toteutuneet kulut tallentuvat erikseen. Vie kooste CSV:nä.|Select period and version. The list updates from recorded events. Reports start with one participant after renewed consent. The previous period is shown when within 90 days. ~ Enter monthly EUR costs separately for estimates and actuals. Export a summary as CSV.|admin region
crop|Kirja → Muokkaa → Omat kuvat|Book → Edit → My photos|Galleriasta valittu kansi avautuu kokonaisena. Valitse Ota kuva kannelle tai selkämykselle. Rajauksesta arvioidaan puuttuvat mitat. ~ Kuvaa kansi tai selkämys kokonaan keskellä kuvaa. Jätä reunoille taustaa. ~ Käännä tarvittaessa. Tunnista etsii kulmat uudelleen. Zoomaa nipistämällä tai paina + ja −. Prosenttipainike palauttaa näkymän. ~ Siirrä suurennettua kuvaa vetämällä pisteiden ulkopuolelta. Vedä kulmapistettä ja seuraa yläreunan suurennuslasin tähtäintä. ~ Tarkista esikatselu ylhäältä. Paina Käytä rajausta ja tallenna kirja.|Gallery covers open in full. Choose Take photo for a cover or spine. Missing dimensions are estimated from the crop. ~ Centre the cover or spine with some background around it. ~ Rotate if needed. Detect finds corners again. Pinch or use + and − to zoom. Tap the percentage to reset zoom. ~ Drag outside the handles to pan. Drag a corner and watch the crosshair above. ~ Check the preview above, apply the crop and save the book.|photos cover
storage|Lisää → Asetukset → Kuvien tallennustila|More → Settings → Image storage|Jos kuvia jäi lataamatta, paina Yritä uudelleen. Jos Siirrä kuvat Storageen näkyy, voit pakata ja siirtää vanhat kuvat yksityiseen tallennustilaan.|Retry images if some failed to load. If migration is offered, compress and move older photos to private storage.|backup crop
again|Kirja → Lukupäiväkirja → Aloita uudelleenluku|Book → Reading journal → Start rereading|Avaa luettu kirja ja aloita uusi lukukerta. Edellinen säilyy. Hallitse lukukertoja -kohdasta voit lisätä, korjata tai poistaa lukukerran.|Start a new read on a completed book to retain its history. Manage completed reads lets you add, correct or delete a read.|journal stats
extra|Lisää → Skannaus ja inventointi → Inventointi → Muut havainnot|More → Scan and inventory → Inventory → Other observations|Kun ISBN ei kuulu tarkistettavaan joukkoon, tarkista muut hyllyt ja merkitse ylimääräinen havainto. Voit hakea uutta ISBN:ää raportista.|If the ISBN is outside the scope, check other shelves and record the extra item. Look up new ISBNs from the report.|inventory report
owned|Kirja → Merkitse omaksi|Book → Mark owned|Kun hankit lukulistalla olevan kirjan, merkitse se omaksi. Tarkista kappalemäärä muokkaustilassa.|When you acquire a reading-list book, mark it owned. Check the copy count in Edit.|format wish
privacy|Lisää → Asetukset → Tietosuojaseloste|More → Settings → Privacy notice|Tarkista mitä pilotissa tallennetaan ja miten otat yhteyttä. Kirjahaku voi lähettää ISBN:n tai hakusanoja ulkoisiin palveluihin.|Check what is stored during the pilot and how to get in touch. Book searches may send ISBNs or search terms to external services.|account shared
help|Lisää → Ohjeet ja palaute → Käyttöohjeet|More → Help and feedback → Help|Hae sanalla tai selaa aiheita. Napauta alaotsikkoa nähdäksesi valikkopolun ja työvaiheet. Alleviivatut linkit avaavat muita ohjeita.|Search or browse topics. Tap a heading to see the menu path and steps. Underlined links open related help.|start notes
notes|Lisää → Ohjeet ja palaute → Muutoshistoria|More → Help and feedback → Release notes|Avaa muutos. Jos ohje on vaihtunut, näet uusimman versionumeron ja linkin nykyiseen ohjeeseen.|Expand a change to find the latest version and its current instructions.|help
goal|Koti → Lukuvuosi → Aseta tavoite|Home → Reading year → Set goal|Valitse vuosi. Aseta kirja-, sivu- tai kuuntelutavoite ja halutessasi minuuttitavoite päivälle. Ennuste jatkaa vuoden keskitahtia. Uudelleenluku kasvattaa lukukertojen määrää. Nolla poistaa tavoitteen.|Choose year, books, pages, listening hours and daily minutes. Forecasts use your average pace this year. Rereads count. Zero removes the goal.|stats
stats|Koti → Lukuvuosi → Avaa kalenteri ja vertailut|Home → Reading year → Calendar and comparisons|Valitse kuukausi ja värillinen päivä. Lukutuokio tai valmistumispäivä kasvattaa lukupäivien määrää. Nykyinen putki voi jatkua eilisestä. ~ Vertaa kuukautta ja vuotta edelliseen vuoteen. Kalenteri kohdistaa kirjaamatta jääneet sivut valmistumispäivälle. Luetut sivut -kortti laskee kokonaiset valmistuneet kirjat.|Choose a month and a coloured date. Logged sessions and completions count as active days. A current streak can continue from yesterday. ~ Compare with last year. Remaining pages count on completion. The Pages read card counts whole completed books.|journal goal
authors|Lisää → Oma kirjasto → Kirjailijat|More → My library → Authors|Luettelo on sukunimijärjestyksessä. Robin Hobb ja Hobb, Robin näkyvät yhdessä. Avaa kirjailija myös kirjan tiedoista. Rajaa kirjoja omistuksen, lukemisen tai toiveiden mukaan ja avaa sarja sen nimestä.|Authors are sorted by surname. Robin Hobb and Hobb, Robin are grouped together. Open an author from book details too. Filter by ownership, reading or wishes and tap a series name to open it.|filter
filter|Hyllyt → Suodata|Shelves → Filter|Rajaa kielen, tagin tai lukutilan mukaan. Suurennuslasilla haet nimeä, tekijää tai sarjaa.|Filter by language, tag or status. Search by title, author or series with the magnifier.|tags series
view|Hyllyt → Kannet / Selkämykset|Shelves → Covers / Spines|Vaihda näkymää ja avaa kirja napauttamalla sitä. Selkämyskuva täyttää pinnan. Tarkista poikkeavat mitat kohdasta Muokkaa.|Switch views and tap a book to open it. Spine photos fill the surface. Check unusual dimensions in Edit.|book sort
shelf|Hyllyt → Hylly|Shelves → Shelf|Avaa haku suurennuslasista. Vaihda hakuvälilehteä ja rajaa tuloksia. Avaa oman painoksen hyllyt hakutuloksen hyllykuvakkeesta. ~ Yläpalkin kenttä hakee omista kirjoista ja verkosta. Oma kirjasto -välilehti hakee vain omista tiedoista. Valitse Lisää → Asetukset → Haku ja pikatoiminnot vaihtaaksesi oletuspainiketta, ryhmittelyä tai historiaa. ~ Lukematta → Rajaa hyllyä näyttää kaikki aloittamattomat, vain omistetut tai valitsemasi ryhmät. Ostoslista on oletuksena pois. Kesken ja Keskeytetyt näkyvät erikseen. Napauta kirjan sivulla Suosikiksi. Tämä valinta on yksityinen.|Tap the magnifier, choose a search tab and refine results. Tap the shelf icon on your own edition to manage its shelves. ~ Use the top field for local and online results. My library searches only your own records. More → Settings → Search and shortcuts controls the primary action, grouping and history. ~ Unread → Filter shelf shows all unstarted books, owned only or selected groups. Wishlist is excluded by default. Reading and paused have separate shelves. Tap Add favourite on a book for a private favourite.|rooms format
rooms|Lisää → Oma kirjasto → Omat kirjahyllyt|More → My library → My shelves|Avaa hyllykortti tai hallitse hyllyjä. Kiinnitä usein käyttämäsi hyllyt. Älyhyllyt ovat omassa ryhmässään. ~ Luo hylly painamalla + Uusi hylly. Valitse Näkyvät hyllyt -kohdasta näytettävät hyllyt.|Open a shelf card or manage shelves. Pin frequent shelves. Smart shelves have their own group. ~ Use + New shelf to create one. Choose which to show under Visible shelves.|look book shelf
sort|Hyllyt → Lajittelu|Shelves → Sort|Kirjailija järjestää sukunimen ja sitten etunimien mukaan. ~ Valitse esimerkiksi luku-, hankinta- tai julkaisupäivä ja järjestyksen suunta.|Author sorts by surname, then given names. ~ Choose a date read, acquired or published and the sort direction.|layout
layout|Hyllyt → Järjestykset|Shelves → Layouts|Paina Siirrä. Vedä kirja tai koriste toisen kirjan kohdalle ja paina Valmis. Selauskohta säilyy myös usean siirron aikana. ~ Avaa Järjestykset → Tallenna nimellä. ~ Palauta järjestys painamalla Käytä. Voit myös päivittää, nimetä tai poistaa sen.|Tap Arrange. Drag a book or decoration onto another book and tap Done. The shelf keeps its position between moves. ~ Open Layouts → Save as. ~ Tap Apply to restore an order. You can also update, rename or delete it.|move nook sort
nook|+ → Book Nook|+ → Book Nook|Lisää koriste ja järjestä se kirjojen väliin.|Add a decoration and position it between books.|world layout
title|+ → ISBN tai nimi → Hae|+ → ISBN or title → Search|Paina alareunan + ja kirjoita kirjan nimi. ~ Paina Hae. Rajaa halutessasi tulokset valinnalla Vain kannelliset. ~ Avaa sopiva tulos, tarkista tekijä ja painos, valitse kirja ja tallenna.|Tap + and type the book title. ~ Search and optionally filter to results with covers. ~ Open a match, check author and edition, select and save.|add manual cover
add|+ → ISBN tai nimi → Hae|+ → ISBN or title → Search|Paina alareunan + ja syötä ISBN-numero hakukenttään. ~ Paina Hae. Näet haun tilan kentän alla. Tarkista painos. Voit yhdistää saman ISBN:n vahvistetut tiedot. ~ Tarkista tiedot ja tallenna kirja.|Tap + and enter the ISBN. ~ Search and check the edition. You can merge verified details for the same ISBN. ~ Review and save the book.|title scan manual
manual|+ → Lisää käsin|+ → Enter manually|Paina alareunan + ja valitse Lisää käsin. ~ Kirjoita nimi ja täytä muut tiedossa olevat kentät. ISBN ei ole pakollinen. ~ Valitse hylly ja tallenna.|Tap + and select Enter manually. ~ Enter the title and any known details. ISBN is optional. ~ Choose a shelf and save.|book crop
scan|+ → Skannaa viivakoodi|+ → Scan barcode|Paina alareunan + ja valitse Skannaa viivakoodi. Kamera avautuu muiden lisäystapojen tilalle. Luku alkaa automaattisesti 0,1 sekunnin kuluttua kamerakuvan käynnistymisestä. Palaa valitsemalla Takaisin kirjan lisäykseen. ~ Keskitä koko ISBN-viivakoodi. Napauta tarkentaaksesi, kokeile 2× tai vaihda kameraa, jos mahdollista. Voit myös lukea koodin kuvasta. ~ Tarkista painos ja tallenna kirja.|Tap + and choose Scan barcode. The camera replaces the other options. Scanning starts automatically 0.1 seconds after the preview starts. Choose Back to add book to return. ~ Centre the entire barcode. Tap to focus, try 2× or switch cameras if supported. You can also scan a photo. ~ Check the edition and save.|add batch inventory
batch|Lisää → Skannaus ja inventointi → Sarjaskannaus|More → Scan and inventory → Batch scan|Skannaa usean kirjan viivakoodit peräkkäin ja tarkista lista.|Scan several barcodes in sequence and review the list.|scan duplicates
shop|+ → Kirjakauppatila|+ → Bookshop|Skannaa tai hae ISBN. Tarkista omistus ja toiveet ennen lisäämistä. Jatka skannausta tai avaa Yhteenveto nähdäksesi tarkistetut painokset. ~ Tarkista ennen ostoa, onko kirja jo kokoelmassasi.|Scan or look up an ISBN. Check ownership and wishes before adding. Continue scanning or open Summary to review editions. ~ Check your collection before buying.|wish
book|Hyllyt → Kirja → Muokkaa|Shelves → Book → Edit|Muokkaa avaa tiedot ilman automaattihakua. Käynnistä täydennys erikseen, tarkista painos ja valitse tallennettavat tiedot. Kansikuvalliset ehdotukset ovat etusijalla. ~ Keskeytyneen muokkauksen voit avata samalla laitteella kohdasta + → Jatka luonnosta. ~ Katso tiedot kirjakortilta. Muokkaa tietoja, valitse yksi tai useita hyllyjä ja tallenna. Samalle hyllylle palatessa selauskohta säilyy. ~ Kirjoita tai hae Robin Hobb tai Hobb, Robin. Ilman pilkkua viimeinen sana ja tavalliset etuliitteet tulkitaan sukunimeksi. Merkitse moniosainen sukunimi ennen pilkkua, esimerkiksi García Márquez, Gabriel. ~ Mobiilinäppäimistö voi ehdottaa isoa alkukirjainta kirjailijan nimen joka sanalle. Voit vaihtaa sen pieneksi.|Edit opens without an automatic lookup. Start the lookup manually, check the edition and select fields to save. Matches with covers are prioritised. ~ Resume edits on this device via + → Resume draft. ~ Read the book card, then edit details, choose one or more shelves and save. Your position is kept when returning to the same shelf. ~ Enter or search for Robin Hobb or Hobb, Robin. Without a comma the final word and common prefixes form the surname. For compound names use García Márquez, Gabriel. ~ Mobile keyboards may capitalise each author name. Lowercase overrides are kept.|description format size location tags
description|Kirja → Muokkaa → Kuvaus → Lue kuvaus kuvasta|Book → Edit → Description → Read description from photo|Paina Ota kuva tai Valitse kuva. Rajaa takakannen teksti kuvaan suoraan ja hyvässä valossa. ~ Tekstintunnistus (OCR) lukee suomea ja englantia laitteellasi. Jos tulos on huono, avaa Rajaa teksti uudelleen ja vedä rajaus tekstin ympärille. Tunnistus yhdistää kappaleen rivit. Tarkista otsikko, kappalevälit, tavutus ja viimeiset rivit ennen hyväksymistä. ~ Valitse Käytä tekstiä. Jos kuvaus on jo olemassa, korvaa se tai lisää teksti loppuun. Tallenna lopuksi kirja.|Take a photo or choose one. Frame the back-cover text upright in good light. ~ On-device OCR reads Finnish and English. Use Crop text again and drag around the text if needed. Lines within paragraphs are joined. Check the heading, paragraph breaks, hyphenation and final lines before accepting. ~ Use the text, replace the existing description or append to it. Save the book.|book compare crop
format|Kirja → Muokkaa → Muoto / Omistus|Book → Edit → Format / Ownership|Merkitse painettu, e- tai äänikirja sekä omistus, esimerkiksi lainattu tai aiemmin omistettu.|Set print, e-book or audio and ownership such as borrowed or previously owned.|shelf loans
edition|Kirja → Muokkaa → Yhdistä saman teoksen painokseen|Book → Edit → Link to another edition|Valitse saman teoksen toinen painos. Painoksilla säilyvät omat tiedot.|Select another edition of the same work. Each retains its details.|duplicates
size|Kirja → Muokkaa → Mitat|Book → Edit → Dimensions|Anna leveys, korkeus ja paksuus millimetreinä. Oma mittaus korvaa arvion. ~ Kirjakortti arvioi puuttuvan leveyden kannen kuvasuhteesta ja kirjan korkeudesta kuvan latauduttua. Myös vanhat kannet näkyvät kokonaan ilman uutta tallennusta. Kun molemmat mitat on vahvistettu tai syötetty käsin, ne määrittävät kannen muodon. Paksuus säilyy.|Enter width, height and thickness in mm to replace estimates. ~ Once the cover loads, the book card estimates missing width from its proportions and the book height. Existing covers display in full without saving again. Verified or manually entered width and height determine the cover shape. Thickness is preserved.|isbn
tags|Kirja → Lisää tagi|Book → Add tag|Lisää tunniste. Napauta tagia nähdäksesi samalla tunnisteella merkityt kirjat.|Add a tag. Tap it to find other books with that tag.|filter import
journal|Kirja → Lukupäiväkirja|Book → Reading journal|Valitse lukutila ja päivämäärät. ~ Anna viimeksi luettu sivu. Esimerkiksi 80 → 105 kirjaa 25 sivua. Sama tai pienempi sivu ei lisää sivuja. Uudelleenluku alkaa nollasta. ~ Avaa Kirjaa lukutuokio vaihtaaksesi päivän tai lisätäksesi ajan. Valitse käsinkirjaus, jos haluat korjata lukukohdan ilman lisäsivuja tai kirjata aiempia sivuja siirtämättä lukukohtaa. Korjaa väärä tuokio poistamalla se ja korjaamalla myös lukukohta. E-kirjoille säilyvät prosentit ja erillinen sivumäärä, äänikirjoille kuunteluaika. Voit myös käynnistää ja pysäyttää ajastimen. Pidä päiväkirja auki. ~ Poista virheellinen tuokio tarvittaessa. Lisää arvio ja muistiinpanot. Tallenna.|Choose status and dates. ~ Enter the last page read. Moving from 80 to 105 logs 25 pages. The same or a lower page adds nothing. Rereading starts at zero. ~ Open Log a session to change the date or add minutes. Use manual mode to correct position without adding pages or enter older counts without moving position. Delete incorrect sessions and correct position separately. E-books keep percentages and manual counts, audiobooks keep listening time. Optionally start and stop the timer. Keep the journal open. ~ Remove incorrect entries if needed. Add a review and notes. Save.|again stars stats
stars|Kirja → Lukupäiväkirjan vieressä olevat tähdet|Book → Stars beside Reading journal|Liu’uta sormea tähtien päällä ja vapauta haluamasi arvon kohdalla. Tarkkuus on 0,25 tähteä.|Slide across the stars and release at the desired quarter star.|journal
loans|Kirja → Lainaa / Palauta|Book → Lend / Return|Kirjaa laina ja merkitse palautus. Kaikki lainat löytyvät kohdasta Lisää → Oma kirjasto → Lainat.|Record a loan and mark its return. See all under More → My library → Loans.|format
wish|Toiveet → Kirja → Siirrä hyllyyn|Wishlist → Book → Move to shelf|Kun saat toivomasi kirjan, siirrä se kokoelmaan. Uuden toiveen voit merkitä kirjaa lisätessä.|Move a wish to your collection when acquired. Mark a new wish while adding a book.|add series
shared107|Haku → Yhteinen luettelo|Search → Shared catalogue|Avaa suurennuslasi ja tyhjennä hakukenttä. Hae nimellä, kirjailijalla, sarjalla tai ISBN:llä. Valitse Kielet ja painokset kirjan sivulta tai luettelosta. Nimihaku löytää myös vahvistetut käännökset. ISBN-haku rajautuu yhteen painokseen. Hae painosten kannet hakee kuvat ISBN:n perusteella Open Librarysta. Sarjan nimi avaa sen hyväksytyt painokset. Sama ISBN avaa oman kirjan tai toiveen. Tarkista uusi kirja ennen tallentamista. Avaa Tiedot ja korjaukset → Ehdota korjausta. Muokattu kenttä valitaan automaattisesti. Tarkista muutokset ennen lähetystä. Omat ehdotukset näyttää tilanteen ja sallii perumisen ennen päätöstä. Tarkistaja vertaa nykyisiä tietoja ennen hyväksyntää. Korjaus ei muuta omia kirjoja. Pelkkä tallennus ei julkaise hyllytietoja.|Open search and clear the query. Search by title, author, series or ISBN. Choose Languages and editions in book details or the catalogue. Title search includes verified translations. ISBN search selects one edition. Find edition covers requests images from Open Library by ISBN. Select a series to browse reviewed editions. Matching ISBNs open your book or wish. Check drafts before saving. Open Details and corrections → Suggest a correction. Edited fields are selected automatically. Preview before sending. Track or withdraw pending changes in My proposals. Reviewers check current details before approval. Personal books stay unchanged. Saving a book does not publish shelf data.|series book
series|Kirja → Sarjan nimi|Book → Series name|Muokkaa → Tunnista sarja ehdottaa osanumeroa. Valitse sama nimimuoto eri kielipainoksille. Nimihaku käyttää Wikidataa, ISBN-haku Open Librarya. Valinta täyttää tyhjät kentät. Tarkista ja tallenna. Luettu ja Omistan lasketaan tunnetuista pääosista. Kokooma 1–3 kattaa kolme osaa, rinnakkaispainos ei kasvata lukua. En omista sisältää myös lainat ja toiveet. Jujutsu Kaisen ja Demon Slayer tunnistuvat myös ISBN:llä. Valitse japani tai englanti ja paina Hae osia ja kansia. Avaa puuttuva osa tai hakutulos. Kannet saadaan Open Librarysta saatavuuden mukaan. Muut sarjat käyttävät nimihakua. Tarkista painos ennen tallennusta. Valitse Yhtenäistä mitat, lähdekirja, korkeus tai leveys ja kohdekirjat. Tallenna. Paksuus säilyy. Napauta puuttuvan osan haamukirjaa lisätäksesi sen toiveisiin.|Edit → Identify series suggests a volume number. Choose the same name across languages. Title search uses Wikidata and ISBN search uses Open Library. Empty fields are filled on selection. Review and save. Read and owned count known main volumes once. A 1–3 omnibus counts as three. Not owned includes loans and wishes. Jujutsu Kaisen and Demon Slayer also support ISBN detection. Select Japanese or English and tap Find volumes and covers. Open a missing volume or a result. Covers depend on Open Library availability. Other series use title search. Check editions before saving. Choose Match dimensions, source, height or width and targets. Save. Thickness stays unchanged. Tap a missing volume’s ghost to add a wish.|finna wish
finna|Lisää → Oma kirjasto → Kirjasarjat → Hae sarjan nimellä Finnasta|More → My library → Series → Search Finna by series name|Tarkista osanumerot ja etsi lisää osia sarjan nimellä.|Check volume numbers and look up further volumes.|series
compare|Kirja → Täydennä|Book → Compare|Vertaa löytyneitä tietoja kirjan nykyisiin tietoihin ennen tallennusta.|Compare results with current details before saving.|isbn
isbn|Lisää → Täydennä kokoelmaa → Täydennä ISBN-tiedot|More → Complete details → Fill edition details|Valitse hylly ja paina Hae. Tarkista lähteet ja mitat. Ruksi ehdotukset tai Valitse kaikki ja paina Tallenna valitut.|Choose a shelf and search by ISBN. Check sources and dimensions. Tick suggestions or select all and save selected.|size compare updates
updates|Lisää → Täydennä kokoelmaa → Painospäivitykset|More → Complete details → Edition updates|Tarkista saman ISBN:n uudet tiedot ja valitse hyväksyttävät muutokset.|Review new details for the same ISBN and choose changes to accept.|isbn
missing|Lisää → Täydennä kokoelmaa → Puuttuvat kirjatiedot|More → Complete details → Missing details|Etsi puutteellisia tietoja ja avaa korjattava kirja.|Find incomplete records and open a book to correct it.|covers compare
covers|Lisää → Täydennä kokoelmaa → Hae puuttuvat kansikuvat|More → Complete details → Find missing covers|Suomalaisille kirjoille kokeillaan myös lyhyttä ISBN-tunnusta ja nimi- ja tekijähakua. ~ Vertaa kansikuvia rinnakkain, napauta sopivia ja paina Tallenna valitut. Hae käsin etsii nimellä myös Project Gutenbergin e-kirjakansia Gutendexistä. Tarkista painos. Häiriötilanteessa näet lähteen ja virheen.|Finnish searches also try short ISBNs and title with author. ~ Compare covers side by side, tap matches and save selected. Manual title searches include Project Gutenberg e-book covers via Gutendex. Check the edition. Errors identify the affected provider.|cover photos
cover|Kirja → Hae kansi käsin|Book → Search for a cover|Jos kansi puuttuu, kokeile nimeä ja tekijää. Voit myös lisätä oman kuvan muokkaustilassa.|For a missing cover, try title and author. You can also add your own photo in Edit.|crop covers photos
photos|Kirja → Yhteisön kuvat|Book → Community photos|Valitse kansi tai selkämys. Käytä sopivaa kuvaa, peukuta tai ilmoita ongelmasta. Jaa oma kuvasi vain suostumuksella samalle ISBN:lle.|Choose cover or spine. Use a photo, vote or report a problem. Sharing your own photo for the same ISBN requires consent.|shared cover
shared|Lisää → Yhteisö → Omat jaetut kuvat|More → Community → My shared photos|Valitse Lopeta jakaminen. Jo tallennetut kopiot säilyvät muilla.|Stop sharing a photo. Copies already saved by others remain.|photos
catalog|Kirja → Ehdota tietoja|Book → Suggest details|Lähetä painostiedot tarkistukseen. Seuraa kohdasta Lisää → Yhteisö → Omat tietoehdotukset. Lisää → Täydennä kokoelmaa → Tarkista yhteinen luettelo hakee täydennyksiä.|Submit edition details for review. Track under More → Community → My proposals. Use More → Complete details → Check shared catalog for updates.|updates
duplicates|Lisää → Oma kirjasto → Kaksoiskappaleet|More → My library → Duplicates|Vertaa saman tunnuksen kirjoja. Tarkista kappaleet ennen poistamista.|Compare matching ISBNs. Check copies before deleting.|edition trash
location|Kirja → Muokkaa → Fyysinen sijainti|Book → Edit → Physical location|Voit avata sijainnin myös suoraan oman kirjan sijaintipainikkeesta. Kirjaa huone, kirjahylly ja taso tai valitse käytössä oleva sijainti. Yksi sijainti koskee painoksen kaikkia kappaleita. ~ Lisää → Skannaus ja inventointi → Kirjojen fyysiset sijainnit. Hae nimellä, tekijällä, ISBN:llä tai sijainnilla. Rajaa huone, hylly ja taso tai etsi puuttuvat ja osittaiset sijainnit. ~ Valitse kirjoja ruuduista tai valitse kaikki osumat. Valinnat säilyvät rajausten yli. Napauta Muuta sijaintia. Muuta vain haluamasi kentät ja tarkista muutokset. Tyhjennä sijainti poistaa kaikki kolme tietoa tallennettaessa. ~ Hyllyltä pääset samaan toimintoon valitsemalla Valitse → Hyllyt → Muuta fyysistä sijaintia. Virtuaalihyllyt säilyvät. Inventoinnin sijaintikentät ehdottavat käytettyjä nimiä.|Tap the location on your own book or use Edit. Enter room, bookcase and level or choose an existing location. All copies of an edition share one location. ~ More → Scan and inventory → Book locations. Search by title, author, ISBN or location. Filter by room, bookcase and level or find missing and partial locations. ~ Check books or select all matches. Selections persist across filters. Tap Change location, change only the fields you need and review before saving. Clear location removes all three fields when saved. ~ From a shelf choose Select → Shelves → Change physical location. Virtual memberships stay intact. Inventory suggests existing names.|inventory mass53
inventory|Lisää → Skannaus ja inventointi → Inventointi|More → Scan and inventory → Inventory|Valitse hylly ja aloita tarkistus. Mukana ovat omat painetut kirjat ja kirjat ilman muototietoa. ~ Skannaa viivakoodi, kirjoita ISBN tai kuittaa listasta. Tarkista lainat erikseen. ~ Keskeytä ja jatka samassa selaimessa tai tarkista raportti.|Select a shelf and start. Owned print books and books without a format are included. ~ Scan a barcode, type an ISBN or tick the list. Check loans separately. ~ Pause and resume in the same browser or review the report.|photo extra location report
photo|Lisää → Skannaus ja inventointi → Inventointi → Hyllykuva β|More → Scan and inventory → Inventory → Shelf photo β|Kuvaa selkämykset hyvässä valossa. Tarkista laitteen tunnistamat nimet ennen hyväksymistä.|Photograph spines in good light. Verify titles recognised on your device before accepting.|inventory report
report|Lisää → Skannaus ja inventointi → Inventointi → Tarkista raportti|More → Scan and inventory → Inventory → Review report|Tarkista löydöt, lainat ja puuttuvat kirjat. Kuittaamattomia kirjoja ei poisteta. ~ Valitse erikseen, päivitetäänkö sijainnit. Tallenna raportti inventointihistoriaan.|Review finds, loans and missing books. Unchecked books are retained. ~ Choose whether to update locations. Save the report to inventory history.|inventory location
import|Lisää → Tuonti ja vienti → StoryGraph tai Goodreads|More → Import and export → StoryGraph or Goodreads|Lataa StoryGraphin User Export tai Goodreadsin Export Library. Palvelut voi tuoda kummassa järjestyksessä tahansa. ~ Valitse lukutilat, omistus ja tunnisteet. StoryGraphin tunnisteista voi luoda hyllyt erikseen. Muistiinpanot tulevat omaan vientiin vain valittuina. ~ Vahva ISBN-osuma yhdistää lähteet. Avaa Painokset ja tarkista nimiosumat sekä eri formaatit ennen erillisten painosten hyväksymistä. Valitse ristiriidoille palvelu yhdessä tai kirjakohtaisesti. Yksityiset lähdetiedot näkyvät kirjassa. ~ Omassa arvostelussa voit muokata tunnelmia, tahtia, hahmoja ja suljettuja sisältövaroituksia. Päiväämättömät lukukerrat eivät kerrytä vuositavoitetta. ~ Tarkista yhteenveto ja vahvista. Tuontihistoria sisältää raportit ja suojattujen tilien 30 päivän kumoamisen. Tyhjentämäsi kentät säilyvät tyhjinä, ellet valitse niitä erikseen. Uudet kirjat tulevat käsin järjestetyn hyllyn loppuun. Kumoaminen palauttaa päivityksiä kentittäin ja säilyttää muokkaamasi uudet kirjat.|Download StoryGraph User Export or Goodreads Export Library. Either order works. ~ Select reading states, ownership and tags. StoryGraph shelves are optional. Private notes are opt-in and included in personal exports. ~ A confident ISBN match links the sources. Check Editions for title matches and conflicting formats before accepting separate editions. Choose a service for conflicts globally or per book. Source data is private. ~ Edit moods, pace, characters and collapsed content warnings in My review. Undated reads do not count toward annual goals. ~ Check the summary and confirm. Import history includes reports and 30-day undo for protected accounts. Cleared fields stay empty unless individually selected. New books go last in manual order. Undo restores updates by field and keeps edited new books.|tags shelf wish covers
backup|Lisää → Tuonti ja vienti → Lataa varmuuskopio / Palauta kopio|More → Import and export → Download backup / Restore copy|Säilytä JSON turvallisesti. Palautus lisää kopioita, joten tarkista mahdolliset kaksoiskappaleet.|Keep the JSON safe. Restoring adds copies, so check for duplicates.|duplicates export
export|Lisää → Tuonti ja vienti → Vie CSV / Vie hylly HTML|More → Import and export → Export CSV / Export shelf HTML|Valitse CSV taulukkolaskentaan tai HTML hyllyn katseluun.|Choose CSV for spreadsheets or HTML to view a shelf.|backup
trash|Kirja → Poista · Lisää → Oma kirjasto → Roskakori|Book → Delete · More → My library → Trash|Tarkista poistovahvistus. Jos roskakori on käytössä, voit palauttaa kirjan 30 päivän kuluessa. Muuten poisto on pysyvä.|Check the confirmation. When Trash is enabled you can restore a book within 30 days. Otherwise deletion is permanent.|history backup
history|Lisää → Tuonti ja vienti → Kirjaston versiohistoria|More → Import and export → Library version history|Jos toiminto on käytössä, tarkista 30 päivän versiot. Palautus korvaa koko hyllyn valitulla versiolla. Tarkista päivä ennen vahvistusta.|When enabled, browse 30 days of versions. Restoring replaces the entire shelf. Verify the date first.|backup trash
clear|Lisää → Asetukset → Tyhjennä oma kirjasto|More → Settings → Clear my library|Lataa ensin varmuuskopio. Tarkista käyttäjätili ennen vahvistusta. Tyhjennys koskee omaa kirjastoa.|Download a backup first. Check the account before confirming. Only your library is cleared.|backup
account|Lisää → Asetukset → Oma tili|More → Settings → My account|Vaihda salasana, avaa aloitusohje tai lue tietosuojaseloste. Kirjaudu ulos Lisää-valikosta.|Change password, revisit onboarding or read the privacy notice. Sign out from More.|password language
password|Kirjautuminen → Unohditko salasanan?|Login → Forgot password?|Anna tilin sähköpostiosoite ja avaa palautuslinkki sähköpostista.|Enter your account email and open the recovery link in your inbox.|account
language|Lisää → Asetukset → Kieli|More → Settings → Language|Vaihda suomen ja englannin välillä.|Switch between Finnish and English.|account
feedback|Lisää → Ohjeet ja palaute → Anna palautetta / Ilmoita virheestä|More → Help and feedback → Send feedback / Report a bug|Kerro mitä teit ja mitä tapahtui. Älä liitä salasanoja.|Describe your steps and what happened. Never include passwords.|account
admin|Lisää → Ylläpito → Pilotin hallinta ja kutsut|More → Administration → Pilot and invitations|Vain pilotin omistaja voi lähettää uuden tilin kutsun. Kirjoita sähköpostiosoite, paina Lähetä pilottikutsu ja vahvista osoite. Tarkista myös ehdotukset ja kuvailmoitukset.|Only the pilot owner can invite new users. Enter the email address, send the pilot invitation and confirm. Review proposals and photo reports.|catalog photos
`.trim().split('\n').map(line=>line.split('|'))
const paths98={
 '10.4':'shelf shop','10.3.2':'shelf ratings','10.3.1':'shelf ratings','10.3':'ratings stars voteslist','10.2.6':'size ratio993','10.2.5':'size','10.2.4':'scan','10.2.3':'scan description','10.2.2':'tip102 visit101','10.2.1':'tip102 inbox12 visit101','10.2':'inbox12 shelves102 visit101 tip102','10.1.3':'share101 visit101','10.1.2':'scan description series crop nav add view','10.1.1':'share101 visit101 inbox12','10.1':'share101 hidden101 visit101 dialogs101 friends10','10.0.1':'profile10','10.0':'profile10 friends10 search10','9.4':'layout book','9.3':'quality993 ratio993 book description crop compare sort','9.2':'memory992 writers992 lucky992 spending992 reports','9.1':'sort authors book','9':'stats journal goal','8.12':'region reports','8.11':'region reports crop description covers book','8.10':'crop lean','8.9':'goal dashboard breakdown bulkvalue prices','8.8':'moremenu pins tagsmanage voteslist locationslist dimensionslist','8.7':'prices dashboard notes','8.6':'ratings pick notes',
 '8.5':'pick dashboard prices nav description covers catalog','8.4':'help','8.3':'description','8.2':'start help','8.1':'help notes','8':'inventory photo location report','7.2':'series','7.1':'isbn size','7':'add isbn size updates clear',
 '6':'format edition journal','5.3':'covers','5.2':'tags','5.1':'import tags','5':'photos tags','4':'photos shared',
 '3.13':'notes','3.12':'journal stars','3.11':'stars','3.10':'stars book','3.9':'import book','3.8':'shelf rooms layout',
 '3.7':'sort','3.6':'cover covers','3.5':'covers filter','3.3':'format shelf book','3.2':'import',
 '3.1':'account password feedback admin','3':'catalog','2':'add','1':'finna','0':'journal goal stats missing duplicates'
}
const guideTitles={tone1178:["Värijärjestys ja kuvien käyttö","Colour sorting and image use"],bulk1177:["Hyllyn tai sarjan täydentäminen","Complete a shelf or series"],images1176:["Kansien varahaku","Fallback covers"],cache1175:["Hakujen välimuisti","Search cache"],world1174:["Kansainvälinen haku","International search"],domestic1173:["Suomalaiset lähteet","Finnish sources"],desc1172:["Kuvausten vertailu","Compare descriptions"],work117:["Muut painokset","Other editions"],reviews116:["Arviot ja tilastot","Reviews and statistics"],chat115:["Keskustelut","Discussions"],meet114:["Tapaamiset","Meetings"],zoom1132:["Hyllyn zoomaus","Shelf zoom"],polls113:["Äänestykset","Polls"],clubs11:["Kirjakerhot","Book clubs"],shared107:["Yhteinen luettelo","Shared catalogue"],"smart53": ["Älyhyllyt", "Smart shelves"], "mass53": ["Monivalinta ja siirtäminen", "Selecting and moving books"], "shelfstats53": ["Hyllytilastot ja kirjalista", "Shelf stats and book list"], "qa53": ["Testaamisen aloittaminen", "Getting started with tests"], "shot53": ["Kuvakaappaukset ja yksityisyys", "Screenshots and privacy"], "report53": ["Testauksen ylläpito", "Managing tests"], "nav53": ["Samsung Internet ja alavalikko", "Samsung Internet and navigation"],tip102:['Kirjasuositukset','Recommendations'],shelves102:['Kavereiden hyllyt','Friends’ shelves'],inbox12:['Ilmoitukset','Notifications'],share101:['Jako ja esikatselu','Sharing and preview'],hidden101:['Kirjan näkyvyys','Book visibility'],visit101:['Profiilit ja jaetut hyllyt','Profiles and shared shelves'],dialogs101:['Muutosten vahvistus','Confirm changes'],profile10:['Oma profiili ja yksityisyys','Profile and privacy'],friends10:['Kaveripyynnöt ja estot','Requests and blocks'],search10:['Kaverihaku','Finding friends'],quality993:['Kirjatietojen tarkistus','Check book details'],ratio993:['Kuvien mittasuhteet','Photo proportions'],memory992:["Lainaukset ja tunnelmat","Quotes and moods"],writers992:["Kirjailijatilastot","Author statistics"],lucky992:["Arvo seuraava kirja","Pick my next book"],spending992:["Kirjabudjetti","Book budget"],region:["Valuutta, mitat ja analytiikka","Currency, units and analytics"],reports:["Ylläpidon raportointi","Admin reports"],lean:["Kirjan kallistaminen","Leaning a book"],bulkvalue:['Kirjojen arvon määrittäminen','Set book values'],breakdown:['Genre- ja kielitilastot','Genre and language statistics'],moremenu:['Lisää-valikko ja haku','More and search'],pins:['Pikavalinnat','Shortcuts'],tagsmanage:['Tunnisteiden hallinta','Manage tags'],voteslist:['Jaetut arvosanat','Shared ratings'],locationslist:['Sijaintiluettelo','Location list'],dimensionslist:['Pelkkien mittojen haku','Dimensions only'],readingmenu:['Lukemisen työkalut','Reading tools'],catalogmenu:['Luettelohaku','Catalog search'],ratings:["Arvosanojen vertailu ja jakaminen","Comparing and sharing ratings"],pick:['Omasta kirjastosta','From your library'],dashboard:['Kotisivun vuositilastot','Annual Home stats'],prices:['Hankintatapa ja hinnat','Acquisition and prices'],nav:['Edelliseen näkymään','Going back'],"start": ["Näin pääset alkuun", "Getting started"],
"help": ["Ohjeiden käyttö", "Using help"],
"notes": ["Muutoshistoria", "Release notes"],
"scan": ["Viivakoodilla", "By barcode"],
"manual": ["Käsin", "Manually"],
"add": ["ISBN-numerolla", "By ISBN"],
"title": ["Kirjan nimellä", "By title"],
"batch": ["Useita kirjoja kerralla", "Scanning multiple books"],
"shop": ["Kirjakauppatila", "Bookshop mode"],
"import": ["Kirjaston tuonti", "Library import"],
"duplicates": ["Kaksoiskappaleiden tarkistus", "Checking duplicates"],
"shelf": ["Hyllyn valinta", "Choosing a shelf"],
"rooms": ["Hyllyn luominen ja piilottaminen", "Creating and hiding shelves"],
"look": ["Valaistus ja köynnös", "Lighting and vine"],
"view": ["Kannet ja selkämykset", "Covers and spines"],
"filter": ["Haku ja suodatus", "Search and filters"],
"sort": ["Lajittelu", "Sorting"],
"layout": ["Oman järjestyksen tallentaminen", "Saving a layout"],
"move": ["Kirjan siirtäminen", "Moving a book"],
"nook": ["Book Nookin lisääminen", "Adding a Book Nook"],
"world": ["Book Nookin ohjaaminen", "Exploring a Book Nook"],
"book": ["Tietojen muokkaaminen", "Editing details"],
"description": ["Kuvauksen lukeminen kuvasta", "Scanning a description"],
"format": ["Kirjan muoto ja omistus", "Format and ownership"],
"owned": ["Omaksi merkitseminen", "Marking a book as owned"],
"edition": ["Painosten yhdistäminen", "Linking editions"],
"size": ["Kirjan mitat", "Dimensions"],
"location": ["Fyysinen sijainti", "Physical location"],
"tags": ["Omat tunnisteet eli tagit", "Personal tags"],
"loans": ["Lainaaminen ja palauttaminen", "Loans and returns"],
"wish": ["Toivelista", "Wishlist"],
"series": ["Sarjan puuttuvat osat", "Missing volumes"],
"finna": ["Sarjahaku Finnasta", "Finding series in Finna"],
"journal": ["Lukupäiväkirja", "Reading journal"],
"again": ["Uudelleenluku ja lukukerrat", "Rereading and history"],
"stars": ["Tähtiarvio", "Star rating"],
"goal": ["Lukutavoite", "Reading goal"],
"stats": ["Lukutilastot", "Reading stats"],
"authors": ["Kirjailijat", "Authors"],
"compare": ["Yhden kirjan tiedot", "One book"],
"isbn": ["Hyllyn ISBN-tiedot", "Shelf lookup by ISBN"],
"updates": ["Painospäivitykset", "Edition updates"],
"missing": ["Puutteellisten tietojen etsintä", "Finding missing details"],
"catalog": ["Yhteinen luettelo", "Shared catalog"],
"covers": ["Useita kansia kerralla", "Finding multiple covers"],
"cover": ["Yksittäisen kannen haku", "Finding one cover"],
"crop": ["Oman kuvan rajaus", "Cropping your photo"],
"photos": ["Kuvien jakaminen ja arviointi", "Sharing and rating photos"],
"shared": ["Jakamisen lopettaminen", "Stopping sharing"],
"storage": ["Kuvien tallennus", "Image storage"],
"inventory": ["Hyllyn tarkistaminen", "Checking a shelf"],
"photo": ["Tunnistus hyllykuvasta", "Shelf photo recognition"],
"extra": ["Ylimääräiset kirjat", "Extra books"],
"report": ["Raportin tallentaminen", "Saving the report"],
"backup": ["Varmuuskopion lataus ja palautus", "Downloading and restoring backups"],
"export": ["Vienti CSV- tai HTML-muotoon", "CSV and HTML export"],
"trash": ["Poistaminen ja roskakori", "Deletion and trash"],
"history": ["Versiohistoria", "Version history"],
"clear": ["Oman kirjaston tyhjennys", "Clearing your library"],
"account": ["Tiliasetukset ja salasana", "Account settings and password"],
"password": ["Unohtunut salasana", "Forgotten password"],
"privacy": ["Tietosuoja", "Privacy"],
"language": ["Kielen vaihtaminen", "Changing language"],
"feedback": ["Palaute ja virheilmoitukset", "Feedback and bug reports"],
"admin": ["Pilotin hallinta", "Pilot administration"]}
const sections982=[
 ['Testaus','Testing','qa53 shot53 report53'],
 ['Alkuun','First steps','start moremenu pins nav help notes'],
 ['Kirjojen lisääminen','Adding books','scan manual add title pick batch shop import duplicates'],
 ['Hyllyt ja koristeet','Shelves and decorations','shelf rooms smart53 mass53 shelfstats53 nav53 tagsmanage look view filter sort layout lean move nook world'],
 ['Kirjan tiedot','Book details','book shared107 description prices format owned edition size location tags loans wish series finna'],
 ['Lukeminen','Reading','readingmenu journal memory992 writers992 lucky992 spending992 again stars ratings voteslist goal stats dashboard breakdown bulkvalue authors'],
 ['Tietojen täydentäminen','Completing details','compare isbn dimensionslist locationslist catalogmenu updates quality993 ratio993 missing catalog'],
 ['Kuvat','Images','covers cover crop photos shared storage'],
 ['Inventointi','Inventory','inventory photo extra report'],
 ['Varmuuskopiot ja palautus','Backup and recovery','backup export trash history clear'],
 ['Yhteisö','Community','clubs11 polls113 inbox12 tip102 shelves102 profile10 search10 friends10 share101 hidden101 visit101 dialogs101'],
 ['Tili ja tuki','Account and support','account password privacy language region feedback admin reports']
]
const pictures982={
 share101:['Jakovalinnat','Sharing options'],visit101:['Jaetun hyllyn esimerkki','Sample shared shelf'],
 profile10:['Profiilin näkyvyys','Profile visibility'],friends10:['Kaveripyynnöt','Friend requests'],
 memory992:['Omat merkinnät','My entries'],spending992:['Esimerkkibudjetti','Example budget'],writers992:['Kirjailijatilastot','Author statistics'],lucky992:['Kirjaehdotus','Suggested book'],
 stats:['Lukukalenteri','Reading calendar'],goal:['Lukutavoitteet','Reading goals'],journal:['Kirjaa lukutuokio','Log a session'],
 region:['Alue ja analytiikka','Region and analytics'],reports:['Raportti · esimerkkitiedot','Report · example data'],
 lean:['Nojaava kirja','Leaning book'],
 bulkvalue:['Määritä arvo','Set values'],breakdown:['Avaa genren kirjat','Open genre books'],
 moremenu:['Lisää-valikko','More menu'],pins:['Kiinnitä tähdestä','Pin using the star'],
 pick:['Valitse kirjoja','Select books'],prices:['Valitse kirjoja','Select books'],dashboard:['Tallenna','Save'],
 description:['Ota kuva','Take photo'],
 scan:['Skannaa viivakoodi','Scan barcode'],layout:['Siirrä','Arrange'],inventory:['Skannaa','Scan'],
 crop:['Käytä rajausta','Apply crop'],import:['Valitse CSV-tiedosto','Choose CSV file'],look:['Valaistus','Lighting']
}
function guideTopic982(id){
 const [,fi,eng,a,b,links]=guide98.find(row=>row[0]===id)
 const steps=t(a,b).split(' ~ '),pic=pictures982[id]
 const caption=pic?t(...pic):''
 return '<details id="guide-'+id+'" style="margin:0;padding:0;border:0;border-bottom:1px solid #8885;line-height:1.45;overflow-wrap:anywhere"><summary style="cursor:pointer;padding:12px 0;font-weight:500">'+esc(t(...guideTitles[id]))+'</summary>'+(id==='start'?'':'<small style="display:block;font-weight:600">'+esc(t(fi,eng))+'</small>')+
 (steps.length===1?'<p>'+esc(steps[0])+'</p>':'<ol style="padding-left:22px">'+steps.map(s=>'<li style="margin-bottom:8px">'+esc(s)+'</li>').join('')+'</ol>')+
 (pic?'<button type="button" class="wide guideImage" style="display:block;padding:6px"><img loading="lazy" style="display:block;width:100%;height:auto;max-height:250px;object-fit:contain;margin-bottom:6px" src="help-'+(en?'en':'fi')+'-'+(id==='look'?'rooms':id==='scan'?'add':id)+'.webp" alt="'+esc(caption)+'"><small>'+esc(caption)+' · '+t('Suurenna','Enlarge')+'</small></button>':'')+
 '<small>'+t('Katso myös','See also')+'</small>'+guideLinks(links)+'</details>'
}
function zoom982(img){
 const box=document.createElement('dialog'),close=document.createElement('button'),full=new Image()
 box.style.cssText='width:min(96vw,730px);max-width:96vw;padding:8px;max-height:96dvh;overflow:auto'
 close.textContent=t('Sulje kuva','Close image')+' ×'
 close.style.cssText='position:sticky;top:0;display:block;margin-left:auto'
 full.src=img.src
 full.alt=img.alt
 full.style.cssText='display:block;width:100%;margin:6px auto;cursor:zoom-in'
 full.onclick=()=>{
  const zoom=full.style.width==='100%'
  full.style.width=zoom?'175%':'100%'
  full.style.maxWidth='none'
  full.style.cursor=zoom?'zoom-out':'zoom-in'
 }
 box.setAttribute('aria-label',img.alt)
 box.append(close,full)
 document.body.append(box)
 close.onclick=()=>box.close()
 box.onclose=()=>box.remove()
 box.showModal()
}
function guideLinks(ids,paths=false){
 return ids.split(' ').map(id=>{
  const [,fi,eng]=guide98.find(row=>row[0]===id)
  return '<a style="display:block;color:inherit;padding:9px 0;text-underline-offset:3px" href="#guide-'+id+'">'+esc(paths?t(fi,eng):t(...guideTitles[id]))+'</a>'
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
 '<div id="guideContent">'+sections982.map(([fi,eng,ids])=>'<section><h3 style="margin:22px 0 4px">'+esc(t(fi,eng))+'</h3>'+ids.split(' ').map(guideTopic982).join('')+'</section>').join('')+'</div>'+
 btn('releaseNotes',t('Muutoshistoria','Release notes'),'wide')+btn('backToMore',t('Takaisin Lisää-valikkoon','Back to More'),'wide'))
 const input=$('#guideQuery'), items=[...dialog.querySelectorAll('details')]
 if(back)$('#guideBack').onclick=back
 for(const button of dialog.querySelectorAll('.guideImage'))button.onclick=()=>zoom982(button.querySelector('img'))
 const root=$('#guideContent')
 input.oninput=()=>{
  const words=input.value.toLowerCase().trim().split(/\s+/)
  for(const item of items){
   const text=[item.id.slice(6),item.closest('section')?.querySelector('h3')?.textContent,...[...item.querySelectorAll('summary,p,li,small')].map(x=>x.textContent)].join(' ').toLowerCase()
   item.hidden=!words.every(w=>text.includes(w))
  }
  for(const group of root.querySelectorAll('section'))group.hidden=!group.querySelector('details:not([hidden])')
  $('#guideEmpty').hidden=items.some(item=>!item.hidden)
 }
 if(target){
  const item=$('#guide-'+target)
  item.open=true
  root.prepend(item)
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
const changes986={}
{
 let group
 for(let line of `11.8.1.1 import Suojaa omat muutokset ja hyllyjärjestys tuonnissa. Kumoa päivitykset kentittäin.|Keep edits and shelf order during import. Undo updates by field.
11.8.1 import Tuo StoryGraph ja Goodreads haluamassasi järjestyksessä. Vertaa lukujaksoja, arvioita ja painoksia.|Import StoryGraph and Goodreads in either order. Compare reading periods, reviews and editions.
11.8.0 import Vertaa painoksia, tarkista lukukerrat ja valitse päivitykset kentittäin.|Compare editions, check read counts and select updates by field.
11.7.9 tone1178 Värijärjestys seuraa valittua näkymää. Valitse kuvaus erikseen ja vahvista käyttöoikeus.|Colour sorting follows the view. Choose a description separately and confirm permission.
11.7.8 tone1178 Väri tunnistetaan selkämyksestä tai kannesta myös vanhoille kuville.|Colour sorting uses the spine or cover, including existing photos.
11.7.7 bulk1177 Hae puuttuvat kannet ja kuvaukset hyllylle tai sarjalle ja tallenna valitut yhdessä.|Find missing covers and descriptions for a shelf or series and save selected items together.
11.7.6 images1176 Etsi kansia alkuteoksen avulla ja hae selkämyksiä verkosta.|Find covers via the original work and search online for spines.
11.7.5 cache1175 Saman kirjan toistuvat haut hyödyntävät aiempia tuloksia.|Repeat lookups reuse earlier results.
11.7.4 world1174 Hae alkuteoksella ja vertaile mangan kieliversioita.|Search by original title and compare manga editions.
11.7.3 domestic1173 Etsi painoksia Finnasta ja etsi kirjaa kustantajilta tai antikvariaateista.|Search Finna, publishers and second-hand booksellers.
11.7.2 desc1172 Vertaa eri painosten kuvauksia ja muokkaa ennen tallennusta.|Compare edition descriptions and edit before saving.\n11.7.1 work117 Rajaa kansia ja vertaa kuvakokoja ennen valintaa.|Filter covers and compare image sizes before choosing.
11.7 work117 Etsi saman teoksen kansia eri kielillä ja avaa verkkohaku.|Find covers in other languages and open web searches.
11.6 reviews116 Arvioi kerhokirjoja ja löydä vuoden suosikit.|Rate club books and discover yearly favourites.
11.6 journal Merkitse viimeksi luettu sivu. Päiväkirja laskee erotuksen.|Enter the last page read to log the difference.
11.5 chat115 Keskustele kerhossa ja rajaa juonipaljastukset oman lukukohdan mukaan.|Chat with your club and filter spoilers by reading progress.
11.4 meet114 Sovi tapaaminen, äänestä ajasta, ilmoittaudu ja lisää kalenteriin.|Schedule meetings, vote on times, RSVP and export to a calendar.
11.3.3 zoom1132 Sovita koko hylly ruudulle nykyisessä järjestyksessä.|Fit the whole shelf on screen in the current order.
11.3.2 zoom1132 Säädä kirjojen kokoa hyllyllä nipistämällä tai painikkeilla.|Pinch or use the controls to resize books on shelves.
11.3.1 start Hylly avautuu nopeammin.|Faster startup.
11.3 polls113 Äänestä, ratkaise tasatulos ja siirrä voittaja hyllyyn|Vote, resolve ties and move the winner to the shelf
11.2 clubs11 Ehdota kirjaa ja keskustele kerhossa|Suggest a book and discuss it with your club
11.1.1 inbox12 Avaa kirjakerhokutsu kellosta|Open a club invitation from the bell
admin Lähetä tilikutsu pilotin omistajana|Send an account invite as pilot owner
11.1 clubs11 Selaa viittä hyllyä ja lisää kirjoja omaan kirjastoon|Browse five shelves and add books to your library
11.0 clubs11 Perusta kerho ja kutsu jäseniä|Create a club and invite members
10.8 profile10 Kerro lukumaustasi ja valitse kavereille näkyvät tiedot|Share selected reading preferences with friends
10.7.3 shared107 Ehdota korjausta ja seuraa käsittelyä|Suggest corrections and track review
10.7.2 ratings Hyödynnä samaa Open Library -tulosta eri painoksilla|Reuse Open Library results across editions
10.7.1 shared107 Avaa teoksen eri kieliversiot ja painokset|Browse translations and editions of a work
10.7 shared107 Selaa yhteisiä painoksia ja avaa sarjoja|Browse shared editions and open series
10.6.2 series Etsi sarja nimen tai ISBN:n avulla|Identify a series by title or ISBN
10.6.1 series Tunnista manga ja valitse japanilainen tai englanninkielinen painos|Identify manga and select Japanese or English editions
10.6 series Seuraa sarjan pääosia ja hae kansia myös Jujutsu Kaisenin VIZ-painoksille|Track main volumes and find covers including VIZ editions of Jujutsu Kaisen
authors Rajaa kirjailijan kirjoja ja avaa sarjoja|Filter an author’s books and open series
10.5.4 location Sijaintihaku, rajaukset, tutut sijainnit ja usean kirjan siirrot|Search and filter locations, reuse places and move several books
lean Hyllyn reunaan jätetään tilaa nojaavalle kirjalle|Leave room at shelf edges for tilted books
10.5.3.3 shot53 Kuvien pakkaus, esikatselu ja testiryhmän galleria|Compression, preview and group gallery
report53 Vastuut, virheraportit ja uusintatestaus|Assignments, issues and retests
10.5.3.2 qa53 Testien ryhmittely, haku ja jatkaminen|Test groups, search and resume
10.5.3.1 qa53 Testausoikeudet ja henkilökohtaiset tulokset|Tester access and personal results
10.5.3 shelfstats53 Hyllyn tilastot ja kirjalista|Shelf statistics and list
10.5.2 mass53 Monivalinta, sarjat ja hyllyjen massatoiminnot|Multi-select, series and bulk shelf actions
shelf Hyllyt hakutuloksesta|Shelves from search results
10.5.1 smart53 Omat älyhyllyt ja sääntöjen esikatselu|Custom smart shelves and preview
10.5 rooms Hyllykortit ja kiinnitykset|Shelf cards and pins
10.4.6 book Täydennys käynnistyy Muokkaa-näkymästä|Manual lookup inside Edit
nav53 Alavalikon väistöasetukset|Bottom navigation spacing
10.4.5 nav53 Samsung Internetin paluunuolen väistö|Samsung Internet scroll arrow spacing
10.4.4 book Kansikuvat ensin ja kirjatoiminnot yhdessä|Cover priority and grouped actions
10.4.3 book Täydennä tuotiin kirjan sivulle. Versiosta 0.10.4.6 alkaen toiminto on Muokkaa-näkymässä.|Lookup moved to book details, then into Edit in 0.10.4.6
10.4.2 shop Kirjakauppatilan jatkuva skannaus ja yhteenveto|Continuous shop scanning and summary
10.4.1 shelf Hakurajaukset, lajittelu ja painosten tunnistus|Search filters, sorting and edition matching
10.4 shelf Yleishaku ja pikatoiminnot|Universal search and shortcuts
10.3.2 ratings Haku myös alkukielisellä nimellä ja hyllyn nopeampi lataus|Original-title lookup and faster shelf loading
10.3.1 shelf Lukematta-hyllyn rajaukset ja automaattiset arvosanat|Unread shelf filters and automatic ratings
10.3 ratings Teoksen ja lukukerran arviot|Work and session reviews
10.2.6 size Käsin annetut mitat ja vahvistettu koko ohjaavat kannen esitystä|Manual and verified dimensions determine cover proportions
ratio993 Aiempi kuvasuhdekorjaus näkyy taas. Poikkeavan leveitä vanhoja pokkarikuvia kavennetaan|Restored ratio corrections and adjusted unusually wide legacy paperback photos
10.2.5 size Myös vanhat kannet näkyvät kuvasuhteensa mukaisina omilla ja jaetuilla hyllyillä. Puuttuva leveys arvioidaan kannesta|Existing covers keep their proportions on personal and shared shelves. Missing width is estimated from the cover
10.2.4 scan Viivakoodin luku alkaa 0,1 sekuntia kamerakuvan käynnistymisen jälkeen|Barcode scanning starts 0.1 seconds after video playback begins
10.2.3 scan Viivakoodilukija avautuu heti näkyviin|Barcode scanner opens in view
description Takakannen otsikko ja kappaleet tunnistuvat paremmin|Improved heading and paragraph recognition
10.2.2 visit101 Lisää kirja toiveisiin tai omaan kirjastoon ilman uutta hyllyä|Add to wishlist or library without creating a shelf
tip102 Samat valinnat saaduissa suosituksissa. Jaetulle hyllylle lisääminen varmistetaan|Same choices on recommendations. Confirm before adding to shared shelves
10.2.1 tip102 Valitse kaveri omalta riviltä. Lisää toive yhdellä painalluksella ilman uutta hyllyä|Choose a friend on a separate row. Add wishes in one tap without a new shelf
inbox12 Automaattinen tarkistus käy läpi 10 painosta kerrallaan|Automatic checks rotate through ten editions
visit101 Vertailu tunnistaa eri painoksia ja näyttää merkin selitteen vain tarvittaessa|Compare across editions and show the legend only for matches
10.2 inbox12 Valitse ilmoitukset pyynnöistä, hyväksynnöistä, hyllyistä, suosituksista, painostiedoista ja kuvista|Choose alerts for requests, acceptances, shelves, recommendations, edition data and photos
shelves102 Avaa kaverin jakama hylly suoraan|Open a friend’s shared shelf directly
visit101 Vertaa näkyviä kirjoja omaan kirjastoon ja lisää kirjoja toivelistalle|Compare visible books with your library and add to your wishlist
tip102 Lähetä kirjasuositus ja vapaaehtoinen saate|Send a recommendation with an optional note
10.1.3 share101 Seuraa kuvien siirtoa ja automaattista uudelleenyritystä|Track uploads and automatic retry
visit101 Lisää verkkokansia ja tieto puuttuvista kuvista|More online covers and missing image warnings
10.1.2 scan Tarkennus, zoomaus, kameran vaihto ja viivakoodi kuvasta|Focus, zoom, camera selection and barcode from image
description Kuvauksessa teksti jatkuu kappaleen sisällä|Reflow lines within paragraphs
series Kopioi sarjan korkeus tai leveys muuttamatta paksuutta|Copy height or width without changing thickness
view Selkämyskuva täyttää kirjan pinnan|Spine image fills the book
nav Korkeuden muutos ei rakenna hyllyä uudelleen|Keep shelf on height-only resize
add Haun tila näkyy hakukentän alla|Search status below input
crop Kuvan alla on tilaa ennen painikkeita|Space below preview
10.1.1 share101 Salli omat kuvat hyllykohtaisesti|Opt into photos per shelf
visit101 Katsele jaettuja kuvia ja book nookeja|View shared images and book nooks
inbox12 Kaveripyynnöt ja hyväksynnät kellokuvakkeesta|Friend requests and acceptances via the bell
10.1 share101 Jaa hylly ja tarkista näkyvyys eri katsojille|Share shelves and preview access
hidden101 Piilota kirja kaikilta hyllyiltä tai merkitse suosikiksi tai luettavaksi|Hide across shelves or label favourites and current reads
friends10 Avaa kaverin profiili. Kaverilista jää yksityiseksi|Open a friend’s profile. Friend lists remain private
visit101 Selaa kansia ja selkämyksiä, vertaa kokoelmia ja lisää lukulistalle|Browse covers and spines, compare and add to your reading list
dialogs101 Käytä sovelluksen omia vahvistuksia|Use in-app confirmations
10.0.1 profile10 Kameran tai kuvavalinnan peruminen säilyttää profiilin muutokset|Cancelling the camera or photo picker keeps profile edits
10.0 profile10 Luo profiili, lisää kuva ja esittely|Create a profile with a photo and bio
profile10 Valitse hakunäkyvyys ja salli kaveripyynnöt|Choose visibility and allow requests
search10 Etsi käyttäjänimellä ja lähetä kaveripyyntö|Search by username and send requests
friends10 Hyväksy, hylkää tai peru pyyntö|Accept, decline or cancel a request
friends10 Hallitse kavereita ja estoja|Manage friends and blocks
9.4 layout Jatka samalta hyllyriviltä kirjan siirtämisen jälkeen|Stay at the same shelf position after dragging a book
book Palaa samaan kohtaan kirjan tietojen tallentamisen jälkeen|Keep your place when saving book details
9.3 quality993 Etsi puuttuvia tekijöitä ja epäilyttäviä nimiä|Find missing authors and suspicious titles
ratio993 Tarkista ja korjaa vanhan valokuvan mittasuhde|Review and adjust an old photo ratio
book Tallenna yhdellä painalluksella tai jatka luonnosta pluspainikkeesta|Save once or resume a draft via the plus button
crop Kuvaa myös selkämys ja arvioi mitat rajauksesta|Capture spines and estimate size from the crop
description Tunnista vaalea teksti tummalta pohjalta|Read light text on dark backgrounds
compare Tarkista kansien latautuminen ja yhdistetyt tekijätiedot|Check cover availability and merged author details
sort Selkämykset mahtuvat riveille paksuuden mukaan|Fit spines by thickness
9.2 memory992 Tallenna lainaus ja sen sijainti|Save a quote and its location
memory992 Lisää muistiinpanoja ja tunnelmia|Add notes and moods
memory992 Piilota juonipaljastukset|Hide spoilers
writers992 Vertaile kirjailijoita vuosittain|Compare authors by year
lucky992 Arvo lukematon kirja|Pick an unread book
spending992 Seuraa vuosibudjettia|Track an annual budget
reports Versiolista päivittyy automaattisesti|Automatic report version list
9.1 sort Molemmat nimimuodot aakkostetaan sukunimellä|Both name formats sort by surname
authors Sama kirjailija yhdellä rivillä|Group both spellings under one author
book Kirjailijahaku molemmilla nimimuodoilla|Find authors in either name order
9 stats Lukukalenteri, lukupäivät ja vertailut|Reading calendar, streaks and comparisons
journal Lukutuokiot ja ajastin|Sessions and timer
stats Lukunopeus ja kuunteluaika|Reading speed and listening time
goal Sivu-, tunti- ja päivätavoitteet sekä ennusteet|Page, audio and daily goals with projections
8.12 region Analytiikka edellyttää uutta suostumusta|Analytics requires renewed consent
reports Koosteet jo yhdeltä osallistujalta|Reports from one participant
8.11 crop Galleriasta valittu kansi avautuu kokonaisena|Gallery covers open uncropped
description Lyhyet ja epävarmat tekstirivit säilyvät|Keep short and uncertain OCR lines
covers Suomenkielisten kansien lisähaut ja painostarkistus|More Finnish cover searches and edition checks
book Kirjailijan nimelle isot alkukirjaimet mobiililla|Mobile author name capitalisation
region Valuutat, viitekurssit ja mittayksiköt|Currencies, reference rates and units
region Vapaaehtoinen käyttöanalytiikka|Optional usage analytics
reports Ylläpidon koosteet, kulut ja CSV-vienti|Admin summaries, costs and CSV export
8.10 crop Kannen ja selkämyksen reunojen tarkempi tunnistus|Improved cover and spine edge detection
crop Zoomaus ja kuvan siirtäminen rajauksessa|Zoom and pan while cropping
crop Esikatselu ja kulman suurennuslasi kuvan yläpuolella|Top preview and corner magnifier
lean Kirjan voi asettaa nojaamaan pystykirjaan tai hyllyn reunaan|Lean a book against an upright book or shelf wall
8.9 goal Lukukerrat, eri kirjat ja tavoitteen eteneminen|Completed reads, distinct books and goal progress
dashboard Sivujen kokonaismäärä ja keskiarvo|Total and average page counts
breakdown Genret myös tunnisteista ja hyllyistä|Genre fallback from tags and shelves
breakdown Avaa tilastorivin kirjat|Open books from a statistic
breakdown Täydennä genrejä ja kieliä kerralla|Fill genres and languages in bulk
bulkvalue Hinnattomat kirjat esiin arvoa napauttamalla|Access unpriced books from the value summary
bulkvalue Aseta yhteinen hinta tai kirjakohtaiset hinnat|Set a common price or individual prices
prices Hae puuttuvat hinnat ISBN:llä|Look up missing prices by ISBN
8.8 moremenu Lisää-valikon pääluokat ja ilmoitusmerkit|More categories and badges
moremenu Hae toimintoa nimellä|Find features by name
pins Kiinnitä neljä pikavalintaa|Pin up to four shortcuts
tagsmanage Nimeä, yhdistä ja poista tunnisteita|Rename, merge and delete tags
voteslist Tarkista ja peru omia jaettuja arvosanoja|Review and withdraw shared ratings
locationslist Selaa kirjojen sijainteja|Browse book locations
dimensionslist Täydennä vain kirjojen mitat|Update only dimensions
readingmenu Avaa lukutavoite, historia, arvo ja säästöt suoraan|Open reading goals, history, value and savings directly
catalogmenu Hae yhteisestä kirjaluettelosta|Search the shared catalog
help Ohjeiden uudet valikkopolut|Updated help paths
8.7 notes Vanhoista muutoksista suoraan uusimpaan ohjeeseen|Older changes link to the latest instructions
prices Oma vertailuhinta ja haettu arvio erillään|Separate manual and estimated prices
dashboard Oma vertailuhinta on ensisijainen tilastoissa|Statistics prioritise your comparison price
8.6 ratings Oma arvio näkyy muita suurempana|Your rating takes priority
ratings Jaa arvosana Kokoaitessa tai peru jako|Share or withdraw a Kokoaite rating
ratings Open Libraryn keskiarvo ja arvioiden määrä|Open Library average and count
ratings Google Booksin keskiarvo ja arvioiden määrä|Google Books average and count
pick Valitse kirjoja heti uuden hyllyn luomisen jälkeen|Pick books as soon as you create a shelf
covers Käsihaku löytää myös Project Gutenbergin kansia|Manual lookup includes Project Gutenberg covers
prices Tarkista painetun kirjan hinta verkosta ja syötä se hintahaussa|Check print prices online and enter a price in the lookup
notes Avaa jokaisen muutoksen oma ohje|Expand each change for instructions
8.5 pick Lisää kirjoja useilta hyllyiltä kerralla|Add books from multiple shelves
pick Valitse kaikki näkyvät kirjat|Select all visible books
dashboard Valitse kotisivun tilastot ja niiden järjestys|Choose and rearrange Home statistics
dashboard Vuoden luetut sivut|Pages read by year
dashboard Genrejen prosenttiosuudet|Genre percentages
dashboard Lukukielten prosenttiosuudet|Language percentages
dashboard Kirjastolainat ja arvioitu säästö|Library loans and estimated savings
dashboard Tähtien keskiarvo|Average star rating
dashboard Kokoelman arvioitu arvo|Estimated collection value
prices Hankintatapa ja maksettu hinta|Acquisition method and purchase price
prices Hae vertailuhinta yhdelle kirjalle|Look up one comparison price
prices Hae hintoja useille kirjoille käsin annettuja hintoja muuttamatta|Batch lookup preserves manual prices
nav Palaa edelliseen ikkunaan|Return to the previous dialog
nav Selaimen takaisin- ja eteenpäin-painikkeet|Browser back and forward
catalog Ehdota luetteloon on nyt Ehdota tietoja|Suggest details replaces Suggest to catalog
dashboard Valintaruudut ja tekstit rinnakkain|Checkboxes beside their labels
description Takakannen tekstintunnistus tarkentui|Improved back cover recognition
covers Kansihaku ilmoittaa epäonnistuneen lähteen|Cover search identifies failed sources
8.4 help Lyhyet ohjeotsikot|Short help headings
help Valikkopolut ja vaiheet avautuvat napauttamalla|Expand to see paths and steps
8.3 description Lue kuvaus kameralla tai kuvasta|Scan a description from camera or photo
description Korjaa teksti ennen tallennusta|Edit the scan before saving
8.2 start Pikaopas|Quick start
help Ohjeet aiheittain|Help by topic
help Suurennettavat ohjekuvat|Zoomable illustrations
8.1 help Hae ohjeista|Search help
notes Valikkopolut muutoshistoriassa|Menu paths in release notes
8 inventory Inventoi viivakoodilla|Inventory by barcode
inventory Inventoi käsin|Manual inventory
photo Kokeile hyllykuvaa|Try a shelf photo
location Merkitse kirjan sijainti|Record book location
report Tallenna inventointiraportti|Save inventory report
7.2 series Avaa sarjahylly sarjanimestä|Open a series from its name
series Puuttuvat osat haamukirjoina|Placeholders for missing volumes
series Lisää puuttuva osa toiveisiin|Wishlist a missing volume
7.1 isbn Täydennä hylly kerrallaan|Fill details by shelf
isbn Valitse kaikki ehdotukset|Select all suggestions
isbn Vertaile tietolähteitä|Compare sources
size Mittoja myös Finnasta ja Google Booksista|Dimensions from Finna and Google Books
7 add Vertaile hakutuloksia ja kansia|Compare search results and covers
compare Yhdistä saman ISBN:n tiedot|Merge matching ISBN details
isbn Täydennä puuttuvia tietoja|Fill missing details
size Painettujen kirjojen kokoarviot|Estimated print dimensions
updates Tarkista painospäivitykset|Check edition updates
clear Tyhjennä oma kirjasto|Clear your own library
6 format Merkitse lainatut kirjat|Mark borrowed books
format Merkitse aiemmin omistetut kirjat|Record previous ownership
edition Yhdistä painokset|Link editions
again Muokkaa lukukertoja|Edit reading sessions
journal Seuraa kuuntelua ajassa|Track listening time
journal Seuraa e-kirjan etenemistä prosentteina|Track e-book progress by percentage
5.3 covers Vertaile kansia rinnakkain|Finnish searches also try short ISBNs and title with author. ~ Compare covers side by side
covers Valitse kansi napauttamalla|Tap to select a cover
covers Tallenna ilman ylimääräistä kuittausta|Save without another prompt
5.2 tags Pienemmät tagilinkit|Smaller tag links
tags Lisää tagi kirjakortilta|Add tags from a book
5.1 import Myös aiemmin tuodut Goodreads-hyllyt tageiksi|Tags from previous Goodreads imports
tags Rajaa kirjoja tagia napauttamalla|Tap a tag to filter
5 photos Peukuta yhteisön kuvia|Vote on community photos
photos Ilmoita asiattomasta kuvasta|Report an inappropriate photo
tags Hae omilla tunnisteilla|Search by personal tags
4 photos Jaa kansi tai selkämys|Share a cover or spine
photos Käytä yhteisön kuvaa omassa hyllyssä|Use a community photo
3.13 notes Muutoshistoria Lisää-valikossa|Release notes in More
3.12 journal Lukutila lukupäiväkirjan painikkeessa|Reading status on the journal button
stars Pienemmät tähdet painikkeen vieressä|Compact stars beside the button
3.11 stars Valitse arvosana suoraan tähdistä|Choose a rating on the stars
stars Esikatsele arvosanaa|Preview the rating
3.10 stars Neljännestähdet|Quarter stars
book Lisää tietoja ilman muokkaustilaa|More details without editing
3.9 import Goodreads-tiedot kirjan omiin kenttiin|Import Goodreads data into book fields
import ISBN-tunnusten siistiminen|Clean ISBN formatting
3.8 shelf Luettu- ja Lukematon-hyllyt|Read and unread shelves
rooms Piilota hyllyjä|Hide shelves
layout Tallenna nimetty järjestys koristeineen|Save named layouts with decorations
3.7 sort Lajittele lukupäivän mukaan|Sort by reading date
sort Lajittele hankintapäivän mukaan|Sort by acquisition date
sort Lajittele julkaisupäivän mukaan|Sort by publication date
3.6 cover Hae kantta nimellä ja tekijällä kirjakortilta|Search by title and author on a book
covers Hae käsin puuttuvien kansien listalta|Manual search in missing covers
3.5 covers Valitse useita kansia kerralla|Select covers in batches
filter Rajaa julkaisukielen mukaan|Filter by publication language
3.3 shelf Omat hyllyt e- ja äänikirjoille|Dedicated digital and audio shelves
shelf Sama kirja usealla hyllyllä|One book on several shelves
owned Tarkemmat omistustiedot|More ownership details
book Tarkemmat painostiedot|More edition details
3.2 import Tuo Goodreads-kirjasto CSV-tiedostosta|Import Goodreads CSV
import Tarkista mahdolliset kaksoiskappaleet|Preview possible duplicates
3.1 admin Suljetun pilotin kutsut|Closed pilot invitations
start Aloitusopastus|Onboarding
account Tiliasetukset|Account settings
password Salasanan palautus|Password recovery
feedback Lähetä palautetta|Send feedback
3 catalog Ehdota painostietoja yhteiseen luetteloon|Suggest edition details
look Uusi Lehto-kuvake|New Grove icon
2 add Haku yhteisestä luettelosta|Shared catalog search
add Täydentävät ulkoiset hakutulokset|Additional external results
1 finna Sarjan osien tunnistus tarkentui|Improved volume recognition
finna Ehdotuksia tulevista osista|Upcoming volume suggestions
0 journal Lukupäiväkirja|Reading journal
goal Lukutavoitteet|Reading goals
stats Lukutilastot|Reading statistics
missing Etsi puuttuvia kirjoja|Find missing books
duplicates Etsi kaksoiskappaleita|Find duplicates`.split('\n')){
  if(/^\d/.test(line))group=changes986[line.slice(0,line.indexOf(' '))]=[],line=line.slice(line.indexOf(' ')+1)
  const i=line.indexOf(' ')
  group.push([line.slice(0,i),...line.slice(i+1).split('|')])
 }
}
// Release days and versions are newest first. A topic has one live guide.
const latestGuide987=new Map()
for(const [,entries] of releaseDays)for(const [version] of entries){
 for(const [key] of changes986[version.replace(/^0\.(?:9\.)?/,'')]||[]){
  if(!latestGuide987.has(key))latestGuide987.set(key,version)
 }
}
function changeRows986([version,fi,eng]){
 const rows=changes986[version.replace(/^0\.(?:9\.)?/,'')]||[['help',fi,eng]]
 return '<h4 style="margin:22px 0 6px">'+esc(version)+'</h4>'+rows.map(([key,f,e])=>{
  const [,path,pathEn,a,b]=guide98.find(x=>x[0]===key)
  const latest=latestGuide987.get(key)
  const older=latest&&latest!==version
  const body=older?'<p>'+t('Ohje päivitetty versiossa ','Instructions updated in version ')+esc(latest)+'.</p>'+guideLinks(key):'<small>'+esc(t(path,pathEn))+'</small><p>'+esc(t(a,b).split(' ~ ').join(' '))+'</p>'+guideLinks(key)
  return '<details style="margin:0;border:0;border-bottom:1px solid #8885;line-height:1.4"><summary style="cursor:pointer;padding:12px 0">'+esc(t(f,e))+'</summary>'+body+'</details>'
 }).join('')
}
function showReleaseNotes(){
 const date=new Intl.DateTimeFormat(en?'en-GB':'fi-FI',{day:'numeric',month:en?'long':'numeric',year:'numeric'})
 modal(t('Muutoshistoria','Release notes'),'<small>'+t('Avaa nuolesta valikkopolut ja ohjeet.','Expand for menu paths and help.')+'</small>'+releaseDays.map(([day,entries])=>
  '<section class="releaseDay"><h3>'+date.format(new Date(day+'T12:00:00'))+'</h3>'+
  entries.map(changeRows986).join('')+'</section>'
 ).join('')+btn('backToMore',t('Takaisin Lisää-valikkoon','Back to More'),'wide'))
 guideNavigation((top,opened)=>{
  showReleaseNotes()
  dialog.querySelectorAll('details').forEach((x,i)=>x.open=opened[i])
  dialog.scrollTop=top
 })
}

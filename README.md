# Kokoaite · 0.9.7
8bit Media · FI / EN

## Päivitys versiosta 0.9.5.3

Tämä julkaisu sisältää myös 0.9.6:n lukukerrat, painosten yhdistämisen, lainatut ja aiemmin omistetut kirjat sekä ääni- ja e-kirjojen edistymisen.

Suorita Kokoaite_097.sql Supabasen SQL Editorissa versiohistorialliseen pilottiin. Asennus luo tyhjennystoiminnon ja jättää kirjastot ennalleen. Ilman asennusta muut ominaisuudet toimivat, mutta pilvikirjaston tyhjennys ei onnistu. Tyhjennys kohdistuu kirjautuneen käyttäjän nykyiseen kirjastoversioon. Historia, kuvavarasto, yhteisökuvat ja muiden käyttäjien tiedot säilyvät. Lataa ensin varmuuskopio. Testaa erillisellä tilillä ennen varsinaista käyttöä.

## Kirjojen täydentäminen

- Avaa hakutulos ja valitse painos tai yhdistä saman ISBN:n tietoja. Ristiriidat ratkaistaan käsin. Kansi tarkistetaan erikseen.
- Lisää → Täydennä ISBN-tiedot lähettää kelvolliset ISBN-tunnukset Finnaan, Google Booksiin ja Open Libraryyn. Valitse tallennettavat rivit. Keskeytä sulkemalla näkymä.
- Lisää → Painospäivitykset tarkistaa Kokoaiten luettelon ja jaetut kuvat. Ensimmäinen tarkistus näyttää myös jo saatavilla olevat täydennykset. Automaattinen tarkistus ja lukukuittaukset ovat selain- ja tilikohtaisia.
- Painetun kirjan vanha oletus 145 × 215 × 32 mm tulkitaan arvioksi. Muut mitat säilyvät. Open Libraryn kolmen mitan tiedoista pienin tulkitaan paksuudeksi ja suurin korkeudeksi. Tarkista erityisesti vaakakirjat.

## Alkuperäisen prototyypin arkistomuistiinpanot

Alla olevat ohjeet koskevat vanhaa prototyyppiä. Älä käytä niitä nykyisen pilotin asennukseen.

# Kokoaite · 0.1
8bit Media · FI / EN

Staattinen prototyyppi. GitHub Pages → Deploy from a branch → main → / (root).
Käynnistä paikallisesti komennolla python3 -m http.server 8080. Kamera edellyttää HTTPS-yhteyttä tai localhostia.
Demossa käytetään selaimen localStoragea. Älä tallenna arkaluonteisia tietoja. Esimerkkikuvat ja kirjamitat ovat kuvitteellisia.
Haku lähettää hakusanan Finnalle ja Open Librarylle. Kamera käyttää ZXing Browseria. Tarkista painos.
CSV sisältää perustiedot ilman kuvia ja lainaajien nimiä. HTML sisältää hyllyn kuvat ja kuvaukset ilman hankintapäiviä, toiveita ja lainatietoja. Kumpikaan ei ole täydellinen varmuuskopio.

## Supabase
1. Luo tyhjä projekti EU-alueelle. Pidä projektin tietokantasalasana omana tietonasi.
2. SQL Editor → New query. Suorita [setup.sql](setup.sql) kerran. Taulun käyttö on rajattu kirjautuneen käyttäjän omaan riviin.
3. Authentication → sulje julkiset rekisteröitymiset. Users → Add user → Create new user. Luo oma sähköposti- ja salasanatunnus ja vahvista se.
4. Kopioi Connect-näkymästä Project URL ja Publishable key (sb_publishable_…). Muokkaa [config.js](config.js) ja tallenna mainiin. Älä käytä secret- tai service_role-avainta.

```js
const config={url:"https://PROJEKTI.supabase.co",key:"sb_publishable_..."}
```

Kun URL on asetettu, sovellus vaatii kirjautumisen. Demotietoja ei siirretä. Kokeile kahdella testikäyttäjällä ennen oikean kokoelman syöttämistä.
Tässä kokeiluversiossa koko hylly kuvineen on yksi versioitu JSON-rivi käyttäjää kohden. Jos toinen laite tallensi ensin, lataa sivu uudelleen ennen uutta muokkausta. Laajaa kokoelmaa varten tarvitaan kappalekohtaiset taulut ja erillinen kuvatallennus.



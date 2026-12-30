import {readFileSync,writeFileSync,copyFileSync,mkdirSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read = file => readFileSync(file,'utf8')
const write = (file,data) => writeFileSync('dist/'+file,data)
const {CF_PAGES_BRANCH:branch,KO_TEST_URL:url,KO_TEST_KEY:key} = process.env
if (!branch) throw Error('Missing CF_PAGES_BRANCH')
const preview = branch !== 'main'
const pilot=read('pilot.js')
const version=pilot.match(/const pilotLabel='BETA · ([\d.]+)'/)?.[1]
const newest=pilot.match(/const releaseDays=\[\s*\['\d{4}-\d{2}-\d{2}',\[\s*\['([\d.]+)',/)?.[1]
if(!version||newest!==version)throw Error('Add dated release notes for '+version+' in pilot.js')
const production = read('config.js')
if(preview && (!/^https:\/\/[a-z]{20}\.supabase\.co$/.test(url||'') ||
   production.includes(url) || !/^sb_publishable_[\w-]{20,}$/.test(key||'') || production.includes(key)))
  throw Error('Preview requires a separate KO_TEST_URL and KO_TEST_KEY (publishable)')
for(const file of ['app.js','community102.js','update1012.js','sharing.js','social.js','fixes.js','extras.js','reading.js','regional.js','analytics.js','world.js','upgrade.js','menu.js','pilot.js','covers.js','inventory.js','editions.js','goodreads.js','config.js']) execFileSync(process.execPath,['--check',file])
rmSync('dist',{recursive:true,force:true})
mkdirSync('dist')
for(const file of ['icon.png','art.webp','community102.js','update1012.js','sharing.js','social.js','fixes.js','extras.js','reading.js','regional.js','analytics.js','world.js','upgrade.js','menu.js','pilot.js','covers.js','inventory.js','editions.js','goodreads.js','style.css']) copyFileSync(file,'dist/'+file)
for(const lang of ['fi','en']) for(const topic of ['share101','visit101','profile10','friends10','memory992','spending992','writers992','lucky992','stats','goal','journal','region','reports','lean','bulkvalue','breakdown','moremenu','pins','pick','prices','dashboard','description','add','rooms','layout','inventory','crop','import']){
 const file='help-'+lang+'-'+topic+'.webp'
 copyFileSync(file,'dist/'+file)
}
write('config.js',preview ? 'const config='+JSON.stringify({url,key}) : production)
write('app.js',read('app.js').replaceAll('0.10.2.5 · ',preview?'0.10.2.5 BETA · ':'0.10.2.5 · '))
const manifest = JSON.parse(read('manifest.webmanifest'))
if(preview) manifest.name=manifest.short_name='Kokoaite BETA'
write('manifest.webmanifest',JSON.stringify(manifest))
let page=read('index.html').replace(/app\.js\?v=073/g,'app.js?v=0989')
if(preview) page=page.replaceAll('Kokoaite','Kokoaite BETA').replace('<body>', '<body><div style="background:#103e31;color:white;text-align:center;padding:5px">BETA · Testiympäristö / Test environment</div>')
write('index.html',page)
write('_headers',`/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(self), accelerometer=(self), gyroscope=(self), microphone=(), geolocation=()
  Cache-Control: no-cache
  X-Robots-Tag: noindex, nofollow
`)
console.log('Kokoaite 0.10.2.5',preview?'preview':'production')

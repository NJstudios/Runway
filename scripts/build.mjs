import fs from 'node:fs'
import vm from 'node:vm'
import {createHash} from 'node:crypto'

const read=file=>fs.readFileSync(file,'utf8')
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const personal=process.argv.includes('--personal')
const out=personal?'private/build':'dist'
let candidate=null, originalResume=null
if(personal){
  const input=JSON.parse(read('private/contact.json').replace(/^\uFEFF/,''))
  const fields=['name','email','phone','city','state','linkedin','school','major','grad']
  candidate=Object.fromEntries(fields.map(k=>[k,String(input[k]??'').trim()]))
  if(!candidate.name)throw Error('Provide a name in private/contact.json')
  const pdf=fs.readFileSync('private/resume.pdf')
  if(!pdf.subarray(0,5).equals(Buffer.from('%PDF-')))throw Error('Expected a PDF')
  originalResume={bytes:pdf.toString('base64'),slots:[]}
  if(fs.existsSync('private/template.json')){
    originalResume=JSON.parse(read('private/template.json'))
    if(originalResume.sourceHash!==hash(pdf))throw Error('Rebuild or remove the outdated private/template.json')
  }
  originalResume.version=hash(JSON.stringify(originalResume))
}
const literal=obj=>JSON.stringify(obj).replaceAll('<','\\u003c')
const profile='const candidate='+literal(candidate)+'\nconst originalResume='+literal(originalResume)+'\n'
const js=[profile,...['seed','map','discover','resume','packet-ui','app'].map(x=>read('src/'+x+'.js'))].join('\n;\n')
new vm.Script(js)
new vm.Script(read('extension/popup.js'))
const shell=read('src/index.html').replace('STYLE_HERE',()=>read('src/style.css'))
const html=shell.replace('SCRIPT_HERE',()=>js)
fs.mkdirSync(out,{recursive:true})
if(!personal){
  fs.mkdirSync(out+'/server',{recursive:true})
  fs.writeFileSync(out+'/server/index.js','const PAGE='+JSON.stringify(html)+';\n'+read('worker/index.js'))
}
fs.writeFileSync(out+'/Runway.html',html.replace("const local=location.protocol==='file:'","const local=true"))
const addon=out+'/Runway-Chrome/'
fs.mkdirSync(addon,{recursive:true})
for(const file of ['manifest.json','popup.js','popup.html','popup.css','SETUP.txt']){
  fs.copyFileSync('extension/'+file,addon+file)
}
fs.writeFileSync(addon+'template.js',profile)
fs.copyFileSync('src/resume.js',addon+'resume.js')
fs.writeFileSync(addon+'Runway.html',shell.replace('<script>SCRIPT_HERE</script>','<script src="tracker.js"></script>'))
fs.writeFileSync(addon+'tracker.js',js)
console.log('Built '+out+'/Runway.html and '+addon)

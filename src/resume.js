const equivalents=[
 ['SolidWorks','solid works'],['Fusion 360','autodesk fusion','fusion360'],['CAD','3D CAD','computer aided design','3D modeling','CAD modeling'],['finite element analysis','FEA','finite element modeling','structural analysis'],['3D printing','FDM','additive manufacturing'],['tolerances','dimensional tolerance','tolerancing'],['Arduino','Arduino Uno','microcontrollers'],['Wi-Fi','WiFi'],['servo control','servo motors'],['ultrasonic sensors','ultrasonic sensing'],['CAN bus','CANbus'],['soldering','soldered'],['wiring','rewired'],['Python'],['C++'],['MATLAB'],['SQL'],['JavaScript'],['TypeScript'],['Lua'],['Git'],['FastAPI'],['React','React.js','ReactJS'],['Next.js','NextJS'],['PostgreSQL','Postgres'],['Docker'],['AWS','Amazon Web Services'],['S3','AWS S3'],['ECS'],['CloudWatch'],['CAD design','mechanical design'],['mechanisms'],['prototyping','prototype','prototypes'],['troubleshooting','debugging','debug'],['embedded systems','embedded'],['mechatronics'],['obstacle avoidance'],['autonomous vehicle','autonomous vehicles'],['sensors','sensor'],['integration','integrate','integrated','integrating'],['fabrication','fabricate'],['vehicle electronics','electric vehicle'],['full-stack','full stack'],['dashboard','dashboards'],['data analysis','analytics'],['automated','automate'],['web application','web applications'],['AI','artificial intelligence'],['QuickBooks'],['mechanical engineering'],['controls'],['Formula SAE','FSAE'],['steering'],['software development','software developer']
]
const postingTerms={
  "https://job-boards.greenhouse.io/rendezvousrobotics/jobs/4408601009": "SolidWorks, Fusion 360, CAD, prototyping, FEA, 3D printing, thermal analysis, Onshape, NX, Simcenter, ANSYS, machining",
  "https://job-boards.greenhouse.io/inversionspace/jobs/4743740005": "3D CAD, SolidWorks, FEA, tolerancing, engineering drawings, CATIA, Creo, NX, GD&T, Formula SAE",
  "https://job-boards.greenhouse.io/fanaticscollectibles/jobs/4507793009": "PLC, sensors, troubleshooting, engineering drawings, electronics, controls",
  "https://job-boards.greenhouse.io/fanaticscollectibles/jobs/4507781009": "Excel, production data analysis, automation",
  "https://job-boards.greenhouse.io/dti/jobs/5393525008": "PLC, HMI, SCADA, TwinCAT, Git, AutoCAD, unit testing, robotics",
  "https://job-boards.greenhouse.io/hpiq/jobs/6114890004": "software development, AI, testing, Jira, CI/CD, machine learning",
  "https://job-boards.greenhouse.io/dlrgroup/jobs/5441262008": "Revit, HVAC, BIM"
}
const verifyOnly=['HVAC','BIM','CI/CD','motion control','kinematics','CATIA','Creo','Siemens NX','NX','Onshape','AutoCAD','Revit','ANSYS','Abaqus','COMSOL','Simulink','LabVIEW','GD&T','geometric dimensioning','tolerance stack-up','CFD','thermal analysis','heat transfer','DFM','DFA','CNC','machining','injection molding','sheet metal','welding','PLC','SCADA','HMI','TwinCAT','Beckhoff','ROS','ROS 2','Altium','PCB design','oscilloscope','Raspberry Pi','Linux','C#','Java','Rust','Go programming','Kubernetes','Azure','Google Cloud','TensorFlow','PyTorch','OpenCV','Excel','Power BI','Tableau','Lean Six Sigma','Six Sigma','Jira','GitHub Actions','unit testing','machine learning','technical drawings','engineering drawings','BOM','bill of materials','FMEA','design of experiments','test fixtures','hardware-in-the-loop','test automation','process control','production planning','Solid Edge','SAP','PLM','Simcenter','NX CAD','SolidWorks Simulation','Simscape','PMP','Creo Parametric','DFMA']
const normalized=s=>' '+String(s||'').toLowerCase().replace(/[^a-z0-9+#&]+/g,' ').trim()+' '
const hasWord=(text,phrase)=>text.includes(normalized(phrase))
const ascii=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[–—]/g,'-').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[^\x20-\x7e]/g,' ').replace(/\s+/g,' ').trim()
function planResume(j){
 const jd=String(j.jobText||'').trim()||[j.responsibilities,j.requirements].filter(Boolean).join(' ')
 const raw=j.role+' '+jd+' '+(!j.jobText&&Object.hasOwn(postingTerms,j.link)?postingTerms[j.link]:''),desc=normalized(raw),role=normalized(j.role)
 const groups=equivalents.map(g=>({g,label:g.find(k=>hasWord(desc,k)),weight:g.some(k=>hasWord(role,k))?6:2})).filter(x=>x.label)
 const terms=groups.map(x=>x.label)
 const gaps=verifyOnly.filter(k=>hasWord(desc,k)).filter((v,i,a)=>!a.some(k=>k!==v&&hasWord(normalized(k),v)))

 // A row may promote up to two known skills. Only use alternate wording
 // for a skill already present. Fall back to the original line if needed.
 const skills=originalResume.slots.map(({text},index)=>{
   const bank=text.split(', ')
   const ranked=bank.map((skill,i)=>{
     const match=groups.filter(g=>g.g.some(word=>hasWord(normalized(skill),word)))
     return {i,weight:match.reduce((n,m)=>n+m.weight,0)}
   }).filter(m=>m.weight).sort((a,b)=>b.weight-a.weight||a.i-b.i).slice(0,2)
   const order=[...new Set([...ranked.map(m=>m.i),...bank.keys()])]
   const ordered=order.map(i=>bank[i])
   const selected=ordered.map(s=>{
     if(s==='CAD'&&hasWord(desc,'3D CAD'))return '3D CAD'
     if(s==='FDM 3D printing'&&hasWord(desc,'additive manufacturing'))return 'additive manufacturing (FDM 3D printing)'
     if(s==='finite element analysis (FEA)'&&hasWord(desc,'structural analysis'))return 'structural analysis (FEA)'
     if(s==='React/Next.js'&&hasWord(desc,'React.js'))return 'React.js/Next.js'
     if(s==='PostgreSQL'&&hasWord(desc,'Postgres')&&!hasWord(desc,'PostgreSQL'))return 'Postgres'
     if(s==='JavaScript/TypeScript'&&hasWord(desc,'TypeScript')&&!hasWord(desc,'JavaScript'))return 'TypeScript/JavaScript'
     if(s==='tolerances'&&hasWord(desc,'dimensional tolerances'))return 'dimensional tolerances'
     return s
   })
   for(const row of [selected,ordered,bank]){
     const str=row.join(', ')
     if(str===text||encodeRow(str,index))return str
   }
   return text
 })
 const basis=j.jobText?(j.textSource||'Pasted description'):Object.hasOwn(postingTerms,j.link)?'Summary and posting keywords':jd?'Saved summary':'Role title only'
 return {skills,terms,gaps,basis}
}
function encodeRow(text,index){
 let hex='',width=0
 for(const c of text){
   const glyph=originalResume.glyphs[c]
   if(!glyph)return null
   width+=originalResume.widths[glyph]*10.5/1000
   hex+=glyph.toString(16).padStart(2,'0')
 }
 if(width>originalResume.slots[index].limit||hex.length>1016)return null
 return ('[<'+hex+'>]TJ').padEnd(1024,' ')
}
const templateVersion=originalResume?.version
function currentPacket(j){return !!originalResume&&j.resumeTemplate===templateVersion&&typeof j.resumeRows==='string'}
function makePacket(j){
 if(!originalResume)return {}
 const p=planResume(j)
 return {resumeTemplate:templateVersion,resumeRows:JSON.stringify(p.skills),resumeDate:new Date().toISOString().slice(0,10),resumeBasis:p.basis,resumeTerms:p.terms.join(' | '),resumeGaps:p.gaps.join(' | ')}
}
function upgradePacket(j){
 if(!originalResume)return j
 if(!currentPacket(j))Object.assign(j,makePacket(j))
 delete j.resumePDF
 return j
}
let sourceBytes
function pdfOf(j){
 if(!sourceBytes)sourceBytes=Uint8Array.from(atob(originalResume.bytes),c=>c.charCodeAt(0))
 const bytes=sourceBytes.slice()
 const rows=currentPacket(j)?JSON.parse(j.resumeRows):planResume(j).skills
 originalResume.slots.forEach(({offset,text},i)=>{
   if(rows[i]===text)return
   const op=encodeRow(rows[i],i)
   if(!op)throw Error('Skill line does not fit the original résumé.')
   for(let k=0;k<op.length;k++)bytes[offset+k]=op.charCodeAt(k)
 })
 return bytes
}
function pdfName(j){return (ascii(candidate.name)+'_'+ascii(j.company)+'_'+ascii(j.role)).replace(/[^a-z0-9]+/gi,'_').slice(0,112)+'.pdf'}

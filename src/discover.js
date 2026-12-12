const picks=[
 {
  "company": "Rendezvous Robotics",
  "role": "Mechanical Engineering Intern",
  "location": "Golden, CO",
  "tags": [
   0,
   4
  ],
  "responsibilities": "Design docking hardware, package sensors and test thermal and structural performance.",
  "requirements": "CAD and basic structural and thermal analysis required. Prototyping and 3D printing are a plus. Check export eligibility.",
  "eligibility": "No class minimum listed",
  "link": "https://job-boards.greenhouse.io/rendezvousrobotics/jobs/4408601009",
  "board": "rendezvousrobotics",
  "checked": "2026-12-12",
  "verification": "Verified employer posting"
 },
 {
  "company": "Inversion",
  "role": "Mechanical Engineer Intern",
  "location": "Playa Vista, CA",
  "tags": [
   0,
   4
  ],
  "responsibilities": "Model assemblies, run FEA and test flight hardware for a reentry vehicle.",
  "requirements": "Mechanical, aerospace or a related degree. Personal projects and student teams count as hands-on experience. Check export requirements.",
  "eligibility": "No class minimum listed",
  "link": "https://job-boards.greenhouse.io/inversionspace/jobs/4743740005",
  "board": "inversionspace",
  "checked": "2026-12-12",
  "verification": "Verified employer posting"
 },
 {
  "company": "Fanatics Collectibles",
  "role": "Manufacturing Automation & Controls Intern",
  "location": "Sunnyvale, TX",
  "tags": [
   0,
   2
  ],
  "responsibilities": "Test packaging equipment, integrate detection hardware and improve maintenance processes.",
  "requirements": "Mechanical engineering or equivalent hands-on experience accepted. On site June 7 – August 13.",
  "eligibility": "No class minimum listed",
  "link": "https://job-boards.greenhouse.io/fanaticscollectibles/jobs/4507793009",
  "board": "fanaticscollectibles",
  "checked": "2026-12-12",
  "verification": "Verified employer posting"
 },
 {
  "company": "Fanatics Collectibles",
  "role": "Manufacturing Engineering & Capital Projects Intern",
  "location": "Sunnyvale, TX",
  "tags": [
   0,
   2
  ],
  "responsibilities": "Evaluate production equipment, analyze factory data and help integrate new machinery.",
  "requirements": "Open to mechanical, industrial, manufacturing and related engineering majors. Confirm site with recruiter.",
  "eligibility": "No class minimum listed",
  "link": "https://job-boards.greenhouse.io/fanaticscollectibles/jobs/4507781009",
  "board": "fanaticscollectibles",
  "checked": "2026-12-12",
  "verification": "Verified employer posting"
 },
 {
  "company": "Divergent",
  "role": "Automation Controls Engineering Intern",
  "location": "Torrance, CA",
  "tags": [
   0,
   2,
   3,
   1
  ],
  "responsibilities": "Develop control software and integrate robotic manufacturing systems.",
  "requirements": "Mechanical engineering students can apply. Export controls apply. PLC and industrial networking experience preferred.",
  "eligibility": "No class minimum listed",
  "link": "https://job-boards.greenhouse.io/dti/jobs/5393525008",
  "board": "dti",
  "checked": "2026-12-12",
  "verification": "Verified employer posting"
 },
 {
  "company": "HP IQ",
  "role": "Software Engineering Intern, Product & Developer Productivity",
  "location": "San Francisco, CA",
  "tags": [
   3
  ],
  "responsibilities": "Build AI tools to automate test planning, ticket triage and software quality checks.",
  "requirements": "Engineering majors accepted. Proficiency in one programming language required.",
  "eligibility": "No class minimum listed",
  "link": "https://job-boards.greenhouse.io/hpiq/jobs/6114890004",
  "board": "hpiq",
  "checked": "2026-12-12",
  "verification": "Verified employer posting"
 },
 {
  "company": "DLR Group",
  "role": "Mechanical Engineering Intern",
  "location": "Los Angeles, CA",
  "tags": [
   0
  ],
  "responsibilities": "Work with an integrated building design team on mechanical systems.",
  "requirements": "Third-year students preferred. Check the program requirements before applying.",
  "eligibility": "Conditional",
  "link": "https://job-boards.greenhouse.io/dlrgroup/jobs/5441262008",
  "board": "dlrgroup",
  "checked": "2026-12-12",
  "verification": "Verified employer posting"
 }
]

const employers={
  rendezvousrobotics:'Rendezvous Robotics',inversionspace:'Inversion',fanaticscollectibles:'Fanatics Collectibles',
  dti:'Divergent',dlrgroup:'DLR Group',hpiq:'HP IQ',freeformfuturecorp:'Freeform',doordashusa:'DoorDash',
  peakenergy:'Peak Energy',pacificfusion:'Pacific Fusion',rebuildmanufacturing:'Re:Build Manufacturing',gitai:'GITAI',
  verkada:'Verkada',robinhood:'Robinhood',smartsheetjobads:'Smartsheet',spacex:'SpaceX',rocketlab:'Rocket Lab',
  zipline:'Zipline',appliedintuition:'Applied Intuition',zoox:'Zoox',figureai:'Figure',lucidmotors:'Lucid Motors',
  waymo:'Waymo',formenergy:'Form Energy',relativityspace:'Relativity Space',shieldai:'Shield AI'
}
let scan,findLimit=24,cityFilter='',sourceFilter='',searchSort='',shownLeads=[]
const cleanText=s=>String(s||'').replace(/<br\s*\/?>/gi,', ').replace(/<[^>]*>/g,' ').replace(/&(?:amp|lt|gt|quot|#39|#x27|nbsp);/gi,c=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'",'&#x27;':"'",'&nbsp;':' '})[c.toLowerCase()]).replace(/\s+/g,' ').trim()
function canonical(url){
 try{
 const u=new URL(url)
 if(u.protocol!=='https:'||u.username||u.password)return ''
 const gh=u.hostname.endsWith('.greenhouse.io')&&u.pathname.match(/\/jobs\/(\d+)/)
 if(gh)return 'gh:'+gh[1]
 if(u.searchParams.get('gh_jid'))return 'gh:'+u.searchParams.get('gh_jid')
 for(const k of [...u.searchParams.keys()])if(/^(utm_|ref$|gh_src$|source$)/i.test(k))u.searchParams.delete(k)
 return u.hostname+u.pathname.replace(/\/$/,'')+u.search+u.hash
 }catch{return ''}
}
function tagRole(role,company){
 const auto=/tesla|rivian|motors|ford\b|lucid|waymo|zoox|mercedes|bosch|honda|porsche|toyota|bmw|applied intuition|divergent/i.test(company)
 return [/mechanic|mechatron|thermal|structure|tooling|aerospace|vehicle|chassis|robotic|physical design|product design|hardware|dynamics|propulsion|electromech|cad\b|test engineer|integration engineer/i.test(role),
 auto||/automotive|self.driving|vehicle|autonomous driving|powertrain|motorsport/i.test(role),
 /manufactur|industrial|production|process engineer|quality engineer|operations engineer|automation|tooling|controls|factory/i.test(role),
 /software|firmware|developer|backend|full.stack|front.end|embedded|machine learning|data engineer|platform engineer|computer vision|devops|programming|cloud engineer|web engineer/i.test(role),
 /^(freeform|rendezvous robotics|inversion|peak energy|pacific fusion|figure|relativity space)$/i.test(company)].flatMap((ok,i)=>ok?[i]:[])
}
const engTitle=t=>/engineer|robotic|mechanic|mechatron|developer|software|industrial design|hardware|automation|manufactur|autonomous|aerospace|firmware|cad\b|machine learning|vehicle|controls/i.test(t)&&!/\b(ph\.?d|doctoral|mba)\b/i.test(t)
const seasonParts=s=>({year:s.match(/\b20\d\d\b/)?.[0],term:s.match(/\b(summer|spring|winter|fall|autumn)\b/i)?.[0].toLowerCase().replace('autumn','fall')})
function seasonMatch(title,s){
 const {term,year}=seasonParts(s),t=title.toLowerCase().replace('autumn','fall')
 if(!term||!year||!t.includes(year))return false
 return t.includes(term)
}
const usState=/\b(?:AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC)\b/
function us(place){
 return usState.test(place)||/united states|\busa?\b|u\.s\.|alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|carolina|dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|tennessee|texas|utah|vermont|virginia|washington|wisconsin|wyoming|atlanta|san francisco|palo alto|seattle|boston|los angeles|chicago|austin|detroit|san diego|dallas|houston|mountain view/i.test(place)
}
function parseCommunity(text){
 if(!text.includes('<table'))throw Error('Directory format changed')
 let company='',leads=[]
 for(const row of text.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
 const cells=[...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(x=>x[1])
 if(cells.length<4)continue
 const [co,role,location]=cells.slice(0,3).map(cleanText)
 if(co&&/[\w]/.test(co)&&!co.includes('↳'))company=co.replace(/^🔥\s*/,'')
 if(!company||!engTitle(role)||!us(location)||/🔒|closed/i.test(cells[3]))continue
 const link=cleanText(cells[3].match(/href=["'](https:\/\/[^"']+)["']/i)?.[1])
 if(!canonical(link)||/^(www\.)?simplify\.jobs$/i.test(new URL(link).hostname))continue
 const age=cleanText(cells[4]),days=age.match(/^(\d+)d$/i)
 leads.push({company,role,location,link,tags:tagRole(role,company),via:'Directory',age:days?Number(days[1]):null,verification:unverified})
 }
 if(!leads.length)throw Error('No readable directory rows')
 return leads
}
function parseBoard(json,board,s){
 if(!Array.isArray(json.jobs))throw Error('Invalid board')
 let leads=[]
 for(const post of json.jobs){
 const role=cleanText(post.title),location=cleanText(post.location?.name),link=post.absolute_url,company=employers[board]
 if(!canonical(link)||!/\bintern(?:ships?|s)?\b|co.?op/i.test(role)||!engTitle(role)||!seasonMatch(role,s)||!us(location))continue
 let posted=/^\d{4}-\d\d-\d\d/.test(post.first_published)?post.first_published.slice(0,10):''
 leads.push({company,role,location,link,posted,board,tags:tagRole(role,company),via:'Employer feed',verification:unverified})
 }
 return leads
}
function combined(sc){
 const all=new Map(),set=j=>all.set(canonical(j.link),j)
 if(sc.season.toLowerCase()==='summer 2027')for(const j of picks){
 if(sc.official.has(j.board)&&!sc.official.get(j.board).has(canonical(j.link)))continue
 set({...j,via:'Checked listing'})
 }
 for(const j of sc.found){
 const k=canonical(j.link),old=all.get(k)
 if(!old)set(j)
 else if(j.via==='Employer feed'||old.via==='Checked listing'){
 const merged={...old,...j,tags:[...new Set([...old.tags,...j.tags])]}
 if(old.verification===verified)Object.assign(merged,{verification:verified,checked:old.checked,link:old.link,via:j.via==='Employer feed'?j.via:old.via})
 set(merged)
 }
 }
 return [...all.values()]
}
async function refreshSearch(){
 if(scan?.busy&&scan.season===season)return
 const sc=scan={season,found:[],official:new Map(),busy:true,total:0,done:0,ok:0,fail:[],directory:false}
 const {term,year}=seasonParts(season)
 const sources=term&&year?Object.keys(employers):[]
 if(term==='summer'&&year)sources.unshift('directory')
 sc.total=sources.length
 findLimit=24
 const update=()=>{if(page===3&&sc===scan&&season===sc.season)findResults()}
 update()
 async function pump(){
 while(sources.length&&scan===sc){
 const b=sources.shift(),dir=b==='directory'
 const url=dir?'https://raw.githubusercontent.com/SimplifyJobs/Summer'+year+'-Internships/dev/README.md':'https://boards-api.greenhouse.io/v1/boards/'+b+'/jobs'
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),11000)
 try{
 const res=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
 if(!res.ok)throw Error()
 if(dir){sc.found.push(...parseCommunity(await res.text()));sc.directory=true}
 else{
 const json=await res.json()
 sc.found.push(...parseBoard(json,b,sc.season))
 sc.official.set(b,new Set(json.jobs.map(x=>canonical(x.absolute_url))))
 }
 sc.ok++
 }catch{sc.fail.push(dir?'Pitt CSC / Simplify':employers[b])}
 finally{clearTimeout(timer);sc.done++;if(sc.done%5===0)update()}
 }
 }
 await Promise.all(Array.from({length:5},pump))
 sc.busy=false;sc.last=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
 update()
}
function finder(){
 return '<div class="bar discover">'+search('Role, company or skill')+'<input id="cityFilter" type="search" placeholder="City or state" aria-label="City or state" value="'+esc(cityFilter)+'"><select id="findTag" aria-label="Category"><option value="-1">All categories</option>'+tags.map((t,i)=>'<option value="'+i+'" '+(i===category?'selected':'')+'>'+t+'</option>').join('')+'</select><select id="findSource" aria-label="Source"><option value="">All sources</option>'+opt(['Employer feed','Verified listings','Directory'],sourceFilter)+'</select><select id="findSort" aria-label="Order"><option value="">Best fit</option>'+opt(['Newest','Company'],searchSort)+'</select></div><div id="results"></div>'
}
function ageDays(j){return j.posted?Math.floor((Date.parse(today)-Date.parse(j.posted))/86400000):j.age??99999}
function rankLead(j){
 return (j.verification===verified?10:0)+(j.tags.includes(0)?7:0)+(j.tags.includes(1)?4:0)+(j.tags.includes(2)?3:0)+(j.via==='Employer feed'?2:0)-(j.eligibility==='Conditional'?4:0)
}
function findResults(){
 const sc=scan?.season===season?scan:{season,official:new Map(),found:[],fail:[],busy:false}
 const existing=new Set(jobs().map(j=>canonical(j.link)).filter(Boolean))
 const leads=combined(sc).filter(j=>!existing.has(canonical(j.link)))
 const terms=q.toLowerCase().trim().split(/\s+/)
 const a=leads.filter(j=>{
 const txt=[j.company,j.role,j.location,j.responsibilities,j.requirements,...j.tags.map(i=>tags[i])].join(' ').toLowerCase()
 return terms.every(word=>txt.includes(word))&&j.location.toLowerCase().includes(cityFilter.trim().toLowerCase())&&(category<0||j.tags.includes(category))&&(!sourceFilter||(sourceFilter==='Verified listings'?j.verification===verified:j.via===sourceFilter))
 })
 a.sort((x,y)=>searchSort==='Company'?x.company.localeCompare(y.company):searchSort==='Newest'?ageDays(x)-ageDays(y):rankLead(y)-rankLead(x)||ageDays(x)-ageDays(y))
 shownLeads=a.slice(0,findLimit)
 const term=seasonParts(season)
 const status=!term.term||!term.year?'Use a season name like Summer 2027 to search.':sc.busy?'Checking sources · '+sc.done+' of '+sc.total:sc.last?sc.ok?sc.ok+' of '+sc.total+' sources reached · '+sc.last:'Live feeds unavailable. Showing previously checked roles only.':'Refresh to search live sources.'
 const target='https://www.google.com/search?q='+encodeURIComponent([season,q||tags[category]||'engineering','internship',cityFilter||'US','(site:myworkdayjobs.com OR site:jobs.lever.co OR site:job-boards.greenhouse.io OR site:jobs.ashbyhq.com)'].join(' '))
 const info='<div class="searchinfo"><b>'+a.length+' untracked '+(a.length===1?'role':'roles')+'</b><span role="status">'+esc(status)+'</span>'+btn('clearFind','Reset filters','textbtn')+'</div>'
 const details='<details class="feedinfo"><summary>Search coverage</summary><p>US roles for '+esc(season)+'. Best fit prioritizes mechanical, automotive and manufacturing work and checked links. Employer feeds require the term and year in the title. The summer directory also includes roles without dates in the title. Confirm timing, eligibility and availability on the employer page.</p><p>Directory ages describe when roles were listed there. Only employer publication dates are saved. Saving a role removes it from this list.</p><p>'+esc(Object.values(employers).join(' · '))+'</p>'+(term.term==='summer'&&term.year?anchor('https://github.com/SimplifyJobs/Summer'+term.year+'-Internships','Pitt CSC / Simplify directory'):'')+(sc.fail.length?'<p>Unavailable on this check · '+esc(sc.fail.join(', '))+'</p>':'')+'</details>'
 const cards=shownLeads.map((j,i)=>{
 let stamp=j.verification===verified?'Form checked '+fmt(j.checked,true):j.via==='Employer feed'?'Employer feed · Form unverified':'Directory · Unverified'
 if(j.posted)stamp+=' · Posted '+fmt(j.posted,true)
 else if(j.age!=null)stamp+=' · Listed '+(j.age===0?'today':j.age+'d ago')
 const m=j.eligibility&&j.eligibility!==unk?j.eligibility:'Class eligibility unknown'
 return '<article class="lead"><div>'+logo(j)+'</div><div><b>'+esc(j.company)+'</b><h3>'+esc(j.role)+'</h3><div class="loc">'+icon('pin',15)+esc(j.location)+'</div><small>'+esc(stamp)+'</small><small>'+esc(m)+'</small>'+(j.responsibilities?'<details><summary>Role details</summary><p>'+esc(j.responsibilities)+'</p><p>'+esc(j.requirements)+'</p></details>':'')+'</div><div class="leadbuttons">'+anchor(j.link,'View posting','btn')+btn('track:'+i,icon('plus',16)+'Save','btn primary','Save '+j.company+' to Applications')+'</div></article>'
 }).join('')
 const refresh=$('[data-act="refresh"]')
 if(refresh){refresh.disabled=!!sc.busy;refresh.innerHTML=icon('reset',17)+(sc.busy?'Searching…':'Refresh')}
 $('#results').innerHTML=info+(cards?'<div class="table">'+cards+'</div>':empty(sc.busy?'Searching employer boards…':'No untracked matches',btn('clearFind','Clear filters','btn')+anchor(target,'Search the web','btn primary')))+(a.length>findLimit?btn('showMore','Show more','btn morefind'):'')+'<div class="foot">'+details+anchor(target,'Search more employers')+'</div>'
}
function trackLead(j){
 if(!j||jobs().some(r=>canonical(r.link)===canonical(j.link)))return
 const {via,age,board,...record}=j
 const job={...record,id:crypto.randomUUID(),season,status:'Saved',updated:Date.now(),eligibility:record.eligibility||unk,close:unk,notes:via==='Directory'?'Found via Pitt CSC / Simplify. Check term, class requirements and application availability.':via==='Employer feed'?'Found on employer feed. Confirm availability and eligibility.':''}
 return saveJob(job,true)
}



import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from '../dist/server/index.js'

const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_tracker.sql','utf8'))
const DB={prepare(sql){let st=db.prepare(sql);return {bind(...a){return {first:()=>st.get(...a),run:()=>({meta:st.run(...a)})}}}}}
createServer(async(req,res)=>{
 try{
 const headers=new Headers(req.headers)
 headers.set('oai-authenticated-user-id','preview')
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req)body+=chunk
 const r=await worker.fetch(new Request('http://127.0.0.1:4173'+req.url,{headers,method:req.method,body:body||undefined}),{DB})
 res.writeHead(r.status,Object.fromEntries(r.headers))
 res.end(await r.text())
 }catch(e){console.error(e.message);res.writeHead(500).end()}
}).listen(4173,'127.0.0.1',()=>console.log('Local http://127.0.0.1:4173'))

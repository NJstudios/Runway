// The hosting proxy must enforce authentication and replace the identity header.
export default {
 async fetch(request,env) {
  const url=new URL(request.url),owner=request.headers.get('oai-authenticated-user-id')
  const fail=(status,message)=>new Response(message,{status})
  if(!owner)return fail(401,'Sign in to access your private tracker.')
  const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
  if(url.pathname==='/')return new Response(PAGE,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
  if(url.pathname!=='/data')return fail(404,'Not found')
  if(request.method==='GET'){
    const row=await env.DB.prepare('SELECT revision,payload FROM workspaces WHERE owner=?').bind(owner).first()
    return Response.json(row?{version:row.revision,data:JSON.parse(row.payload)}:{version:0,data:null},{headers})
  }
  if(request.method!=='PUT')return fail(405,'Method not allowed')
  if((request.headers.get('origin')&&request.headers.get('origin')!==url.origin)||request.headers.get('content-type')!=='application/json')return fail(403,'Invalid origin')
  const {version,data}=await request.json().catch(()=>({}))||{}
  if(!Number.isSafeInteger(version)||version<0||!Array.isArray(data?.jobs)||!Array.isArray(data?.events)||!data?.seasons?.length)return fail(400,'Invalid data')
  const payload=JSON.stringify(data)
  if(new TextEncoder().encode(payload).length>1750000)return fail(413,'Export a backup and reduce the size of your notes.')
  const result=version===0
    ?await env.DB.prepare('INSERT OR IGNORE INTO workspaces(owner,revision,payload) VALUES (?,1,?)').bind(owner,payload).run()
    :await env.DB.prepare('UPDATE workspaces SET revision=revision+1,payload=? WHERE owner=? AND revision=?').bind(payload,owner,version).run()
  if(!result.meta.changes)return fail(409,'Another tab has saved changes. Reload before editing.')
  return Response.json({version:version+1},{headers})
 }
}

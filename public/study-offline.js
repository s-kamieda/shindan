// This worker is scoped to study-d.html only. It never reads user progress or notes.
const base16=new URL('./',self.location.href)
const path16=name=>new URL(name,base16).pathname
const dbName16='RadStudy-offline-v1:'+base16.pathname
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
async function local16(path){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open(dbName16,1)
  req.onupgradeneeded=()=>req.result.createObjectStore('files')
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 try{
  const data=await new Promise((resolve,reject)=>{
   const req=db.transaction('files').objectStore('files').get(path)
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
  })
  if(data?.bytes)return new Response(data.bytes,{headers:{'Content-Type':data.type,'X-RadStudy-Offline':'1','Cache-Control':'no-store'}})
 }finally{db.close()}
}
async function serve16(request,path,image){
 const cached=local16(path).catch(()=>null)
 if(image){const pic=await cached;if(pic)return pic}
 const network=fetch(request).catch(()=>null)
 const fallback=await cached
 if(!fallback)return (await network)||Response.error()
 const live=await Promise.race([network,new Promise(resolve=>setTimeout(()=>resolve(null),3500))])
 return live?.ok?live:fallback
}
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==base16.origin||url.searchParams.has('radDownload16'))return
 const path=url.pathname,image=path.startsWith(path16('assets/questions/'))
 if(!image&&![path16('study-d.html'),path16('questions.json'),path16('study.webmanifest'),path16('icon-192.png'),path16('icon-512.png'),path16('apple-touch-icon-180.png'),path16('icon.svg')].includes(path))return
 e.respondWith(serve16(e.request,path,image))
})

// Tsadikim : fonctionne hors ligne une fois ouvert une première fois
const V='tsadikim-v6';
const SHELL=['./','index.html','tsadikim.json','world.json','manifest.webmanifest','lib/d3.min.js','lib/topojson-client.min.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','prayer.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!='GET')return;
  const u=new URL(r.url);
  const same=u.origin==location.origin;
  const extOk=/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)$/.test(u.hostname);
  if(!same&&!extOk)return;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:same});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type=='opaque'))c.put(r,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const res=await net;
    if(res)return res;
    if(r.mode=='navigate')return (await c.match('index.html'))||Response.error();
    return Response.error();
  }));
});

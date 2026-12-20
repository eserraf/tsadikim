// Tsadikim : fonctionne hors ligne une fois ouvert une première fois
const V='tsadikim-v10';
const IMG='tsadikim-img-v1';     // photos des fiches (Wikimedia Commons)
const TL='tsadikim-tiles-v1';    // plan détaillé : style, polices, et tuiles des voyages préparés
const KEEP=[V,IMG,TL];
const SHELL=['./','index.html','tsadikim.json','world.json','manifest.webmanifest','lib/d3.min.js','lib/topojson-client.min.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','prayer.json','zmanim.js','halakha.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>!KEEP.includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});

async function trim(c,max){try{const ks=await c.keys();for(let i=0;i<ks.length-max;i++)await c.delete(ks[i])}catch(e){}}

// photos : une copie CORS, utilisable aussi par l'image à partager
async function photo(r,u){
  const c=await caches.open(IMG),hit=await c.match(u.href);if(hit)return hit;
  try{const res=await fetch(u.href,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});if(res.ok){await c.put(u.href,res.clone());trim(c,400);return res}}catch(e){}
  try{return await fetch(r)}catch(e){return Response.error()}
}

// plan détaillé (OpenFreeMap) : les tuiles demandées avec tsk=pin sont gardées pour le hors ligne,
// sous une clé sans numéro de version pour survivre aux mises à jour hebdomadaires des tuiles
const tileKey=u=>u.origin+u.pathname.replace(/^\/planet\/[^/]+\/(\d+\/\d+\/\d+\.pbf)$/,'/planet/_/$1');
async function tiles(r,u){
  const c=await caches.open(TL),p=u.pathname;
  if(/\.(pbf|png|jpe?g|webp)$/.test(p)&&!/^\/(fonts|sprites)\//.test(p)){
    const pin=u.searchParams.get('tsk')=='pin';u.searchParams.delete('tsk');const k=tileKey(u);
    try{const res=await fetch(u.href,{mode:'cors',credentials:'omit'});if(res.ok){if(pin)await c.put(k,res.clone());return res}throw new Error(res.status)}
    catch(e){return (await c.match(k))||Response.error()}
  }
  if(/^\/styles\//.test(p)||/^\/planet\/?$/.test(p)){
    try{const res=await fetch(r);if(res.ok)await c.put(r,res.clone());return res}catch(e){return (await c.match(r))||Response.error()}
  }
  const hit=await c.match(r);if(hit)return hit;
  const res=await fetch(r);if(res.ok)await c.put(r,res.clone());return res;
}

self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!='GET')return;
  const u=new URL(r.url);
  if(u.hostname=='tiles.openfreemap.org'){e.respondWith(tiles(r,u));return}
  if(/(^|\.)wikimedia\.org$/.test(u.hostname)&&r.mode!='navigate'&&/\.(jpe?g|png|webp|gif)$/i.test(u.pathname)){e.respondWith(photo(r,u));return}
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

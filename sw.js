const prefix='prajwal-portfolio-';
const cacheName=prefix+'7de932e0e064';
const files=["index.html", "desktop.png", "favicon.svg", "prajwal.vcf", "manifest.webmanifest", "gallery.js", "charts.js", "portfolio.js", "retro.js", "os.js", "apps.js", "arcade.js", "os.css", "style.css", "retro.css", "assets/Flowers.webp", "assets/Garden.webp", "assets/icons/dotnetcore.svg", "assets/icons/fastapi.svg", "assets/icons/firebase.svg", "assets/icons/flutter.svg", "assets/icons/git.svg", "assets/icons/github.svg", "assets/icons/java.svg", "assets/icons/javascript.svg", "assets/icons/linkedin.svg", "assets/icons/mysql.svg", "assets/icons/numpy.svg", "assets/icons/pandas.svg", "assets/icons/postgresql.svg", "assets/icons/python.svg", "assets/icons/react.svg", "assets/icons/typescript.svg", "assets/icons/vscode.svg", "assets/Kolam-Writer.webp", "assets/pixel/bell.png", "assets/pixel/book.png", "assets/pixel/brain.png", "assets/pixel/cap.png", "assets/pixel/chart.png", "assets/pixel/clock.png", "assets/pixel/code.png", "assets/pixel/cup.png", "assets/pixel/day.png", "assets/pixel/folder.png", "assets/pixel/forest.png", "assets/pixel/gear.png", "assets/pixel/icon-192.png", "assets/pixel/icon-512.png", "assets/pixel/mail.png", "assets/pixel/map.png", "assets/pixel/medal.png", "assets/pixel/midnight.png", "assets/pixel/mono.png", "assets/pixel/night.png", "assets/pixel/pad.png", "assets/pixel/palette.png", "assets/pixel/paper.png", "assets/pixel/power.png", "assets/pixel/profile.png", "assets/pixel/rocket.png", "assets/pixel/sunrise.png", "assets/pixel/synthwave.png", "assets/pixel/terminal.png", "assets/pixel/trophy.png", "assets/pointer.svg"];
const base=new URL(self.registration.scope);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET')return;
  const local=url.origin===base.origin&&url.pathname.startsWith(base.pathname);
  const image=url.origin==='https://raw.githubusercontent.com'&&url.pathname.startsWith('/Prajwal020/')&&url.pathname.endsWith('.webp');
  if(!local&&!image)return;
  const home=local&&(url.pathname===base.pathname||url.pathname===base.pathname+'index.html');
  if(!home&&!image&&!files.some(file=>new URL(file,base).pathname===url.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const cached=await cache.match(home?'./index.html':request,{ignoreSearch:local});
    if(cached&&!home&&!['script','style'].includes(request.destination))return cached;
    try{
      const response=await fetch(request);
      if(response.ok&&image&&response.type!=='opaque'){
        await cache.put(request,response.clone());
        const images=(await cache.keys()).filter(r=>new URL(r.url).origin!==base.origin);
        for(const old of images.slice(0,-40))await cache.delete(old);
      }
      return response;
    }catch{
      return cached||Response.error();
    }
  })());
});

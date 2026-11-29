"use strict";
const scope=self.registration.scope;
const prefix="trainingstagebuch:"+scope+":";
const cacheName=prefix+"1.2";
const files=["index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"].map(path=>new URL(path,scope).href);
const root=new URL("./",scope).href;
const index=files[0];
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(url=>new Request(url,{cache:"reload"})));
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==new URL(scope).origin)return;
  const canonical=url.origin+url.pathname;
  if(event.request.mode==="navigate"&&(canonical===root||canonical===index)){
    event.respondWith((async()=>{const cache=await caches.open(cacheName);return (await cache.match(index))||fetch(event.request)})());
  }else if(files.includes(canonical)){
    event.respondWith((async()=>{const cache=await caches.open(cacheName);return (await cache.match(canonical))||fetch(event.request)})());
  }
});

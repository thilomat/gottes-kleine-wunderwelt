/* Integration test for the actual worker and assets with a simulated network. No dependencies. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const base='https://example.test/gottes-kleine-wunderwelt/';
const manifest=await fs.readFile(path.join(project,'pages-assets.js'),'utf8');
const worker=await fs.readFile(path.join(project,'sw.js'),'utf8');
const app=await fs.readFile(path.join(project,'dist/app.js'),'utf8');
function makeWorker(){
  const cachesByName=new Map(), listeners=new Map(), messages=[];
  let online=true,failAt='',requests=0,claimed=false,skipped=false;
  const cacheStorage={
    async open(name) {
      if(!cachesByName.has(name))cachesByName.set(name,new Map());
      const c=cachesByName.get(name);
      return {async put(u,r){c.set(u,r.clone())},async match(u){return c.get(u)?.clone()}};
    },
    async keys(){return [...cachesByName.keys()]},
    async delete(name){return cachesByName.delete(name)}
  };
  const ctx=vm.createContext({
    URL,Request,Response,console,Map,Set,Promise,caches:cacheStorage,
    async fetch(input){
      requests++;
      const url=typeof input==='string'?input:input.url;
      if(!online)throw Error('Network disabled');
      if(failAt && url.endsWith(failAt))return new Response('missing',{status:404});
      assert.ok(url.startsWith(base),'Unexpected external request: '+url);
      const rel=new URL(url).pathname.slice(new URL(base).pathname.length);
      const data=await fs.readFile(path.join(project,rel||'index.html'));
      return new Response(data,{status:200});
    },
    registration:{scope:base},
    clients:{async claim(){claimed=true},async matchAll(){return [{postMessage(data){messages.push(data)}}]}},
    addEventListener(type,fn){listeners.set(type,fn)},
    async skipWaiting(){skipped=true},
    importScripts(name){assert.equal(name,'./pages-assets.js');vm.runInContext(manifest,ctx)}
  });
  vm.runInContext('globalThis.self=globalThis;',ctx);
  vm.runInContext(worker,ctx);
  async function emit(type,overrides={}){
    let wait,response;
    listeners.get(type)({waitUntil(p){wait=p},respondWith(p){response=p},...overrides});
    if(wait)await wait;
    return response?await response:undefined;
  }
  async function status(){
    let result;
    await emit('message',{data:{type:'WUNDER_CHECK_OFFLINE'},ports:[{postMessage(v){result=v}}]});
    return result;
  }
  return {ctx,cachesByName,messages,emit,status,network(v){online=v},failAt(v){failAt=v},get requests(){return requests},get claimed(){return claimed},get skipped(){return skipped}};
}
const first=makeWorker();
const manifestAssets=Array.from(first.ctx.WUNDER_PAGES_ASSETS);
assert.equal(manifestAssets.length,new Set(manifestAssets).size);
assert.equal(manifestAssets.length,297);
assert.ok(manifestAssets.includes('Wunderwelt_Ausmalbuch_A4.pdf'));
assert.equal(first.ctx.WUNDER_COLORING_PDF,'./Wunderwelt_Ausmalbuch_A4.pdf');
assert.equal(Object.keys(first.ctx.WUNDER_IMAGES).length,287);
for(const rel of manifestAssets)assert.ok((await fs.stat(path.join(project,rel))).isFile());
const rows=vm.runInNewContext(app.slice(app.indexOf('const H='),app.indexOf('function escapeHtml'))+'\nstories');
assert.equal(rows.length,52);
assert.equal(rows.reduce((n,x)=>n+x.scenes.length,0),223);
for(const row of rows){
  assert.ok(first.ctx.WUNDER_IMAGES[row.cover||'cover-'+row.id]);
  assert.ok(first.ctx.WUNDER_IMAGES['color-'+row.id]);
  for(const scene of row.scenes){
    assert.ok(first.ctx.WUNDER_IMAGES[scene.img],scene.img);
    if(scene.calmImg)assert.ok(first.ctx.WUNDER_IMAGES[scene.calmImg]);
  }
}
await first.emit('install');
await first.emit('activate');
assert.ok(first.claimed);
assert.equal((await first.status()).ready,true);
assert.equal(first.requests,manifestAssets.length);
first.network(false);
const before=first.requests;
let home=await first.emit('fetch',{request:{method:'GET',mode:'navigate',url:base}});
assert.ok((await home.text()).includes('offlinePanel'));
for(const rel of manifestAssets){
  const res=await first.emit('fetch',{request:{method:'GET',mode:'cors',url:new URL(rel,base).href}});
  assert.equal(res.status,200,rel);
  const bytes=new Uint8Array(await res.arrayBuffer());
  assert.deepEqual(bytes,new Uint8Array(await fs.readFile(path.join(project,rel))),rel);
}
assert.equal(first.requests,before,'Offline requests must not access the network');
assert.equal(await first.emit('fetch',{request:{method:'GET',mode:'navigate',url:'https://example.test/other-app/'}}),undefined);
const activeCache=first.cachesByName.values().next().value;
const lost=new URL('src/scene-images/noah-0.jpg',base).href;
activeCache.delete(lost);
assert.equal((await first.status()).ready,false);
first.network(true);
await first.emit('message',{data:{type:'WUNDER_REPAIR_OFFLINE'}});
assert.equal((await first.status()).ready,true);
assert.equal(first.requests,before+1);
const interrupted=makeWorker();
interrupted.failAt('noah-0.jpg');
await assert.rejects(interrupted.emit('install'));
assert.equal((await interrupted.status()).ready,false);
assert.ok(interrupted.messages.some(m=>m.type==='WUNDER_OFFLINE_ERROR'));
interrupted.failAt('');
await interrupted.emit('install');await interrupted.emit('activate');
assert.equal((await interrupted.status()).ready,true);
await interrupted.emit('message',{data:{type:'WUNDER_ACTIVATE_UPDATE'}});
assert.ok(interrupted.skipped);
console.log('PASS:',manifestAssets.length,'assets byte-identical offline; 52 stories / 223 scenes; interruption, repair and offline scope tested.');

const flood=vm.runInNewContext(app.slice(app.indexOf('function floodColor('),app.indexOf('function printColorSheet('))+'\nfloodColor');
const mask=new Uint8Array(15); for(let y=0;y<3;y++)mask[y*5+2]=1;
const pixels=new Uint8ClampedArray(15*4).fill(255);
assert.equal(flood(mask,pixels,5,3,0,0,[240,60,30]),6);
assert.equal(pixels[0],240); assert.equal(pixels[3*4],255);
assert.equal(flood(mask,pixels,5,3,2,1,[1,2,3]),0);
assert.equal(flood(mask,pixels,5,3,1,1,[50,100,150]),6);
assert.deepEqual(Array.from(pixels.slice(0,4)),[50,100,150,255]);
assert.ok(app.includes('printColorSheet(src,item.name)'));
assert.ok(app.includes('printColorSheet(highRes(),item.name)'));
const css=await fs.readFile(path.join(project,'dist/style.css'),'utf8');
assert.ok(css.includes('@page{size:A4 landscape;margin:10mm}'));
console.log('PASS: 52 coloring pages and PDF present, flood fill barrier and recoloring tested, print styles present.');

const calendarCode=app.slice(app.indexOf('const ageNames='),app.indexOf('let journeyContext='));
const ctx=vm.createContext({opts:{journeyAge:4}});
vm.runInContext(calendarCode,ctx);
const years=vm.runInContext('Array.from({length:200},(_,i)=>1900+i).map(y=>({y,schedule:yearSchedule(y)}))',ctx);
for(const {y,schedule} of years){
 const ids=schedule.map(w=>w.id).filter(Boolean);
 assert.equal(ids.length,52);assert.equal(new Set(ids).size,52);
 assert.deepEqual([...ids].sort(),Array.from(rows,x=>x.id).sort());
 assert.ok([52,53].includes(schedule.length));assert.equal(schedule.filter(w=>w.free).length,schedule.length-52);
}
assert.equal(vm.runInContext('localDateKey(easterSunday(2027))',ctx),'2027-03-28');
assert.equal(vm.runInContext('localDateKey(easterSunday(2028))',ctx),'2028-04-16');
assert.equal(vm.runInContext('yearSchedule(2027).find(w=>w.id==="christmas").number',ctx),51);
assert.equal(vm.runInContext('journeyAge(new Date(2027,11,23))',ctx),4);
vm.runInContext('opts={journeyAge:4,journeyStart:"2026-12-23",journeyAuto:true}',ctx);
assert.equal(vm.runInContext('journeyAge(new Date(2027,11,22))',ctx),4);
assert.equal(vm.runInContext('journeyAge(new Date(2027,11,23))',ctx),5);
assert.equal(vm.runInContext('journeyAge(new Date(2040,11,23))',ctx),10);
const notes=vm.runInNewContext(app.slice(app.indexOf('const H='),app.indexOf('function escapeHtml'))+'\nyearDepth');
assert.equal(Object.keys(notes).length,52);
for(const d of Object.values(notes)){assert.equal(d.notes.length,6);assert.ok(d.notes.every(Boolean));assert.ok(d.task&&d.prayer&&d.message)}
console.log('PASS: 200 ISO calendars; 52 unique stories; festival anchors; 312 age notes; annual age progression.');

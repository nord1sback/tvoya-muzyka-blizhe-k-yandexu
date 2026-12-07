import {readFileSync} from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const html=readFileSync('src/index.html','utf8');const ctx=vm.createContext({});vm.runInContext(html.slice(html.indexOf('function typoNear'),html.indexOf('const checkpointKey')),ctx);const run=s=>vm.runInContext(s,ctx);
assert.equal(run(`choose('Avicii — The Nights',[{id:1,albumId:1,title:'The Nights',artists:['Avicii'],durationMs:264170}],176000)`),null);
assert.equal(run(`choose('Avicii — The Nights',[{id:1,albumId:1,title:'The Nights',artists:['Avicii'],durationMs:264170},{id:2,albumId:2,title:'The Nights',artists:['Avicii'],durationMs:177000}],176000).x.id`),2);
assert.equal(run(`choose('Avicii — The Nights',[{id:1,albumId:1,title:'The Nights',artists:['Avicii']}],176000).x.id`),1);
for(const version of ['Live','Remix','Acoustic','Karaoke','Instrumental']){ctx.version=version;assert.equal(run(`choose('Artist — Song',[{id:1,albumId:1,title:'Song',version,artists:['Artist'],durationMs:180000}],180000)`),null)}
const e={classList:{add(){},remove(){},toggle(){}},addEventListener(){},value:'',replaceChildren(){},style:{}};const doc={querySelector(){return Object.create(e)}};const c=vm.createContext({document:doc,console,setTimeout,TextDecoder,Uint8Array,Blob,URL});vm.runInContext(html.match(/<script>([\s\S]*)<\/script>/)[1],c);
let ds=[];let lines=c.extract('<div class="audio"><div class="audio__title">Artist — Song</div><div class="audio__duration">2:56</div></div>','audios1.html',ds);assert.equal(lines[0],'Artist — Song');assert.equal(ds[0],176000);
ds=[];lines=c.extract(JSON.stringify([{artist:'A',title:'B',duration:176},{artist:'A',title:'C',duration_ms:120000},{artist:'A',title:'D'}]),'audio.json',ds);assert.deepEqual(ds,[176000,120000,null]);
console.log('Duration preservation, missing values, safe matching and version conflicts passed.');

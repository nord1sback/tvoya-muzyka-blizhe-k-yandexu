import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=await readFile('src/index.html','utf8');
const js=html.split('<script>').at(-1).split('</script>')[0];
const element=()=>({value:'',textContent:'',disabled:false,classList:{toggle(){},add(){}},replaceChildren(){},append(){},click(){},files:[]});
const elements=new Map();
const document={querySelector(s){if(!elements.has(s))elements.set(s,element());return elements.get(s)},createElement:element,createTextNode:()=>({})};
const ctx=vm.createContext({document,URL,Blob,console,setTimeout,fetch:()=>{throw Error('Network access during import')}});
vm.runInContext(js,ctx);
function extract(input){ctx.input=input;return Array.from(vm.runInContext("extract(input,'audio.html')",ctx));}
assert.deepEqual(extract('<div class="audio__title">Artist &mdash; Song &amp; More</div>'),['Artist — Song & More']);
assert.deepEqual(extract('<div class="audio_row"><span class="artist">Artist</span><span class="title">Song</span></div>'),['Artist — Song']);
assert.deepEqual(extract('<script><div class="audio__title">Evil</div></script><div class="audio__title">Safe &lt;img src=x onerror=alert(1)&gt;</div>'),['Safe <img src=x onerror=alert(1)>']);
assert.deepEqual(extract('<img src="https://attacker.invalid/track"><iframe src="https://attacker.invalid"></iframe><div class="audio__title">Artist — Song</div>'),['Artist — Song']);
assert.ok(!js.includes('parseFromString('));
if(process.env.MUSIC_IMPORT_FIXTURE){const input=await readFile(process.env.MUSIC_IMPORT_FIXTURE,'utf8');const tracks=extract(input);assert.ok(tracks.length>100,`Only ${tracks.length} tracks found in real archive fixture`);console.log(`Real archive fixture: ${tracks.length} tracks extracted locally.`)}
console.log('Untrusted HTML imported as text; entities, nested fields and malicious markup checked.');
// Verify streaming decompression rejects files based on actual output size.
const zipCode=await readFile('src/jszip.min.js','utf8');const mod={exports:{}};new Function('module','exports',zipCode)(mod,mod.exports);const JSZip=mod.exports;
let z=new JSZip();z.file('audio/music.html','x'.repeat(6*1024*1024));const archive=await z.generateAsync({type:'uint8array',compression:'DEFLATE'});const loaded=await JSZip.loadAsync(archive);ctx.entry=loaded.file('audio/music.html');
await assert.rejects(vm.runInContext('readZipEntryBounded(entry,5*1024*1024)',ctx),/слишком большие/);
if(process.env.MUSIC_REAL_ARCHIVE){const real=await JSZip.loadAsync(await readFile(process.env.MUSIC_REAL_ARCHIVE));const files=Object.values(real.files).filter(x=>!x.dir&&/(?:^|\/)audio\/audio-albums\/-1\/audios\d+\.html$/i.test(x.name));let total=0,count=0;for(const file of files){ctx.entry=file;const bytes=await vm.runInContext('readZipEntryBounded(entry,5*1024*1024)',ctx);total+=bytes.length;const text=new TextDecoder('windows-1251').decode(bytes);count+=extract(text).length}assert.ok(count>100);assert.ok(total<30*1024*1024);console.log(`Real ZIP import: ${files.length} files, ${count} tracks (all data stayed local).`)}
console.log('Archive decompression limit enforced on actual output.');

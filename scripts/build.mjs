import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
const html=await readFile('src/index.html','utf8');
const zip=await readFile('src/jszip.min.js','utf8');
const worker=await readFile('worker/index.js','utf8');
await rm('dist',{recursive:true,force:true});
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',`const PAGE=${JSON.stringify(html)};\nconst JSZIP=${JSON.stringify(zip)};\n`+worker);

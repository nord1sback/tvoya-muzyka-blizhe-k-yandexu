import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import assert from 'node:assert/strict';
function matcher(html){
  const code=html.slice(html.indexOf('function typoNear'),html.indexOf('const checkpointKey'));
  // Only evaluate pure matching functions; no DOM, credentials or network.
  const end=code.indexOf('function chooseUncertain');
  const context=vm.createContext({});
  vm.runInContext(code,context);
  return (line,track)=>{context.line=line;context.track=track;return vm.runInContext('choose(line,[track]) ? 2 : chooseUncertain(line,[track]) ? 1 : 0',context)};
}
const current=matcher(await readFile('src/index.html','utf8'));
const baseline=matcher(execFileSync('git',['show','3375bcc:src/index.html'],{encoding:'utf8'}));
const cases=[
 ['Ария — Свет былой любви.mp3','Ария','Свет былой любви','',true],
 ['Kiss — God of thunder [Brutal Legend OST]','Kiss','God Of Thunder','',true],
 ['Black Sabbath — Children Of The Grave [Brutal Legend OST]','Black Sabbath','Children Of The Grave','Remastered 2009',true],
 ['Angel Witch — Angel Witch Brutal Legend OST','Angel Witch','Angel Witch','',true],
 ['Artist — Song лучшая клубная музыка только у нас заходи → vk.com/group','Artist','Song','',true],
 ['Artist — Song','Wrong','Song','',false],
 ['Artist — Song','Artist','Song','Live',false],
 ['Artist — Song','Artist','Song','Remix',false],
 ['Artist — Song','Artist','Song','Karaoke',false],
 ['Artist — Song','Artist','Song','Originally Performed By Artist',false],
 ['Artist — Song','Artist Tribute Band','Song','',false],
 ['Artist — Song (Remastered 2009)','Artist','Song','Remastered 2025',false],
 ['Shakira — Rabiosa (ft. Pitbull)','Shakira','Rabiosa','',false],
 ['Judas Priest — Battle Hymn/One Shot At Glory(OST Brutal Legend)','Judas Priest','One Shot At Glory','',false],
 ['Artist — Song (Live)','Artist','Song','',false],
 ['Artist — Song','Artist','Song','',true],
];
for(const [label,run] of [['before',baseline],['after',current]]){
 let correct=0,wrong=0,review=0,missing=0;
 for(const [line,artist,title,version,expected] of cases){const chosen=run(line,{id:1,albumId:2,artists:[artist],title,version,available:true});if(chosen===2){if(expected)correct++;else wrong++}else if(chosen===1)review++;else missing++;if(label==='after')assert.equal(chosen===2,expected,line+' / '+version)}
 console.log(JSON.stringify({fixture:'synthetic labeled candidates, not live catalog',label,total:cases.length,correctAutomatic:correct,incorrectAutomatic:wrong,needsReview:review,noMatch:missing}));
}

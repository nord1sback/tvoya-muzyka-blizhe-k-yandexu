import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync('src/index.html','utf8');const ctx=vm.createContext({});vm.runInContext(html.slice(html.indexOf('function typoNear'),html.indexOf('const checkpointKey')),ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run(`cleanQuery('Artist — Song (Game Soundtrack)подписывайся vk.com/x')`),'Artist — Song');
assert.equal(run(`cleanQuery('Artist Song (Theme) -> spam')`),'Artist Song');
assert.equal(run(`cleanQuery('Song.FLAC')`),'Song');
assert.equal(run(`choose('Shakira — Rabiosa (ft. Pitbull)',[{id:1,albumId:1,title:'Rabiosa',artists:['Pitbull','Shakira']}]) !== null`),true);
assert.equal(run(`rankMatches('Artist — Song',[{id:1,albumId:1,title:'Song',version:'Ringtone',artists:['Artist']},{id:2,albumId:2,title:'Song (Radio Edit)',artists:['Artist']}])[0].x.id`),2);
assert.equal(run(`choose('Artist — Song',[{id:1,albumId:1,title:'Song',version:'Ringtone',artists:['Artist']}])`),null);
console.log('Additional mocked normalization, collaboration and version-order checks passed.');
const track=(title,artists)=>[{id:1,albumId:1,title,artists,available:true}];
ctx.track=track;
for(const [line,title,artists] of [
 ['А4 — Песня про осень','Песня про осень',['A4']],
 ['Тату — Нас Не Догонят','Нас не догонят',['t.A.T.u.']],
 ['55Х55 — Супермегахит','СУПЕРМЕГАХИТ',['55x55','Куплинов']],
 ['Кино — Группа крови','Группа крови',['Kino']],
 ['Би-2 — Полковнику никто не пишет','Полковнику никто не пишет',['Bi-2']],
 ['Сплин — Выхода нет','Выхода нет',['Splean']],
 ['Земфира — Искала','Искала',['Zemfira']],
 ['Иван Петров — Песня','Песня',['Ivan Petrov']],
]) {ctx.line=line;ctx.candidates=track(title,artists);assert.ok(run('choose(line,candidates)'),line)}
assert.deepEqual(JSON.parse(JSON.stringify(run(`splitTrack('[muzmo.ru] DJ Boor and X-Killer - А мне так хочется — DJ Boor and X-Killer - А мне так хочется [muzmo.ru]')`))),{artist:'DJ Boor and X-Killer',title:'А мне так хочется'});
assert.deepEqual(JSON.parse(JSON.stringify(run(`splitTrack('DFM ДИСКАЧ 90 — Scooter - How Much Is The Fish')`))),{artist:'Scooter',title:'How Much Is The Fish'});
assert.equal(run(`choose('Radio Tapok — Воины стали',[{id:1,albumId:1,title:'Steel Commanders',artists:['RADIO TAPOK']}])`),null);
assert.equal(run(`choose('А4 — Песня про осень',[{id:1,albumId:1,title:'Песня про осень',artists:['A5']}])`),null);
for (const tag of ['[muzmo.ru]','(zaycev.net)','{mp3xa.net}','[drivemusic.ru]','[sefon.pro]']) {ctx.tag=tag;assert.equal(run(`stripSiteTags(tag + ' Artist — Song')`),'Artist — Song')}
console.log('Mixed scripts, aliases, tags, duplicates and false-positive regressions passed.');
assert.ok(run(`choose('Kabát — Joy',[{id:1,albumId:1,title:'Joy',artists:['Kabat']}])`));
assert.ok(run(`choose('Наутилус Помпилиус — Хлоп-хлоп',[{id:1,albumId:1,title:'Хлоп-хлоп',artists:['Nautilus Pompilius']}])`));
assert.ok(run(`chooseUncertain('Нагано — Пойду водки найду',[{id:1,albumId:1,title:'Водка',artists:['Ноггано','QП']}])`));
assert.equal(run(`choose('Нагано — Пойду водки найду',[{id:1,albumId:1,title:'Водка',artists:['Ноггано','QП']}])`),null);
assert.ok(run(`chooseUncertain('Буйнов — Петро',[{id:1,albumId:1,title:'Петро в метро',artists:['Александр Буйнов']}]).surnameSuggestion`));
assert.ok(run(`choose('Буйнов — Петро',[{id:1,albumId:1,title:'Петро',artists:['Александр Буйнов']}])`));
assert.equal(run(`choose('Буйнов — Петро',[{id:1,albumId:1,title:'Петро',artists:['Буйновский']}])`),null);
assert.ok(run(`choose("Пираты Карибского моря — OST - He's A Pirate",[{id:1,albumId:1,title:"He's A Pirate",albumTitle:'Пираты Карибского моря',artists:['Hans Zimmer']}])`));
assert.equal(run(`choose("Пираты Карибского моря — OST - He's A Pirate",[{id:1,albumId:1,title:"He's A Pirate",albumTitle:'Other film',artists:['Other']}])`),null);
assert.ok(run(`searchQueries("Пираты Карибского моря — OST - He's A Pirate")[0].includes("He's A Pirate Пираты Карибского моря")`));
assert.ok(run(`choose('Кипелов — Штиль',[{id:1,albumId:1,title:'Штиль',artists:['Ария']}])`));
assert.equal(run(`choose('Кипелов — Другая песня',[{id:1,albumId:1,title:'Другая песня',artists:['Ария']}])`),null);
console.log('Diacritics, aliases, surnames and soundtrack regressions passed.');

import {readFileSync} from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const file=process.argv[2]||'src/index.html';const html=readFileSync(file,'utf8'),ctx=vm.createContext({});vm.runInContext(html.slice(html.indexOf('function typoNear'),html.indexOf('let searchRun=')),ctx);
const t=(id,artist,title,version='',durationMs=180000)=>({id,albumId:id,artists:[artist],title,version,durationMs,available:true});
// Metadata modeled on the user's screenshots; candidate IDs/durations are test data.
const cases=[
 {name:'lyrics instead of title',line:'Владимир Высоцкий — Если Друг Оказался Вдруг',items:[t(1,'Владимир Высоцкий','Песня о друге')],good:1},
 {name:'lyrics wrong artist',line:'Владимир Высоцкий — Если Друг Оказался Вдруг',items:[t(2,'Другой исполнитель','Песня о друге')],good:null},
 {name:'same song reissues',line:'Ария — Вендетта',duration:180000,items:[t(3,'Ария','Вендетта','',196000),t(4,'Ария','Вендетта','Remastered',182000)],good:4},
 {name:'exact title slightly different duration',line:'Ария — Вендетта',duration:180000,items:[t(5,'Ария','Вендетта','',196000)],good:5},
 {name:'duration too different',line:'Ария — Вендетта',duration:180000,items:[t(6,'Ария','Вендетта','',220000)],good:null},
 {name:'remix original',line:'5FIESTA FAMILY — Вместе мы (Tony Jus and Nick Rise Remix)',items:[t(7,'5sta Family','Вместе мы')],good:null},
 {name:'original remix',line:'5sta Family — Вместе мы',items:[t(8,'5sta Family','Вместе мы','Remix')],good:null},
 {name:'original live',line:'Ария — Вендетта',items:[t(9,'Ария','Вендетта','Live')],good:null},
 {name:'original karaoke',line:'Ария — Вендетта',items:[t(10,'Ария','Вендетта','Karaoke')],good:null},
 {name:'group solo without duration',line:'Вячеслав Бутусов — Люди на холме (OST Брат 2)',items:[t(11,'Nautilus Pompilius','Люди на холме')],good:null},
 {name:'group solo with close duration',line:'Вячеслав Бутусов — Люди на холме (OST Брат 2)',duration:180000,items:[t(12,'Nautilus Pompilius','Люди на холме')],good:12},
 {name:'group solo different song',line:'Вячеслав Бутусов — Люди на холме',duration:180000,items:[t(13,'Nautilus Pompilius','Люди')],good:null},
 {name:'initial and spelling',line:'В.Цой — Восмикласница',items:[t(14,'Виктор Цой','Восьмиклассница')],good:14},
 {name:'initial mismatch',line:'А.Цой — Восмикласница',items:[t(15,'Виктор Цой','Восьмиклассница')],good:null},
 {name:'title number',line:'Капитан Кенгуру — 10. Мой город',items:[t(16,'Капитан Кенгуру','Мой город')],good:16},
 {name:'different title',line:'Капитан Кенгуру — 10. Мой город',items:[t(17,'Капитан Кенгуру','Наш город')],good:null},
 {name:'similar artist different song',line:'Bon Jove — Its My Live',items:[t(18,'Bon Jovi','Different Song')],good:null},
 {name:'unavailable',line:'Ария — Вендетта',items:[{...t(19,'Ария','Вендетта'),available:false}],good:null},
];let correct=0,falseAuto=0,review=0,notFound=0;for(const c of cases){ctx.line=c.line;ctx.items=c.items;ctx.dur=c.duration||null;const result=vm.runInContext('choose(line,items,dur)',ctx);if(result){if(result.x.id===c.good)correct++;else falseAuto++}else if(vm.runInContext('!!chooseUncertain(line,items,dur)',ctx))review++;else notFound++;if(!process.argv[2])assert.equal(result?.x.id??null,c.good,c.name)}
console.log(JSON.stringify({fixture:'screen-derived and synthetic candidates; not live catalog',count:cases.length,correctAutomatic:correct,incorrectAutomatic:falseAuto,review,notFound}));

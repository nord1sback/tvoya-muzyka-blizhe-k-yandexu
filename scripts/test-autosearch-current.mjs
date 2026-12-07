import {readFileSync} from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const html=readFileSync('src/index.html','utf8'), c=vm.createContext({});vm.runInContext(html.slice(html.indexOf('function typoNear'),html.indexOf('let searchRun=')),c);const run=s=>vm.runInContext(s,c);
const candidate=(artist,title,extra='')=>`[{id:1,albumId:1,artists:['${artist}'],title:'${title}'${extra}}]`;
assert.ok(run(`choose('В.Цой — Восмикласница',${candidate('Виктор Цой','Восьмиклассница')})`));
assert.equal(run(`choose('А.Цой — Восмикласница',${candidate('Виктор Цой','Восьмиклассница')})`),null);
assert.equal(run(`choose('В.Цой — Восмикласница',${candidate('Виктор Цой','Восьмиклассница (Live)')})`),null);
assert.equal(run(`choose('В.Цой — Восмикласница',${candidate('Виктор Цой','Восьмиклассница',',durationMs:200000')},150000)`),null);
assert.ok(run(`searchQueries('Капитан Кенгуру — 10. Мой город').includes('Капитан Кенгуру Мой город')`));
console.log('Initials, title spelling, versions and duration passed.');

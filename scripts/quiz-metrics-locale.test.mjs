import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('quiz results keep probabilities and clearly label them in each locale',()=>{
 const common=read('app.js'),ru=read('ru-quiz.js');
 assert.match(common,/isJa \? 'ファンタジー突入率' : 'Fantasyland'/);
 assert.match(common,/isJa \? 'ファウル率' : 'Foul'/);
 for(const source of [common,ru]){
  assert.match(source,/opt\.fl\.toFixed\(1\)/);
  assert.match(source,/opt\.foul\.toFixed\(1\)/);
 }
 assert.match(ru,/ФЛ \$\{opt\.fl/);
 assert.match(ru,/Фол \$\{opt\.foul/);
});

test('the joker-queen prompt does not promise Fantasyland or call the riskiest option safe', () => {
 const spot = source => source.split("id: 'pro-d3-s2-11'")[1].split('method')[0];
 const common = spot(read('app.js')), ru = spot(read('ru-quiz.js'));
 assert.match(common, /トップにジョーカー、引き札に Q♣。トップに置く？ 捨てる？/);
 assert.match(common, /A joker on top\. Place Q♣ or discard it\?/);
 assert.match(common, /nameEn: 'Place Q♣ in the middle'/);
 assert.match(ru, /Наверху джокер\. Положить туда Q♣ или сбросить\?/);
 for (const source of [common,ru]) {
  assert.doesNotMatch(source, /確定|安泰|lock QQ|for safety|фиксировать|закрепив|надёжные/i);
  assert.match(source, /bestIdx: 1,/);
  assert.match(source, /fl: 66\.7,\s*foul: 4\.5,/);
  assert.match(source, /fl: 58\.7,\s*foul: 2\.8,/);
  assert.match(source, /fl: 45\.3,\s*foul: 8\.6,/);
 }
});

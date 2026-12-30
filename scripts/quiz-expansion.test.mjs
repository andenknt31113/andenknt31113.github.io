import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../'+f, import.meta.url),'utf8');
const files = ['quiz-link.js','quiz-expansion-data.js','quiz-expansion.js'];
const { link, url, start, spots, data, provenance } = vm.runInNewContext(files.map(read).join('\n')+'\n({link:ofcQuizLink,url:ofcQuizPageUrl,start:ofcQuizStart,spots:ofcExpandedQuizzes,data:OFC_QUIZ_ENGINE,provenance:OFC_QUIZ_PROVENANCE})',{ URL, URLSearchParams });
const plain = x => JSON.parse(JSON.stringify(x));
test('WASM fixture table keeps the classic/progressive reversal and exact 3-Way settlement separate from EV', () => {
  const [classic, progressive, final, opening] = data;
  for (const key of ['street','position','board','opp','draw','discards','players','useJokers']) assert.deepEqual(classic[key],progressive[key]);
  assert.deepEqual(plain([classic.bestIdx,progressive.bestIdx]),[0,1]);
  assert.deepEqual(plain(classic.options.map(x=>x.ev)),[26.46,24.82]);
  assert.deepEqual(plain(progressive.options.map(x=>x.ev)),[25.19,27.82]);
  assert.deepEqual(plain(final.options.map(x=>[x.foul,x.settlement,x.ev])),[[0,42,61.38],[100,-16,-16],[100,-16,-16]]);
  assert.deepEqual(plain(opening.options.map(x=>x.ev)),[15.47,14.37,11.55]);
  assert.equal(provenance.openingSeeds.length,16);
  assert.match(provenance.wasmSha256,/^[a-f0-9]{64}$/);
  assert.equal(Object.keys(provenance.modelSha256).length,8);
});
for (const lang of ['ja','en','ru']) {
  test(lang+' quiz routes preserve deck, street, rules, full board visibility and canonical share', ()=>{
    const dir = lang === 'ja' ? '' : lang+'/';
    const home = read(dir+'index.html');
    assert.ok(home.indexOf('quiz-expansion-data.js') < home.indexOf('quiz-expansion.js'));
    assert.ok(home.indexOf('quiz-expansion.js') < home.indexOf('quiz-link.js'));
    const q = spots(lang);
    assert.equal(q.length,4);
    for (const [i,spot] of q.entries()) {
      const f = data[i];
      const calc = new URL(link('https://app.ofcoptimizer.com/',spot,lang)).searchParams;
      assert.equal(calc.get('mode'),'flat');
      assert.equal(calc.get('lang'),lang);
      assert.equal(calc.get('s'),String(f.street));
      assert.equal(calc.get('p'),'inf');
      assert.equal(calc.get('pl'),String(f.players));
      assert.equal(calc.get('j'),f.useJokers?'1':'0');
      assert.equal(calc.get('fl'),f.rule);
      assert.equal(calc.get('pos'),f.position);
      assert.equal(calc.get('x'),f.discards.join(','));
      assert.equal(calc.get(f.street === 0 ? 'h' : 'd'),f.draw.join(','));
      assert.equal(calc.has(f.street === 0 ? 'd' : 'h'),false);
      assert.equal(calc.has('ot2'),f.players === 3);
      const cards = [...['t','m','b','ot','om','ob','ot2','om2','ob2','x','h','d'].map(k=>calc.get(k)).join(',').split(',')].filter(Boolean);
      assert.equal(cards.length,new Set(cards).size);
      const share = new URL(url(spot.id,lang));
      assert.equal(share.pathname,'/'+dir);
      assert.equal(share.search,'?spot='+spot.id);
      assert.equal(share.hash,'#quiz');
      assert.equal(q[start(q,share.search)].id,spot.id);
      assert.ok(read(dir+spot.article+'/index.html').includes('href="../?spot='+spot.id+'#quiz"'));
      for (const text of [spot.tab,spot.deck,spot.method,spot.title,spot.explain,...spot.options.flatMap(o=>[o.name,o.move])]) assert.ok(text);
    }
  });
}

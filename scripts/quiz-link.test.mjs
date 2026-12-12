import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const build = vm.runInNewContext(read('quiz-link.js') + '\nofcQuizLink', { URL, URLSearchParams });
// Original public examples, including dead cards from the matching archived deals.
// Drill identifiers alone are unstable across catalogue updates.
const hands = [
  ['3','ip','Ac,Qh','8s,8d,8c,4d','9h,9c,Jd','Ks,6h,2d','7d,7c,5s,5c,2h','Js,Th,8h','9s,Qd,Jh','6d,4h'],
  ['3','oop','JK2,9d','Qd,3s,Jd','6c,2c,5c,9c','Ah,Ks','6d,6s,2d','Th,8h,8d,8c','4d,3h,2s','5h,4s'],
  ['2','ip','JK2','6c,3s','9d,9s,7c,7s','Ah,Qd','4c,4s,3h,2s','Td,Tc,8d','Qc,6d,2h','Qh']
];

for (const lang of ['ja','en','ru']) {
  test(lang + ' reopens all three hands with the correct rules, position and discards', () => {
    const file = lang === 'ru' ? 'ru-quiz.js' : 'app.js';
    const html = read((lang === 'ja' ? '' : lang + '/') + 'index.html');
    assert.ok(html.includes('quiz-link.js?') && html.indexOf('quiz-link.js?') < html.indexOf(file + '?'));
    const quizzes = vm.runInNewContext(read(file).match(/const QUIZZES = (\[[\s\S]*?\n  \]);/)[1]);
    assert.equal(quizzes.length, hands.length);
    quizzes.forEach((quiz, i) => {
      const url = new URL(build('https://app.ofcoptimizer.com/', quiz, lang));
      const [s,pos,t,m,b,ot,om,ob,d,x] = hands[i];
      assert.deepEqual(Object.fromEntries(url.searchParams), {
        s,pos,t,m,b,ot,om,ob,d,x,lang,mode:'flat',j:'1',pl:'2',p:'inf',fl:'ultimate'
      });
      const cards = [t,m,b,ot,om,ob,d,x].join(',').split(',');
      assert.equal(new Set(cards).size, cards.length);
    });
  });
}

test('LP answers match the displayed plays from the 54-card Ultimate solver (2026-12-12)', () => {
  const expected = [
    [[21.85,100,0,5], [37.28,57.9,0,1], [30.28,57.9,0,3]],
    [[-18.15,0,16.2,2], [-17.44,0,16.2,1], [-18.80,0,7.5,4]],
    [[16.07,66.2,5.6,3], [18.01,57.1,3.9,1], [13.74,43.9,8.7,4]]
  ];
  for (const file of ['app.js','ru-quiz.js']) {
    const quizzes = vm.runInNewContext(read(file).match(/const QUIZZES = (\[[\s\S]*?\n  \]);/)[1]);
    quizzes.forEach((quiz, i) => {
      assert.equal(quiz.options[quiz.bestIdx].rank, 1);
      quiz.options.forEach(({ev,fl,foul,rank}, j) => assert.deepEqual([ev,fl,foul,rank], expected[i][j]));
    });
  }
});

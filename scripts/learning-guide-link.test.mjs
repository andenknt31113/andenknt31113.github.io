import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';

test('the 3-way guides open a same-language scoring lab with an example foul', () => {
    const file = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    for (const dir of ['', 'en/', 'ru/']) {
        const guide = file(dir + 'three-player-ofc/index.html');
        const link = guide.match(/href="(\.\.\/scoring-examples\/\?[^"]+#score-lab)"/)?.[1];
        assert.ok(link);
        const dest = new URL(link.replaceAll('&amp;', '&'), 'https://example.test/' + dir + 'three-player-ofc/');
        assert.equal(dest.pathname, '/' + dir + 'scoring-examples/');
        assert.equal(dest.searchParams.get('seats'), '3');
        assert.equal(dest.searchParams.get('a'), '1');
        assert.match(file(dir + 'scoring-examples/index.html'), /id="score-lab"/);
    }
});

test('3-way guides explain that foul settlement applies only against valid opponents', () => {
    const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    for (const [dir, payment, zero, oldSign] of [
        ['', /6点とその相手のロイヤリティ/, /双方がファウルした組は0点/, /-12\s*pt\s*＋/],
        ['en/', /6 points each plus their respective royalties|6 points plus that opponent’s royalties/, /pairing with two fouled boards settles at zero/i, /double foul penalties/],
        ['ru/', /по 6 очков и его роялти|6 очков и его роялти/, /в паре сфолили оба, расчёт по этой паре — 0 очков/i, /−12\s*pt\s*плюс/]
    ]) {
        const html = read(dir + 'three-player-ofc/index.html');
        const docs = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
            .map(([, json]) => JSON.parse(json));
        const faq = docs.find(doc => doc['@type'] === 'FAQPage');
        const foulAnswer = faq.mainEntity[1].acceptedAnswer.text;
        const quick = html.slice(html.indexOf('<h1'), html.indexOf('id="practice-spot-heading"'));
        for (const text of [foulAnswer, quick]) {
            assert.match(text, payment, dir);
            assert.match(text, zero, dir);
        }
        assert.doesNotMatch(html, oldSign, dir);
    }
});

test('beginner entry guidance and FAQ require a valid board, and quiz links do not hard-code inventory', () => {
    const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    for (const [dir, valid, quiz] of [
        ['', /ファウルせずにトップを QQ 以上/, /無料のクイズに挑戦する/],
        ['en/', /QQ or better on top without fouling/i, /Try the free quizzes/],
        ['ru/', /QQ(?:\+| или старше) наверху без фола/, /Решить бесплатные задачи/]
    ]) {
        const html = read(dir + 'beginner-guide/index.html');
        const faq = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
            .map(([, json]) => JSON.parse(json)).find(doc => doc['@type'] === 'FAQPage');
        assert.ok(faq.mainEntity.some(q => valid.test(q.acceptedAnswer.text)), dir);
        const firstMistake = /<div class="flip-card gold">\s*<h3>[^<]+<\/h3>\s*<p>([\s\S]*?)<\/p>/.exec(html);
        assert.ok(firstMistake, dir);
        assert.match(firstMistake[1], valid, dir);
        const article = read(dir + 'joker-on-top/index.html');
        const quizLink = article.match(/href="\.\.\/#quiz">([^<]+)<\/a>/);
        assert.ok(quizLink, dir);
        assert.match(quizLink[1], quiz, dir);
    }
});

test('the dead-cards guides distinguish percentage points and link to the outs tool without changing the odds', () => {
    const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    for (const [dir, unit] of [
        ['', 'パーセントポイント'], ['en/', 'percentage points'], ['ru/', 'процентного пункта']
    ]) {
        const html = read(dir + 'position-and-dead-cards/index.html');
        for (const difference of [12.1, 10.7]) {
            assert.ok(html.includes(difference + ' ' + unit), dir);
            assert.ok(!html.includes(difference + '%'), dir);
        }
        const table = html.match(/<table\b[\s\S]*?<\/table>/)[0];
        const percentages = [...table.matchAll(/>\s*(\d+\.\d+)%\s*</g)].map(([, v]) => v);
        const exact = (n, draws, outs) => {
            let miss = 1;
            for (let i = 0; i < draws; i++) miss *= (n - outs - i) / (n - i);
            return (100 * (1 - miss)).toFixed(1);
        };
        assert.deepEqual(percentages, [9, 7, 5, 4, 3, 2, 1].flatMap(outs =>
            [exact(36, 6, outs), exact(31, 3, outs)]), dir);
        const link = html.indexOf('href="../probabilities-and-odds/#outs-calc"');
        assert.ok(link >= 0 && link < html.indexOf(table), dir);
        assert.match(read(dir + 'probabilities-and-odds/index.html'), /id="outs-calc"/);
    }
});

test('3-way strategy distinguishes gross royalty receipts from pairwise net scoring', () => {
    const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    for (const [dir, title, gross, pairwise, oldClaim] of [
        ['', /ロイヤリティは相手 2 人から受け取る/, /ロイヤリティが 1 点増えれば受取分は 2 点増えますが、清算では相手の有効なロイヤリティを差し引きます/, /行ポイントもスクープ加点も相手ごとに清算する/, /相対的に大きく上がります|ロイヤリティの期待値が最大 2 倍/],
        ['en/', /Royalties Are Collected From Both Opponents/, /One extra royalty point adds two points to your gross receipts, but the net settlement subtracts your opponents’ valid royalties/, /Row points and scoop bonuses are also assessed per opponent/, /twice the weight relative/],
        ['ru/', /Роялти начисляются за обоих соперников/, /Один дополнительный балл роялти даёт два очка до вычета роялти соперников без фола/, /Очки за линии и бонусы за скуп тоже считаются отдельно с каждым соперником/, /вдвое больше относительно/]
    ]) {
        const html = read(dir + 'three-player-ofc/index.html');
        assert.match(html, title, dir);
        assert.match(html, gross, dir);
        assert.match(html, pairwise, dir);
        assert.doesNotMatch(html, oldClaim, dir);
        // A +1 royalty per opponent and +1 extra row point per opponent
        // each double when aggregated over two pairings.
        const settle = (rows, scoop, royalties, opponentRoyalties) =>
            rows + scoop + royalties - opponentRoyalties;
        const both = (rows, scoop, royalties) =>
            [4, 2].reduce((sum, r) => sum + settle(rows, scoop, royalties, r), 0);
        assert.equal(both(1, 0, 8) - both(1, 0, 7), 2);
        assert.equal(both(1, 0, 7) - both(0, 0, 7), 2);
        const worked = html.slice(html.indexOf('A vs. B') >= 0 ? html.indexOf('A vs. B') : html.indexOf('<tbody>'));
        assert.match(worked, /\+38\s*[-−]\s*7\s*[-−]\s*31\s*=\s*0|\+38[^<]{0,20}[-−]7[^<]{0,20}[-−]31/, dir);
    }
});

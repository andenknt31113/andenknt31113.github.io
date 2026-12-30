import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(join(root, path), 'utf8');

test('each scoring guide qualifies non-Classic Fantasyland entry counts', () => {
    for (const locale of ['', 'en/', 'ru/']) {
        const page = read(locale + 'scoring-examples/index.html');
        const lead = page.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1] ?? '';
        assert.match(lead, /Progressive\b.*\bUltimate/s);
        assert.match(lead, /Classic[^.。]{0,90}\b14(?!\d)/u);
    }
});

test('Russian FAQ and foul worked example agree on three scoring components', () => {
    const html = read('ru/scoring-examples/index.html');
    const chunks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const faq = chunks.map(match => JSON.parse(match[1])).find(schema => schema['@type'] === 'FAQPage');
    const royaltyAnswer = faq?.mainEntity.find(question => /роялти за проигранный бокс/.test(question.name))?.acceptedAnswer?.text ?? '';
    assert.match(royaltyAnswer, /Разница роялти.*очкам за боксы.*бонусу за скуп/);
    assert.match(html, /−3 \(боксы\) − 3 \(скуп\) − 27 \(роялти B\) = −33 очка/);
});

function* walkPublic(directory = root) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
        if (entry.name.startsWith('.') || ['assets', 'docs', 'scripts', 'node_modules'].includes(entry.name)) continue;
        const path = join(directory, entry.name);
        if (entry.isDirectory()) yield* walkPublic(path);
        else if (/\.(?:html|js)$/.test(entry.name)) yield path;
    }
}

test('LP source uses ストリート rather than the forbidden literal', () => {
    for (const path of walkPublic()) {
        assert.doesNotMatch(readFileSync(path, 'utf8'), /\u8857/u, path);
    }
});

test('joker rules distinguish automatic downgrade from unavoidable foul in every language', () => {
    const cases = [
        ['', /合法な解釈があれば/, /どの解釈でもファウル/, /どの解釈でもこの順序を満たせない場合はファウル/],
        ['en/', /if one exists/, /still fouls under every interpretation/, /If no interpretation preserves that order, the board fouls/],
        ['ru/', /если такая комбинация существует/, /фол неизбежен при любой трактовке/, /Если ни одна трактовка не сохраняет этот порядок, доска считается сфолившей/],
    ];
    for (const [locale, conditional, unavoidable, faqRule] of cases) {
        const html = read(locale + 'joker-vs-52card/index.html');
        const row = [...html.matchAll(/<li><strong>(.*?)<\/strong>(.*?)<\/li>/gs)]
            .find(match => /自動降格（ファウル回避）|Automatic Legal Downgrade|Автоматическое понижение/.test(match[1]));
        assert.ok(row, locale);
        assert.match(row[0], conditional);
        assert.match(row[0], unavoidable);
        assert.doesNotMatch(row[1], /No Forced Fouls/);
        const faq = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
            .map(match => JSON.parse(match[1])).find(schema => schema['@type'] === 'FAQPage');
        const question = faq.mainEntity.find(q => /ジョーカーが強すぎ|Does a Joker ever|Может ли джокер/.test(q.name));
        assert.match(question.acceptedAnswer.text, faqRule);
    }
});

test('middle royalty explanations state the trips exception to doubling', () => {
    const cases = [
        ['', /ストレート以上[^。]*2 倍/, /スリーカードはミドル(?:だけ|のみ) \+2\s?pt（ボトムは 0\s?pt）/, ['beginner-guide', 'glossary', 'fantasyland-strategy']],
        ['en/', /(?:straights or better, Middle pays|straights or better, Middle royalties pay|Pays double Bottom royalties for straights or better)/i,
            /Trips earn \+2 pts in Middle and 0 in Bottom/, ['beginner-guide', 'glossary', 'fantasyland-strategy']],
        ['ru/', /За стрит и более сильные комбинации в середине начисляют/, /Сет приносит \+2 очка в середине и 0 внизу/, ['beginner-guide']],
    ];
    for (const [locale, doubleRule, tripsRule, pages] of cases) {
        const chart = read(locale + 'hand-rankings/index.html');
        const trips = [...chart.matchAll(/<tr><td[^>]*>7<\/td>[\s\S]*?<\/tr>/g)][0][0];
        assert.match(trips, /\+2(?:&nbsp;pt)?<\/td><td[^>]*>0(?:&nbsp;pt)?<\/td>/);
        for (const page of pages) {
            const html = read(locale + page + '/index.html');
            assert.match(html, doubleRule, locale + page);
            assert.match(html, tripsRule, locale + page);
        }
    }
});

test('outs calculator explains preset known-card counts and the different worked example', () => {
    for (const locale of ['', 'en/', 'ru/']) {
        const calculator = read(locale + 'probabilities-and-odds/index.html');
        const note = calculator.match(/<p id="oc-baseline-note"[^>]*>(.*?)<\/p>/)?.[1] ?? '';
        assert.match(note, /10.*15.*20.*25/);
        assert.match(note, /再現できません|cannot reproduce it|не позволяют её воспроизвести/);
        assert.match(calculator, /value="6\|20"/);
        const example = read(locale + 'position-and-dead-cards/index.html');
        const context = example.match(/<p>[^\n]*<a href="..\/probabilities-and-odds\/#outs-calc">[^\n]*<\/p>/)?.[0] ?? '';
        assert.match(context, /34.*45\.3%.*36.*43\.1%/);
        assert.match(context, /再現はできません|cannot reproduce|воспроизвести.*нельзя/);
    }
});

test('Japanese royalty guide scopes Fantasyland entry and repeat counts to the existing rule variants', () => {
    const html = read('rules-and-royalties/index.html');
    const faq = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map(match => JSON.parse(match[1])).find(schema => schema['@type'] === 'FAQPage');
    const entry = faq.mainEntity.find(q => q.name.includes('ファンタジーランドに入る条件')).acceptedAnswer.text;
    const repeat = faq.mainEntity.find(q => q.name.includes('リファンタジー')).acceptedAnswer.text;
    const section = html.match(/<h2 id="fantasy">[\s\S]*?<\/ul>/)[0];
    const chart = html.match(/<h2 id="top-points">[\s\S]*?<\/table>/)[0];
    for (const text of [entry, section, chart]) {
        assert.match(text, /Progressive と Ultimate/);
        assert.match(text, /Classic は QQ 以上で一律 14 枚/);
    }
    for (const text of [repeat, section]) {
        assert.match(text, /Progressive と Classic が一律 14 枚、Ultimate は直前の枚数を維持/);
    }
    assert.match(entry, /QQ で 14 枚、KK で 15 枚、AA で 16 枚、スリーカード（222〜AAA）で 17 枚/);
    assert.match(section, /QQ=14枚 \/ KK=15枚 \/ AA=16枚 \/ Trips=17枚/);
    const variants = read('ofc-variations/index.html');
    assert.match(variants, /直前の枚数を維持（14〜17 枚）/);
    assert.match(variants, /一律 14 枚へリセット/);
    assert.match(variants, /一律 14 枚（QQ\+ すべて同じ）/);
});

test('outs calculator distinguishes pooled two-out hits from a particular combination', () => {
    const cases = [
        ['', /指定したアウツを 2 枚以上引く確率/, /A と K を 1 枚ずつ引くなど、特定の組み合わせの完成確率ではありません/],
        ['en/', /Hit ≥ 2 of the specified outs/, /not the chance of completing a particular combination/],
        ['ru/', /Поймать ≥ 2 из указанных аутов/, /а не собрать конкретную комбинацию/],
    ];
    for (const [locale, heading, detail] of cases) {
        const html = read(locale + 'probabilities-and-odds/index.html');
        const card = html.match(/<div[^>]*>\s*<span[^>]*>[^<]*<\/span>\s*<strong id="oc-hit2"[^>]*>[^<]*<\/strong>[\s\S]*?<\/div>/)[0];
        assert.match(card, heading);
        assert.match(card, detail);
        assert.match(card, /22\.3%/);
        assert.match(html, /1 - p0 - p1Exact/);
    }
});


test('Japanese endgame checklist distinguishes scoop total from marginal row swings before royalties', () => {
    const ja = read('mid-game-and-endgame/index.html');
    const en = read('en/mid-game-and-endgame/index.html');
    const row = ja.match(/<li><strong>② ファウルせずにロイヤリティ差＋行勝敗を足し算：[\s\S]*?<\/li>/)[0];
    assert.match(row, /ロイヤリティを除くと/);
    assert.match(row, /−6 → −1 pt（5 pt 改善）/);
    assert.match(row, /−6 → −2 pt（4 pt 改善）/);
    assert.match(row, /\+1 → \+6 pt（5 pt 改善）/);
    assert.doesNotMatch(row, /6 pt 差/);
    assert.match(en, /5 pts[^<]*<\/strong> \(-6 → -1; or 4 pts on a tie, -6 → -2\)/);
    assert.match(en, /\+5 pts[^<]*<\/strong> \(\+1 → \+6\)/);
});


test('position advice conditions foul payout on the opponent actually fouling', () => {
    const cases = [
        ['', /自分が正常な盤面を完成させ、相手が実際にファウルした場合は \+6pt＋自分のロイヤリティ全額/, /両者とも正常なら行勝敗・スクープ・ロイヤリティ差で清算するため、負ける場合もあります/],
        ['en/', /If your board is valid and your opponent actually fouls, you earn \+6 pts plus your full royalties/, /If both boards are valid, normal row, scoop and royalty-difference scoring applies, so you can still lose/],
        ['ru/', /Если ваша доска без фола, а оппонент действительно сфолил, вы получаете \+6 pt и все ваши роялти/, /Если обе доски без фола, очки за линии, скуп и разницу роялти считают как обычно, поэтому вы всё равно можете проиграть/],
    ];
    for (const [locale, condition, validSettlement] of cases) {
        const html = read(locale + 'position-and-dead-cards/index.html');
        const advice = [...html.matchAll(/<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)]
            .find(match => /OOP/.test(match[0]));
        assert.ok(advice, locale);
        assert.match(advice[1], condition);
        assert.match(advice[1], validSettlement);
    }
});


test('simultaneous Fantasyland places thirteen dealt cards and discards the rest', () => {
    const ja = read('three-player-ofc/index.html');
    const en = read('en/three-player-ofc/index.html');
    const jaTwo = ja.match(/<li><strong>FL 同時突入時の順番：[\s\S]*?<\/li>/)[0];
    const jaThree = ja.match(/<li><strong>3 人全員 FL の場合：[\s\S]*?<\/li>/)[0];
    const enBoth = en.match(/<li><strong>Simultaneous Fantasyland:[\s\S]*?<\/li>/)[0];
    assert.match(jaTwo, /配られた 14〜17 枚から 13 枚を選んで同時に伏せてセットし、残りを捨てます/);
    assert.match(jaTwo, /通常局のプレイヤーが完了してから一斉にオープン/);
    assert.match(jaThree, /14〜17 枚から 13 枚を伏せてセットし、残りを捨てて一斉公開・総当たり清算/);
    assert.match(enBoth, /each selects 13 cards from their dealt 14–17, sets them face down and discards the rest/);
    assert.match(enBoth, /reveal simultaneously once the regular player finishes Street 4/);
    assert.match(enBoth, /all 3 select and set 13 cards face down, discard the rest and reveal together/);
    assert.match(read('glossary/index.html'), /14〜17 枚のカードを一括配布され、裏向きで 13 枚を一気に配置/);
});


test('beginner repeat advice requires a non-fouled completed board', () => {
    const cases = [
        ['', /ミス ⑤/, /ファウルせずにトップにスリーカード（222\+）またはボトムにフォーカード以上を作ると次局も FL が継続/],
        ['en/', /Mistake #5/, /Top Trips \(222\+\) or Bottom Quads\+ on a valid, non-fouled board keeps you in Fantasyland/],
        ['ru/', /Ошибка №5/, /Сет наверху \(222\+\) или Каре\+ внизу.*если итоговая доска без фола/],
    ];
    for (const [locale, heading, condition] of cases) {
        const html = read(locale + 'beginner-guide/index.html');
        const box = [...html.matchAll(/<div class="methodology-box"[^>]*>([\s\S]*?)<\/div>/g)].find(match => heading.test(match[1]));
        assert.ok(box, locale);
        assert.match(box[1], condition);
    }
});


test('quick odds chart counts unseen Jokers only when they complete the target and are not already counted', () => {
    const ja = read('probabilities-and-odds/index.html');
    const en = read('en/probabilities-and-odds/index.html');
    const jaNote = [...ja.matchAll(/<p class="table-note">([\s\S]*?)<\/p>/g)].find(match => match[1].includes('S1 前 44 枚'));
    const enNote = [...en.matchAll(/<p class="table-note">([\s\S]*?)<\/p>/g)].find(match => match[1].includes('44 (S1)'));
    assert.ok(jaNote);
    assert.ok(enNote);
    assert.match(jaNote[1], /狙う役を完成させられ、すでにアウツに数えていない場合に限って/);
    assert.match(jaNote[1], /2 枚アウツ＋条件を満たす未公開 JK2 枚＝実質 4 枚アウツ → S4 では 37\.1%/);
    assert.match(enNote[1], /only if it can complete your target hand legally and has not already been counted/);
});


test('three-player visible-card advice separates regular exposed rows from hidden cards', () => {
    const cases = [
        ['', /相手 2 人が通常局なら/, /最大 26 枚まで表向き/, /相手の捨て札や未配布のカードは見えず/, /FL 中の相手の盤面も公開まで伏せられています/],
        ['en/', /both opponents play regular hands/, /up to 26 of their placed cards are face up/, /discards and undealt cards remain hidden/, /Fantasyland boards stay face down until revealed/],
        ['ru/', /оба соперника играют обычную раздачу/, /на их досках открыто до 26 карт/, /Сбросы соперников и неразданные карты остаются скрытыми/, /доски в Фантазии закрыты до вскрытия/],
    ];
    for (const [locale, regular, exposed, hidden, fantasy] of cases) {
        const html = read(locale + 'three-player-ofc/index.html');
        const advice = [...html.matchAll(/<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].find(match => regular.test(match[1]));
        assert.ok(advice, locale);
        assert.match(advice[1], exposed);
        assert.match(advice[1], hidden);
        assert.match(advice[1], fantasy);
    }
});

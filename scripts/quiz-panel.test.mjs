import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';

for (const script of ['app.js','ru-quiz.js']) {
    test(script + ' connects every quiz tab to the labeled question panel', () => {
        const source=readFileSync(new URL('../'+script,import.meta.url),'utf8');
        assert.match(source, /id: `quiz-tab-\$\{item\.id\}`,\s*'aria-controls': 'quiz-panel'/);
        assert.match(source, /id: 'quiz-panel',\s*role: 'tabpanel',\s*'aria-labelledby': `quiz-tab-\$\{q\.id\}`/);
        assert.match(source, /root\.replaceChildren\(headerBar, panel\)/);
    });
}

test('quiz reveals the verdict beneath the sticky header only when it is clipped', async () => {
    const { runInNewContext } = await import('node:vm');
    for (const [top, bottom, displacement] of [[220, 280, null], [689, 765, 546], [101, 155, -42]]) {
        const actions = [];
        const result = {
            focus: ({ preventScroll }) => actions.push(['focus', preventScroll]),
            querySelector: () => ({ getBoundingClientRect: () => ({ top, bottom }) })
        };
        const document = { querySelector: () => ({ getBoundingClientRect: () => ({ bottom: 131 }) }) };
        const window = { innerHeight: 667, scrollBy: ({ top, behavior }) => actions.push([behavior, top]) };
        const source = readFileSync(new URL('../quiz-link.js', import.meta.url), 'utf8');
        runInNewContext(source + '\nofcQuizRevealResult(result)', { document, window, result });
        assert.deepEqual(actions, displacement === null ? [['focus', true]] : [['focus', true], ['instant', displacement]]);
    }
});

test('every home quiz keeps a same-language learning link before scripts render', () => {
    for (const [prefix, language] of [['', 'ja'], ['en/', 'en'], ['ru/', 'ru']]) {
        const home = readFileSync(new URL('../' + prefix + 'index.html', import.meta.url), 'utf8');
        const markup = home.match(/<div class="panel" id="quiz-root">([\s\S]*?)<\/div>/)?.[1];
        assert.match(markup ?? '', /<p>\s*[^<]+<a class="gold" href="beginner-guide\/">[^<]+<\/a>[.。]?\s*<\/p>/);
        const guide = readFileSync(new URL('../' + prefix + 'beginner-guide/index.html', import.meta.url), 'utf8');
        assert.ok(guide.includes('<html lang="' + language + '"'));
    }
});

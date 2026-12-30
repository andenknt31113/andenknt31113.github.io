import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const langs = ['', 'en/', 'ru/'];
const lp = 'https://ofcoptimizer.com/';
const app = 'https://app.ofcoptimizer.com/';
const page = (name) => readFileSync(new URL('../' + name + 'index.html', import.meta.url), 'utf8');

function calculator(name, prefix) {
  const html = page(name);
  const fields = {};
  for (const m of html.matchAll(/<select\b([^>]+)>([\s\S]*?)<\/select>|<input\b([^>]+)>/g)) {
    const [, select, options, input] = m;
    const attrs = select ?? input;
    const id = attrs.match(/\bid="([^"]+)"/)?.[1];
    if (!id?.startsWith(prefix)) continue;
    fields[id] = {
      value: select ? options.match(/<option value="([^"]+)" selected>/)?.[1] :
        attrs.match(/\bvalue="([^"]+)"/)?.[1],
      min: attrs.match(/\b(?:data-)?min="([^"]+)"/)?.[1],
      max: attrs.match(/\b(?:data-)?max="([^"]+)"/)?.[1],
      events: {},
      attrs: {},
      addEventListener(key, fn) { this.events[key] = fn; },
      setAttribute(key, value) { this.attrs[key] = value; },
      getAttribute(key) { return attrs.match(new RegExp('(?:^| )' + key + '="([^"]+)"'))?.[1] ?? null; }
    };
  }
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) {
    if (id.startsWith(prefix) && !(id in fields)) fields[id] = {};
  }
  const found = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m => m[1].includes(prefix));
  vm.runInNewContext(found[1], { document: { getElementById: id => fields[id] } });
  return fields;
}

test('Russian guide links open the five localized destination articles and existing anchors', () => {
  const pairs = [
    ['stack-size-strategy', 'bankroll-and-variance', 'bankroll-calc'],
    ['position-and-dead-cards', 'probabilities-and-odds', 'outs-calc'],
    ['how-to-use-ofc-solver', 'beginner-guide'],
    ['rules-and-royalties', 'hand-rankings'],
    ['joker-vs-52card', 'ofc-variations']
  ];
  for (const [from, to, frag] of pairs) {
    const html = page(`ru/${from}/`);
    const expected = `/ru/${to}/${frag ? '#' + frag : ''}`;
    const actual = [...html.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/g)]
      .flatMap(([prose]) => [...prose.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)])
      .map(([, href]) => new URL(href, lp + 'ru/' + from + '/').href);
    assert.ok(actual.includes(new URL(expected, lp).href), `${from} -> ${expected}`);
    const dest = page('ru/' + to + '/');
    assert.match(dest, /<html lang="ru"/);
    if (frag) assert.ok(dest.includes('id="' + frag + '"'));
  }
});

test('the localized hero solver CTA selects the board solver without losing the locale', () => {
  for (const lang of langs) {
    const hero = page(lang).match(/<section class="hero">([\s\S]*?)<\/section>/)[1];
    const urls = [...hero.matchAll(/<a\s+class="btn btn-gold"\s+href="([^"]+)"/g)]
      .map(([, href]) => new URL(href.replaceAll('&amp;', '&')));
    assert.equal(urls.length, 1);
    assert.equal(urls[0].origin + '/', app);
    assert.deepEqual(Object.fromEntries(urls[0].searchParams),
      { mode: 'flat', lang: lang.slice(0, -1) || 'ja' });
    assert.match(hero, /https:\/\/apps\.apple\.com\/app\/id6757732173/);
  }
});

for (const lang of langs) {
  test(`outs calculator (${lang || 'ja'}): real counts, incompatible and incomplete inputs, recovery`, () => {
    const f = calculator(lang + 'probabilities-and-odds/', 'oc-');
    const [street, deck, outs, extra, first, second, miss, error] =
      ['street', 'deck', 'outs', 'extra', 'hit1', 'hit2', 'miss', 'error'].map(k => f['oc-' + k]);
    assert.deepEqual([first.textContent, second.textContent, miss.textContent], ['66.7%', '22.3%', '33.3%']);
    outs.value = '1';
    street.value = '3|25'; street.events.change();
    deck.value = '52'; deck.events.change();
    extra.value = '20'; extra.events.input();
    assert.deepEqual([first.textContent, second.textContent, miss.textContent], ['42.9%', '0.0%', '57.1%']);
    for (const val of ['8', '', '1.5', '-1', '21']) {
      outs.value = val; outs.events.input();
      assert.equal(outs.attrs['aria-invalid'], 'true');
      assert.equal(error.hidden, false);
      assert.match(error.textContent, /7/);
      assert.deepEqual([first.textContent, second.textContent, miss.textContent], ['—', '—', '—']);
    }
    outs.value = '0'; outs.events.input();
    assert.equal(outs.min, '0');
    assert.equal(error.hidden, true);
    assert.deepEqual([first.textContent, second.textContent, miss.textContent], ['0.0%', '0.0%', '100.0%']);
    outs.value = '7'; outs.events.input();
    assert.deepEqual([first.textContent, second.textContent, miss.textContent], ['100.0%', '100.0%', '0.0%']);
    assert.equal(outs.attrs['aria-invalid'], 'false');
    assert.equal(error.hidden, true);
    extra.value = '21'; extra.events.input();
    assert.equal(extra.attrs['aria-invalid'], 'true');
    assert.match(error.textContent, /20/);
    assert.equal(first.textContent, '—');
  });

  test(`bankroll calculator (${lang || 'ja'}): invalid prices never show a substituted estimate`, () => {
    const f = calculator(lang + 'bankroll-and-variance/', 'bk-');
    const unit = f['bk-unit'], err = f['bk-error'];
    const points = f['bk-buyin'], money = f['bk-buyin-val'];
    assert.equal(points.textContent, '100 pt');
    assert.notEqual(money.textContent, '—');
    for (const val of ['', '0', '-1', String(Number(unit.min) / 10), String(Number(unit.max) + 1)]) {
      unit.value = val; unit.events.input();
      assert.equal(unit.attrs['aria-invalid'], 'true');
      assert.equal(err.hidden, false);
      assert.equal(points.textContent, '100 pt');
      for (const k of ['buyin', 'swing', 'stop', 'roll']) assert.equal(f['bk-' + k + '-val'].textContent, '—');
    }
    unit.value = lang ? '0.1' : '1'; unit.events.input();
    assert.equal(err.hidden, true);
    assert.equal(unit.attrs['aria-invalid'], 'false');
    assert.equal(money.textContent, lang ? '$10' : '目安 100');
    f['bk-players'].value = '3'; f['bk-players'].events.change();
    assert.equal(points.textContent, '150 pt');
    assert.equal(money.textContent, lang ? '$15' : '目安 150');
  });
}

test('each calculator exposes a local permalink and an applicable app mode', () => {
  const targets = [
    ['probabilities-and-odds', 'outs-calc', 'flat'],
    ['bankroll-and-variance', 'bankroll-calc', 'score'],
    ['rules-and-royalties', 'mini-royalty-calc', 'score']
  ];
  for (const lang of langs) {
    for (const [slug, anchor, mode] of targets) {
      const html = page(lang + slug + '/');
      const section = html.split('id="' + anchor + '"')[1].split('<script>')[0];
      assert.match(section, /class="guide-calculator-fields"/);
      assert.ok(section.includes('href="#' + anchor + '"'), anchor);
      const links = [...section.matchAll(/href="(https:\/\/app\.ofcoptimizer\.com\/[^"]+)"/g)]
        .map(([, href]) => new URL(href.replaceAll('&amp;', '&')));
      assert.ok(links.some(url => url.searchParams.get('mode') === mode &&
        (url.searchParams.get('lang') ?? 'ja') === (lang.slice(0, -1) || 'ja')), slug + ' ' + lang);
    }
  }
});

test('royalty calculator clarifies its limits and links to same-language full settlement', () => {
  for (const lang of langs) {
    const html = page(lang + 'rules-and-royalties/');
    const section = html.split('id="mini-royalty-calc"')[1].split('<script>')[0];
    assert.match(section, /aria-describedby="rc-scope"/);
    assert.match(section, /<p id="rc-scope">/);
    assert.match(section, /href="\.\.\/scoring-examples\/#score-lab"/);
  }
});

test('royalty calculator announces conditional results and explains the app handoff in all locales', () => {
  const text = [
    ['ファウルしていない場合', '役の選択はアプリに引き継がれません'],
    ['if the board is valid', 'Your hand categories are not carried over'],
    ['если нет фола', 'Выбранные комбинации не переносятся']
  ];
  for (const [i, lang] of langs.entries()) {
    const section = page(lang + 'rules-and-royalties/').split('id="mini-royalty-calc"')[1].split('<script>')[0];
    const result = section.match(/role="status"[^>]+>([\s\S]*?)<\/div>/)?.[1];
    assert.ok(result?.includes(text[i][0]));
    assert.ok(result.includes('id="rc-total"') && result.includes('id="rc-fl"'));
    assert.match(section, /role="status" aria-live="polite" aria-atomic="true"/);
    assert.match(section, /href="https:\/\/app\.ofcoptimizer\.com\/\?mode=score[^"]*"[^>]*aria-describedby="rc-app-note"/);
    assert.ok(section.includes('id="rc-app-note"') && section.includes(text[i][1]));
  }
});

test('royalty shortcut links have valid localized destinations and headings clear the mobile header', () => {
  for (const lang of langs) {
    const html = page(lang + 'rules-and-royalties/');
    const nav = html.match(/<nav class="score-jumps" aria-label="[^"]+">([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav);
    assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(m => m[1]), [
      'top-points','lower-points','mini-royalty-calc','settlement'
    ]);
    for (const id of ['top-points','lower-points','settlement']) assert.ok(html.includes('<h2 id="'+id+'"'));
    assert.match(html, /@media \(max-width: 719px\)\s*\{\s*\.article-body :is\(h2, h3\)\[id\]\s*\{ scroll-margin-top: 148px; \}/);
  }
});

test('the three guide indexes link straight to the four localized calculators, outside guide filtering', () => {
  for (const lang of langs) {
    const html = page(lang+'guides/');
    const nav = html.match(/<nav id="guide-tools" aria-labelledby="guide-tools-heading"[^>]*>([\s\S]*?)<\/nav>/);
    assert.ok(nav);
    assert.ok(nav.index < html.indexOf('id="guide-search"'));
    assert.match(nav[1], /<h2 id="guide-tools-heading"[^>]*>[^<>]+<\/h2>/);
    const destinations = [...nav[1].matchAll(/href="\.\.\/([^/"#]+)\/#([^"]+)"/g)].map(([,slug,id]) => [slug,id]);
    assert.deepEqual(destinations, [
      ['probabilities-and-odds','outs-calc'],['rules-and-royalties','mini-royalty-calc'],
      ['scoring-examples','score-lab'],['bankroll-and-variance','bankroll-calc']
    ]);
    for (const [slug,id] of destinations) assert.ok(page(lang+slug+'/').includes('id="'+id+'"'));
  }
});

test('guide reset restores search focus when the reset button was focused, and controls are touch-sized', () => {
  for (const lang of langs) {
    const html = page(lang+'guides/');
    const fields = Object.fromEntries(['guide-search','guide-count','guide-empty','guide-reset','guide-filter-bar'].map(id => [id, {
      value: '',
      style: {},
      addEventListener(type, fn) { this[type] = fn; },
      focus() { this.focused = true; },
      querySelectorAll() { return []; }
    }]));
    const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(([, src]) => src.includes('guide-reset'))[1];
    const document = {
      getElementById: id => fields[id],
      querySelectorAll: () => [],
      activeElement: fields['guide-reset']
    };
    vm.runInNewContext(readFileSync(new URL('../guide-search.js', import.meta.url), 'utf8') + '\n' + js, { document });
    fields['guide-search'].value = 'nonexistent';
    fields['guide-reset'].click();
    assert.equal(fields['guide-search'].value, '');
    assert.equal(fields['guide-search'].focused, true);
    document.activeElement = {};
    fields['guide-search'].focused = false;
    fields['guide-reset'].click();
    assert.equal(fields['guide-search'].focused, false);
    assert.match(html, /id="guide-search"[^>]+min-height:44px/);
    const buttons = [...html.matchAll(/<button[^>]*(?:data-filter=|id="guide-reset")[^>]*>/g)];
    assert.ok(buttons.length>=5 && buttons.every(([attrs]) => /min-height:44px;min-width:44px/.test(attrs)));
  }
});

test('beginner guides lead directly to the localized verified opening puzzle and outs calculator', () => {
  for (const lang of langs) {
    const html = page(lang+'beginner-guide/');
    const practice = html.match(/<section[^>]+aria-labelledby="first-practice-heading"[^>]*>([\s\S]*?)<\/section>/);
    assert.ok(practice);
    assert.match(practice[1], /<h2 id="first-practice-heading"[^>]*>[^<>]+<\/h2>/);
    assert.match(practice[1], /<a[^>]*min-height:44px[^>]*href="\.\.\/\?spot=opening-aaakk#quiz">[^<>]+<\/a>/);
    const outs = html.match(/<a[^>]+href="\.\.\/probabilities-and-odds\/#outs-calc">[^<>]+<\/a>/);
    assert.match(outs?.[0] ?? '', /min-height:44px/);
    assert.ok(!practice[1].includes('target="_blank"') && !outs[0].includes('target="_blank"'));
    assert.ok(page(lang).includes('id="quiz"'));
    assert.ok(page(lang+'probabilities-and-odds/').includes('id="outs-calc"'));
  }
});

test('wide odds tables have localized region names and a keyboard focus affordance', () => {
  for (const lang of langs) {
    const html = page(lang+'probabilities-and-odds/');
    const regions = [...html.matchAll(/<div class="data-table-wrap" data-odds-scroll role="region" aria-labelledby="([^"]+)" tabindex="0">/g)];
    assert.equal(regions.length, lang === 'ru/' ? 1 : 2);
    assert.ok(regions.every(([, id]) => html.includes('<h2 id="'+id+'">')));
    assert.match(html, /\[data-odds-scroll\]:focus-visible[^}]+outline:/);
    assert.match(html, /<script src="(?:\.\.\/){1,2}odds-table-scroll.js\?v=1" defer>/);
  }
});

test('odds table width changes only add keyboard stops for actually overflowing regions', () => {
  let callback;
  const observed = [];
  const table = {};
  const wrapper = {
    scrollWidth: 520, clientWidth: 278,
    querySelector: () => table,
    removeAttribute(name) { assert.equal(name,'tabindex');delete this.tabIndex; }
  };
  class ResizeObserver {
    constructor(fn) { callback = fn; }
    observe(node) { observed.push(node); }
  }
  const js = readFileSync(new URL('../odds-table-scroll.js',import.meta.url),'utf8');
  vm.runInNewContext(js, { ResizeObserver, document: { querySelectorAll: () => [wrapper] } });
  assert.deepEqual(observed,[wrapper,table]);
  assert.equal(wrapper.tabIndex,0);
  wrapper.clientWidth = 650;
  callback([{target: wrapper}]);
  assert.equal(wrapper.tabIndex,undefined);
  wrapper.scrollWidth = 800;
  callback([{target: table}]);
  assert.equal(wrapper.tabIndex,0);
});

test('guide search equates common localized spelling variants', () => {
  const normalize = vm.runInNewContext(
    readFileSync(new URL('../guide-search.js', import.meta.url), 'utf8') + '\nofcGuideSearchKey'
  );
  for (const [a,b] of [['アウツ',' ｱｳﾂ '],['50pt','５０ＰＴ'],['3-player','3‑player'],['подсчёт','ПОДСЧЕТ'],['flat solver','flat  solver']]) {
    assert.ok(normalize(a));
    assert.equal(normalize(a), normalize(b));
  }
  assert.notEqual(normalize('53pt'), normalize('50pt'));
  for (const lang of langs) {
    const html = page(lang+'guides/');
    assert.ok(html.indexOf('guide-search.js?') >= 0 &&
      html.indexOf('guide-search.js?') < html.indexOf('function render()'));
    assert.match(html, /ofcGuideSearchKey\(searchEl/);
    assert.match(html, /ofcGuideSearchKey\(card\.textContent\)/);
  }
});


test('Russian decimal amounts and spaced thousands preserve their monetary meaning', () => {
  const f = calculator('ru/bankroll-and-variance/', 'bk-');
  for (const [typed, expected] of [['0,50', '$50'], ['0.50', '$50'], ['1 250,50', '$125,050'], ['1 250,50', '$125,050']]) {
    f['bk-unit'].value = typed;
    f['bk-unit'].events.input();
    assert.equal(f['bk-error'].hidden, true, typed);
    assert.equal(f['bk-buyin-val'].textContent, expected);
  }
  for (const typed of ['0,50.0', '12 50,0', '1.2.3', '1e3']) {
    f['bk-unit'].value = typed;
    f['bk-unit'].events.input();
    assert.equal(f['bk-error'].hidden, false, typed);
    assert.equal(f['bk-buyin-val'].textContent, '—');
  }
});

test('guide search matches all normalized query terms in any order without relaxing theme filters', () => {
  for (const [lang, query, single, phrase] of [
    ['', '52 ジョーカー', 'ジョーカー', '54 枚 vs 52 枚'],
    ['en/', '52 joker', 'joker', 'joker rules'],
    ['ru/', '52 джокера', 'джокера', '54 карты']
  ]) {
    const html = page(lang+'guides/');
    const section = html.match(/<section data-theme="strategy">([\s\S]*?)<\/section>/)[1];
    const card = section.match(/href="\.\.\/joker-vs-52card\/"[^>]*>([\s\S]*?)<\/a>/)[1];
    const candidate = { textContent: card.replace(/<[^>]+>/g, ''), style: {} };
    const search = { value: '', addEventListener(_, fn) { this.input = fn; } };
    const buttons = ['all','strategy','rules'].map(theme => ({
      getAttribute() { return theme; }, setAttribute() {},
      addEventListener(_, fn) { this.click = fn; }
    }));
    const fields = {
      'guide-search': search,
      'guide-filter-bar': { querySelectorAll: () => buttons }
    };
    const guideSection = { getAttribute: () => 'strategy', querySelectorAll: () => [candidate], style: {} };
    const document = {
      getElementById: id => fields[id],
      querySelectorAll: selector => selector === 'section[data-theme]' ? [guideSection] : [candidate]
    };
    const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(([, src]) => src.includes('guide-reset'))[1];
    vm.runInNewContext(readFileSync(new URL('../guide-search.js', import.meta.url), 'utf8') + '\n' + js, { document });
    function matches(value) { search.value = value; search.input(); return candidate.style.display === 'block'; }
    assert.equal(matches(query), true, lang);
    assert.equal(matches(query + ' absentterm'), false, lang);
    assert.equal(matches(single), true, lang);
    assert.equal(matches(phrase), true, lang);
    buttons[2].click();
    assert.equal(matches(query), false, lang);
    buttons[1].click();
    assert.equal(matches(query), true, lang);
  }
});

test('all home navs link to their localized guides immediately after the quiz', () => {
  for (const lang of langs) {
    const nav = page(lang).match(/<nav class="nav-links"[^>]*>([\s\S]*?)<\/nav>/)[1];
    const hrefs = [...nav.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(([, href]) => href);
    const root = new URL(lang, lp);
    const quiz = hrefs.indexOf('#quiz');
    assert.ok(quiz >= 0);
    assert.equal(new URL(hrefs[quiz + 1], root).href, new URL('guides/', root).href);
  }
});

test('guide filters remain hidden until initial search render succeeds', () => {
  const searchScript = readFileSync(new URL('../guide-search.js', import.meta.url), 'utf8');
  for (const lang of langs) {
    const html = page(lang+'guides/');
    const controlsTag = '<div id="guide-search-controls" hidden>';
    const firstSection = html.indexOf('<section data-theme=');
    const tools = html.indexOf('<nav id="guide-tools"');
    assert.match(html, /<p id="guide-search-fallback">[^<]+<\/p>/);
    assert.ok(tools >= 0 && tools < html.indexOf(controlsTag));
    assert.ok(html.indexOf(controlsTag) < html.indexOf('id="guide-search"') && firstSection > html.indexOf('id="guide-reset"'));
    const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(([, source]) => source.includes('guide-reset'))[1];
    const run = (dependency, renderFails) => {
      const controls = { hidden: true };
      const fallback = { hidden: false };
      const guide = { style: { display: 'block' }, textContent: 'Guide' };
      const section = { style: {}, getAttribute: () => 'fl', querySelectorAll: () => [guide] };
      const fields = {
        'guide-search-controls': controls,
        'guide-search-fallback': fallback,
        'guide-filter-bar': { querySelectorAll: () => [] },
        'guide-search': { value: '', addEventListener() {} }
      };
      const attempt = () => vm.runInNewContext(dependency+'\n'+js, {
        document: {
          getElementById: id => fields[id],
          querySelectorAll: () => { if (renderFails) throw new Error('render failed'); return [section]; }
        }
      });
      if (renderFails && dependency) assert.throws(attempt, /render failed/);
      else attempt();
      assert.equal(controls.hidden, !dependency || renderFails, lang);
      assert.equal(fallback.hidden, !!dependency && !renderFails, lang);
      assert.equal(guide.style.display, 'block', lang);
    };
    run('', false);
    run(searchScript, true);
    run(searchScript, false);
  }
});

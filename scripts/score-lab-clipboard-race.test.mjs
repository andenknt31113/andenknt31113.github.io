import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

class FakeNode {
  children = [];
  listeners = {};
  dataset = {};
  textContent = '';
  hidden = false;
  value = '';
  constructor(tag) { this.tag = tag; }
  setAttribute(k, v) { this[k] = v; }
  getAttribute(k) { return this[k] ?? null; }
  append(...items) { this.children.push(...items); }
  replaceChildren() { this.children.length = 0; }
  addEventListener(name, fn) { this.listeners[name] = fn; }
  createTHead() { const h = new FakeNode('thead'); this.append(h); return h; }
  createTBody() { const b = new FakeNode('tbody'); this.append(b); return b; }
  insertRow() { const r = new FakeNode('tr'); this.append(r); return r; }
  insertCell() { const d = new FakeNode('td'); this.append(d); return d; }
  focus() { this.focused = true; }
  select() { this.selected = true; }
  querySelector(tag) { return this.find(n => n.tag === tag); }
  find(p) { if (p(this)) return this; for (const child of this.children) { const n = child.find(p); if (n) return n; } }
}

function harness(dataScript = true, invalidData = false) {
  const root = new FakeNode('article');
  root.dataset.lang = 'en';
  const body = new FakeNode('div');
  body.hidden = true;
  const unavailable = new FakeNode('p');
  root.querySelector = selector => selector === '.score-lab-body' ? body : unavailable;
  const languageLinks = [
    Object.assign(new FakeNode('a'), { href: '../../scoring-examples/' }),
    Object.assign(new FakeNode('a'), { href: '../../ru/scoring-examples/' })
  ];
  const requests = [];
  const document = { querySelector:() => root, querySelectorAll:() => languageLinks, createElement:tag => new FakeNode(tag) };
  const source = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const run = () => vm.runInNewContext((dataScript ? invalidData ? 'const OFC_SCORE_LAB = {};' : source('score-lab-data.js') : '') + '\n' + source('score-lab.js'), {
    URL, URLSearchParams, location:{ href:'https://example.test/en/scoring-examples/?utm_source=x', origin:'https://example.test', pathname:'/en/scoring-examples/', search:'' },
    document,
    navigator:{clipboard:{writeText:url => new Promise((resolve,reject) => requests.push({url,resolve,reject}))}}
  });
  if (invalidData) assert.throws(run, /seats|undefined/);
  else run();
  const button = body.find(n=>n.tag==='button');
  document.activeElement = button;
  return { body, unavailable, document, languageLinks, requests, button, input:body.find(n=>n.tag==='input'), players:body.find(n=>n.id==='score-lab-players') };
}

test('changing rounds while a clipboard rejection is pending does not expose a stale link or steal focus', async () => {
  const x=harness();
  const pending=x.button.listeners.click();
  x.players.value='3';
  x.players.listeners.change();
  x.requests[0].reject(new Error('not available'));
  await pending;
  assert.equal(x.input.hidden,true);
  assert.equal(x.input.focused,undefined);
  const current=x.button.listeners.click();
  x.requests[1].reject(new Error('not available'));
  await current;
  assert.equal(x.input.hidden,false);
  assert.equal(x.input.focused,true);
  assert.equal(new URL(x.input.value).searchParams.get('seats'),'3');
});

test('an earlier copy rejection cannot replace a later successful copy', async () => {
  const x=harness();
  const first=x.button.listeners.click(), second=x.button.listeners.click();
  x.requests[1].resolve(); await second;
  x.requests[0].reject(new Error('not available')); await first;
  const status=x.body.find(n=>n.textContent==='Link copied');
  assert.ok(status);
  assert.equal(x.input.hidden,true);
});

test('switching language carries the current table choices without forwarding referral data', () => {
  const x = harness();
  x.players.value = '3';
  x.players.listeners.change();
  const seatC = x.body.find(n => n.id === 'score-lab-seat-C');
  seatC.value = '1';
  seatC.listeners.change();
  assert.equal(x.languageLinks[0].href, 'https://example.test/scoring-examples/?seats=3&a=0&b=0&c=1#score-lab');
  assert.equal(x.languageLinks[1].href, 'https://example.test/ru/scoring-examples/?seats=3&a=0&b=0&c=1#score-lab');
  x.players.value = '2';
  x.players.listeners.change();
  assert.equal(new URL(x.languageLinks[1].href).searchParams.has('c'), false);
});

test('a current clipboard denial exposes the link without stealing focus after navigation', async () => {
  const x = harness();
  const pending = x.button.listeners.click();
  x.document.activeElement = x.body.find(n => n.tag === 'a' && n.target === '_blank');
  x.requests[0].reject(new Error('not available'));
  await pending;
  assert.equal(x.input.hidden, false);
  assert.equal(x.input.value, x.requests[0].url);
  assert.equal(x.input.focused, undefined);
  assert.equal(x.input.selected, undefined);
});


test('settlement links move focus to results and back to the existing table settings', () => {
  const x = harness();
  const jump = x.body.find(n => n.href === '#score-lab-settlement');
  const back = x.body.find(n => n.href === '#score-lab-players');
  const target = x.body.find(n => n.id === 'score-lab-settlement');
  let prevented = 0;
  const event = { preventDefault() { prevented++; } };
  jump.listeners.click(event);
  assert.equal(target.focused, true);
  assert.equal(target.tabindex, '-1');
  assert.ok(target.find(n => n.role === 'status'));
  back.listeners.click(event);
  assert.equal(x.players.focused, true);
  assert.equal(prevented, 2);
  jump.listeners.click({ ...event, metaKey: true });
  assert.equal(prevented, 2);
});

test('score sandbox exposes controls only after successfully rendering its first board', () => {
  for (const x of [harness(false), harness(true, true)]) {
    assert.equal(x.body.hidden, true);
    assert.equal(x.unavailable.hidden, false);
    assert.ok(x.languageLinks.every(link => !link.href.includes('#score-lab')));
  }
  const x = harness();
  assert.equal(x.body.hidden, false);
  assert.equal(x.unavailable.hidden, true);
  assert.ok(x.button);
});

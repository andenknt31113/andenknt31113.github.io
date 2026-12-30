import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const code = readFileSync(new URL('../quiz-link.js', import.meta.url),'utf8');
class Item {
  isConnected = true;
  style = {};
  children = [];
  listeners = {};
  append(...items) { this.children.push(...items); }
  setAttribute(key,value) { this[key]=value; }
  addEventListener(event,fn) { this.listeners[event]=fn; }
  replaceChildren(...items) { for (const child of this.children) if (typeof child==='object') child.isConnected=false; this.children=items; }
  focus() { this.focused = true; }
  select() { this.selected = true; }
}
function fixture(lang='en') {
  const requests=[], document={createElement:()=>new Item()};
  const control=vm.runInNewContext(code+"\n;ofcQuizCopyControl('classic-queens', "+JSON.stringify(lang)+")", {
    URL,URLSearchParams,document,
    navigator:{clipboard:{writeText:url=>new Promise((resolve,reject)=>requests.push({url,resolve,reject}))}},
    clearTimeout:()=>{},setTimeout:()=>0
  });
  const button=control.children[0];
  document.activeElement=button;
  return {control,button,requests,document};
}
test('an older rejected quiz copy cannot replace a newer success on the same question', async () => {
  for (const lang of ['ja','en','ru']) {
    const {control,button,requests}=fixture(lang);
    const first=button.listeners.click(), second=button.listeners.click();
    requests[1].resolve(); await second;
    requests[0].reject(new Error('denied')); await first;
    assert.equal(control.children[0],button);
  }
});
test('an actual latest failure still focuses the manual link with the exact question', async () => {
  const {control,button,requests}=fixture();
  const copy=button.listeners.click();
  requests[0].reject(new Error('denied')); await copy;
  const field=control.children.find(child=>child.readOnly);
  assert.equal(field.focused,true);
  assert.equal(field.selected,true);
  assert.equal(field.value,'https://ofcoptimizer.com/en/?spot=classic-queens#quiz');
});


test('a current quiz copy denial leaves later keyboard focus alone and allows retry', async () => {
  const {control,button,requests,document}=fixture();
  const first=button.listeners.click();
  const answer=new Item();
  document.activeElement=answer;
  requests[0].reject(new Error('denied')); await first;
  const field=control.children.find(child=>child.readOnly);
  assert.equal(control.children[0],button);
  assert.equal(field.hidden,false);
  assert.equal(field.focused,undefined);
  assert.equal(field.selected,undefined);
  const retry=button.listeners.click();
  requests[1].resolve(); await retry;
  assert.equal(field.hidden,true);
  assert.equal(button.textContent,'Link copied');
});

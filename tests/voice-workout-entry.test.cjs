const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'voice-workout-entry.js'), 'utf8');
const window = {};
vm.runInNewContext(source, {window, document:{getElementById:()=>null}});
const parse = window.PacefitVoiceWorkout.parse;

test('spoken exercise fills name, sets, weight and reps', () => {
  assert.deepEqual({...parse('바벨 스쿼트 4세트 50kg 10개')},
    {name:'바벨 스쿼트',sets:4,weight:50,reps:10});
  assert.deepEqual({...parse('데드리프트 3세트 42.5킬로 8회')},
    {name:'데드리프트',sets:3,weight:42.5,reps:8});
});

test('incomplete or out-of-range speech does not fill workout fields', () => {
  assert.equal(parse('바벨 스쿼트 50kg'), null);
  assert.equal(parse('바벨 스쿼트 99세트 50kg 10개'), null);
  assert.equal(parse('4세트 50kg 10개'), null);
});

test('retired sentence entry never mounts or changes a trainer form', () => {
  let touched = false;
  const app = {};
  vm.runInNewContext(source, {window:app, document:new Proxy({}, {get(){touched=true;throw Error('UI must not mount');}}), MutationObserver:class{constructor(){throw Error('must not observe');}}});
  assert.equal(app.PacefitVoiceWorkout.enabled, false);
  assert.equal(touched, false);
  assert.equal(typeof app.PacefitVoiceWorkout.parse, 'function');
});


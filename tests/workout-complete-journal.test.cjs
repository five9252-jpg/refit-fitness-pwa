const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('saved workout opens its date and expands the matching journal record', () => {
  const source = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const start = source.indexOf('    window.PacefitOpenWorkoutLog = logId => {');
  assert.notEqual(start, -1);
  const end = source.indexOf('    };', start) + '    };'.length;
  const historyPeriod = {mode:'week', anchor:'2026-12-01'};
  const saved = {id:'saved-1', date:'2026-12-16'};
  const button = {
    expanded:false, focused:false,
    getAttribute() { return this.expanded ? 'true' : 'false'; },
    click() { this.expanded = true; },
    focus() { this.focused = true; }
  };
  const row = {dataset:{logId:saved.id}, querySelector:() => button, scrollIntoView() { this.scrolled = true; }};
  const nav = {click() { this.clicked = true; }};
  const host = {};
  let rendered = 0;
  const context = {
    historyPeriod,
    state:{logs:[saved]},
    document:{
      getElementById:() => host,
      querySelector:() => nav,
      querySelectorAll:() => [row]
    },
    window:{
      PacefitRecordPeriod:{mount(target, state) { assert.equal(target, host); assert.equal(state, historyPeriod); }},
      renderLogs() { rendered++; },
      setTimeout(fn) { fn(); }
    }
  };
  vm.runInNewContext(source.slice(start, end), context);
  assert.equal(context.window.PacefitOpenWorkoutLog(saved.id), true);
  assert.equal(historyPeriod.mode, 'day');
  assert.equal(historyPeriod.anchor, saved.date);
  assert.equal(rendered, 1);
  assert.equal(nav.clicked, true);
  assert.equal(button.expanded, true);
  assert.equal(button.focused, true);
  assert.equal(row.scrolled, true);
});

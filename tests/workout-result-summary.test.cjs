const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('workout-enhancements.js','utf8').split('/* A saved session opens')[1];
const ctx={window:{}};vm.runInNewContext(source.slice(source.indexOf('(() =>')),ctx);
test('summary uses actual per-set weight and reps and starts collapsed',()=>{const html=ctx.window.PacefitWorkoutSummaryHTML({date:'2026-12-16',sessionTiming:{elapsedSeconds:600,restSeconds:180},calorieEstimate:{kcal:60},items:[{name:'풀업',setDetails:[{weight:80,reps:10},{weight:60,reps:8}]}]});assert.match(html,/1,280 kg/);assert.match(html,/18회/);assert.match(html,/10분 0초/);assert.match(html,/3분 0초/);assert.match(html,/1종목 · 2세트/);assert.doesNotMatch(html,/<details open/);});
test('legacy timing is not invented and names are escaped',()=>{const html=ctx.window.PacefitWorkoutSummaryHTML({items:[{name:'<script>',sets:3,reps:10,weight:20}]});assert.match(html,/미기록/);assert.match(html,/600 kg/);assert.match(html,/&lt;script&gt;/);});


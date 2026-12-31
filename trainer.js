(() => {
  'use strict';
  const bridge = window.RefitAccountBridge;
  const topRight = document.querySelector('.top-right');
  if (!bridge || !topRight) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'profile-edit trainer-open';
  button.textContent = '트레이너 연결';
  topRight.insertBefore(button, topRight.firstChild);
  const switchButton = document.createElement('button');
  switchButton.type = 'button';
  switchButton.className = 'profile-edit role-switch';
  switchButton.textContent = '화면 선택';
  topRight.insertBefore(switchButton, button);
  const entry = document.createElement('div');
  entry.id = 'roleEntry';
  entry.className = 'role-entry';
  entry.hidden = true;
  document.body.appendChild(entry);
  const overlay = document.createElement('div');
  overlay.id = 'trainerOverlay';
  overlay.className = 'trainer-overlay';
  overlay.querySelectorAll('video').forEach(video=>video.pause()); overlay.hidden = true;
  document.body.appendChild(overlay);
  const style = document.createElement('style');
  style.textContent = `.trainer-overlay{position:fixed;inset:0;z-index:1400;display:grid;place-items:center;padding:16px;background:#152D30b3}.trainer-overlay[hidden]{display:none}.trainer-panel{width:min(800px,100%);max-height:calc(100dvh - 32px);overflow:auto;padding:24px;border-radius:22px;background:#fff;box-shadow:0 25px 80px #102b3650}.trainer-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.trainer-head h2{margin:2px 0;font-size:24px;letter-spacing:-.04em}.trainer-head p{font-size:12px;color:#607078;margin:5px 0 0}.trainer-close,.trainer-tabs button,.trainer-subtle{border:1px solid #e5eaec;border-radius:10px;padding:9px 12px;background:#fff;color:#023F46;font-size:12px;font-weight:800;cursor:pointer}.trainer-tabs{display:flex;gap:8px;margin:18px 0}.trainer-tabs button.active{background:#023F46;color:#fff;border-color:#023F46}.trainer-card{border:1px solid #e5eaec;border-radius:15px;padding:16px;margin:12px 0;background:#f8fafb}.trainer-card h3{font-size:15px;margin:0 0 7px}.trainer-card p{font-size:12px;line-height:1.6;color:#53666d;margin:7px 0}.trainer-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.trainer-row input[type=checkbox]{width:19px;height:19px;flex:none;accent-color:#023F46}.trainer-permission-choice{display:flex;align-items:flex-start;gap:12px;margin:14px 0;padding:14px;border:1px solid #b8d4c6;border-radius:13px;background:#edf6f0;color:#173f35}.trainer-permission-choice input{width:21px;height:21px;flex:none;margin:1px 0 0;accent-color:#286448}.trainer-permission-choice strong,.trainer-permission-choice small{display:block}.trainer-permission-choice strong{font-size:13px}.trainer-permission-choice small{margin-top:5px;color:#536b5d;font-size:11px;line-height:1.5}.trainer-field{display:block;font-size:11px;font-weight:800;color:#53666d;margin:11px 0}.trainer-field input,.trainer-field textarea,.trainer-field select{display:block;width:100%;min-height:42px;margin-top:5px;padding:9px 10px;border:1px solid #e0eaec;border-radius:10px;background:#fff;color:#152D30;font:inherit;font-size:13px}.trainer-field textarea{min-height:72px;resize:vertical}.trainer-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.trainer-primary{min-height:42px;border:0;border-radius:11px;background:#023F46;color:#fff;padding:10px 16px;font-size:12px;font-weight:800;cursor:pointer}.trainer-primary:disabled{opacity:.5;cursor:not-allowed}.trainer-code{display:inline-block;padding:11px 14px;border:1px solid #dcefea;border-radius:11px;background:#EDF7F2;color:#023F46;font-size:17px;font-weight:850;letter-spacing:.12em;word-break:break-all}.trainer-note{font-size:11px;color:#607078;line-height:1.6}.trainer-error{padding:11px;border-radius:10px;background:#fff2ef;color:#9a3e32;font-size:12px}.trainer-log{border-top:1px solid #e5eaec;padding:13px 0}.trainer-log:first-of-type{border-top:0}.trainer-log h4{font-size:13px;margin:0 0 4px}.trainer-log small{color:#607078;font-size:10px}.trainer-comments{margin-top:10px;padding:10px;border-radius:11px;background:#f1f6f7}.trainer-comment{font-size:11px;line-height:1.5;padding:7px 0;border-bottom:1px solid #e5eaec}.trainer-comment:last-child{border:0}.trainer-comment b{color:#023F46}.trainer-comment time{color:#607078;margin-left:7px}.trainer-comment-form{display:flex;gap:7px;margin-top:8px}.trainer-comment-form input{flex:1;min-width:0;border:1px solid #e3eaec;border-radius:9px;padding:9px;font-size:12px}.trainer-comment-form button{border:0;border-radius:9px;background:#023F46;color:#fff;padding:9px 11px;font-size:11px;font-weight:800}.trainer-journal-comments{margin-top:10px}.trainer-empty{color:#607078;font-size:12px;padding:18px 0}@media(max-width:560px){.trainer-panel{padding:17px;border-radius:17px}.trainer-fields{grid-template-columns:1fr}.trainer-comment-form{flex-direction:column}.trainer-open{font-size:10px;padding:7px 9px!important}.topbar{height:auto;min-height:64px;flex-wrap:wrap;gap:6px;padding:9px 0}.top-right{margin-left:auto;gap:6px}.top-right .avatar{display:none}}`;
  style.textContent += `.role-entry{position:fixed;inset:0;z-index:1050;display:grid;place-items:center;overflow:auto;padding:24px;background:#f7f9fa}.role-entry[hidden]{display:none}.role-entry-inner{width:min(760px,100%)}.role-entry-brand{display:flex;align-items:center;gap:10px;color:#023F46;font-size:15px;font-weight:900}.role-entry-brand img{width:36px;height:36px}.role-entry-brand-copy{display:flex;flex-direction:column;align-items:center;gap:3px;line-height:1.1}.role-entry-brand-copy strong{font-size:15px}.role-entry-brand-copy small{font-size:9px;color:#607078;font-weight:700}.role-entry h1{margin:35px 0 8px;font-size:clamp(28px,5vw,42px);line-height:1.2;letter-spacing:-.055em}.role-entry-intro{margin:0 0 28px;color:#607078;font-size:15px}.role-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.role-choice{min-height:210px;text-align:left;border:1px solid #e5eaec;border-radius:22px;background:#fff;padding:24px;box-shadow:0 14px 35px #20343a10;color:#152D30;cursor:pointer;transition:transform .2s,box-shadow .2s}.role-choice:hover,.role-choice:focus-visible{transform:translateY(-3px);box-shadow:0 20px 40px #20343a22;outline:2px solid #a1c6cf}.role-choice-mark{width:72px;height:72px;display:grid;place-items:center;border-radius:16px;background:transparent;color:#023F46;margin-bottom:18px}.role-choice-mark img{width:100%;height:100%;object-fit:contain;display:block}.role-choice strong{display:block;font-size:23px;letter-spacing:-.04em}.role-choice span:last-child{display:block;margin-top:8px;color:#607078;font-size:13px;line-height:1.5}.role-entry-note{margin-top:20px;color:#607078;font-size:12px;line-height:1.6}.trainer-member-select{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:end}.trainer-member-select .trainer-field{margin:0}.trainer-member-select button{white-space:nowrap}@media(max-width:560px){.role-entry{padding:18px}.role-entry h1{margin-top:28px}.role-choices{grid-template-columns:1fr}.role-choice{min-height:150px;padding:20px}.role-choice-mark{margin-bottom:12px}.trainer-member-select{grid-template-columns:1fr 1fr}.trainer-member-select .trainer-field{grid-column:1/-1}.trainer-member-select button{white-space:normal}}`;
  style.textContent += `.trainer-profile-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:12px}.trainer-profile-item{padding:11px;border-radius:11px;background:#fff;border:1px solid #e5eaec;min-width:0}.trainer-profile-item small{display:block;color:#718087;font-size:10px;margin-bottom:5px}.trainer-profile-item strong{display:block;color:#153c3f;font-size:13px;overflow-wrap:anywhere}.trainer-summary-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}.trainer-summary-stat{padding:12px;border-radius:12px;background:#f0f6f4}.trainer-summary-stat small{display:block;color:#607078;font-size:10px}.trainer-summary-stat strong{display:block;margin-top:4px;color:#023F46;font-size:17px}.trainer-diet-day{border-top:1px solid #e5eaec;padding-top:12px;margin-top:12px}.trainer-diet-day h4{margin:0 0 8px;color:#153c3f}.trainer-diet-macros{display:flex;flex-wrap:wrap;gap:6px}.trainer-diet-macros span{border-radius:20px;background:#f0f6f4;padding:5px 8px;font-size:10px;color:#355c55}.trainer-diet-entry{padding:8px 0;border-top:1px solid #edf0f0}.trainer-diet-entry:first-of-type{border-top:0}.trainer-diet-entry strong{font-size:12px}.trainer-diet-entry small{display:block;margin-top:3px;color:#607078;font-size:10px}.trainer-section-title{display:flex;justify-content:space-between;align-items:center;gap:10px}.trainer-section-title small{font-weight:500;color:#718087;font-size:10px}@media(max-width:560px){.trainer-profile-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.trainer-summary-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
  style.textContent += `.trainer-nav{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}.trainer-nav button{border:1px solid #dce8e4;border-radius:999px;padding:9px 14px;background:#f3f8f6;color:#315d53;font-size:12px;font-weight:800;cursor:pointer}.trainer-nav button[aria-current=true]{background:#023F46;color:#fff;border-color:#023F46}.class-week{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;margin:14px 0}.class-week-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.class-day{min-height:57px;border:1px solid #e1eae7;border-radius:12px;background:#fff;color:#153c3f;cursor:pointer;font:inherit}.class-day small,.class-day strong{display:block}.class-day small{font-size:10px;color:#70837e}.class-day strong{margin-top:5px;font-size:13px}.class-day[aria-pressed=true]{background:#e7f3ed;border-color:#78a78c;box-shadow:inset 0 0 0 1px #78a78c}.class-day.has-session:after{content:'';display:block;width:5px;height:5px;border-radius:50%;background:#d0e96d;margin:3px auto 0}.class-session{display:grid;grid-template-columns:82px minmax(0,1fr);gap:12px;align-items:start;padding:13px 0;border-top:1px solid #e6ecea}.class-time{color:#15534d;font-weight:850;font-size:15px}.class-session h4{margin:0;font-size:13px}.class-session p{margin:5px 0;color:#607078;font-size:11px;line-height:1.5}.class-journal{grid-column:2/4;padding:12px;border-radius:13px;background:#f5f8f7}.class-journal summary{cursor:pointer;font-size:12px;font-weight:800;color:#164c48}.class-journal-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.class-journal-grid label:last-child{grid-column:1/-1}.class-journal-grid textarea{min-height:62px}.class-status{font-size:10px;padding:4px 7px;border-radius:99px;background:#e8f3ef;color:#315d53}.class-form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0 9px}.class-form .wide{grid-column:span 2}.class-form .full{grid-column:1/-1}@media(max-width:560px){.class-week{grid-template-columns:1fr}.class-week-days{gap:3px}.class-day{min-height:52px}.class-session{grid-template-columns:55px minmax(0,1fr)}.class-form{grid-template-columns:1fr 1fr}.class-form .wide{grid-column:span 2}}`;
  style.textContent += `.keep-word{white-space:nowrap}`;

  style.textContent += `.trainer-panel:has(.class-lesson-editor){width:min(1050px,100%);max-height:calc(100dvh - 20px)}.class-session-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.class-session-summary{max-width:70ch;padding:9px 11px;border-radius:10px;background:#f3f7f5}.class-lesson-editor{max-width:850px;margin:12px auto}.class-editor-top{display:grid;gap:14px;padding:14px 0 18px;border-bottom:1px solid #e5eaec}.class-editor-top>div{padding:16px;border-radius:14px;background:#f2f7f5}.class-editor-top h3{margin:10px 0 4px;font-size:20px}.class-editor-top p{margin:0;color:#607078;font-size:12px}.class-editor-section{margin:14px 0;padding:16px;border:1px solid #e0e9e5;border-radius:14px;background:#fff}.class-editor-section-head h4{margin:0;font-size:15px}.class-editor-section-head p{margin:5px 0 12px;color:#607078;font-size:12px}.class-journal-form>.class-trainer-memo{margin-top:18px;background:#f4f7f5;border-left:4px solid #8ba99a}.class-trainer-memo textarea{min-height:115px}.class-journal-form>.class-journal-actions{padding:0 2px 18px}.class-next-plan-editor{max-width:760px;margin:16px auto}.class-next-plan-editor textarea{min-height:180px}@media(min-width:700px){.class-editor-top{grid-template-columns:auto 1fr;align-items:center}.class-editor-top>div{padding:18px 20px}}@media(max-width:560px){.trainer-panel:has(.class-lesson-editor){width:100%;height:calc(100dvh - 12px);max-height:calc(100dvh - 12px);padding:14px;overflow:auto;border-radius:17px}.class-lesson-editor{margin:4px auto}.class-editor-section{padding:12px}.class-session-actions .trainer-primary,.class-session-actions .trainer-subtle{min-height:40px}}`;

  style.textContent += `dialog.class-quick-popover{box-sizing:border-box;position:fixed;inset:auto;margin:0;width:min(420px,calc(var(--quick-width,100vw) - 24px));height:min(560px,calc(var(--quick-height,100dvh) - 24px));max-width:none;max-height:none;padding:0;transform:none!important;overflow:hidden;border-radius:22px}dialog.class-quick-popover[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}dialog.class-quick-popover::backdrop{background:rgba(0,31,27,.65)}.class-quick-header{display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid #b8cec3}.class-quick-header strong{flex:1;min-width:0;font-size:16px;line-height:1.45}.class-quick-header button{flex:none;min-width:68px;min-height:44px;border:1px solid #a7c7bb;border-radius:12px;background:#f7faf8;color:#173d36;font:inherit;font-weight:800}.class-quick-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:4px 16px 12px}.class-quick-popover .class-quick-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0;padding:12px 14px max(12px,env(safe-area-inset-bottom));border-top:1px solid #b8cec3;background:#e5ece7}.class-quick-actions button{min-height:48px;min-width:0;word-break:keep-all;font-weight:800}.class-quick-body .class-member-results{max-height:160px;overflow:auto}`;
  style.textContent += `.class-view-tabs{display:flex;gap:7px;margin:14px 0}.class-view-tabs button{border:1px solid #dce8e4;border-radius:10px;background:#fff;color:#315d53;padding:9px 14px;font-weight:800;font-size:12px}.class-view-tabs button[aria-pressed=true]{background:#023F46;color:#fff;border-color:#023F46}.class-month-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:12px 0}.class-month-grid .class-weekday{padding:5px;text-align:center;color:#718087;font-size:10px}.class-month-grid .class-day{min-height:42px}.class-month-grid .class-day.outside-month{opacity:.42}.class-session-meta{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.class-kind{font-size:10px;padding:4px 8px;border-radius:20px;background:#e6f0f3;color:#15534d;font-weight:850}.class-journal-layout{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(210px,.8fr);gap:12px;margin-top:10px}.class-journal-main,.class-trainer-memo{min-width:0;padding:12px;border-radius:12px;background:#fff;border:1px solid #e2eae8}.class-journal-layout .trainer-field{margin:0 0 10px}.class-exercise-entry{padding:10px;margin:8px 0;border-radius:11px;background:#f4f8f6;border:1px solid #e0eae5}.class-exercise-entry-head{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center}.class-exercise-entry-head input,.class-set-row input{width:100%;min-width:0;border:1px solid #dce8e4;border-radius:8px;padding:8px;font:inherit;font-size:12px}.class-exercise-entry-head button,.class-set-row button,.class-add-exercise{border:1px solid #dce8e4;border-radius:8px;background:#fff;color:#15534d;padding:7px 9px;font-weight:800;font-size:11px}.class-set-row{display:grid;grid-template-columns:54px minmax(0,1fr) minmax(0,1fr) auto;gap:6px;align-items:center;margin-top:7px}.class-set-row small{color:#718087;font-size:10px}.class-journal-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}.class-next-plan{margin-top:10px;padding:12px;border-radius:12px;background:#eef5f1}.class-next-plan textarea{min-height:70px}.class-fixed-row{display:flex;align-items:flex-start;gap:8px;padding:10px 0;color:#315d53;font-size:12px}.class-fixed-row input{margin-top:2px;accent-color:#023F46}.class-fixed-until{max-width:100%}.class-form .trainer-field.full input[type=date]{max-width:260px}.class-form .trainer-field.full input[type=week]{max-width:260px}.class-title-visible{font-size:16px!important;font-weight:900!important}.class-count{font-size:12px!important;font-weight:750!important;color:#15534d!important}@media(max-width:650px){.class-journal-layout{grid-template-columns:1fr}.class-month-grid{gap:3px}.class-month-grid .class-day{min-height:38px}.class-set-row{grid-template-columns:44px minmax(0,1fr) minmax(0,1fr) auto}.class-view-tabs{width:100%}.class-view-tabs button{flex:1;padding:9px 5px}}`;
  style.textContent += `.class-exercise-entry{margin:10px 0;padding:12px;border:1px solid #dfe9e5;border-radius:12px;background:#f6f9f8}.class-exercise-entry-head{display:flex;gap:8px}.class-exercise-entry-head input{flex:1;min-width:0}.class-exercise-entry-head button,.class-set-row button{border:1px solid #dce8e4;border-radius:9px;background:#fff;color:#315d53;padding:7px 10px;font-weight:800}.class-same-weight{display:flex;align-items:center;gap:8px;margin:10px 0;color:#315d53;font-size:12px;font-weight:750}.class-same-weight input{width:17px;height:17px;accent-color:#286448}.class-set-list{display:grid;gap:7px}.class-set-row{display:grid;grid-template-columns:55px minmax(0,1fr) minmax(0,1fr) 34px;gap:7px;align-items:center}.class-set-row small{color:#607078;font-size:11px}.class-set-row input,.class-exercise-entry-head input{min-height:40px;padding:8px 10px;border:1px solid #d8e4df;border-radius:9px;background:#fff;color:#152D30;font:inherit}.class-media-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:9px}.class-media-item{min-width:0;margin:0;padding:7px;border:1px solid #dfe9e5;border-radius:11px;background:#f8faf9}.class-media-item img{display:block;width:100%;height:110px;object-fit:cover;border-radius:7px;background:#e8efec}.class-media-item figcaption{display:flex;justify-content:space-between;align-items:center;gap:5px;margin-top:6px;font-size:10px;overflow-wrap:anywhere}.class-media-item figcaption button{padding:5px 7px}.class-ink-box{margin-top:14px;padding:12px;border:1px solid #dfe9e5;border-radius:12px;background:#f8faf9}.class-ink-box canvas{display:block;width:100%;height:190px;border:1px solid #cfddd7;border-radius:9px;background:#fff;touch-action:none;cursor:crosshair}.class-ink-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px}.class-ink-actions small{flex:1 1 100%}@media(max-width:560px){.class-set-row{grid-template-columns:42px minmax(0,1fr) minmax(0,1fr) 30px;gap:5px}.class-set-row input{min-width:0;padding:7px}.class-ink-box canvas{height:160px}}`;
  style.textContent += `.class-summary-mode{display:flex;gap:8px;margin:10px 0}.class-summary-mode [aria-pressed=true]{background:#e9f3ef;border-color:#83aa96;color:#174f47}.class-summary-pen[hidden],[data-summary-text][hidden]{display:none}.class-summary-pen{min-width:0;max-width:100%;box-sizing:border-box;overflow:hidden;padding:10px;border:1px solid #dfe9e5;border-radius:12px;background:#f7faf8}.class-summary-pen canvas{display:block;width:100%;max-width:100%;box-sizing:border-box;height:auto;aspect-ratio:30/11;border:1px solid #cfddd7;border-radius:9px;background:#fff;touch-action:none}.class-journal-form,.class-editor-section{min-width:0;max-width:100%;box-sizing:border-box}.class-set-row{grid-template-columns:52px minmax(0,1fr) minmax(0,1fr) 34px}.class-exercise-note{margin:10px 0 0}.lesson-workout-list{margin:10px 0;padding:10px;border-radius:13px;background:#f2f5f9}.lesson-workout-heading{display:flex;justify-content:space-between;gap:10px;margin-bottom:8px;font-size:12px}.lesson-workout-heading span{color:#315d8d;font-weight:800}.lesson-workout-item{margin-top:9px;padding:11px;border-radius:12px;background:#eef2f7}.lesson-workout-title{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px}.lesson-rpe{padding:4px 9px;border-radius:999px;background:#fde7e4;color:#bc464b;font-size:11px;font-weight:850}.lesson-workout-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:9px 0}.lesson-workout-metrics>div{display:grid;gap:4px;justify-items:center;padding:7px;border:1px solid #dfe5ec;border-radius:10px;background:#fff}.lesson-workout-metrics small{color:#7b8795;font-size:10px}.lesson-workout-metrics strong{font-size:14px}.lesson-set-chips{display:flex;flex-wrap:wrap;gap:6px}.lesson-set-chips span{padding:5px 8px;border-radius:999px;background:#fff;color:#68788c;font-size:11px;font-weight:750}.lesson-workout-note{margin:9px 0 0;color:#49576a;font-size:12px}.trainer-report-toolbar{display:flex;gap:8px;align-items:end;flex-wrap:wrap}.trainer-report-toolbar .trainer-field{flex:1;min-width:170px}.trainer-report-card{padding:14px;border:1px solid #dfe7e4;border-radius:15px;background:#f7faf8;margin:10px 0}.trainer-report-stat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}.trainer-report-stat{padding:10px;text-align:center;background:#fff;border:1px solid #e1e8e6;border-radius:11px}.trainer-report-stat small,.trainer-report-stat strong{display:block}.trainer-report-stat small{color:#718087;font-size:10px}.trainer-report-stat strong{margin-top:4px;color:#174f47;font-size:17px}.trainer-report-exercise{margin:9px 0;padding:11px;border-radius:12px;background:#edf2f7}.trainer-report-exercise h4{margin:0 0 8px}.trainer-report-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}@media(max-width:560px){.class-set-row{grid-template-columns:42px minmax(0,1fr) minmax(0,1fr) 30px;gap:4px}.class-set-row input{padding:6px 5px}.trainer-report-stat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}`
  style.textContent += `.lesson-template-setting{margin:16px 0;padding:13px;border:1px solid #dfe9e5;border-radius:12px;background:#f7faf8}.lesson-template-setting h4{margin:0 0 6px}.lesson-template-setting input{display:block;max-width:100%;margin:10px 0}.lesson-template-setting img{display:block;max-width:100%;max-height:240px;object-fit:contain;margin:10px 0;border-radius:8px}`;
  style.textContent += `.tw-extra-filters,.tw-member-more,.class-session-details{margin-top:10px}.tw-extra-filters>summary,.tw-member-more>summary,.class-session-details>summary{cursor:pointer;color:#145456;font-size:12px;font-weight:800;padding:8px 0}.tw-member-more .tw-actions{margin-top:8px}.class-grid-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:15px 0 8px;font-size:12px}.class-grid-controls strong{margin-right:auto}.class-grid-controls label{display:flex;align-items:center;gap:4px}.class-time-settings{font-weight:850;color:#15534d}.class-grid-controls select{border:1px solid #cadbd6;border-radius:8px;padding:6px;background:#fff;color:#123b3d}.class-grid-scroll{overflow-x:auto;max-width:100%;border:1px solid #dce7e3;border-radius:12px;background:#fff}.class-grid{display:grid;grid-template-columns:52px repeat(var(--class-columns),minmax(86px,1fr));min-width:calc(52px + var(--class-columns)*86px)}.class-grid-corner,.class-grid-day,.class-grid-hour,.class-grid-cell{min-width:0;border-right:1px solid #e7eeea;border-bottom:1px solid #e7eeea;padding:5px}.class-grid-corner,.class-grid-day{position:sticky;top:0;z-index:1;background:#eaf3ef;text-align:center;font-size:11px}.class-grid-corner{left:0;z-index:4}.class-grid-hour{position:sticky;left:0;z-index:3;background:#fff;color:#56746e;font-size:11px;font-weight:800}.class-grid-cell{min-height:56px}.class-grid-add{display:block;width:100%;min-height:46px;border:0;background:transparent;color:#568b7c;cursor:pointer;text-align:center;border-radius:7px}.class-grid-add:hover,.class-grid-add:focus-visible{background:#e9f4ef;color:#075454}.class-grid-add span{opacity:.25;font-size:18px}.class-grid-add:hover span,.class-grid-add:focus-visible span{opacity:1}.class-grid-event{display:block;width:100%;text-align:left;border:0;border-radius:7px;background:#d8eee9;color:#06454b;padding:5px;font-size:10px;line-height:1.3;margin-bottom:3px;cursor:pointer;overflow-wrap:anywhere}.class-grid-event.is-ot{background:#f4e7c6}.class-grid-event small{display:block;color:#53645f}.class-session-details{border:1px solid #e0ebe6;border-radius:10px;padding:0 10px 8px;background:#fff}`;
  style.textContent += `.tw-recent{background:#f3f9f7}.tw-recent-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 8px;align-items:center;width:100%;padding:10px;margin-top:6px;border:1px solid #d9e8e2;border-radius:10px;background:#fff;color:#123b3d;text-align:left;cursor:pointer}.tw-recent-row strong,.tw-recent-row span:nth-of-type(2){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tw-recent-row span:nth-of-type(2){grid-column:2 / 4;color:#56706d;font-size:11px}.tw-recent-row time{grid-column:3;grid-row:1;color:#67807a;font-size:10px}.tw-recent-row .class-kind{grid-column:1;grid-row:1 / 3}`;
  style.textContent += `.tw-recent-row--workout{border-left:4px solid #92b9a8;background:#f4faf7}.tw-recent-row--workout .class-kind{background:#deeee6;color:#155247}.tw-recent-row--diet{border-left:4px solid #d5aa62;background:#fff9ef}.tw-recent-row--diet .class-kind{background:#f8e9cd;color:#75501c}.trainer-report-range{margin:10px 0 0;font-weight:750;color:#21584e}.trainer-report-card h3{color:#153c37}.trainer-report-toolbar button:disabled{opacity:.65;cursor:wait}`;
  style.textContent += `.trainer-notice-list{background:#eef7f3}.trainer-notice-list>summary{cursor:pointer;font-weight:850;color:#104f48;list-style:none}.trainer-notice-list>summary::after{content:" ▾"}.trainer-notice-list[open]>summary::after{content:" ▴"}.class-grid-cell{border:0!important;background:#fff}.class-grid-add{color:#b9d3cb!important}.class-grid-add span{opacity:.09!important}.class-grid-add:hover span,.class-grid-add:focus-visible span{opacity:.9!important}.class-grid-event{background:#cee9e0!important;color:#0b4c3f!important;box-shadow:inset 3px 0 #1f7965}.class-grid-event.is-ot{background:#f6e5bf!important;color:#67431a!important;box-shadow:inset 3px 0 #b7792b}.class-grid-event.is-ot small{color:#67431a}`;
  style.textContent += `.class-grid-scroll{background:#faf9f4;border:0;box-shadow:0 8px 22px #001f1912}.class-grid-cell{border-right:1px solid #e7e9e1!important;border-bottom:1px solid #e7e9e1!important;background:#faf9f4!important}.class-grid-hour{background:#eef3ed}.class-grid-day{background:#e8f1eb}.class-grid-add:hover,.class-grid-add:focus-visible{background:#e3eee8}.class-day-timeline{display:grid;gap:0;margin-top:12px;border-radius:20px;background:#faf9f4;padding:8px 12px;box-shadow:0 8px 22px #001f1912}.class-day-row{display:grid;grid-template-columns:54px minmax(0,1fr);gap:12px;align-items:stretch;min-height:74px}.class-day-row+ .class-day-row{border-top:1px solid #e4e9e3}.class-day-row time{padding-top:18px;color:#45645d;font-size:12px;font-weight:700}.class-day-slot{min-width:0;padding:7px 0}.class-day-add,.class-day-event{display:flex;flex-direction:column;justify-content:center;min-height:59px;width:100%;border-radius:15px;text-align:left;padding:10px 14px}.class-day-add{border:1px solid #e0e9e3;background:#f5f8f3;color:#698077;font-size:12px}.class-day-add span{display:none}.class-day-add:hover,.class-day-add:focus-visible{border-color:#9bbfb1;color:#134d43}.class-day-event{border:0;background:#cce8dd;color:#124e43;box-shadow:inset 3px 0 #2c806b}.class-day-event.is-ot{background:#e9e1c7;color:#654e24;box-shadow:inset 3px 0 #aa8a4c}.class-day-event strong{font-size:13px}.class-day-event small{margin-top:3px;color:inherit;opacity:.76;font-size:11px}`;
  style.textContent += `.class-settings-open{margin:0 0 12px}.class-setting-choice{display:flex;align-items:flex-start;gap:10px;padding:12px 0;border-bottom:1px solid #e1ebe6;cursor:pointer}.class-setting-choice input{margin-top:4px;accent-color:#15534d}.class-setting-choice span{display:grid;gap:4px}.class-setting-choice small{color:#627c73;font-size:12px}.class-journal-form .class-editor-section[hidden]{display:none!important}`;
  document.head.appendChild(style);
  style.textContent += `.tw-layout{display:block}.tw-layout>section{max-width:100%}.tw-recent,.tw-tasks{background:#174b42;color:#f7f8f1;border:1px solid #356d5f;border-radius:22px;margin:12px 0;padding:0}.tw-recent>summary,.tw-tasks>summary{padding:16px 18px;cursor:pointer;font-weight:800;list-style:none}.tw-recent>summary::-webkit-details-marker,.tw-tasks>summary::-webkit-details-marker{display:none}.tw-recent>summary::after,.tw-tasks>summary::after{content:'⌄';float:right}.tw-recent[open]>summary::after,.tw-tasks[open]>summary::after{content:'⌃'}.tw-fold-body{padding:0 16px 16px;color:#163f37;background:#f8f7ef;border-radius:0 0 20px 20px}.tw-invite-inline{margin:8px 0 16px!important;padding:0!important}.tw-invite-inline:not([open]){display:none}.tw-own-sharing{margin-top:28px!important}.tw-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:10px}.tw-member{min-width:0;padding:14px!important}.tw-member>div>p{margin:5px 0!important}.trainer-nav{display:flex;flex-wrap:wrap;justify-content:flex-start;gap:8px}.trainer-nav button{white-space:nowrap}`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  style.textContent += `.trainer-card:has(.class-view-tabs){background:#f8f7f0;border:1px solid #d7e5db;border-radius:26px;padding:18px;box-shadow:0 16px 38px #001d1726}.class-view-tabs{display:flex;gap:5px;width:max-content;max-width:100%;padding:5px;border-radius:17px;background:#e9f0e9}.class-view-tabs button{border:0!important;border-radius:13px!important;background:transparent!important;box-shadow:none!important;padding:9px 13px!important;color:#4f6b62!important}.class-view-tabs button.active{background:#174e43!important;color:#fff!important;box-shadow:0 4px 12px #0a3c3026!important}.class-week{gap:8px}.class-day{border:0!important;border-radius:15px!important;background:#eef3ed!important;min-height:55px;box-shadow:none!important;color:#34584e!important}.class-day.active{background:#d8ebe0!important;box-shadow:inset 0 0 0 1.5px #236253!important}.class-grid-controls{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:14px 0 10px}.class-grid-controls label{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}.class-grid-controls select{border:1px solid #cbdcd1;border-radius:12px;background:#fff;padding:7px 8px;min-width:72px}.class-grid-scroll{border-radius:19px!important;background:#f3f6f0!important;box-shadow:0 8px 22px #123f3012!important}.class-grid-day,.class-grid-hour{background:#e7efe8!important;color:#2e5b50!important}.class-grid-cell{background:#f9faf6!important;border-color:#e4ebe4!important}.class-grid-add{border:0!important;border-radius:11px!important;background:transparent!important}.class-grid-add span{opacity:.12!important;color:#648a7a!important}.class-grid-add:hover,.class-grid-add:focus-visible{background:#eaf3eb!important}.class-grid-add:hover span,.class-grid-add:focus-visible span{opacity:.9!important}.class-grid-event{border:0!important;border-radius:11px!important;background:#cde8dc!important;color:#123f35!important;box-shadow:inset 3px 0 #34816b!important}.class-grid-event.is-ot{background:#e9ddc2!important;color:#604923!important;box-shadow:inset 3px 0 #a98648!important}@media(max-width:560px){.trainer-card:has(.class-view-tabs){padding:14px}.class-grid-controls{display:grid;grid-template-columns:1fr auto auto;gap:6px}.class-grid-controls>span{grid-column:1/-1}.class-grid-controls label{font-size:11px}.class-grid-controls select{min-width:64px;padding:7px 5px}.class-week{gap:5px}.class-day{min-width:0!important;padding:5px 2px!important;font-size:11px}}`;
  style.textContent += `.class-view-tabs button[aria-pressed=true]{background:#174e43!important;color:#fff!important;box-shadow:0 4px 12px #0a3c3026!important}.class-day[aria-pressed=true]{background:#d8ebe0!important;box-shadow:inset 0 0 0 1.5px #236253!important}@media(max-width:560px){.class-grid-controls>strong{grid-column:1/-1}.class-grid-controls .class-time-settings{grid-column:1;align-self:center}}`;
  style.textContent += `.class-day strong{white-space:nowrap;word-break:keep-all;font-size:12px;letter-spacing:-.04em}.class-grid-controls{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;column-gap:7px;row-gap:8px}.class-grid-controls>strong{grid-column:1/-1}.class-grid-controls .class-time-settings{grid-column:1;white-space:nowrap}.class-grid-controls label{white-space:nowrap;min-width:0}.class-grid-controls select{min-width:0;width:78px}@media(max-width:700px){.class-week{gap:4px}.class-week-days{gap:2px}.class-day{padding:5px 1px!important}.class-day strong{font-size:11px}.class-grid-controls{grid-template-columns:minmax(0,1fr) auto auto;gap:6px}.class-grid-controls>strong{grid-column:1/-1}.class-grid-controls .class-time-settings{grid-column:1}.class-grid-controls select{width:69px;padding:7px 4px}}.trainer-report-card{background:#e8f0ec;color:#173d3a}.trainer-report-card h3,.trainer-report-card h4,.trainer-report-card .trainer-field,.trainer-report-card .trainer-report-stat strong{color:#173d3a}.trainer-report-card .trainer-note,.trainer-report-card small,.trainer-report-card .lesson-workout-note{color:#48635d}.trainer-report-card .class-kind{color:#174d46;background:#d5e6df}.trainer-report-exercise{background:#f4f8f5;color:#173d3a}.trainer-report-exercise h4 small{color:#48635d}.trainer-report-chart{margin:16px 0;padding:15px;border:1px solid #cadcd1;border-radius:16px;background:#f7faf7}.trainer-report-chart h4{margin:0 0 4px;font-size:15px}.trainer-report-chart p{margin:0 0 14px;color:#48635d;font-size:12px}.trainer-report-chart-row{display:grid;grid-template-columns:minmax(88px,1fr) minmax(90px,2fr) auto;gap:9px;align-items:center;margin:10px 0;color:#173d3a;font-size:12px;font-weight:700}.trainer-report-chart-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.trainer-report-chart-track{height:13px;border-radius:999px;background:#dce9e1;overflow:hidden}.trainer-report-chart-fill{display:block;height:100%;border-radius:999px;background:#327a63}.trainer-report-chart-value{white-space:nowrap;color:#164f42}.trainer-report-details{margin:12px 0 18px;border:1px solid #cadcd1;border-radius:13px;padding:11px;background:#f7faf7}.trainer-report-details>summary{cursor:pointer;color:#174d46;font-weight:800}.trainer-report-card .lesson-workout-metrics small{color:#4b625d}.trainer-report-card .lesson-set-chips span{color:#35564e;background:#fff}@media(max-width:560px){.trainer-report-chart-row{grid-template-columns:minmax(74px,1fr) minmax(66px,1.4fr) auto;gap:6px;font-size:11px}}@media print{.trainer-report-details>summary{display:none}.trainer-report-details:not([open])>*:not(summary){display:block}}`;
  style.textContent += `body .trainer-panel .class-week-days .class-day strong{white-space:nowrap!important;overflow-wrap:normal!important;word-break:keep-all!important}`;
  const session = () => window.RefitAccountSession;
  const sameSession = captured => Boolean(captured && session()?.user?.id === captured.user.id);
  let activeRole = null;
  let viewEpoch = 0;
  let scheduleCopy=null,scheduleNotice='';
  const directoryState = {query:'',filter:'all',group:'all',page:1};
  let directoryRows=[],directoryOwner=null;
  const memberPeriods=new Map();
  const periodFor=id=>{
    const P=window.PacefitRecordPeriod;
    const current=memberPeriods.get(id);
    if(!current||!['all','day','week','month'].includes(current.mode)||!P.valid(current.anchor))memberPeriods.set(id,{mode:'all',anchor:P.day(new Date())});
    return memberPeriods.get(id);
  };
  const displayName=(owner,id,fallback)=>window.PacefitTrainerWorkspace.loadAliases?.(owner)?.[id]||fallback;
  const appRoot = document.querySelector('.app');
  const originalOverflow = document.body.style.overflow;
  function syncWorkspace() {
    const on = activeRole === 'trainer' && !overlay.hidden;
    overlay.classList.toggle('trainer-workspace',on);
    if (appRoot) appRoot.inert = on;
    document.body.style.overflow = on ? 'hidden' : originalOverflow;
  }
  const close = () => { scheduleCopy=null;scheduleNotice='';if (activeRole === 'trainer') { showEntry(); return; } viewEpoch++; overlay.querySelectorAll('video').forEach(video=>video.pause()); overlay.hidden = true; syncWorkspace(); button.focus(); };
  function showEntry() {
    viewEpoch++;
    activeRole = null;scheduleCopy=null;scheduleNotice='';
    overlay.querySelectorAll('video').forEach(video=>video.pause()); overlay.hidden = true;
    syncWorkspace();
    const profileBackdrop = document.getElementById('profileBackdrop');
    if (profileBackdrop) profileBackdrop.classList.remove('open');
    overlay.querySelectorAll('video').forEach(video=>video.pause()); overlay.hidden = true;
    entry.innerHTML = `<div class="role-entry-inner"><div class="role-entry-brand"><img src="./assets/brand/facefit-logo-social.png" alt=""><span class="role-entry-brand-copy"><strong>페이스핏</strong><small>운동 메이트</small></span></div><h1>오늘 할 일을<br>골라요</h1><p class="role-entry-intro">내 운동을 남기거나, 회원의 수업을 관리해요.</p><div class="role-choices"><button class="role-choice" id="enterPersonal" type="button"><span class="role-choice-mark" aria-hidden="true"><img src="./assets/ui-3d-web/profile.png" alt="" decoding="async"></span><strong>개인</strong><span>오늘 할 운동을 고르고 기록해요</span></button><button class="role-choice" id="enterTrainer" type="button"><span class="role-choice-mark" aria-hidden="true"><img src="./assets/ui-3d-web/workout-log.png" alt="" decoding="async"></span><strong>트레이너</strong><span>회원부터 고르고 수업을 기록하세요</span></button></div><p class="role-entry-note">회원 기록 공유와 대리 작성은 회원의 동의와 서버 연결이 필요합니다.</p></div>`;
    entry.hidden = false;
    entry.querySelector('#enterPersonal').onclick = () => {
      activeRole = 'personal'; entry.hidden = true;
      const state = bridge.getState();
      if (state && !state.profile && !state.onboardingSkipped && !state.demo && typeof window.openProfile === 'function') window.openProfile();
    };
    entry.querySelector('#enterTrainer').onclick = () => { activeRole = 'trainer'; entry.hidden = true; trainerLanding(); };
    entry.querySelector('#enterPersonal').focus();
  }
  const shell = (title, intro, body) => `<section class="trainer-panel" role="dialog" aria-modal="true" aria-label="트레이너와 회원"><div class="trainer-head"><div><img class="trainer-brand-logo" src="./assets/brand/facefit-logo-web.png" alt="페이스핏"><h2>${esc(title)}</h2><p>${esc(intro)}</p></div><button class="trainer-close" type="button" data-close>${activeRole === 'trainer' ? '화면 선택' : '닫기'}</button></div><div id="trainerContent">${body}</div>${activeRole==='trainer'?`<nav class="trainer-bottom-nav" aria-label="트레이너 화면 바로가기"><button type="button" data-bottom-trainer="members" aria-current="${/회원/.test(title)}"><span aria-hidden="true"><img src="./assets/ui-3d-web/profile.png" alt=""></span><small>회원</small></button><button type="button" data-bottom-trainer="schedule" aria-current="${/수업/.test(title)}"><span aria-hidden="true"><img src="./assets/ui-3d-web/journal.png" alt=""></span><small>오늘 수업</small></button><button type="button" data-bottom-trainer="notices" aria-current="${/공지/.test(title)}"><span aria-hidden="true"><img src="./assets/ui-3d-web/workout-log.png" alt=""></span><small>공지</small></button><button type="button" data-bottom-trainer="settings" aria-current="${/설정/.test(title)}"><span aria-hidden="true"><img src="./assets/ui-3d-web/workout-start.png" alt=""></span><small>설정</small></button></nav>`:''}</section>`;
  const trainerMenu={members:'회원 관리',schedule:'수업 일정 · 일지',notices:'공지게시판'};
  const menuOrder=()=>{try{const saved=JSON.parse(localStorage.getItem('pacefitTrainerMenuOrderV1')||'null');if(Array.isArray(saved)&&saved.length===3&&saved.every(key=>trainerMenu[key])&&new Set(saved).size===3)return saved;}catch{}return ['members','schedule','notices'];};
  const trainerNav=current=>current==='members'?'<div class="trainer-context-actions"><button type="button" class="trainer-subtle" id="trainerInviteShortcut">회원 초대 코드</button><button type="button" class="trainer-subtle" id="trainerIntakeInbox">문진 접수함</button></div>':'';

  const show = html => { if(!html.includes('id="classScheduleForm"')){scheduleCopy=null;scheduleNotice='';}overlay.innerHTML = html; overlay.hidden = false; syncWorkspace(); overlay.querySelector('[data-close]').onclick = close; overlay.querySelector('[data-close]').focus(); overlay.querySelectorAll('[data-mode]').forEach(tab => tab.onclick = () => tab.dataset.mode === 'member' ? memberView() : tab.dataset.mode === 'schedule' ? trainerScheduleView() : tab.dataset.mode === 'notices' ? noticeView() : trainerView());overlay.querySelectorAll('[data-bottom-trainer]').forEach(tab=>tab.onclick=()=>tab.dataset.bottomTrainer==='members'?trainerView():tab.dataset.bottomTrainer==='schedule'?trainerScheduleView():tab.dataset.bottomTrainer==='notices'?noticeView():lessonSettingsView());overlay.querySelectorAll('[data-nav-move]').forEach(button=>button.onclick=()=>{const order=menuOrder(),from=order.indexOf(button.dataset.navMove),to=from+Number(button.dataset.navDirection);if(to<0||to>=order.length)return;[order[from],order[to]]=[order[to],order[from]];localStorage.setItem('pacefitTrainerMenuOrderV1',JSON.stringify(order));const selected=overlay.querySelector('.trainer-nav [aria-current="true"]')?.dataset.mode;if(selected==='schedule')trainerScheduleView();else if(selected==='notices')noticeView();else trainerView();}); };
  function trainerLanding(){ return trainerScheduleView(seoulDay(new Date()),'today'); }
  const errorText = error => esc(error?.message || '서버에 연결하지 못했어요. 잠시 후 다시 시도해주세요.');
  const tryQuery = async work => { const epoch=viewEpoch, owner=session(); try { return await work(); } catch (error) { if(epoch===viewEpoch && sameSession(owner)) show(shell('연결 오류', '서버 설정을 확인해주세요.', `<p class="trainer-error">${errorText(error)}</p>`)); return null; } };
  const assertResult = result => { if (result?.error) throw result.error; return result?.data; };
  // Older production schemas do not yet have these optional sharing features.
  // Fall back only for missing schema; permission and network errors still surface.
  const schemaAvailable = {trainerSharing:true,poseSharing:true};
  async function optionalQuery(query, feature) {
    const result = await query;
    if (['42703','42P01','PGRST204','PGRST205'].includes(result?.error?.code)) {
      schemaAvailable[feature] = false;
      return {data:null,error:null};
    }
    return result;
  }

  function localView() {
    show(shell('트레이너와 함께 운동하기', '계정 서버를 연결하면 사용할 수 있어요.', `<div class="trainer-card"><h3>이렇게 사용할 수 있어요</h3><p>① 트레이너가 공유 코드를 만듭니다.<br>② 회원이 코드를 입력하고 기록 열람·대리 기록 권한을 선택합니다.<br>③ 트레이너와 회원이 같은 운동 기록에 코멘트를 남깁니다.<br>④ 허용한 경우 트레이너가 회원을 선택해 운동 기록을 대신 작성합니다.</p></div><p class="trainer-note">현재 사이트는 기기 내 저장 모드입니다. 계정 서버가 연결되기 전에는 다른 사람의 기록을 볼 수 없습니다.</p>`, false));
  }

  async function memberView() {
    const s = session();
    if (!s) return localView();
    if (!s.exerciseConsent) {
      show(shell('내 트레이너', '기록을 공유하려면 운동 정보의 서버 저장 동의가 필요해요.', '<p class="trainer-note">계정의 동의 설정에서 운동·신체 정보 저장을 켠 뒤 다시 열어주세요.</p>'));
      return;
    }
    const result = await tryQuery(async () => {
      const [links, ownProfile, shareRow] = await Promise.all([
        s.client.from('trainer_member_links').select('trainer_id,status,can_write,updated_at').eq('member_id',s.user.id),
        s.client.from('trainer_profiles').select('invite_code').eq('user_id',s.user.id).maybeSingle(),
        optionalQuery(s.client.from('member_trainer_shares').select('share_pose').eq('user_id',s.user.id).maybeSingle(),'poseSharing')
      ]).then(rows => rows.map(assertResult));
      const ids = (links || []).map(row => row.trainer_id);
      let profiles = ids.length ? assertResult(await optionalQuery(s.client.from('trainer_profiles').select('user_id,display_name,share_workouts_with_members').in('user_id',ids),'trainerSharing')) : [];
      if (ids.length && !schemaAvailable.trainerSharing) profiles = assertResult(await s.client.from('trainer_profiles').select('user_id,display_name').in('user_id',ids));
      const activeLinks=(links||[]).filter(row=>row.status==='active'),trainerIds=activeLinks.filter(row=>profiles.find(profile=>profile.user_id===row.trainer_id)?.share_workouts_with_members).map(row=>row.trainer_id);
      const shared=trainerIds.length?assertResult(await optionalQuery(s.client.from('trainer_shared_workouts').select('id,trainer_id,workout_date,title,items,note').in('trainer_id',trainerIds).order('workout_date',{ascending:false}).limit(30),'trainerSharing'))||[]:[];
      const notices=activeLinks.length?await s.client.from('trainer_announcements').select('id,trainer_id,title,body,created_at,audience_type,attachment_path,attachment_name,attachment_mime').in('trainer_id',activeLinks.map(row=>row.trainer_id)).order('created_at',{ascending:false}).limit(20):{data:[],error:null};
      const lessons=activeLinks.length?await s.client.from('trainer_class_sessions').select('id,trainer_id,session_at,duration_minutes,title,status,session_type').eq('member_id',s.user.id).gte('session_at',new Date().toISOString()).neq('status','cancelled').order('session_at',{ascending:true}).limit(12):{data:[],error:null};
      return { links: links || [], ownInviteCode: ownProfile?.invite_code || '', sharePose:shareRow?.share_pose===true, names: Object.fromEntries((profiles || []).map(row => [row.user_id,row.display_name])), shared, notices:notices.error?[]:(notices.data||[]), lessons:lessons.error?[]:(lessons.data||[]),lessonError:lessons.error?.message||'' };
    });
    if (!sameSession(s)) return;
    if (!result) return;
    const active = result.links.filter(row => row.status === 'active');
    const memberNotices=`<details class="trainer-card trainer-notice-list"><summary>트레이너 공지 ${result.notices.length}건</summary>${result.notices.length?result.notices.map(row=>`<article class="trainer-log"><h4>${esc(row.title)}</h4><small>${esc(result.names[row.trainer_id]||'트레이너')} · ${esc(new Date(row.created_at).toLocaleString('ko-KR'))}</small><p>${esc(row.body)}</p>${noticeAttachment(row)}</article>`).join(''):'<p class="trainer-empty">연결된 트레이너의 공지가 없습니다.</p>'}</details>`;
    const memberLessons=`<section class="trainer-card"><h3>내 수업 일정</h3>${result.lessonError?`<p class="trainer-error">수업 일정을 불러오지 못했어요. ${esc(result.lessonError)}</p>`:''}${result.lessons.length?result.lessons.map(row=>`<div class="trainer-log"><strong>${esc(row.session_type||'PT')} · ${esc(row.title||'수업')}</strong><p>${esc(new Intl.DateTimeFormat('ko-KR',{dateStyle:'full',timeStyle:'short',timeZone:'Asia/Seoul'}).format(new Date(row.session_at)))} · ${Number(row.duration_minutes)||50}분</p><small>${esc(result.names[row.trainer_id]||'트레이너')}</small></div>`).join(''):'<p class="trainer-empty">예정된 수업이 없습니다.</p>'}</section>`;
    show(shell('내 트레이너', '트레이너와 기록을 공유해요.', `${memberNotices}${memberLessons}<div class="trainer-card"><h3>트레이너 코드 등록</h3><p>연결하면 프로필과 운동 기록을 트레이너와 함께 확인합니다.</p><label class="trainer-field">트레이너 코드<input id="trainerInviteCode" maxlength="32" autocomplete="off" placeholder="예: ABCD-EFGH-IJKL-MNOP"></label><label class="trainer-permission-choice"><input id="trainerManagementConsent" type="checkbox"><span><strong>회원 관리에 필요한 트레이너 기능을 허용합니다</strong><small>연결된 트레이너의 운동 기록 대리 작성과 수업일지 작성을 허용하고, 저장 동의한 식단 기록·사진 및 자세 체크 요약을 공유합니다. 식단 서버 저장 동의가 꺼져 있으면 식단은 공유되지 않습니다. 카메라 영상과 AI 사진 분석은 포함되지 않으며, 언제든 권한을 바꿀 수 있습니다.</small></span></label><button class="trainer-primary" id="joinTrainer" type="button">동의하고 코드 등록</button></div>${active.length?`<div class="trainer-card"><h3>자세 체크 공유</h3><p>요약 결과만 공유하며 카메라 영상은 저장하거나 전송하지 않습니다.</p><label class="trainer-row trainer-note"><span>연결된 트레이너가 자세 체크 결과 보기</span><input id="sharePoseChoice" type="checkbox" ${result.sharePose?'checked':''}></label></div>`:''}<div class="trainer-card"><h3>트레이너가 공개한 운동</h3>${result.shared.length?result.shared.map(row=>`<div class="trainer-log"><h4>${esc(row.title)}</h4><small>${esc(result.names[row.trainer_id]||'트레이너')} · ${esc(row.workout_date)}</small><p>${(row.items||[]).map(trainerItemMarkup).join('<br>')}</p>${row.note?`<p>${esc(row.note)}</p>`:''}</div>`).join(''):'<p class="trainer-empty">공개된 운동 기록이 없어요.</p>'}</div><h3>연결된 트레이너</h3>${active.length ? active.map(row => `<div class="trainer-card"><div class="trainer-row"><strong>${esc(result.names[row.trainer_id]||'트레이너')}</strong><button class="trainer-subtle" data-revoke="${esc(row.trainer_id)}" type="button">연결 해제</button></div><label class="trainer-permission-choice"><input type="checkbox" data-write="${esc(row.trainer_id)}" ${row.can_write?'checked':''}><span><strong>이 트레이너의 운동 대리 작성 허용</strong><small>끄면 이후 이 트레이너는 회원 이름으로 운동 기록을 추가할 수 없습니다.</small></span></label></div>`).join('') : '<p class="trainer-empty">아직 연결된 트레이너가 없어요.</p>'}<p class="trainer-note">공유 권한은 계정 설정에서 변경할 수 있습니다. 운동 사진은 이 기기에만 저장되어 트레이너에게 보이지 않습니다.</p>`));
    bindNoticeDownloads();
    window.PacefitPTSheet?.mountMember(overlay.querySelector('#trainerContent'),{client:s.client,memberId:s.user.id,guard:()=>sameSession(s)});
    window.PacefitOTConnections?.mountMember(overlay.querySelector('#trainerContent'));
    const poseChoice=overlay.querySelector('#sharePoseChoice');
    if(poseChoice){poseChoice.disabled=!schemaAvailable.poseSharing;if(!schemaAvailable.poseSharing)poseChoice.closest('.trainer-card').insertAdjacentHTML('beforeend','<p class="trainer-note">현재 서버는 자세 결과 공유를 지원하지 않습니다.</p>');poseChoice.onchange=async event=>{if(!schemaAvailable.poseSharing)return;const {error}=await s.client.rpc('set_member_pose_sharing',{enabled:event.target.checked});if(error){event.target.checked=!event.target.checked;alert('자세 기록 공유 설정을 저장하지 못했습니다. 서버 설정을 확인해주세요.')}};}
    overlay.querySelector('#joinTrainer').onclick = async () => {
      const code = overlay.querySelector('#trainerInviteCode').value.trim();
      const showCodeError = message => {
        overlay.querySelector('#trainerContent > .trainer-error')?.remove();
        overlay.querySelector('#trainerContent').insertAdjacentHTML('afterbegin', `<p class="trainer-error" role="alert">${esc(message)}</p>`);
      };
      if (!/^[A-Za-z0-9-]{12,32}$/.test(code)) { showCodeError('트레이너 코드를 확인해주세요.'); overlay.querySelector('#trainerInviteCode').focus(); return; }
      if (code.replace(/[^A-Za-z0-9]/g, '').toUpperCase() === result.ownInviteCode) {
        showCodeError('현재 로그인한 계정의 코드입니다. 회원은 별도 계정으로 로그인해 이 트레이너 코드를 등록해야 합니다.');
        return;
      }
      const consent=overlay.querySelector('#trainerManagementConsent');
      if(!consent.checked){showCodeError('트레이너와 연결하려면 회원 관리 권한 범위를 확인하고 동의해주세요.');consent.focus();return;}
      const {data:dietConsent,error:dietReadError}=await s.client.from('diet_consents').select('server_storage,ai_photo_analysis,share_with_trainer,notice_version').eq('user_id',s.user.id).maybeSingle();
      if(dietReadError){showCodeError('식단 공유 동의를 확인할 수 없어 연결하지 않았습니다. 다시 시도해주세요.');return;}
      const {error} = await s.client.rpc('join_trainer',{code,allow_trainer_write:true});
      if (error) { showCodeError(error.message === 'Invalid trainer code' ? '코드를 찾을 수 없습니다. 트레이너 화면에 표시된 코드를 다시 확인해주세요.' : error.message || '트레이너 연결에 실패했어요.'); return; }
      const permissionErrors=[];
      if(schemaAvailable.poseSharing){const {error:poseError}=await s.client.rpc('set_member_pose_sharing',{enabled:true});if(poseError)permissionErrors.push('자세 결과 공유');}
      if(dietConsent?.server_storage===true){const consentRow={user_id:s.user.id,server_storage:true,ai_photo_analysis:dietConsent.ai_photo_analysis===true,share_with_trainer:true,notice_version:'2026-11-18-trainer-management-v1',accepted_at:new Date().toISOString()};const {error:shareError}=await s.client.from('diet_consents').upsert(consentRow,{onConflict:'user_id'});if(shareError)permissionErrors.push('식단 공유');else{const {error:eventError}=await s.client.from('diet_consent_events').insert(consentRow);if(eventError)permissionErrors.push('식단 공유 동의 이력');}}
      if(permissionErrors.length)alert(`트레이너 연결과 운동 대리 작성은 완료했지만 ${permissionErrors.join(', ')} 설정은 저장되지 않았습니다. 계정의 트레이너 권한 설정에서 확인해주세요.`);
      else if(dietConsent?.server_storage!==true)alert('트레이너 연결을 완료했습니다. 식단은 서버 저장 동의가 꺼져 있어 공유되지 않습니다.');
      memberView();
    };
    overlay.querySelectorAll('[data-write]').forEach(input => input.onchange = async () => {
      const {error} = await s.client.rpc('set_trainer_access',{target_trainer:input.dataset.write,allow_trainer_write:input.checked,revoke_link:false});
      if (error) { input.checked = !input.checked; alert('권한 변경에 실패했어요.'); }
    });
    overlay.querySelectorAll('[data-revoke]').forEach(control => control.onclick = async () => {
      if (!confirm('트레이너의 기록 열람과 대리 작성 권한을 해제할까요?')) return;
      const {error} = await s.client.rpc('set_trainer_access',{target_trainer:control.dataset.revoke,allow_trainer_write:false,revoke_link:true});
      if (error) alert('연결 해제에 실패했어요.'); else memberView();
    });
  }

  async function trainerView() {
    const epoch = ++viewEpoch;
    const s = session();
    if (!s) return localView();
    show(shell('회원 관리', 'PACEFIT · 트레이너 작업공간', '<p class="trainer-note" role="status">회원 불러오는 중…</p>'));
    let profileResult = await optionalQuery(s.client.from('trainer_profiles').select('user_id,display_name,invite_code,share_workouts_with_members').eq('user_id',s.user.id).maybeSingle(),'trainerSharing');
    if (!sameSession(s) || epoch !== viewEpoch) return;
    if (!schemaAvailable.trainerSharing) profileResult = await s.client.from('trainer_profiles').select('user_id,display_name,invite_code').eq('user_id',s.user.id).maybeSingle();
    if (!sameSession(s) || epoch !== viewEpoch) return;
    if (profileResult.error) { show(shell('트레이너 화면', '서버 설정을 확인해주세요.', `<p class="trainer-error">${errorText(profileResult.error)}</p>`)); return; }
    const profile = profileResult.data;
    if (!profile) {
      show(shell('트레이너 화면', '회원에게 공유할 코드를 만드세요.', '<div class="trainer-card"><h3>트레이너 이름 등록</h3><p>회원에게 보일 이름을 적어주세요. 전문 자격 확인 기능은 아직 없습니다.</p><label class="trainer-field">표시 이름<input id="trainerName" maxlength="60" placeholder="예: 김 트레이너"></label><button class="trainer-primary" id="createTrainer" type="button">코드 만들기</button></div>'));
      overlay.querySelector('#createTrainer').onclick = async () => {
        const name = overlay.querySelector('#trainerName').value.trim();
        if (!name || name.length > 60) return;
        const {error} = await s.client.rpc('create_trainer_profile',{trainer_name:name});
        if (error) alert('트레이너 코드 생성에 실패했어요.'); else trainerView();
      };
      return;
    }
    const result = await tryQuery(async () => {
      const links = assertResult(await s.client.from('trainer_member_links').select('member_id,can_write,status').eq('trainer_id',s.user.id).eq('status','active')) || [];
      const ids = links.map(row => row.member_id);
      // The list needs names and workouts, not potentially large report images.
      const records = ids.length ? assertResult(await s.client.from('user_app_data').select('user_id,profile:payload->profile,logs:payload->logs,updated_at').in('user_id',ids)) || [] : [];
      const diets=ids.length?await s.client.from('diet_entries').select('user_id,food_name,entry_date,created_at').in('user_id',ids).order('created_at',{ascending:false}).limit(12):{data:[],error:null};
      const comments=ids.length?await s.client.from('record_comments').select('member_id,log_key,author_id,created_at').in('member_id',ids).order('created_at',{ascending:false}).limit(300):{data:[],error:null};
       const since=new Date(Date.now()-45*86400000).toISOString();
       const sessions=await s.client.from('trainer_class_sessions').select('id,member_id,session_at,duration_minutes,title,status,session_type').eq('trainer_id',s.user.id).gte('session_at',since).order('session_at',{ascending:true}).limit(200);
       const sessionRows=sessions.error?[]:(sessions.data||[]).filter(row=>row.status!=='cancelled');
       const journals=sessionRows.length?await s.client.from('trainer_lesson_journals').select('session_id,member_id,lesson_summary,next_steps,lesson_completed').in('session_id',sessionRows.map(row=>row.id)):{data:[],error:null};
       return {links,diets:diets.error?[]:(diets.data||[]),dietError:diets.error?.message||'',comments:comments.error?[]:(comments.data||[]),commentError:comments.error?.message||'',sessions:sessionRows,journals:journals.error?[]:(journals.data||[]),journalError:journals.error?.message||'',sessionError:sessions.error?.message||'',records:Object.fromEntries(records.map(row=>[row.user_id,{user_id:row.user_id,updated_at:row.updated_at,payload:{profile:row.profile,logs:row.logs}}]))};
    });
    if (!sameSession(s) || epoch !== viewEpoch) return;
    if (!result) return;
    const code = profile.invite_code.replace(/(.{4})/g,'$1-').replace(/-$/,'');
    const directOptions={session:s,guard:()=>sameSession(s),onChanged:trainerView};
    const directResult=window.PacefitDirectClients?await window.PacefitDirectClients.list(directOptions):{rows:[],error:''};
    if(!sameSession(s)||epoch!==viewEpoch)return;
    try{const direct=await window.PacefitDirectSchedule.read(s,new Date(Date.now()-45*86400000).toISOString(),null,()=>sameSession(s));result.sessions.push(...direct.sessions.filter(r=>r.status!=='cancelled'));result.sessions.sort((a,b)=>a.session_at.localeCompare(b.session_at));result.journals.push(...direct.journals);}catch(error){result.sessionError=[result.sessionError,'직접 등록 회원 일정 조회 실패: '+error.message].filter(Boolean).join(' · ');}
    if(!sameSession(s)||epoch!==viewEpoch)return;
    const rawRows = [...window.PacefitTrainerWorkspace.members(result.links,result.records),...directResult.rows];
    const rows = window.PacefitTrainerWorkspace.aliasRows?.(rawRows,s.user.id)||rawRows;
    const gaps=rows.filter(row=>row.status==='attention'||row.status==='empty');
    const latestCommentByThread=new Map();
    result.comments.forEach(row=>{const key=`${row.member_id}:${row.log_key}`;if(!latestCommentByThread.has(key))latestCommentByThread.set(key,row)});
    const unanswered=[...latestCommentByThread.values()].filter(row=>row.author_id!==s.user.id);
    const named=id=>rows.find(row=>row.id===id)?.name||'연결 회원';
    const recentWorkout=Object.values(result.records).flatMap(record=>(Array.isArray(record.payload?.logs)?record.payload.logs:[]).filter(log=>/^\d{4}-\d{2}-\d{2}$/.test(log.date||'')).map(log=>({kind:'운동',name:named(record.user_id),date:log.date,title:log.title||`${(log.items||[]).length}개 종목`,memberId:record.user_id,section:'workout'})));
    const recentDiet=result.diets.map(row=>({kind:'식단',name:named(row.user_id),date:row.entry_date,title:row.food_name||'식단 기록',memberId:row.user_id,section:'diet'}));
    const recent=[...recentWorkout,...recentDiet].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,8);
    const upcoming=result.sessions.find(row=>new Date(row.session_at)>=new Date());
    const journalBySession=new Map(result.journals.map(row=>[row.session_id,row]));
    const completed=result.sessions.filter(row=>new Date(row.session_at)<new Date()&&journalBySession.get(row.id)?.lesson_completed);
    const lastForMember=memberId=>completed.filter(row=>row.member_id===memberId).at(-1);
    const lastSession=upcoming?lastForMember(upcoming.member_id):null;
    const unfinished=result.sessions.filter(row=>new Date(row.session_at)<new Date()&&!journalBySession.get(row.id)?.lesson_completed).length;
    const missingPlans=completed.filter(row=>!String(journalBySession.get(row.id)?.next_steps||'').trim()).length;
    const nextClassMarkup=`<section class="trainer-card tw-next-class"><h3>다음 수업</h3>${result.sessionError?`<p class="trainer-error">일정을 불러오지 못했어요. ${esc(result.sessionError)}</p>`:''}${upcoming?`<strong>${esc(named(upcoming.member_id))} · ${esc(upcoming.session_type||'PT')} 수업</strong><p>${esc(new Intl.DateTimeFormat('ko-KR',{dateStyle:'full',timeStyle:'short',timeZone:'Asia/Seoul'}).format(new Date(upcoming.session_at)))} · ${Number(upcoming.duration_minutes)||50}분</p>${lastSession?`<p class="trainer-note">지난 수업: ${esc(journalBySession.get(lastSession.id)?.lesson_summary||'요약 없음')}</p>`:''}<div class="trainer-row"><button class="trainer-primary" type="button" data-next-class="${esc(upcoming.id)}">일지 시작</button><button class="trainer-subtle" type="button" data-next-member="${esc(upcoming.member_id)}">지난 기록 보기</button></div>`:'<p class="trainer-empty">시간표에서 수업을 추가하세요.</p>'}</section>`;
    const tasksMarkup=`<section class="trainer-card tw-tasks"><h3>오늘 확인할 일</h3>${result.journalError?`<p class="trainer-error">수업일지 상태를 불러오지 못했어요.</p>`:`<p>최근 45일 일정(최대 200건) 중 미완성 일지 ${unfinished}건 · 다음 수업 계획 미작성 ${missingPlans}건</p>`}${result.commentError?'<p class="trainer-error">코멘트 상태를 불러오지 못했어요.</p>':`<p>최근 코멘트(최대 300건) 중 회원 답변 대기 ${unanswered.length}건 · 7일 이상 운동 기록 공백 ${gaps.length}명</p>`}<div class="trainer-row"><button type="button" class="trainer-subtle" data-task="schedule">수업 일정·일지</button><button type="button" class="trainer-subtle" data-task="comments" ${unanswered.length?'':'disabled'}>답변할 코멘트</button><button type="button" class="trainer-subtle" data-task="gaps" ${gaps.length?'':'disabled'}>기록 공백 회원</button></div></section>`;
    const recentMarkup=`<section class="trainer-card tw-recent"><h3>최근 회원 기록</h3><p class="trainer-note">공유를 허용한 회원의 운동·식단 기록입니다.</p>${result.dietError?`<p class="trainer-error">식단 기록을 불러오지 못했습니다. ${esc(result.dietError)}</p>`:''}${recent.length?recent.map(item=>`<button type="button" class="tw-recent-row tw-recent-row--${item.section}" data-recent-member="${esc(item.memberId)}" data-recent-section="${item.section}"><span class="class-kind">${item.kind}</span><strong>${esc(item.name)}</strong><span>${esc(item.title)}</span><time>${esc(item.date)}</time></button>`).join(''):'<p class="trainer-empty">최근 공유 기록이 없습니다.</p>'}</section>`;
    directoryRows=rows;directoryOwner=s.user.id;
    show(shell('회원 관리', '페이스핏 · 트레이너 작업공간', `${trainerNav("members")}<div class="tw-layout"><section><h3>관리할 회원부터 선택하세요</h3><details class="tw-help"><summary>회원 상태 안내</summary><p class="trainer-note">공유 운동 기준 · 7일 이상 기록이 없는 회원을 확인하세요. 공유 데이터 없음은 미동의·미저장 등으로 조회되지 않은 상태이며 이유를 단정하지 않습니다. 트레이너가 별도로 작성한 수업 기록은 회원 상세에서 확인하세요.</p></details><button type="button" class="trainer-primary dc-register-entry" id="trainerDirectRegister">+ 회원 직접 등록</button><button type="button" class="trainer-subtle" id="trainerClientBin">삭제·보관함</button>${directResult.error?`<p class="dc-load-error">${esc(directResult.error)}</p>`:''}<div id="trainerDirectory"></div>${!rows.length?'<p class="trainer-empty">아직 연결된 회원이 없어요. 초대 코드를 회원에게 전달하세요.</p>':''}</section><aside class="tw-sidebar"><details class="trainer-card tw-management-setting"><summary>회원 초대 코드</summary><div class="trainer-code">${esc(code)}</div><p>회원이 연결과 정보 공유에 동의해야 볼 수 있어요.</p></details></aside></div>${recentMarkup}${tasksMarkup}`));
    window.PacefitTrainerWorkspace.mount(overlay.querySelector('#trainerDirectory'),rows,directoryState,memberRecords,{groups:window.PacefitTrainerWorkspace.loadGroups(s.user.id),onManageMember:id=>window.PacefitDirectClients.manage(directOptions,id.slice(7)),onGroupChange:(memberId,group)=>{if(!sameSession(s))return false;if(memberId.startsWith('direct:'))return window.PacefitDirectClients.changeKind(directOptions,memberId.slice(7),group);const ok=window.PacefitTrainerWorkspace.saveGroup(s.user.id,memberId,group);if(!ok)alert('회원 분류를 저장하지 못했습니다. 브라우저 저장 공간을 확인해주세요.');return ok;}});
    overlay.querySelector('#trainerClientBin').onclick=()=>window.PacefitDirectClients.bin(directOptions);
    const directRegister=overlay.querySelector('#trainerDirectRegister');if(directRegister)directRegister.onclick=()=>window.PacefitDirectClients.register(directOptions);
    overlay.querySelector('[data-next-class]')?.addEventListener('click',async event=>{const row=result.sessions.find(item=>item.id===event.currentTarget.dataset.nextClass);if(!row)return;await trainerScheduleView(seoulDay(new Date(row.session_at)),'today');overlay.querySelector('[data-open-lesson="'+row.id+'"]')?.click();});
    overlay.querySelector('[data-next-member]')?.addEventListener('click',event=>memberRecords(event.currentTarget.dataset.nextMember,'workout'));
    overlay.querySelector('[data-task="records"]')?.addEventListener('click',()=>{const section=overlay.querySelector('.tw-recent');if(section)section.open=true;section?.scrollIntoView({behavior:'smooth'});});
    overlay.querySelector('[data-task="schedule"]')?.addEventListener('click',()=>trainerScheduleView());
    overlay.querySelector('[data-task="comments"]')?.addEventListener('click',()=>memberRecords(unanswered[0].member_id,'workout'));
    overlay.querySelector('[data-task="gaps"]')?.addEventListener('click',()=>{const directory=overlay.querySelector('#trainerDirectory');directory.querySelector('.tw-extra-filters')?.setAttribute('open','');directory.querySelector('[data-filter="attention"]')?.click();directory.scrollIntoView({behavior:'smooth'});});
    overlay.querySelectorAll('[data-recent-member]').forEach(button=>button.onclick=()=>memberRecords(button.dataset.recentMember,button.dataset.recentSection));
    for(const [selector,label] of [['.tw-recent',`최근 회원 기록 · ${recent.length}건`],['.tw-tasks',`오늘 확인할 일 · ${unfinished+missingPlans+unanswered.length+gaps.length}건`]]){
      const panel=overlay.querySelector(selector);if(!panel)continue;
      const fold=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('div');
      fold.className=panel.className;summary.textContent=label;body.className='tw-fold-body';
      while(panel.firstChild)body.appendChild(panel.firstChild);
      const heading=body.querySelector('h3');if(heading&&typeof heading.remove==='function')heading.remove();
      if(typeof fold.append==='function'&&typeof panel.replaceWith==='function'){fold.append(summary,body);panel.replaceWith(fold);}
    }
    const invite=overlay.querySelector('.tw-sidebar .tw-management-setting');
    overlay.querySelector('#trainerIntakeInbox')?.addEventListener('click',()=>window.PacefitOTAdmin?.open());
    const inviteButton=overlay.querySelector('#trainerInviteShortcut');
    if(invite&&inviteButton){invite.classList.add?.('tw-invite-inline');overlay.querySelector('.trainer-context-actions')?.after?.(invite);inviteButton.onclick=()=>{invite.open=!invite.open;if(invite.open)invite.scrollIntoView({behavior:'smooth',block:'start'});};}
    const sidebar=overlay.querySelector('.tw-sidebar');if(sidebar&&typeof sidebar.remove==='function')sidebar.remove();

  }

  const noticeBucket='trainer-notice-files';
  const noticeTypes=window.PacefitNoticeMedia.types;
  const noticeAttachment=row=>window.PacefitNoticeMedia.markup(row);
  function bindNoticeDownloads(){
    const s=session(),epoch=viewEpoch;if(!s)return;
    window.PacefitNoticeMedia.bind(overlay,s.client.storage.from(noticeBucket),()=>sameSession(s)&&epoch===viewEpoch&&!overlay.hidden);
  }
  async function noticeView() {
    const epoch=++viewEpoch,s=session();if(!s)return localView();
    show(shell('공지게시판','연결된 회원에게 공지할 내용을 작성해요.','<p class="trainer-note" role="status">공지글을 불러오는 중…</p>'));
    const [postReply,linkReply]=await Promise.all([
      s.client.from('trainer_announcements').select('id,title,body,created_at,audience_type,recipient_ids,attachment_path,attachment_name,attachment_mime').eq('trainer_id',s.user.id).order('created_at',{ascending:false}).limit(50),
      s.client.from('trainer_member_links').select('member_id,status').eq('trainer_id',s.user.id).eq('status','active')
    ]);
    if(!sameSession(s)||epoch!==viewEpoch)return;
    const error=postReply.error||linkReply.error,posts=postReply.data||[],ids=(linkReply.data||[]).map(row=>row.member_id);
    const memberReply=ids.length?await s.client.from('user_app_data').select('user_id,profile:payload->profile').in('user_id',ids):{data:[],error:null};
    if(!sameSession(s)||epoch!==viewEpoch)return;
    const memberNames=new Map((memberReply.data||[]).map(row=>[row.user_id,String(row.profile?.name||row.profile?.nickname||'').trim()]));
    const groups=window.PacefitTrainerWorkspace.loadGroups(s.user.id);
    const labels={legacy_all:'기존 전체 공지',all:'전체 회원',member:'특정 회원',pt:'PT 회원',ot:'OT 회원',management:'관리 회원'};
    const memberChoices=ids.map(id=>`<label class="trainer-recipient"><input type="checkbox" name="recipient" value="${esc(id)}"><span>${esc(memberNames.get(id)||`회원 ${id.slice(0,8)}`)}</span></label>`).join('');
    show(shell('공지게시판','연결된 회원에게 공지할 내용을 작성해요.',`${trainerNav('notices')}<section class="trainer-card"><h3>새 공지 작성</h3><form id="trainerNoticeForm"><label class="trainer-field">제목<input name="title" maxlength="100" required placeholder="예: 이번 주 수업 안내"></label><label class="trainer-field">내용<textarea name="body" maxlength="4000" required placeholder="회원들에게 알릴 내용을 입력하세요"></textarea></label><label class="trainer-field">공개 대상<select name="audience_type"><option value="all">전체 회원</option><option value="pt">PT 회원</option><option value="ot">OT 회원</option><option value="management">관리 회원</option><option value="member">특정 회원 선택</option></select></label><div class="trainer-recipient-panel" data-member-choices hidden><label class="trainer-field">회원 검색<input type="search" data-recipient-search placeholder="이름으로 찾기" autocomplete="off"></label><div class="trainer-recipient-list">${memberChoices}</div><small>여러 명을 선택할 수 있어요.</small></div><p class="trainer-note">현재 연결된 회원과 분류를 기준으로 발행 시 수신자가 정해집니다. 연결이 해제되면 공지 접근도 중단됩니다.</p><label class="trainer-file-picker"><span class="trainer-file-heading">이미지·동영상·파일 첨부 (선택, 10MB 이하 · 동영상은 MP4 권장)</span><span class="trainer-file-button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>파일 선택</span><input name="attachment" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,.mov,application/pdf,text/plain,.docx,.xlsx"><small data-file-name>선택된 파일 없음</small></label><button type="submit" class="trainer-primary" ${ids.length?'':'disabled'}>공지 올리기</button><p class="trainer-error" data-notice-error hidden></p></form></section><section class="trainer-card"><h3>올린 공지 ${posts.length}개</h3><label class="trainer-notice-search">공지 검색<input type="search" data-notice-search placeholder="제목이나 내용으로 찾기" autocomplete="off"></label>${error?`<p class="trainer-error">공지글을 불러오지 못했습니다. ${errorText(error)}</p>`:''}${posts.map(row=>`<article class="trainer-log"><h4>${esc(row.title)}</h4><small>${esc(labels[row.audience_type]||'공지')} · ${esc(new Date(row.created_at).toLocaleString('ko-KR'))}</small><p>${esc(row.body)}</p>${noticeAttachment(row)}<button type="button" class="trainer-subtle" data-delete-notice="${esc(row.id)}" data-attachment-path="${esc(row.attachment_path||'')}">삭제</button></article>`).join('')||'<p class="trainer-empty">전달할 내용이 있으면 새 공지부터 작성하세요.</p>'}</section>`));
    bindNoticeDownloads();
    overlay.querySelector('[data-notice-search]').oninput=event=>{const term=event.target.value.trim().toLocaleLowerCase();overlay.querySelectorAll('.trainer-log').forEach(card=>{card.hidden=!!term&&!card.textContent.toLocaleLowerCase().includes(term);});};
     const form=overlay.querySelector('#trainerNoticeForm'),audience=form.elements.audience_type;
    const memberPanel=form.querySelector('[data-member-choices]');
    audience.onchange=()=>{memberPanel.hidden=audience.value!=='member';};
    form.querySelector('[data-recipient-search]').oninput=event=>{const term=event.target.value.trim().toLocaleLowerCase();memberPanel.querySelectorAll('.trainer-recipient').forEach(row=>{row.hidden=!!term&&!row.textContent.toLocaleLowerCase().includes(term);});};
    form.elements.attachment.onchange=()=>{form.querySelector('[data-file-name]').textContent=form.elements.attachment.files[0]?.name||'선택된 파일 없음';};
    form.onsubmit=async event=>{event.preventDefault();const button=form.querySelector('[type=submit]'),errorBox=form.querySelector('[data-notice-error]'),title=form.elements.title.value.trim(),body=form.elements.body.value.trim(),type=audience.value;
      const recipientIds=type==='member'?[...form.querySelectorAll('[name="recipient"]:checked')].map(input=>input.value).filter(id=>ids.includes(id)):type==='all'?ids:ids.filter(id=>(groups[id]||'management')===type);
      const file=form.elements.attachment.files[0];
      const fail=message=>{errorBox.textContent=message;errorBox.hidden=false;button.disabled=false;};
      if(!title||!body)return;if(!recipientIds.length)return fail(type==='member'?'공지 받을 회원을 한 명 이상 선택해주세요.':'선택한 대상에 연결된 회원이 없습니다.');
      if(file&&(!noticeTypes[file.type]||file.size>10485760))return fail('첨부는 JPG·PNG·WebP·MP4·WebM·MOV·PDF·TXT·DOCX·XLSX 파일, 최대 10MB까지 가능합니다.');
      button.disabled=true;const {data:created,error:saveError}=await s.client.from('trainer_announcements').insert({trainer_id:s.user.id,title,body,audience_type:type,recipient_ids:recipientIds}).select('id').single();
      if(saveError)return fail(errorText(saveError));
      if(file){const path=`${s.user.id}/${created.id}/${crypto.randomUUID()}.${noticeTypes[file.type]}`;
        const upload=await s.client.storage.from(noticeBucket).upload(path,file,{contentType:file.type,upsert:false});
        if(upload.error)return fail('공지는 게시됐지만 첨부 파일은 저장되지 않았습니다. 공지를 삭제하고 다시 올려주세요.');
        const updated=await s.client.from('trainer_announcements').update({attachment_path:path,attachment_name:file.name.slice(0,180),attachment_mime:file.type}).eq('id',created.id).eq('trainer_id',s.user.id);
        if(updated.error)return fail('공지는 게시됐지만 첨부 연결에 실패했습니다. 공지를 삭제하고 다시 올려주세요.');
      }
      noticeView();
    };
    overlay.querySelectorAll('[data-delete-notice]').forEach(button=>button.onclick=async()=>{if(!confirm('이 공지를 삭제할까요?'))return;button.disabled=true;const {error:removeError}=await s.client.from('trainer_announcements').delete().eq('id',button.dataset.deleteNotice).eq('trainer_id',s.user.id);if(removeError){alert('공지를 삭제하지 못했습니다.');button.disabled=false;return;}if(button.dataset.attachmentPath)await s.client.storage.from(noticeBucket).remove([button.dataset.attachmentPath]);noticeView();});
  }

  const localDay = (date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const seoulDay = date => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
  const shiftDate = (date, days) => { const next = new Date(date); next.setDate(next.getDate()+days); return next; };
  const sessionDate = row => new Date(row.session_at);
  const lessonSettingDefaults={show_workout:true,show_summary:true,show_media:true,show_private_notes:true,default_sets:1};
  const lessonTemplateKey=trainerId=>`pacefitLessonInkTemplateV1:${trainerId}`;
  const readLessonTemplate=trainerId=>{try{return localStorage.getItem(lessonTemplateKey(trainerId))||'';}catch{return '';}};
  // Compare the exact version that supplied the displayed form; never overwrite a newer edit.
  async function saveTrainerVersion(client,table,keys,values,version){
    const updated_at=new Date(Math.max(Date.now(),(Date.parse(version)||0)+1)).toISOString();
    let request=version===null?client.from(table).insert({...keys,...values,updated_at}):client.from(table).update({...values,updated_at});
    if(version!==null){for(const [key,value] of Object.entries(keys))request=request.eq(key,value);request=request.eq('updated_at',version);}
    const {data,error}=await request.select('updated_at').maybeSingle();
    if(error?.code==='23505'||(!error&&!data))throw Error('다른 기기에서 이 내용을 변경했어요. 입력 내용은 유지됩니다. 복사해 둔 뒤 화면을 다시 열어 최신 기록을 확인해주세요.');
    if(error)throw error;
    return data.updated_at;
  }
  const readLessonSettings=async s=>{
    const reply=await s.client.from('trainer_lesson_settings').select('show_workout,show_summary,show_media,show_private_notes,default_sets,updated_at').eq('trainer_id',s.user.id).maybeSingle();
    return {...lessonSettingDefaults,...(reply.data||{}),_readError:reply.error||null};
  };
  async function mountOwnSharing(s,epoch){
    const result=await optionalQuery(s.client.from('trainer_profiles').select('share_workouts_with_members').eq('user_id',s.user.id).maybeSingle(),'trainerSharing');
    if(!sameSession(s)||epoch!==viewEpoch)return;
    const host=overlay.querySelector('#trainerOwnSharing');if(!host)return;
    if(result.error){host.innerHTML='<p class="trainer-error">공개 설정을 불러오지 못했어요. 다시 열어주세요.</p>';return;}
    const profile=result.data||{};
    host.innerHTML=`<details class="trainer-card tw-management-setting"><summary>내 운동 기록 공개 (선택)</summary><p>켜면 공개한 운동 기록을 연결 회원이 볼 수 있어요. 기본값은 비공개예요.</p><label class="trainer-row trainer-note"><span>회원에게 공개 동의</span><input id="trainerShareOwnChoice" type="checkbox" ${profile.share_workouts_with_members?'checked':''}></label><button class="trainer-subtle" id="publishOwnWorkouts" type="button" ${profile.share_workouts_with_members?'':'disabled'}>내 최근 운동 기록 업데이트</button></details>`;
    const shareOwn=overlay.querySelector('#trainerShareOwnChoice'),publish=overlay.querySelector('#publishOwnWorkouts');shareOwn.disabled=!schemaAvailable.trainerSharing;
    if(!schemaAvailable.trainerSharing){publish.disabled=true;overlay.querySelector('#trainerOwnSharing')?.insertAdjacentHTML('beforeend','<p class="trainer-note">현재 서버는 트레이너 운동 공개를 지원하지 않아 해당 기능은 꺼져 있습니다. 회원 관리와 기존 <span class="keep-word">대리기록</span>은 사용할 수 있습니다.</p>');}
    shareOwn.onchange=async()=>{if(!schemaAvailable.trainerSharing)return;const {error}=await s.client.rpc('set_trainer_workout_sharing',{enabled:shareOwn.checked});if(error){shareOwn.checked=!shareOwn.checked;alert('공개 설정을 저장하지 못했습니다. 새 서버 정책을 적용해주세요.');return;}publish.disabled=!shareOwn.checked;if(!shareOwn.checked){const removed=await s.client.from('trainer_shared_workouts').delete().eq('trainer_id',s.user.id);if(removed.error)alert('공개는 껐지만 저장된 공개 사본을 정리하지 못했습니다. 운영자에게 확인이 필요합니다.');}};
    publish.onclick=async()=>{if(!schemaAvailable.trainerSharing||!shareOwn.checked)return;const ownLogs=(bridge.getState()?.logs||[]).filter(row=>Array.isArray(row.items)).slice(-20);if(!ownLogs.length){alert('공개할 운동 기록이 없습니다.');return;}publish.disabled=true;try{const old=await s.client.from('trainer_shared_workouts').delete().eq('trainer_id',s.user.id);if(old.error)throw old.error;const rows=ownLogs.map(row=>({trainer_id:s.user.id,workout_date:row.date,title:String(row.title||'운동 기록').slice(0,100),items:row.items,note:String(row.note||'').slice(0,1000)}));const {error}=await s.client.from('trainer_shared_workouts').insert(rows);if(error)throw error;alert('최근 운동 기록을 연결 회원에게 공개했습니다.');}catch{alert('운동 기록을 공개하지 못했습니다. 서버 정책을 확인해주세요.');}finally{publish.disabled=false;}};
  }
  async function lessonSettingsView(){
    const epoch=++viewEpoch,s=session();if(!s)return localView();
    show(shell('트레이너 설정','내 수업 기록에 표시할 항목을 고르세요.','<p class="trainer-note" role="status">설정을 불러오는 중…</p>'));
    const settings=await readLessonSettings(s);
    if(!sameSession(s)||epoch!==viewEpoch)return;
    const choices=[['show_workout','운동·세트 기록','운동명, 무게, 횟수와 운동별 코멘트'],['show_summary','수업 요약','글 또는 펜으로 작성하는 수업 요약'],['show_media','사진·영상·필기 첨부','수업 사진과 필기 이미지'],['show_private_notes','트레이너 전용 메모','회원에게 공개되지 않는 개인 메모']];
    const rows=choices.map(([name,label,hint])=>'<label class="class-setting-choice"><input type="checkbox" name="'+name+'" '+(settings[name]?'checked':'')+'><span><strong>'+label+'</strong><small>'+hint+'</small></span></label>').join('');
    show(shell('트레이너 설정','내 수업 기록에 표시할 항목을 고르세요.',trainerNav('schedule')+'<section id="trainerOwnSharing" class="trainer-settings-sharing"><p>공개 설정을 불러오는 중…</p></section><section class="trainer-card"><h3>기록 화면 구성</h3><p class="trainer-note">숨긴 항목의 기존 기록은 삭제되지 않아요. 언제든 다시 켤 수 있습니다.</p><form id="lessonSettingsForm">'+rows+'<label class="trainer-field">새 운동의 기본 세트 수<select name="default_sets"><option value="1">1세트</option><option value="2">2세트</option><option value="3">3세트</option><option value="4">4세트</option><option value="5">5세트</option></select></label><section class="lesson-template-setting"><h4>펜 수업일지 배경</h4><p class="trainer-note">직접 만든 일지 이미지를 선택하면 펜 작성 화면의 배경으로 사용합니다. 이 기기에만 템플릿을 보관하며, 필기 첨부 시 배경과 글씨가 한 이미지로 저장됩니다.</p><input id="lessonTemplateFile" type="file" accept="image/png,image/jpeg,image/webp" aria-label="펜 수업일지 배경 이미지 선택"><img id="lessonTemplatePreview" alt="설정한 수업일지 배경 미리보기" hidden><button type="button" class="trainer-subtle" id="lessonTemplateRemove">배경 제거</button><p id="lessonTemplateStatus" role="status" class="trainer-note"></p></section><button type="submit" class="trainer-primary">설정 저장</button><p class="trainer-error" role="alert" hidden></p></form></section><div class="trainer-settings-links"><button type="button" class="trainer-subtle" id="backToLessons">오늘 수업</button><button type="button" class="trainer-subtle" id="trainerHelp">도움말·문의</button><button type="button" class="trainer-subtle" id="trainerInbox">알림함</button><button type="button" class="trainer-subtle" id="trainerPreferences">알림·공유 설정</button></div>'));
    mountOwnSharing(s,epoch);
    const form=overlay.querySelector('#lessonSettingsForm');form.elements.default_sets.value=String(settings.default_sets);
    const templatePreview=overlay.querySelector('#lessonTemplatePreview'),templateStatus=overlay.querySelector('#lessonTemplateStatus');
    const showTemplate=()=>{const src=readLessonTemplate(s.user.id);templatePreview.hidden=!src;templatePreview.src=src||'';templateStatus.textContent=src?'이 기기에 배경 이미지가 설정되어 있습니다.':'배경 이미지가 없습니다.';};showTemplate();
    overlay.querySelector('#lessonTemplateFile').onchange=async event=>{const file=event.target.files?.[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12582912){templateStatus.textContent='JPG·PNG·WebP 이미지 12MB 이하를 선택해주세요.';return;}try{const bitmap=await createImageBitmap(file),scale=Math.min(1,1200/bitmap.width,1600/bitmap.height),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const value=canvas.toDataURL('image/webp',.72);if(value.length>700000)throw Error('이미지가 너무 커서 저장할 수 없습니다.');localStorage.setItem(lessonTemplateKey(s.user.id),value);showTemplate();}catch{templateStatus.textContent='배경 저장에 실패했습니다. 더 작은 이미지를 선택해주세요.';}event.target.value='';};
    overlay.querySelector('#lessonTemplateRemove').onclick=()=>{localStorage.removeItem(lessonTemplateKey(s.user.id));showTemplate();};
    overlay.querySelector('#backToLessons').onclick=()=>trainerScheduleView(seoulDay(new Date()),'today');
    for(const [id,tab] of [['trainerHelp','help'],['trainerInbox','inbox'],['trainerPreferences','settings']])overlay.querySelector('#'+id).onclick=()=>window.PacefitServices?.open(tab);
    form.onsubmit=async event=>{
      event.preventDefault();const button=form.querySelector('[type=submit]');button.disabled=true;
      const next={trainer_id:s.user.id,default_sets:Number(form.elements.default_sets.value),updated_at:new Date().toISOString()};
      choices.forEach(([name])=>{next[name]=form.elements[name].checked;});
      let reply={};try{if(settings._readError)throw settings._readError;settings.updated_at=await saveTrainerVersion(s.client,'trainer_lesson_settings',{trainer_id:s.user.id},next,settings.updated_at||null);}catch(error){reply.error=error;}
      if(!sameSession(s)||epoch!==viewEpoch)return;
      if(reply.error){const box=form.querySelector('.trainer-error');box.textContent='설정을 저장하지 못했어요. '+(reply.error.message||'잠시 후 다시 시도해주세요.');box.hidden=false;button.disabled=false;return;}
      trainerScheduleView();
    };
  }  let scheduleViewMode='week';
  async function trainerScheduleView(anchorValue, modeValue, recovery) {
    const epoch=++viewEpoch,s=session(); if(!s)return localView();
    if(scheduleCopy?.owner!==s.user.id)scheduleCopy=null;
    const anchor= new Date(`${anchorValue||seoulDay(new Date())}T12:00:00`);
    if(modeValue)scheduleViewMode=modeValue;
    const mode=scheduleViewMode,monday=shiftDate(anchor,-((anchor.getDay()+6)%7));
    const monthStart=new Date(anchor.getFullYear(),anchor.getMonth(),1,12),monthEnd=new Date(anchor.getFullYear(),anchor.getMonth()+1,1,12);
    const start=mode==='today'?new Date(anchor.getFullYear(),anchor.getMonth(),anchor.getDate(),12):mode==='month'?monthStart:monday;
    const end=mode==='today'?shiftDate(start,1):mode==='month'?monthEnd:shiftDate(monday,7);
    const from=`${localDay(start)}T00:00:00+09:00`,to=`${localDay(end)}T00:00:00+09:00`;
    const result=await tryQuery(async()=>{
      const links=assertResult(await s.client.from('trainer_member_links').select('member_id,status').eq('trainer_id',s.user.id).eq('status','active'))||[],ids=links.map(row=>row.member_id);
      const [records,schedules]=await Promise.all([
        ids.length?s.client.from('user_app_data').select('user_id,profile:payload->profile').in('user_id',ids):Promise.resolve({data:[],error:null}),
        s.client.from('trainer_class_sessions').select('id,trainer_id,member_id,session_at,duration_minutes,title,status,session_type,is_fixed,created_at,updated_at').eq('trainer_id',s.user.id).gte('session_at',from).lt('session_at',to).order('session_at',{ascending:true})
      ]);
      if(records.error)throw records.error;
      const members=(records.data||[]).map(row=>({id:row.user_id,name:displayName(s.user.id,row.user_id,row.profile?.name||'이름 미입력'),searchNames:[row.profile?.name].filter(Boolean)})),sessions=assertResult(schedules)||[];
      const journals=sessions.length?assertResult(await s.client.from('trainer_lesson_journals').select('session_id,lesson_summary,private_notes,next_steps,workout_items,lesson_completed,updated_at').in('session_id',sessions.map(row=>row.id)))||[]:[];
      const direct=await window.PacefitDirectSchedule.read(s,from,to,()=>sameSession(s));
      members.push(...direct.members);sessions.push(...direct.sessions);sessions.sort((a,b)=>a.session_at.localeCompare(b.session_at));journals.push(...direct.journals);
      return {members,sessions,journals:Object.fromEntries(journals.map(row=>[row.session_id,row]))};
    });
    if(!sameSession(s)||epoch!==viewEpoch||!result)return;
    const selected=localDay(anchor),daySessions=result.sessions.filter(row=>seoulDay(sessionDate(row))===selected),sessionDates=new Set(result.sessions.filter(row=>row.status!=='cancelled').map(row=>seoulDay(sessionDate(row))));
    const scheduleMemberNames=new Map(result.members.map(row=>[row.id,row.name]));
    const memberName=id=>scheduleMemberNames.get(id)||'연결 회원';
    result.members=result.members.filter(row=>!row.archived);
    const weekDays=Array.from({length:7},(_,i)=>shiftDate(monday,i)),weekMarkup=weekDays.map(day=>`<button class="class-day ${sessionDates.has(localDay(day))?'has-session':''}" type="button" data-schedule-day="${localDay(day)}" aria-pressed="${localDay(day)===selected}"><small>${new Intl.DateTimeFormat('ko-KR',{weekday:'short'}).format(day)}</small><strong>${day.getDate()}일</strong></button>`).join('');
    const monthOffset=(monthStart.getDay()+6)%7,monthDays=Array.from({length:42},(_,i)=>shiftDate(monthStart,i-monthOffset));
    const monthMarkup=`<div class="class-month-grid">${['월','화','수','목','금','토','일'].map(day=>`<div class="class-weekday">${day}</div>`).join('')}${monthDays.map(day=>`<button class="class-day ${sessionDates.has(localDay(day))?'has-session':''} ${day.getMonth()!==anchor.getMonth()?'outside-month':''}" type="button" data-schedule-day="${localDay(day)}" aria-pressed="${localDay(day)===selected}"><strong>${day.getDate()}</strong></button>`).join('')}</div>`;
    const options=result.members.map(row=>`<option value="${esc(row.id)}">${esc(row.name)}</option>`).join('');
    const exerciseOptions=`<datalist id="trainerExerciseOptions">${(window.PACEFIT_LIBRARY||[]).map(item=>`<option value="${esc(item.name)}"></option>`).join('')}</datalist>`;
    const defaultSet=()=>setRowMarkup({},0);
    const setRowMarkup=(set,index,defaultWeight='')=>`<div class="class-set-row"><small>${index+1}세트</small><input name="set_weight" type="number" min="0" max="1000" step="0.1" placeholder="무게 kg" aria-label="${index+1}세트 무게 kg" value="${esc(set?.weight??defaultWeight)}"><input name="set_reps" type="number" min="1" max="100" step="1" placeholder="횟수" aria-label="${index+1}세트 횟수" value="${esc(set?.reps??'')}"><button type="button" data-remove-set aria-label="세트 삭제">×</button></div>`;
    const exerciseEntry=item=>`<div class="class-exercise-entry" data-exercise-entry ${item?.teaching!==undefined?'data-saved-teaching="'+esc(item.teaching)+'"':''}><div class="class-exercise-entry-head"><input name="exercise_name" maxlength="80" list="trainerExerciseOptions" placeholder="운동 이름 검색 또는 입력" aria-label="운동 이름" value="${esc(item?.name||'')}"><button type="button" data-remove-exercise>삭제</button></div><label class="class-same-weight"><input type="checkbox" data-same-weight ${item?.sameWeight?'checked':''}>모든 세트 같은 무게</label><div class="class-set-list">${(Array.isArray(item?.sets)&&item.sets.length?item.sets:[{}]).map((set,index)=>setRowMarkup(set,index)).join('')}</div><button type="button" class="class-set-history" data-toggle-sets hidden></button><button type="button" class="class-add-exercise" data-add-set>+ 세트 추가</button><label class="trainer-field class-exercise-note">운동별 코멘트<input name="exercise_note" maxlength="300" placeholder="자세 피드백이나 다음에 확인할 점" value="${esc(item?.note||'')}"></label></div>`;
    const syncSetHistory=entry=>{const list=entry.querySelector('.class-set-list'),button=entry.querySelector('[data-toggle-sets]'),count=list.querySelectorAll('.class-set-row').length;button.hidden=count<2;button.textContent=list.classList.contains('show-all')?`이전 ${count-1}세트 접기`:`이전 ${count-1}세트 보기`;};
    const appendSet=entry=>{const list=entry.querySelector('.class-set-list'),index=list.querySelectorAll('.class-set-row').length,firstWeight=list.querySelector('[name=set_weight]')?.value||'';list.insertAdjacentHTML('beforeend',setRowMarkup({},index,entry.querySelector('[data-same-weight]')?.checked?firstWeight:''));syncSetHistory(entry);};
    const workoutCardsMarkup=items=>{if(!Array.isArray(items)||!items.length)return '';return `<div class="lesson-workout-list"><strong class="lesson-workout-heading">운동 기록 <span>${items.length}종목 · ${items.reduce((sum,item)=>sum+(item.sets||[]).length,0)}세트</span></strong>${items.map(item=>{const sets=(item.sets||[]).filter(set=>Number.isFinite(Number(set.weight))&&Number.isInteger(Number(set.reps))&&Number(set.reps)>0),max=Math.max(0,...sets.map(set=>Number(set.weight)||0)),reps=sets.reduce((sum,set)=>sum+Number(set.reps),0);return `<article class="lesson-workout-item"><div class="lesson-workout-title"><b>${esc(item.name)}</b></div><div class="lesson-workout-metrics"><div><small>최고 중량</small><strong>${max}kg</strong></div><div><small>세트</small><strong>${sets.length}세트</strong></div><div><small>총 횟수</small><strong>${reps}회</strong></div></div><div class="lesson-set-chips">${sets.map((set,index)=>`<span>${index+1}세트 ${esc(set.weight)}kg×${esc(set.reps)}</span>`).join('')}</div>${item.teaching?`<p class="wr-teaching"><strong>내 티칭</strong><br>${esc(item.teaching)}</p>`:''}${item.note?`<p class="lesson-workout-note">${esc(item.note)}</p>`:''}</article>`;}).join('')}</div>`;};
    const cards=daySessions.length?daySessions.map(row=>{
      const journal=result.journals[row.id]||{},date=sessionDate(row),time=new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Seoul'}).format(date);
      const summary=String(journal.lesson_summary||'').trim();
      return `<article class="class-session"><div class="class-time">${esc(time)}<small style="display:block;font-size:10px;color:#718087;font-weight:500">${row.duration_minutes}분</small></div><div><div class="trainer-row"><h4 class="class-title-visible">${esc(memberName(row.member_id))} · ${esc(row.title)}</h4><span class="class-status">${row.status==='completed'?'완료':row.status==='cancelled'?'취소':'예정'}</span></div><div class="class-session-meta"><span class="class-kind">${row.session_type==='OT'?'OT 수업':'PT 수업'}</span>${row.is_fixed?'<span class="class-kind">고정 수업</span>':''}</div><p>${esc(new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'short',timeZone:'Asia/Seoul'}).format(date))}</p>${summary?`<p class="class-session-summary">${esc(summary)}</p>`:''}${workoutCardsMarkup(journal.workout_items)}<div class="class-session-actions"><button type="button" class="trainer-primary" data-open-lesson="${esc(row.id)}">수업일지 ${journal.updated_at?'수정':'작성'}</button>${journal.updated_at?`<button type="button" class="trainer-subtle" data-export-lesson="${esc(row.id)}">${row.direct_client_id?'이미지·PDF 공유':'요약 이미지·전체 기록'}</button>${row.session_type==='PT'&&!row.direct_client_id?`<button type="button" class="trainer-subtle" data-pt-sheet="${esc(row.id)}">PT 세션지 · 서명</button>`:''}`:''}${journal.lesson_completed?`<button type="button" class="trainer-subtle" data-open-next-plan="${esc(row.id)}">다음 수업 계획</button>`:''}<button type="button" class="trainer-subtle" data-edit-session="${esc(row.id)}">일정 수정</button><button type="button" class="trainer-subtle" data-cancel-session="${esc(row.id)}" ${row.status==='cancelled'?'disabled':''}>취소</button></div></div></article>`;
    }).join(''):'<p class="trainer-empty">선택한 날짜에 등록된 수업이 없어요.</p>';
    const editorHeader=(row,title)=>`<div class="class-editor-top"><button type="button" class="trainer-subtle" data-back-schedule>← 일정으로 돌아가기</button><div><span class="class-kind">${row.session_type==='OT'?'OT 수업':'PT 수업'}${row.is_fixed?' · 고정 수업':''}</span><h3>${esc(memberName(row.member_id))} · ${esc(row.title)}</h3><p>${esc(new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'long',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Seoul'}).format(sessionDate(row)))}</p></div></div>`;
    const bindBack=()=>{const back=overlay.querySelector('[data-back-schedule]');if(back)back.onclick=()=>trainerScheduleView(selected,mode);};
    const openLessonEditor=async row=>{
      if(row.direct_client_id){try{await window.PacefitDirectSchedule.openLesson({session:s,guard:()=>sameSession(s),onClosed:()=>{if(sameSession(s))trainerScheduleView(selected,mode);}},row);}catch(error){alert('수업일지를 열지 못했어요. '+error.message);}return;}
      const editorEpoch=viewEpoch,journal=result.journals[row.id]||{},savedItems=Array.isArray(journal.workout_items)?journal.workout_items:[];
      const lessonSettings=await readLessonSettings(s);
      show(shell('수업일지 작성','운동·세트와 수업 내용을 기록해요.','<p class="trainer-note" role="status">수업일지 자료를 불러오는 중…</p>'));
      const mediaQuery=await s.client.from('trainer_lesson_media').select('id,session_id,trainer_id,member_id,kind,object_path,mime_type,file_name,status,created_at').eq('session_id',row.id).eq('trainer_id',s.user.id).eq('status','ready').order('created_at',{ascending:true});
      if(!sameSession(s)||editorEpoch!==viewEpoch)return;
      const mediaRows=mediaQuery.error?[]:(mediaQuery.data||[]);
      const existingMedia=await Promise.all(mediaRows.map(async item=>{const signed=await s.client.storage.from('trainer-class-media').createSignedUrl(item.object_path,600);return {...item,previewUrl:signed.error?'':signed.data?.signedUrl||''};}));
      if(!sameSession(s)||editorEpoch!==viewEpoch)return;
      const resumed=recovery?.meta.id===row.id?recovery:null;
      if(resumed&&(journal.updated_at||null)!==resumed.meta.version)throw Error('다른 기기에서 수정된 기록이에요.');
      const pendingMedia=[],itemsMarkup=(resumed?resumed.extra:savedItems.length?savedItems:[{sets:[{}]}]).map(exerciseEntry).join('');
      const mediaError=mediaQuery.error?'<p class="trainer-error">첨부 자료를 불러오지 못했어요. Supabase 저장소 설정을 확인해주세요.</p>':'';
      show(shell('수업일지 작성','운동·세트와 수업 내용을 기록해요.',`<div class="class-lesson-editor">${editorHeader(row,'수업일지')}<form class="class-journal-form" data-journal-session="${esc(row.id)}">${exerciseOptions}<section class="class-editor-section"><div class="class-editor-section-head"><h4>오늘 진행한 운동</h4><p>무게와 횟수부터 입력하세요. 다음 세트는 세트 추가를 눌러요.</p></div><div class="class-exercises">${itemsMarkup}</div><button type="button" class="class-add-exercise" data-add-exercise>+ 운동 추가</button></section><section class="class-editor-section"><div class="class-editor-section-head"><h4>수업 요약</h4><p>글 또는 펜 입력 중 편한 방식을 선택하세요.</p></div><div class="class-summary-mode"><button type="button" class="trainer-subtle" data-summary-mode="text" aria-pressed="true">키보드로 작성</button><button type="button" class="trainer-subtle" data-summary-mode="pen" aria-pressed="false">펜으로 작성</button></div><label class="trainer-field" data-summary-text>글 요약<textarea name="lesson_summary" maxlength="2000" placeholder="오늘 진행한 수업과 회원의 반응을 간단히 정리해요">${esc(journal.lesson_summary||'')}</textarea></label><div class="class-summary-pen" data-summary-pen hidden><div class="class-ink-template-actions"><button type="button" class="trainer-subtle" data-use-lesson-template>저장한 배경 적용</button><button type="button" class="trainer-subtle" data-blank-lesson-template>빈 종이 사용</button><small class="trainer-note" data-lesson-template-status></small></div><canvas id="classInkCanvas" width="1200" height="440" aria-label="수업 요약 펜 입력 영역"></canvas><div class="class-ink-actions"><button type="button" class="trainer-subtle" data-clear-ink>지우기</button><button type="button" class="trainer-subtle" data-attach-ink>필기 요약 첨부</button><small class="trainer-note">펜으로 작성한 내용은 이미지로 수업일지에 저장됩니다.</small></div></div></section><section class="class-editor-section"><div class="class-editor-section-head"><h4>사진·필기 첨부</h4><p>사진·영상·필기는 일지 저장 시 함께 업로드해요.</p></div>${mediaError}<label class="trainer-field">사진·영상 추가<input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" multiple data-class-media><small class="trainer-note">JPG·PNG·WebP·MP4·WebM·MOV, 파일당 12MB 이하 · 최대 5개</small></label><div class="class-media-grid" data-class-media-list></div></section><section class="class-editor-section class-trainer-memo"><label class="trainer-field">트레이너 메모<textarea name="private_notes" maxlength="2000" placeholder="복사·붙여넣기 가능한 개인 메모: 컨디션, 자세 관찰, 상담 포인트">${esc(journal.private_notes||'')}</textarea></label><small class="trainer-note">트레이너 전용 메모이며 회원에게 공개되지 않습니다.</small></section><p class="trainer-error" data-journal-error role="alert" hidden></p><div class="class-journal-actions"><button class="trainer-primary" type="submit">수업일지 저장</button><small class="trainer-note">먼저 일지를 저장하세요. 다음 수업 계획은 저장 뒤에 정리해요.</small></div></form></div>`));
      bindBack();
      const sections=overlay.querySelectorAll('.class-journal-form .class-editor-section');['show_workout','show_summary','show_media','show_private_notes'].forEach((key,index)=>{sections[index].hidden=!lessonSettings[key];});
        const form=overlay.querySelector('.class-journal-form'),list=form.querySelector('.class-exercises'),mediaList=form.querySelector('[data-class-media-list]'),fileInput=form.querySelector('[data-class-media]'),canvas=form.querySelector('#classInkCanvas'),ctx=canvas.getContext('2d'),errorBox=form.querySelector('[data-journal-error]');
        window.PacefitMountLessonFocus(form,sections);
        let previousLessons;
        const loadHistory=async name=>{
          if(!previousLessons)previousLessons=(async()=>{
            const prior=await s.client.from('trainer_class_sessions').select('id,session_at').eq('trainer_id',s.user.id).eq('member_id',row.member_id).lt('session_at',row.session_at).neq('status','cancelled').order('session_at',{ascending:false}).limit(20);
            if(prior.error)throw prior.error;
            if(!prior.data?.length)return [];
            const history=await s.client.from('trainer_lesson_journals').select('session_id,workout_items').eq('trainer_id',s.user.id).eq('member_id',row.member_id).in('session_id',prior.data.map(item=>item.id));
            if(history.error)throw history.error;
            if(!sameSession(s))throw Error('세션이 변경됐어요.');
            return prior.data.map(item=>({...item,items:history.data?.find(j=>j.session_id===item.id)?.workout_items||[]}));
          })().catch(error=>{previousLessons=null;throw error;});
          return window.PacefitFindPreviousExercise(await previousLessons,name);
        };
        window.PacefitMountLessonCards(form,{loadHistory,appendSet});
        list.querySelectorAll('[data-exercise-entry]').forEach(syncSetHistory);
       window.PacefitPicks?.mount(list,()=>form.querySelector("[data-add-exercise]").click());





      const showError=message=>{errorBox.textContent=message;errorBox.hidden=!message;const extraError=form.querySelector('[data-extra-error]');if(extraError){extraError.textContent=message;extraError.hidden=!message;}};
      const mediaPreview=item=>item.kind==='video'?`<video controls playsinline preload="metadata" src="${esc(item.previewUrl)}" aria-label="수업 영상"></video>`:`<img src="${esc(item.previewUrl)}" alt="수업 첨부 이미지">`;
      const renderMedia=()=>{mediaList.innerHTML=[...existingMedia.map(item=>`<figure class="class-media-item">${mediaPreview(item)}<figcaption>${item.kind==='handwriting'?'펜 필기':esc(item.file_name||'수업 사진')}<button type="button" class="trainer-subtle" data-delete-media="${esc(item.id)}">삭제</button></figcaption></figure>`),...pendingMedia.map((item,index)=>`<figure class="class-media-item">${mediaPreview(item)}<figcaption>${item.kind==='handwriting'?'새 펜 필기':esc(item.file_name)}<button type="button" class="trainer-subtle" data-remove-pending="${index}">삭제</button></figcaption></figure>`)].join('');};
      renderMedia();
      let templateBackground=null;
      const blankCanvas=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);if(templateBackground){const scale=Math.min(canvas.width/templateBackground.naturalWidth,canvas.height/templateBackground.naturalHeight),width=templateBackground.naturalWidth*scale,height=templateBackground.naturalHeight*scale;ctx.drawImage(templateBackground,(canvas.width-width)/2,(canvas.height-height)/2,width,height);}};blankCanvas();
      const templateSource=readLessonTemplate(s.user.id),templateStatus=form.querySelector('[data-lesson-template-status]'),useTemplate=form.querySelector('[data-use-lesson-template]');
      useTemplate.hidden=!templateSource;
      templateStatus.textContent=templateSource?'저장한 배경을 선택해 펜 일지에 적용할 수 있어요.':'저장된 배경이 없어요. 수업일지 설정에서 이미지를 등록하세요.';
      useTemplate.onclick=()=>{if(inkDirty&&!window.confirm('현재 필기를 지우고 저장한 배경을 적용할까요?'))return;const image=new Image();canvas.style.pointerEvents='none';image.onload=()=>{if(!canvas.isConnected)return;templateBackground=image;canvas.width=1200;canvas.height=Math.max(440,Math.min(1600,Math.round(1200*image.naturalHeight/image.naturalWidth)));canvas.style.aspectRatio=`${canvas.width}/${canvas.height}`;blankCanvas();inkDirty=false;canvas.style.pointerEvents='auto';templateStatus.textContent='저장한 배경이 펜 일지에 적용됐어요.';};image.onerror=()=>{canvas.style.pointerEvents='auto';showError('저장한 배경을 열지 못했어요. 수업일지 설정에서 다시 등록해 주세요.');};image.src=templateSource;};
      form.querySelector('[data-blank-lesson-template]').onclick=()=>{if(inkDirty&&!window.confirm('현재 필기를 지우고 빈 종이로 바꿀까요?'))return;templateBackground=null;canvas.width=1200;canvas.height=440;canvas.style.aspectRatio='30/11';blankCanvas();inkDirty=false;templateStatus.textContent='빈 종이로 작성 중이에요.';};
      let drawing=false,inkDirty=false,lastPoint=null;
      const canvasPoint=event=>{const rect=canvas.getBoundingClientRect();return [(event.clientX-rect.left)*canvas.width/rect.width,(event.clientY-rect.top)*canvas.height/rect.height];};
      canvas.onpointerdown=event=>{drawing=true;inkDirty=true;lastPoint=canvasPoint(event);canvas.setPointerCapture(event.pointerId);event.preventDefault();};
      canvas.onpointermove=event=>{if(!drawing)return;const point=canvasPoint(event);ctx.strokeStyle='#174f47';ctx.lineWidth=Math.max(3,canvas.width/300);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(lastPoint[0],lastPoint[1]);ctx.lineTo(point[0],point[1]);ctx.stroke();lastPoint=point;event.preventDefault();};
      const stopDrawing=()=>{drawing=false;lastPoint=null;};canvas.onpointerup=stopDrawing;canvas.onpointercancel=stopDrawing;canvas.onlostpointercapture=stopDrawing;
      form.querySelector('[data-clear-ink]').onclick=()=>{blankCanvas();inkDirty=false;};
      form.querySelector('[data-attach-ink]').onclick=()=>{if(!inkDirty){showError('먼저 펜으로 메모를 작성해주세요.');return;}canvas.toBlob(blob=>{if(!blob){showError('필기를 이미지로 만들지 못했어요.');return;}if(existingMedia.length+pendingMedia.length>=5){showError('첨부는 수업일지당 최대 5개까지 저장할 수 있어요.');return;}pendingMedia.push({blob,file_name:'수업 필기.png',kind:'handwriting',previewUrl:URL.createObjectURL(blob)});renderMedia();blankCanvas();inkDirty=false;showError('');},'image/png');};
      fileInput.onchange=()=>{const files=Array.from(fileInput.files||[]);if(existingMedia.length+pendingMedia.length+files.length>5){showError('첨부는 수업일지당 최대 5개까지 저장할 수 있어요.');fileInput.value='';return;}for(const file of files){if(!['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'].includes(file.type)||file.size>12582912){showError('지원하는 사진·영상 파일을 선택해주세요. 파일당 12MB 이하여야 해요.');continue;}pendingMedia.push({blob:file,file_name:file.name.slice(0,255),kind:file.type.startsWith('video/')?'video':'photo',previewUrl:URL.createObjectURL(file)});}fileInput.value='';renderMedia();};
      form.onclick=event=>{
        const summaryMode=event.target.closest('[data-summary-mode]');if(summaryMode){const pen=summaryMode.dataset.summaryMode==='pen';form.querySelectorAll('[data-summary-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button===summaryMode)));form.querySelector('[data-summary-text]').hidden=pen;form.querySelector('[data-summary-pen]').hidden=!pen;}
         if(event.target.closest('[data-add-exercise]'))list.insertAdjacentHTML('beforeend',exerciseEntry({name:'',sets:[{}]}));
         const toggleSets=event.target.closest('[data-toggle-sets]');if(toggleSets){const entry=toggleSets.closest('[data-exercise-entry]');entry.querySelector('.class-set-list').classList.toggle('show-all');syncSetHistory(entry);}
        const addSet=event.target.closest('[data-add-set]');if(addSet)appendSet(addSet.closest('[data-exercise-entry]'));
         const removeSet=event.target.closest('[data-remove-set]');if(removeSet){const entry=removeSet.closest('[data-exercise-entry]'),rows=entry.querySelectorAll('.class-set-row');if(rows.length>1){removeSet.closest('.class-set-row').remove();entry.querySelectorAll('.class-set-row').forEach((row,index)=>{row.querySelector('small').textContent=`${index+1}세트`;});syncSetHistory(entry);}}
        const removeExercise=event.target.closest('[data-remove-exercise]');if(removeExercise&&form.querySelectorAll('[data-exercise-entry]').length>1)removeExercise.closest('[data-exercise-entry]').remove();
        const removePending=event.target.closest('[data-remove-pending]');if(removePending){const [item]=pendingMedia.splice(Number(removePending.dataset.removePending),1);if(item?.previewUrl)URL.revokeObjectURL(item.previewUrl);renderMedia();}
        const deleteSaved=event.target.closest('[data-delete-media]');if(deleteSaved)deleteMedia(deleteSaved.dataset.deleteMedia);
      };
      const deleteMedia=async id=>{const item=existingMedia.find(row=>row.id===id);if(!item)return;const button=mediaList.querySelector(`[data-delete-media="${CSS.escape(id)}"]`);if(button)button.disabled=true;const removed=await s.client.storage.from('trainer-class-media').remove([item.object_path]);if(removed.error){showError('첨부 사진을 삭제하지 못했어요.');if(button)button.disabled=false;return;}const {error}=await s.client.from('trainer_lesson_media').delete().eq('id',id).eq('trainer_id',s.user.id);if(error){showError('파일은 삭제됐지만 첨부 목록 정리가 필요해요. 화면을 새로고침해 확인해주세요.');return;}const index=existingMedia.findIndex(row=>row.id===id);if(index>=0)existingMedia.splice(index,1);renderMedia();};
      form.oninput=event=>{const target=event.target,entry=target.closest('[data-exercise-entry]');if(!entry)return;const setList=entry.querySelector('.class-set-list'),same=entry.querySelector('[data-same-weight]');if(target===same&&same.checked){const first=setList.querySelector('[name=set_weight]')?.value||'';setList.querySelectorAll('[name=set_weight]').forEach(input=>{input.value=first;});}if(target.name==='set_weight'&&same?.checked)setList.querySelectorAll('[name=set_weight]').forEach(input=>{if(input!==target){input.value=target.value;}});};
      const recoveryMeta={id:row.id,day:selected,version:journal.updated_at||null};
      window.PacefitDrafts?.watch(form,'linked','linked:'+row.id,recoveryMeta,()=>window.PacefitDrafts.lessonRows(form));
      if(resumed)window.PacefitDrafts.restore(form,resumed);
      form.onsubmit=async event=>{
        event.preventDefault();showError('');
        if(!form.querySelector('[data-summary-pen]').hidden&&inkDirty){
          if(existingMedia.length+pendingMedia.length>=5){showError('첨부는 수업일지당 최대 5개까지 저장할 수 있어요.');return;}
          const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
          if(!blob){showError('펜 입력을 이미지로 만들지 못했어요.');return;}
          pendingMedia.push({blob,file_name:'수업 요약 필기.png',kind:'handwriting',previewUrl:URL.createObjectURL(blob)});renderMedia();blankCanvas();inkDirty=false;
        }
        const fields=new FormData(form);let workoutItems;
        try{workoutItems=window.PacefitCollectLessonWorkout(form);}catch(error){showError(error.message);return;}
        const save=form.querySelector('[type=submit]');save.disabled=true;
        try{
          const savedVersion=await saveTrainerVersion(s.client,'trainer_lesson_journals',{session_id:row.id},{trainer_id:s.user.id,member_id:row.member_id,lesson_summary:String(fields.get('lesson_summary')||'').trim(),private_notes:String(fields.get('private_notes')||'').trim(),workout_items:workoutItems,lesson_completed:true},journal.updated_at||null);
          if(!sameSession(s)||epoch!==viewEpoch)return;
          Object.assign(journal,{updated_at:savedVersion,workout_items:workoutItems,lesson_summary:String(fields.get('lesson_summary')||'').trim(),private_notes:String(fields.get('private_notes')||'').trim(),lesson_completed:true});result.journals[row.id]=journal;
          for(const item of [...pendingMedia]){
            const mediaId=crypto.randomUUID(),extension=({'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','video/mp4':'.mp4','video/webm':'.webm','video/quicktime':'.mov'})[item.blob.type],objectPath=`${s.user.id}/${row.id}/${mediaId}${extension}`;
            const {error:reserveError}=await s.client.from('trainer_lesson_media').insert({id:mediaId,session_id:row.id,trainer_id:s.user.id,member_id:row.member_id,kind:item.kind,object_path:objectPath,mime_type:item.blob.type,file_name:item.file_name,status:'pending'});
            if(reserveError)throw reserveError;
            const uploaded=await s.client.storage.from('trainer-class-media').upload(objectPath,item.blob,{contentType:item.blob.type,upsert:false,cacheControl:'3600'});
            if(uploaded.error){await s.client.from('trainer_lesson_media').delete().eq('id',mediaId);throw uploaded.error;}
            const finalized=await s.client.from('trainer_lesson_media').update({status:'ready'}).eq('id',mediaId);
            if(finalized.error){await s.client.storage.from('trainer-class-media').remove([objectPath]);await s.client.from('trainer_lesson_media').delete().eq('id',mediaId);throw finalized.error;}
            const pendingIndex=pendingMedia.indexOf(item);if(pendingIndex>=0)pendingMedia.splice(pendingIndex,1);
            existingMedia.push({...item,id:mediaId,object_path:objectPath,previewUrl:item.previewUrl});
          }
          if(pendingMedia.length){renderMedia();save.disabled=false;showError('일지 내용은 저장했지만 첨부를 모두 저장하지 못했어요. 남은 첨부를 다시 시도해주세요.');return;}
          if(!sameSession(s)||epoch!==viewEpoch)return;
          recoveryMeta.version=savedVersion;window.PacefitDrafts?.clear(form);
          window.PacefitUI?.success('수업일지를 저장했어요');
          save.disabled=false;
          let report=form.querySelector('[data-saved-report]');
          if(!report){report=document.createElement('button');report.type='button';report.dataset.savedReport='';report.textContent='저장된 결과지 보기';save.after(report);}
          report.onclick=()=>window.PacefitPTSheet?.pdf({client:s.client,trainerId:s.user.id,memberId:row.member_id,session:row,memberName:memberName(row.member_id),guard:()=>sameSession(s),onComplete:()=>trainerScheduleView(selected,mode)});
        }catch(error){save.disabled=false;showError(error?.message||'수업일지를 저장하지 못했어요.');}
      };
    };
    if(recovery){
      const row=result.sessions.find(item=>item.id===recovery.meta.id);if(!row)throw Error('수업을 찾지 못했어요.');
      await openLessonEditor(row);return;
    }
    const openNextPlanEditor=row=>{
      const journal=result.journals[row.id]||{};
      show(shell('다음 수업 계획','다음 수업에서 할 일과 준비할 것을 적어두세요.',`<div class="class-lesson-editor">${editorHeader(row,'다음 수업 계획')}<form class="class-next-plan-editor" data-next-plan-session="${esc(row.id)}"><section class="class-editor-section"><label class="trainer-field">다음 수업 계획<textarea name="next_steps" maxlength="1000" placeholder="다음 목표, 준비할 운동, 확인할 내용을 적어요">${esc(journal.next_steps||'')}</textarea></label></section><button class="trainer-primary" type="submit">계획 저장</button></form></div>`));
      bindBack();
      const form=overlay.querySelector('[data-next-plan-session]');form.onsubmit=async event=>{event.preventDefault();const save=form.querySelector('[type=submit]');save.disabled=true;try{const next_steps=String(new FormData(form).get('next_steps')||'').trim();if(next_steps.length>1000)throw Error('다음 수업 계획은 1000자까지 입력해주세요.');const version=row.direct_client_id?(await new window.PacefitDirectStore.Store(s,()=>sameSession(s)).write('trainer_client_lessons',row.direct_lesson_id,{client_id:row.direct_client_id,next_steps},journal.updated_at)).updated_at:await saveTrainerVersion(s.client,'trainer_lesson_journals',{session_id:row.id},{trainer_id:s.user.id,member_id:row.member_id,next_steps},journal.updated_at||null);if(!sameSession(s)||epoch!==viewEpoch)return;journal.updated_at=version;trainerScheduleView(selected,mode);}catch(error){if(!sameSession(s)||epoch!==viewEpoch)return;save.disabled=false;form.insertAdjacentHTML('afterbegin',`<p class="trainer-error">${errorText(error)}</p>`);}};
    };
    const modeLabel=mode==='today'?'오늘 수업':mode==='month'?'이번 달 수업':'이번 주 수업',periodLabel=mode==='month'?new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long'}).format(anchor):mode==='today'?new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(anchor):`${new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric'}).format(monday)}–${new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric'}).format(shiftDate(monday,6))}`;
    const calendar=mode==='month'?monthMarkup:mode==='week'?`<div class="class-week-days">${weekMarkup}</div>`:'';
    const hoursStore=window.PacefitScheduleHours;
    const scheduleHours=await hoursStore.load(s,()=>sameSession(s)&&epoch===viewEpoch);
    if(!sameSession(s)||epoch!==viewEpoch)return;
    const startHour=scheduleHours.start,endHour=scheduleHours.end;
    const gridDays=mode==='week'?weekDays:[anchor];
    const visibleSessions=result.sessions.filter(row=>row.status!=='cancelled');
    const periodTotals={PT:visibleSessions.filter(row=>row.session_type==='PT').length,OT:visibleSessions.filter(row=>row.session_type==='OT').length};
    const hourOptions=Array.from({length:25},(_,hour)=>`<option value="${hour}">${String(hour).padStart(2,'0')}:00</option>`).join('');
    const scheduleGrid=`<div class="class-grid-controls"><strong>시간표 · PT ${periodTotals.PT}회 / OT ${periodTotals.OT}회</strong><span class="class-time-settings">시간 설정</span><label>시작 <select id="scheduleStartHour">${Array.from({length:24},(_,hour)=>`<option value="${hour}">${String(hour).padStart(2,"0")}:00</option>`).join('')}</select></label><label>끝 <select id="scheduleEndHour">${Array.from({length:24},(_,i)=>`<option value="${i+1}">${String(i+1).padStart(2,"0")}:00</option>`).join('')}</select></label><small id="scheduleHoursStatus" class="trainer-note full" role="status">${scheduleHours.readError?'계정 시간 설정을 불러오지 못했어요. 현재 기기의 범위를 표시합니다.':'표시 시간은 변경할 때까지 유지됩니다.'}</small></div><div class="class-grid-scroll"><div class="class-grid" style="--class-columns:${gridDays.length}"><span class="class-grid-corner">시간</span>${gridDays.map(day=>`<strong class="class-grid-day" data-grid-day="${localDay(day)}">${new Intl.DateTimeFormat('ko-KR',{weekday:'short',month:'numeric',day:'numeric'}).format(day)}</strong>`).join('')}${Array.from({length:endHour-startHour},(_,offset)=>{const hour=startHour+offset;return `<span class="class-grid-hour">${String(hour).padStart(2,'0')}:00</span>${gridDays.map(day=>{const items=visibleSessions.filter(row=>seoulDay(sessionDate(row))===localDay(day)&&Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Seoul'}).format(sessionDate(row)))===hour);return `<div class="class-grid-cell">${!items.length?`<button type="button" class="class-grid-add" data-new-session-date="${localDay(day)}" data-new-session-hour="${String(hour).padStart(2,"0")}:00" aria-label="${localDay(day)} ${String(hour).padStart(2,"0")}시 수업 추가"><span aria-hidden="true">＋</span></button>`:""}${items.map(row=>`<button type="button" data-open-lesson="${esc(row.id)}" class="class-grid-event ${row.session_type==='OT'?'is-ot':''}">${esc(memberName(row.member_id))}<small>${esc(row.session_type||'PT')} · ${row.duration_minutes}분</small><span class="class-journal-link">일지 · 복사 · 제거 ›</span></button>`).join('')}</div>`}).join('')}`}).join('')}</div></div>`;
        const scheduleDisplay=mode==='today'?`${scheduleGrid.slice(0,scheduleGrid.indexOf('<div class="class-grid-scroll">'))}<div class="class-day-timeline">${Array.from({length:endHour-startHour},(_,offset)=>{const hour=startHour+offset;const time=`${String(hour).padStart(2,'0')}:00`;const items=visibleSessions.filter(row=>seoulDay(sessionDate(row))===localDay(anchor)&&Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Seoul'}).format(sessionDate(row)))===hour);return `<div class="class-day-row"><time>${time}</time><div class="class-day-slot">${items.length?items.map(row=>`<button type="button" data-open-lesson="${esc(row.id)}" class="class-day-event ${row.session_type==='OT'?'is-ot':''}"><strong>${esc(memberName(row.member_id))} · ${esc(row.session_type||'PT')} ${row.duration_minutes}분</strong><small>수업일지 · 복사 · 제거 선택</small></button>`).join(''):`<button type="button" class="class-day-add" data-new-session-date="${localDay(anchor)}" data-new-session-hour="${time}" aria-label="${time} 수업 추가"><span>＋</span> 빈 시간에 수업 추가</button>`}</div></div>`}).join('')}</div>`:scheduleGrid;    show(shell(mode==='today'?'오늘 수업':'수업 시간표','수업을 눌러 일지·복사·제거를 선택하세요.',`${trainerNav("schedule")}${mode==='today'?`<section class="trainer-today-list"><div class="trainer-section-title"><h3>오늘 수업 ${daySessions.filter(row=>row.status!=='cancelled').length}건</h3><button class="trainer-subtle" type="button" data-schedule-mode="week">주간 시간표</button></div>${daySessions.filter(row=>row.status!=='cancelled').map(row=>`<button type="button" class="trainer-today-lesson" data-open-lesson="${esc(row.id)}"><time>${esc(new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Seoul'}).format(sessionDate(row)))}</time><span><strong>${esc(memberName(row.member_id))}</strong><small>${esc(row.session_type||'PT')} · ${row.duration_minutes}분 · ${result.journals[row.id]?.updated_at?'일지 수정':'일지 작성'}</small></span><span aria-hidden="true">›</span></button>`).join('')||'<p class="trainer-empty">오늘 예정된 수업이 없어요. 아래 시간표에서 추가하세요.</p>'}</section>`:''}<button type="button" class="trainer-subtle" id="openScheduleImport">일정 가져오기</button><button type="button" class="trainer-subtle class-settings-open" id="openLessonSettings">수업일지 설정</button><div class="trainer-card"><div class="trainer-section-title"><h3 class="class-title-visible">${modeLabel}</h3><small class="class-count">${esc(periodLabel)}</small></div><label class="trainer-date-search">날짜 찾기<input id="scheduleJumpDate" type="date" value="${selected}"></label><div class="class-view-tabs" role="group" aria-label="일정 기간">${[['today','오늘'],['week','이번 주'],['month','이번 달']].map(([key,label])=>`<button type="button" data-schedule-mode="${key}" aria-pressed="${mode===key}">${label}</button>`).join('')}</div><div class="class-week"><button type="button" class="trainer-subtle" id="schedulePrev">이전</button>${calendar}<button type="button" class="trainer-subtle" id="scheduleNext">다음</button></div><div class="trainer-row"><h3 class="class-title-visible">${esc(new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(anchor))}</h3><span class="trainer-note class-count">${daySessions.filter(row=>row.status!=='cancelled').length}개 수업</span></div>${scheduleDisplay}<details class="class-session-details"><summary>선택한 날짜의 수업 목록 · ${daySessions.length}회</summary>${cards}</details></div><details class="trainer-card"><summary><strong>수업 일정 추가</strong> <span class="trainer-note">PT·OT 및 고정 주간 수업 등록</span></summary><form class="class-form" id="classScheduleForm"><label class="trainer-field wide">회원<select name="member_id" required><option value="">회원 선택</option>${options}</select></label><label class="trainer-field">수업 유형<select name="session_type"><option value="PT" selected>PT 수업</option><option value="OT">OT 수업</option></select></label><label class="trainer-field full">날짜<input type="date" name="date" value="${selected}" required></label><label class="trainer-field">시작 시간<input type="time" name="time" value="10:00" required></label><label class="trainer-field">수업 시간<select name="duration"><option value="50" selected>50분</option><option value="25">25분</option></select></label><label class="trainer-field wide">수업 제목<input name="title" maxlength="80" value="PT 수업" placeholder="예: 하체 · 스쿼트 자세"></label><label class="class-fixed-row full"><input type="checkbox" name="is_fixed"><span><strong>고정 수업</strong><small class="trainer-note" style="display:block">매주 같은 요일·시간으로 반복 등록합니다.</small></span></label><label class="trainer-field class-fixed-until full" data-repeat-until hidden>반복 기간<select name="repeat_weeks"><option value="1">1주</option><option value="2">2주</option><option value="3">3주</option><option value="4">4주</option></select><small class="trainer-note">첫 수업을 포함한 주 수입니다.</small></label><div class="full"><button class="trainer-primary" type="submit" ${result.members.length?'':'disabled'}>일정 저장</button> <span class="trainer-note">회원 연결 또는 회원 직접 등록 후 일정을 추가하세요.</span></div></form></details>`));
    overlay.querySelector('#openScheduleImport').onclick=()=>window.PacefitScheduleImport.open({session:s,members:result.members,guard:()=>sameSession(s)&&epoch===viewEpoch,onSaved:day=>trainerScheduleView(day,mode)});
    const scheduleCard=overlay.querySelector('#scheduleJumpDate')?.closest('.trainer-card');
    if(scheduleCopy||scheduleNotice){const banner=document.createElement('section');banner.className='class-copy-banner';banner.setAttribute('role','status');
      banner.innerHTML=scheduleCopy?`<strong>${esc(scheduleCopy.memberName)} · ${esc(scheduleCopy.values.session_type)} ${scheduleCopy.values.duration_minutes}분 복사</strong><p data-copy-status>빈칸을 누르면 이 수업이 바로 등록돼요. 다른 주로 이동해도 복사 선택은 유지됩니다.</p><button type="button" data-copy-cancel>복사 취소</button>`:`<p>${esc(scheduleNotice)}</p>`;
      scheduleCard.prepend(banner);if(scheduleCopy?.uncertain)banner.querySelector('[data-copy-status]').textContent=scheduleCopy.uncertain.date+' '+scheduleCopy.uncertain.time+' 응답이 확인되지 않았어요. 같은 칸을 눌러 중복 없이 확인하세요.';if(scheduleCopy)banner.querySelector('[data-copy-cancel]').onclick=()=>{if(scheduleCopy?.busy)return;scheduleCopy=null;scheduleNotice='복사를 취소했어요.';trainerScheduleView(selected,mode);};
      if(scheduleCopy){overlay.querySelector('#classScheduleForm').inert=true;scheduleCard.classList.add('is-copying');(window.requestAnimationFrame||setTimeout)(()=>{if(banner.isConnected)banner.scrollIntoView({block:'start'});});}
    }
    const placeCopy=async(slot)=>{if(!sameSession(s)||epoch!==viewEpoch)return;const ticket=scheduleCopy;if(!ticket||ticket.busy)return;const msg=overlay.querySelector('[data-copy-status]'),buttons=[...overlay.querySelectorAll('#trainerContent button:not(:disabled),#trainerContent input:not(:disabled),#trainerContent select:not(:disabled)')];buttons.forEach(b=>b.disabled=true);if(msg)msg.textContent='선택한 칸에 등록하는 중…';
      try{const answer=await ticket.place(s,slot.dataset.newSessionDate,slot.dataset.newSessionHour);if(!answer||!sameSession(s)||epoch!==viewEpoch||scheduleCopy!==ticket)return;scheduleCopy=null;scheduleNotice=answer.status==='already'?'이미 등록된 같은 일정을 확인했어요.':'선택한 칸에 일정을 복사했어요.';await trainerScheduleView(slot.dataset.newSessionDate,mode);}
      catch(error){if(sameSession(s)&&epoch===viewEpoch&&scheduleCopy===ticket&&msg){msg.textContent=error.message;msg.focus?.();}}
      finally{buttons.filter(b=>b.isConnected).forEach(b=>b.disabled=false);}
    };
    const gridScroll=overlay.querySelector('.class-grid-scroll');
    const selectedHeader=overlay.querySelector(`[data-grid-day="${selected}"]`);
    if(gridScroll&&selectedHeader&&mode==='week')(window.requestAnimationFrame||setTimeout)(()=>{if(!gridScroll.isConnected)return;const left=selectedHeader.getBoundingClientRect().left-gridScroll.getBoundingClientRect().left+gridScroll.scrollLeft;gridScroll.scrollLeft=Math.max(0,left-(gridScroll.clientWidth-selectedHeader.offsetWidth)/2);});
    const addDetails=overlay.querySelector("#classScheduleForm")?.closest("details");
    if(addDetails)addDetails.open=false;
    const focusSchedule=()=>{const panel=overlay.querySelector(".trainer-panel"),card=overlay.querySelector("#trainerContent .trainer-card");if(panel&&card)panel.scrollTop+=card.getBoundingClientRect().top-panel.getBoundingClientRect().top-10;};
    (window.requestAnimationFrame||setTimeout)(focusSchedule);
    const browseSchedule=(day,nextMode)=>{if(!sameSession(s)||epoch!==viewEpoch)return;overlay.querySelectorAll('#trainerContent button,#trainerContent input,#trainerContent select').forEach(control=>control.disabled=true);const status=overlay.querySelector('#scheduleHoursStatus');if(status)status.textContent='시간표를 불러오는 중…';trainerScheduleView(day,nextMode);};
    overlay.querySelector("#scheduleJumpDate").onchange=event=>{if(event.target.value)browseSchedule(event.target.value,mode);};
    overlay.querySelectorAll('[data-schedule-day]').forEach(button=>button.onclick=()=>browseSchedule(button.dataset.scheduleDay,mode));
    const startSelect=overlay.querySelector('#scheduleStartHour'),endSelect=overlay.querySelector('#scheduleEndHour');
    startSelect.value=String(startHour);endSelect.value=String(endHour);
    const updateHours=async()=>{const box=overlay.querySelector('#scheduleHoursStatus'),next={start:Number(startSelect.value),end:Number(endSelect.value)};if(!hoursStore.range(next)){box.textContent='끝 시간은 시작 시간보다 뒤여야 해요.';startSelect.value=String(startHour);endSelect.value=String(endHour);return;}if(scheduleHours.readError){box.textContent='계정 설정을 불러오지 못해 저장하지 않았어요. 화면을 다시 열어주세요.';startSelect.value=String(startHour);endSelect.value=String(endHour);return;}startSelect.disabled=true;endSelect.disabled=true;box.textContent='시간 설정을 계정에 저장하는 중…';try{await hoursStore.save(s,next,scheduleHours.version,()=>sameSession(s)&&epoch===viewEpoch);browseSchedule(selected,mode);}catch(error){if(!sameSession(s)||epoch!==viewEpoch)return;box.textContent='저장하지 못했어요. '+(error.message||'다시 시도해주세요.');startSelect.value=String(startHour);endSelect.value=String(endHour);startSelect.disabled=false;endSelect.disabled=false;}};
    startSelect.onchange=updateHours;endSelect.onchange=updateHours;
    overlay.querySelectorAll('[data-schedule-mode]').forEach(button=>button.onclick=()=>browseSchedule(seoulDay(new Date()),button.dataset.scheduleMode));
    const shiftAnchor=delta=>mode==='today'?shiftDate(anchor,delta):mode==='month'?new Date(anchor.getFullYear(),anchor.getMonth()+delta,1,12):shiftDate(anchor,delta*7);
    overlay.querySelector('#schedulePrev').onclick=()=>browseSchedule(localDay(shiftAnchor(-1)),mode);
    overlay.querySelector('#scheduleNext').onclick=()=>browseSchedule(localDay(shiftAnchor(1)),mode);
    overlay.querySelector('#openLessonSettings').onclick=lessonSettingsView;
    const classForm=overlay.querySelector('#classScheduleForm'),fixedToggle=classForm.elements.is_fixed,repeatWrap=classForm.querySelector('[data-repeat-until]');
    const fullSearchLabel=document.createElement('label');fullSearchLabel.className='trainer-field full';fullSearchLabel.textContent='회원 검색';const fullSearch=document.createElement('input');fullSearch.type='search';fullSearch.placeholder='이름 또는 별명 검색';fullSearchLabel.append(fullSearch);const fullResults=document.createElement('div');fullResults.className='class-member-results full';fullResults.setAttribute('aria-live','polite');classForm.prepend(fullSearchLabel,fullResults);
    const fullOptions=Array.from(classForm.elements.member_id.options).filter(o=>o.value).map(o=>({value:o.value,label:o.textContent}));fullSearch.oninput=()=>{fullResults.replaceChildren();const query=fullSearch.value.trim().toLocaleLowerCase();if(!query)return;const matches=fullOptions.filter(o=>o.label.toLocaleLowerCase().includes(query));if(!matches.length)fullResults.textContent='검색 결과가 없어요.';matches.forEach(o=>{const b=document.createElement('button');b.type='button';b.textContent=o.label;b.onclick=()=>{classForm.elements.member_id.value=o.value;classForm.elements.member_id.dispatchEvent(new Event('change',{bubbles:true}));fullSearch.value=o.label;fullResults.replaceChildren();fullSearch.blur();};fullResults.append(b);});};

    window.PacefitDirectSchedule.mountRepeatPreview(classForm);
    classForm.elements.member_id.onchange=()=>{const m=result.members.find(r=>r.id===classForm.elements.member_id.value);if(m?.kind){classForm.elements.session_type.value=m.kind;classForm.elements.title.value=m.kind+' 수업';}};
    const scheduleRequestIds=new Map();
    overlay.querySelectorAll('[data-new-session-date]').forEach(slot=>slot.onclick=()=>{
      if(scheduleCopy){placeCopy(slot);return;}
      document.querySelector('.class-quick-popover')?.close();
      const popup=document.createElement('dialog');popup.className='class-quick-popover';popup.setAttribute('aria-labelledby','classQuickScheduleTitle');
      const members=classForm.elements.member_id.innerHTML;
      popup.innerHTML=`<header class="class-quick-header"><strong id="classQuickScheduleTitle">수업 추가</strong><button type="button" data-quick-close aria-label="수업 추가 닫기">닫기</button></header><div class="class-quick-body"><label>회원 검색<input name="member_search" type="search" placeholder="이름 또는 별명 검색" autocomplete="off"></label><label>회원 선택<select name="member">${members}</select></label><label>날짜<input name="date" type="date" value="${esc(slot.dataset.newSessionDate)}" required></label><label>시작 시간<input name="time" type="time" value="${esc(slot.dataset.newSessionHour)}" required></label><label>수업 유형<select name="type"><option value="PT">PT 수업</option><option value="OT">OT 수업</option></select></label><label>수업 시간<select name="duration"><option value="50" selected>50분</option><option value="25">25분</option></select></label><label class="class-fixed-row"><input type="checkbox" name="is_fixed"> 매주 반복</label><label data-repeat-until hidden>반복 기간<select name="repeat_weeks"><option value="1">1주</option><option value="2">2주</option><option value="3">3주</option><option value="4">4주</option></select></label><p data-quick-error class="trainer-error" role="alert" hidden></p></div><footer class="class-quick-actions"><button type="button" data-quick-close>취소 · 닫기</button><button type="button" data-quick-save>일정 저장</button></footer>`;
      document.body.append(popup);
      let quickBusy=false;popup.querySelector('.class-quick-actions').prepend(popup.querySelector('[data-quick-error]'));window.PacefitDirectSchedule.mountRepeatPreview(popup);
      const memberSelect=popup.querySelector('[name="member"]'),memberSearch=popup.querySelector('[name="member_search"]');
      const memberOptions=Array.from(memberSelect.options).filter(option=>option.value).map(option=>({value:option.value,label:option.textContent}));
      memberSelect.onchange=()=>{const m=result.members.find(r=>r.id===memberSelect.value);if(m?.kind)popup.querySelector('[name=type]').value=m.kind;};
      const results=document.createElement('div');results.className='class-member-results';results.setAttribute('aria-label','회원 검색 결과');results.setAttribute('aria-live','polite');memberSearch.closest('label').after(results);
      memberSearch.oninput=()=>{const query=memberSearch.value.trim().toLocaleLowerCase();const matches=memberOptions.filter(option=>option.label.toLocaleLowerCase().includes(query));memberSelect.replaceChildren(new Option('회원 선택',''),...matches.map(option=>new Option(option.label,option.value)));results.replaceChildren();results.hidden=!query;if(!query)return;if(!matches.length){results.textContent='검색 결과가 없어요.';return;}matches.forEach(option=>{const b=document.createElement('button');b.type='button';b.textContent=option.label;b.onclick=()=>{memberSelect.value=option.value;memberSelect.dispatchEvent(new Event('change',{bubbles:true}));memberSearch.value=option.label;results.hidden=true;memberSearch.blur();};results.append(b);});};
      const viewport=window.visualViewport;
      let frame=0;
      const fit=()=>{frame=0;if(!popup.open)return;const height=viewport?.height||window.innerHeight,width=viewport?.width||window.innerWidth;popup.style.setProperty('--quick-height',height+'px');popup.style.setProperty('--quick-width',width+'px');popup.style.left=((viewport?.offsetLeft||0)+Math.max(12,(width-popup.offsetWidth)/2))+'px';popup.style.top=((viewport?.offsetTop||0)+Math.max(12,(height-popup.offsetHeight)/2))+'px';};
      const scheduleFit=()=>{if(!frame)frame=requestAnimationFrame(fit);};
      const closePopup=()=>{if(!quickBusy&&popup.open)popup.close();};
      const endQuickSession=()=>{quickBusy=false;closePopup();};
      const cleanup=()=>{cancelAnimationFrame(frame);viewport?.removeEventListener('resize',scheduleFit);viewport?.removeEventListener('scroll',scheduleFit);window.removeEventListener('resize',scheduleFit);window.removeEventListener('refit:session-ended',endQuickSession);popup.remove();if(slot.isConnected&&!overlay.hidden)slot.focus({preventScroll:true});};
      popup.addEventListener('close',cleanup,{once:true});
      popup.addEventListener('cancel',event=>{event.preventDefault();closePopup();});
      popup.querySelectorAll('[data-quick-close]').forEach(button=>button.onclick=closePopup);
      viewport?.addEventListener('resize',scheduleFit);viewport?.addEventListener('scroll',scheduleFit);window.addEventListener('resize',scheduleFit);window.addEventListener('refit:session-ended',endQuickSession);
      popup.showModal();fit();
      popup.querySelector('[data-quick-save]').onclick=async()=>{
        if(quickBusy)return;
        const get=name=>popup.querySelector('[name="'+name+'"]'),errorBox=popup.querySelector('[data-quick-error]');
        errorBox.hidden=true;
        if(!get('member').value){errorBox.textContent='회원을 선택해주세요.';errorBox.hidden=false;get('member_search').focus();return;}
        const invalid=[...popup.querySelectorAll('input,select')].find(input=>input.willValidate&&!input.validity.valid);if(invalid){errorBox.textContent='날짜와 시작 시간을 확인해주세요.';errorBox.hidden=false;invalid.focus();return;}
        const fields=new FormData();for(const [target,source] of [['member_id','member'],['session_type','type'],['date','date'],['time','time'],['duration','duration'],['repeat_weeks','repeat_weeks']])fields.set(target,get(source).value);
        fields.set('title',get('type').value+' 수업');if(get('is_fixed').checked)fields.set('is_fixed','on');
        const controls=[...popup.querySelectorAll('input,select,button')];quickBusy=true;controls.forEach(node=>node.disabled=true);
        const save=popup.querySelector('[data-quick-save]');save.textContent='저장 중…';
        try{await saveSchedule(fields,errorBox,()=>{quickBusy=false;closePopup();});}
        finally{quickBusy=false;controls.forEach(node=>node.disabled=false);save.textContent='일정 저장';scheduleFit();}
      };
      popup.querySelector('[data-quick-close]').focus({preventScroll:true});
    });
    let scheduleSaving=false;
    async function saveSchedule(fields,errorBox,onSaved){
      if(scheduleSaving)return false;errorBox.hidden=true;
      const date=String(fields.get('date')||''),time=String(fields.get('time')||''),memberId=String(fields.get('member_id')||''),title=String(fields.get('title')||'').trim(),sessionType=String(fields.get('session_type')||''),isFixed=fields.get('is_fixed')==='on',repeatWeeks=Number(fields.get('repeat_weeks')||1),duration=Number(fields.get('duration'));
      const dates=window.PacefitDirectSchedule.repeatDates(date,isFixed,repeatWeeks);
      const fail=message=>{errorBox.textContent=message;errorBox.hidden=false;if(!errorBox.closest('.class-quick-popover'))errorBox.scrollIntoView({block:'nearest'});return false;};
      if(!dates.length||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return fail('날짜·시작 시간·반복 기간을 확인해주세요.');
      if(!result.members.some(row=>row.id===memberId))return fail('회원을 선택해주세요.');
      if(!title||title.length>80||!['PT','OT'].includes(sessionType)||![25,50].includes(duration))return fail('수업 유형과 수업 시간을 확인해주세요.');
      if(!sameSession(s)||epoch!==viewEpoch)return fail('계정이나 화면이 변경됐어요. 다시 열어주세요.');
      scheduleSaving=true;
      try{
        const key=JSON.stringify([memberId,dates,time,sessionType,duration,title,isFixed]);if(!scheduleRequestIds.has(key))scheduleRequestIds.set(key,dates.map(()=>crypto.randomUUID()));
        if(memberId.startsWith('direct:'))await new window.PacefitDirectStore.Store(s,()=>sameSession(s)).createSchedules(memberId.slice(7),dates.map((day,i)=>({id:scheduleRequestIds.get(key)[i],lesson_date:day,time,duration_minutes:duration,title,session_type:sessionType,is_fixed:isFixed})));
        else {const reply=await s.client.from('trainer_class_sessions').insert(dates.map((day,i)=>({id:scheduleRequestIds.get(key)[i],trainer_id:s.user.id,member_id:memberId,session_at:`${day}T${time}:00+09:00`,duration_minutes:duration,title,status:'scheduled',session_type:sessionType,is_fixed:isFixed})));if(reply.error)throw reply.error;}
        if(!sameSession(s)||epoch!==viewEpoch)return false;
        onSaved?.();scheduleNotice=`${dates.length}개 수업을 등록했어요.`;await trainerScheduleView(date,mode);return true;
      }catch(error){return fail('저장하지 못했어요. '+errorText(error)+' · 입력 내용은 유지했어요. 응답이 불확실하면 시간표를 확인해주세요.');}
      finally{scheduleSaving=false;}
    }
    classForm.onsubmit=async event=>{event.preventDefault();let errorBox=classForm.querySelector('[data-schedule-error]');if(!errorBox){errorBox=document.createElement('p');errorBox.className='trainer-error';errorBox.dataset.scheduleError='';errorBox.setAttribute('role','alert');classForm.prepend(errorBox);}const button=classForm.querySelector('[type=submit]');if(scheduleSaving)return;button.disabled=true;button.textContent='저장 중…';try{await saveSchedule(new FormData(classForm),errorBox);}finally{button.disabled=false;button.textContent='일정 저장';}};
    const editSchedule=row=>window.PacefitDirectSchedule.editDialog(row,async values=>{if(!sameSession(s)||epoch!==viewEpoch)throw Error('계정이나 화면이 변경됐어요.');if(row.direct_client_id)await new window.PacefitDirectStore.Store(s,()=>sameSession(s)).updateSchedule(row.direct_client_id,row.direct_lesson_id,values,row.updated_at);else{if(![25,30,50,60,90].includes(values.duration_minutes))throw Error('기존 회원 수업 시간은 25·30·50·60·90분 중 선택해주세요.');await saveTrainerVersion(s.client,'trainer_class_sessions',{id:row.id},{session_at:values.scheduled_at,duration_minutes:values.duration_minutes,title:values.title,session_type:values.session_type},row.updated_at);}if(sameSession(s)&&epoch===viewEpoch){scheduleNotice='일정을 수정했어요.';trainerScheduleView(values.lesson_date,mode);}},{memberName:memberName(row.member_id),guard:()=>sameSession(s)&&epoch===viewEpoch});
    overlay.querySelectorAll('[data-edit-session]').forEach(button=>button.onclick=()=>{const row=result.sessions.find(r=>r.id===button.dataset.editSession);if(row)editSchedule(row);});
    const removeSchedule=row=>window.PacefitDirectSchedule.removeDialog(row,{memberName:memberName(row.member_id),guard:()=>sameSession(s)&&epoch===viewEpoch,onRemove:async()=>{
      if(!sameSession(s)||epoch!==viewEpoch)throw Error('화면이나 계정이 변경됐어요.');
      if(row.direct_client_id)await new window.PacefitDirectStore.Store(s,()=>sameSession(s)).cancelSchedule(row.direct_client_id,row.direct_lesson_id,row.updated_at);
      else await saveTrainerVersion(s.client,'trainer_class_sessions',{id:row.id,trainer_id:s.user.id,member_id:row.member_id},{status:'cancelled'},row.updated_at);
      if(sameSession(s)&&epoch===viewEpoch){scheduleNotice='수업을 취소했어요. 기존 수업일지는 보관됩니다.';await trainerScheduleView(selected,mode);}
    }});
    overlay.querySelectorAll('[data-cancel-session]').forEach(button=>button.onclick=()=>{const row=result.sessions.find(r=>r.id===button.dataset.cancelSession);if(row)removeSchedule(row);});
    overlay.querySelectorAll('[data-pt-sheet]').forEach(button=>button.onclick=()=>{const row=result.sessions.find(item=>item.id===button.dataset.ptSheet);if(row)window.PacefitPTSheet?.open({client:s.client,trainerId:s.user.id,memberId:row.member_id,session:row,memberName:memberName(row.member_id),guard:()=>sameSession(s),onComplete:()=>trainerScheduleView(selected,mode)});});
    overlay.querySelectorAll('[data-open-lesson]').forEach(button=>button.onclick=()=>{
      const row=result.sessions.find(item=>item.id===button.dataset.openLesson);if(!row||!sameSession(s)||epoch!==viewEpoch)return;
      if(scheduleCopy){const pending=scheduleCopy.uncertain,date=seoulDay(sessionDate(row)),time=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(sessionDate(row));if(pending&&pending.date===date&&pending.time===time){placeCopy({dataset:{newSessionDate:date,newSessionHour:time}});return;}const status=overlay.querySelector('[data-copy-status]');if(status)status.textContent='수업이 없는 빈칸을 선택하세요. 기존 일정은 덮어쓰지 않아요.';return;}
      if(!button.matches('.class-grid-event,.class-day-event,.trainer-today-lesson')){openLessonEditor(row);return;}
      const guard=()=>sameSession(s)&&epoch===viewEpoch;
      window.PacefitDirectSchedule.chooseLesson(row,{memberName:memberName(row.member_id),guard,onEdit:()=>editSchedule(row),onNotice:()=>window.PacefitTrainerNotice?.open({owner:s.user.id,row,memberName:memberName(row.member_id),guard}),onJournal:()=>openLessonEditor(row),onRemove:()=>removeSchedule(row),onCopy:()=>{
        let ticket;ticket=new window.PacefitDirectSchedule.SlotCopy({owner:s.user.id,row,memberName:memberName(row.member_id),guard:()=>sameSession(s)&&scheduleCopy===ticket&&!overlay.hidden});scheduleCopy=ticket;scheduleNotice='';
        trainerScheduleView(selected,'week');
      }});
    });
    overlay.querySelectorAll('[data-export-lesson]').forEach(button=>button.onclick=()=>{
      const row=result.sessions.find(item=>item.id===button.dataset.exportLesson),journal=row&&result.journals[row.id];if(!row||!journal?.updated_at)return;
      if(row.direct_client_id){openLessonEditor(row);return;}
      window.PacefitPTSheet?.pdf({client:s.client,trainerId:s.user.id,memberId:row.member_id,session:row,memberName:memberName(row.member_id),guard:()=>sameSession(s)});
    });
    overlay.querySelectorAll('[data-open-next-plan]').forEach(button=>button.onclick=()=>{const row=daySessions.find(item=>item.id===button.dataset.openNextPlan);if(row&&result.journals[row.id]?.lesson_completed)openNextPlanEditor(row);});
  }
  const trainerLog = row => {
    const items=(Array.isArray(row.items)?row.items:[]).map(item=>{
      const weight=Number(item?.weight),sets=Number(item?.sets),reps=Number(item?.reps);
      if(!item||!Number.isFinite(weight)||weight<0||weight>1000||!Number.isInteger(sets)||sets<1||sets>30||!Number.isInteger(reps)||reps<1||reps>100)return null;
      return {name:String(item.name||'운동').slice(0,80),equipment:String(item.equipment||'').slice(0,80),weight,sets,reps,rir:null,formOk:false};
    }).filter(Boolean);
    return {id:`trainer-${row.id}`,source:'trainer',trainerId:row.trainer_id,loggedAt:row.created_at,date:row.entry_date,title:row.title,effort:row.effort,note:row.note,photoIds:[],items};
  };
  let entryRefreshBusy=false;
  async function refreshTrainerEntries() {
    if(entryRefreshBusy)return;entryRefreshBusy=true;
    try {
    const s = session();
    if (!s || !s.exerciseConsent) return;
    const {data,error} = await s.client.from('trainer_log_entries').select('id,trainer_id,entry_date,title,effort,note,items,created_at').eq('member_id',s.user.id).order('created_at',{ascending:false}).limit(500);
    if (!sameSession(s)) return;
    if (error) { console.warn('Trainer records could not be loaded',error); return; }
    const state = bridge.getState();
    const current = (state.logs||[]).filter(log=>log.source==='trainer');
    const received = (data||[]).map(trainerLog).filter(row=>row.items.length);
    if (current.length===received.length && current.every((row,i)=>row.id===received[i].id)) return;
    bridge.replaceState({...state,logs:[...(state.logs||[]).filter(log=>log.source!=='trainer'),...received]});
    }catch(error){console.warn('Trainer records refresh failed',error);}finally{entryRefreshBusy=false;}
  }

  async function getComments(memberId, logKey) {
    const s = session();
    if (!s) return [];
    const {data,error}=await s.client.from('record_comments').select('id,author_id,body,created_at').eq('member_id',memberId).eq('log_key',logKey).order('created_at',{ascending:true}).limit(100);
    if (error) throw error;
    return data||[];
  }
  function commentsMarkup(rows, ownerId) {
    return rows.map(row=>`<div class="trainer-comment"><b>${row.author_id===ownerId?'회원':'트레이너'}</b><time>${esc(new Date(row.created_at).toLocaleString('ko-KR'))}</time><div>${esc(row.body)}</div></div>`).join('') || '<p class="trainer-note">아직 코멘트가 없어요.</p>';
  }
  async function addComment(memberId, logKey, body) {
    const s = session();
    const {error}=await s.client.from('record_comments').insert({member_id:memberId,log_key:logKey,author_id:s.user.id,body:body.trim()});
    if (error) throw error;
  }
  function trainerItemMarkup(item) {
    const sets = Array.isArray(item.setDetails) ? item.setDetails.filter(set => set && Number.isFinite(Number(set.weight)) && Number.isInteger(Number(set.reps)) && Number(set.reps) > 0) : [];
    return `${esc(item.name)} ${sets.length ? sets.map((set,index) => `${index + 1}세트 ${esc(set.weight)}kg × ${esc(set.reps)}회`).join(' / ') : `${esc(item.weight)}kg · ${esc(item.sets)}세트 × ${esc(item.reps)}회`}`;
  }
  function openTrainerPeriodReport(memberId,memberName){
    const s=session();if(!s)return;
    const epoch=++viewEpoch,today=window.PacefitRecordPeriod.day(new Date());
    show(shell(`${memberName} · 운동 리포트`,'주간 또는 월간 운동 기록을 모아 회원별 리포트로 저장합니다.',`<button type="button" class="trainer-subtle" id="reportBack">← 회원 화면</button><form id="trainerReportPicker" class="trainer-card"><div class="trainer-report-toolbar"><label class="trainer-field">기간<select name="period_type"><option value="week">주간 리포트</option><option value="month">월간 리포트</option></select></label><label class="trainer-field">시작 날짜<input name="anchor_date" type="date" value="${esc(today)}" required></label><button class="trainer-primary" type="submit">운동 기록 모으기</button></div><p class="trainer-report-range" id="trainerReportRange" role="status"></p><p class="trainer-note">회원 운동일지와 트레이너가 작성한 운동 기록을 모아 요약합니다.</p></form><div id="trainerReportResult"></div>`));
    overlay.querySelector('#reportBack').onclick=()=>memberRecords(memberId,'workout');
    const picker=overlay.querySelector('#trainerReportPicker'),resultBox=overlay.querySelector('#trainerReportResult');
    let reportSelection=0;
    const updateRange=()=>{reportSelection++;resultBox.innerHTML='';const mode=picker.elements.period_type.value,date=picker.elements.anchor_date.value;try{const b=window.PacefitRecordPeriod.rollingBounds(mode,date);picker.querySelector('#trainerReportRange').textContent=`조회 기간: ${b.start} ~ ${b.end}`;}catch{picker.querySelector('#trainerReportRange').textContent='날짜를 확인해 주세요.';}};
    picker.addEventListener('change',updateRange);updateRange();
    picker.onsubmit=async event=>{
      event.preventDefault();const values=new FormData(picker),periodType=String(values.get('period_type')),anchor=String(values.get('anchor_date')||today),selection=reportSelection;
      if(!window.PacefitRecordPeriod.valid(anchor)||!['week','month'].includes(periodType))return;
      const {start:startDate,end:endDate}=window.PacefitRecordPeriod.rollingBounds(periodType,anchor);
      const next=shiftDate(new Date(`${endDate}T12:00:00`),1),from=`${startDate}T00:00:00+09:00`,to=`${localDay(next)}T00:00:00+09:00`,button=picker.querySelector('[type=submit]');
      button.disabled=true;resultBox.innerHTML='<p class="trainer-note" role="status">운동 기록을 모으고 있어요…</p>';
      try{
        const sessions=assertResult(await s.client.from('trainer_class_sessions').select('id,session_at,title,status,session_type').eq('trainer_id',s.user.id).eq('member_id',memberId).gte('session_at',from).lt('session_at',to).neq('status','cancelled').order('session_at',{ascending:true}))||[];
        const journals=sessions.length?assertResult(await s.client.from('trainer_lesson_journals').select('session_id,lesson_summary,workout_items').in('session_id',sessions.map(item=>item.id)))||[]:[];
        const prior=assertResult(await s.client.from('trainer_period_reports').select('id,report_data,trainer_note,next_focus,updated_at').eq('trainer_id',s.user.id).eq('member_id',memberId).eq('period_type',periodType).eq('period_start',startDate).maybeSingle());
        const memberRecord=assertResult(await s.client.from('user_app_data').select('payload').eq('user_id',memberId).maybeSingle());
        const trainerEntries=assertResult(await s.client.from('trainer_log_entries').select('id,trainer_id,entry_date,title,effort,note,items,created_at').eq('member_id',memberId).gte('entry_date',startDate).lte('entry_date',endDate).limit(500))||[];
        if(!sameSession(s)||epoch!==viewEpoch)return;
        if(selection!==reportSelection){button.disabled=false;return;}
        const journalMap=Object.fromEntries(journals.map(item=>[item.session_id,item]));
        const sessionsData=sessions.map(sessionRow=>({date:localDay(sessionDate(sessionRow)),title:sessionRow.title,status:sessionRow.status,items:(journalMap[sessionRow.id]?.workout_items||[]).map(item=>({...item,sets:(item.sets||[]).filter(set=>Number.isFinite(Number(set.weight))&&Number.isInteger(Number(set.reps))&&Number(set.reps)>0)})).filter(item=>item.name&&item.sets.length)})).filter(item=>item.items.length);
        const memberLogs=(Array.isArray(memberRecord?.payload?.logs)?memberRecord.payload.logs:[]).filter(log=>log.source!=='trainer'&&log.date>=startDate&&log.date<=endDate);
        const allLogs=[...memberLogs,...trainerEntries.map(trainerLog)];
        const loggedData=allLogs.map(log=>({date:log.date,title:log.title||'운동 기록',source:log.source==='trainer'?'트레이너 작성':'회원 작성',items:(log.items||[]).map(item=>({name:item.name,note:item.note||'',sets:window.PacefitMemberInsights.sets(item)})).filter(item=>item.name&&item.sets.length)})).filter(log=>log.items.length);
        const exercises=[...sessionsData.map(day=>({...day,source:'수업일지'})),...loggedData].flatMap(day=>day.items.map(item=>({...item,date:day.date,source:day.source}))),setCount=exercises.reduce((sum,item)=>sum+item.sets.length,0),repCount=exercises.reduce((sum,item)=>sum+item.sets.reduce((n,set)=>n+Number(set.reps),0),0),maxWeight=Math.max(0,...exercises.flatMap(item=>item.sets.map(set=>Number(set.weight)||0)));
        const workoutDays=new Set([...sessionsData,...loggedData].map(row=>row.date)).size;
        const periodLabel=`${startDate} ~ ${endDate}`;
        const reportData={period_type:periodType,period_start:startDate,period_end:endDate,workout_days:workoutDays,session_count:sessionsData.length,member_log_count:memberLogs.length,trainer_log_count:trainerEntries.length,set_count:setCount,rep_count:repCount,max_weight:maxWeight,sessions:sessionsData,logs:loggedData};
                 const chartTotals=new Map();
         for(const item of exercises){const key=String(item.name||'').trim();if(!key)continue;const current=chartTotals.get(key)||{sets:0};current.sets+=item.sets.length;chartTotals.set(key,current);}
         const chartItems=[...chartTotals].sort((a,b)=>b[1].sets-a[1].sets||a[0].localeCompare(b[0],'ko')).slice(0,8);
         const chartMax=Math.max(1,...chartItems.map(([,item])=>item.sets));
         const chartMarkup=chartItems.length?`<section class="trainer-report-chart" aria-label="운동별 세트 수 그래프"><h4>운동별 세트</h4><p>세트가 많은 순서 · 최대 8종목</p>${chartItems.map(([name,item])=>`<div class="trainer-report-chart-row"><span class="trainer-report-chart-name" title="${esc(name)}">${esc(name)}</span><span class="trainer-report-chart-track" role="img" aria-label="${esc(name)} ${item.sets}세트"><span class="trainer-report-chart-fill" style="width:${Math.max(4,Math.round(item.sets/chartMax*100))}%"></span></span><strong class="trainer-report-chart-value">${item.sets}세트</strong></div>`).join('')}</section>`:'';
const exerciseMarkup=exercises.length?exercises.map(item=>{const max=Math.max(0,...item.sets.map(set=>Number(set.weight)||0)),reps=item.sets.reduce((sum,set)=>sum+Number(set.reps),0);return `<article class="trainer-report-exercise"><h4>${esc(item.name)} <small>${esc(item.date)} · ${esc(item.source)}</small></h4><div class="lesson-workout-metrics"><div><small>최고 중량</small><strong>${max}kg</strong></div><div><small>세트</small><strong>${item.sets.length}세트</strong></div><div><small>총 횟수</small><strong>${reps}회</strong></div></div><div class="lesson-set-chips">${item.sets.map((set,index)=>`<span>${index+1}세트 ${esc(set.weight)}kg×${esc(set.reps)}</span>`).join('')}</div>${item.note?`<p class="lesson-workout-note">${esc(item.note)}</p>`:''}</article>`;}).join(''):'<p class="trainer-empty">이 기간에 공유된 운동 기록이 없습니다.</p>';
resultBox.innerHTML=`<section class="trainer-report-card" id="trainerPeriodReport"><div class="trainer-row"><div><span class="class-kind">${periodType==='week'?'주간':'월간'} 운동 리포트</span><h3>${esc(memberName)} · ${esc(periodLabel)}</h3></div><button type="button" class="trainer-subtle" data-print-report>인쇄 · PDF 저장</button></div><div class="trainer-report-stat-grid"><div class="trainer-report-stat"><small>운동한 날</small><strong>${workoutDays}일</strong></div><div class="trainer-report-stat"><small>총 세트</small><strong>${setCount}세트</strong></div><div class="trainer-report-stat"><small>수업일지</small><strong>${sessionsData.length}회</strong></div><div class="trainer-report-stat"><small>최고 중량</small><strong>${maxWeight}kg</strong></div></div><p class="trainer-note">수업일지·회원 운동일지·트레이너 작성 기록 ${exercises.length}개 종목 기준. 같은 날은 운동한 날 1일로 계산합니다.</p>${chartMarkup}<details class="trainer-report-details"><summary>운동별 상세 기록 보기 · ${exercises.length}건</summary>${exerciseMarkup}</details><label class="trainer-field">트레이너 코멘트<textarea name="trainer_note" maxlength="2000" placeholder="기간 동안의 변화와 잘한 점을 정리해주세요">${esc(prior?.trainer_note||'')}</textarea></label><label class="trainer-field">다음 기간 초점<textarea name="next_focus" maxlength="1000" placeholder="다음 주·다음 달에 이어갈 목표를 적어주세요">${esc(prior?.next_focus||'')}</textarea></label><div class="trainer-report-actions"><button type="button" class="trainer-primary" data-save-report>${prior?'리포트 업데이트':'리포트 저장'}</button><small class="trainer-note">리포트는 연결된 트레이너 계정에 저장됩니다.</small></div><p class="trainer-error" data-report-error hidden></p></section>`;
        resultBox.querySelector('[data-print-report]').onclick=()=>window.print();
        button.disabled=false;
        let reportVersion=prior?.updated_at||null;
        resultBox.querySelector('[data-save-report]').onclick=async saveEvent=>{const save=saveEvent.currentTarget,errorBox=resultBox.querySelector('[data-report-error]');save.disabled=true;const payload={trainer_id:s.user.id,member_id:memberId,period_type:periodType,period_start:startDate,period_end:endDate,report_data:reportData,trainer_note:resultBox.querySelector('[name=trainer_note]').value.trim(),next_focus:resultBox.querySelector('[name=next_focus]').value.trim(),updated_at:new Date().toISOString()};let error=null;try{reportVersion=await saveTrainerVersion(s.client,'trainer_period_reports',{trainer_id:s.user.id,member_id:memberId,period_type:periodType,period_start:startDate},payload,reportVersion);}catch(caught){error=caught;}if(!sameSession(s)||epoch!==viewEpoch||selection!==reportSelection)return;if(error){errorBox.textContent=errorText(error);errorBox.hidden=false;save.disabled=false;return;}save.textContent='저장 완료';save.disabled=false;};
      }catch(error){if(sameSession(s)&&epoch===viewEpoch){if(selection===reportSelection)resultBox.innerHTML=`<p class="trainer-error">${errorText(error)}</p>`;button.disabled=false;}}
    };
  }
  async function memberRecords(memberId, section = 'summary') {
    if(String(memberId).startsWith('direct:')){const captured=session();if(captured)return window.PacefitDirectClients?.open({session:captured,guard:()=>sameSession(captured),onChanged:trainerView},memberId.slice(7));return;}
    const epoch = ++viewEpoch;
    const s = session();
    if (!s) return;
    show(shell('회원 정보', '회원이 허용한 정보를 새로 조회합니다.', '<button class="trainer-subtle" id="loadingBackToMembers" type="button">← 회원 목록</button><p class="trainer-note" role="status">공유 정보를 불러오는 중…</p>'));
    overlay.querySelector('#loadingBackToMembers').onclick=trainerView;
    const showLoadFailure = message => {
      if (epoch !== viewEpoch || !sameSession(s)) return;
      show(shell('회원 정보를 열지 못했어요', '잠시 후 다시 시도해주세요.', `<p class="trainer-error" role="alert">${esc(message)}</p><button class="trainer-primary" id="retryMemberRecords" type="button">다시 불러오기</button><button class="trainer-subtle" id="failedBackToMembers" type="button">← 회원 목록</button>`));
      overlay.querySelector('#retryMemberRecords').onclick=()=>memberRecords(memberId,section);
      overlay.querySelector('#failedBackToMembers').onclick=trainerView;
    };
    const loadingTimeout=setTimeout(()=>{
      if (epoch !== viewEpoch || !sameSession(s)) return;
      showLoadFailure('서버 응답이 지연되고 있어요. 연결을 확인한 뒤 다시 불러와 주세요.');
      viewEpoch++;
    },15000);
    try {
    const result = await tryQuery(async () => {
      const link = assertResult(await s.client.from('trainer_member_links').select('trainer_id,can_write,status').eq('trainer_id',s.user.id).eq('member_id',memberId).single());
      if (link.status!=='active') throw Error('연결이 해제된 회원입니다.');
      const record = assertResult(await s.client.from('user_app_data').select('payload').eq('user_id',memberId).maybeSingle());
      const entries = assertResult(await s.client.from('trainer_log_entries').select('id,trainer_id,entry_date,title,effort,note,items,created_at').eq('member_id',memberId).order('created_at',{ascending:false}).limit(500)) || [];
      const [diets,poses,shares]=await Promise.all([
        s.client.from('diet_entries').select('id,entry_date,meal,food_name,amount_g,note,nutrients,photo_path,created_at').eq('user_id',memberId).order('created_at',{ascending:false}).limit(500),
        optionalQuery(s.client.from('pose_check_entries').select('id,exercise_name,rep_count,duration_seconds,max_angle,observed,created_at').eq('user_id',memberId).order('created_at',{ascending:false}).limit(50),'poseSharing'),
        optionalQuery(s.client.from('member_trainer_shares').select('share_pose').eq('user_id',memberId).maybeSingle(),'poseSharing')
      ]);
      return {link,record,entries,diets:diets.error?[]:(diets.data||[]),dietError:diets.error?.message||'',poses:assertResult(poses)||[],sharePose:assertResult(shares)?.share_pose===true};
    });
    if (!sameSession(s) || epoch !== viewEpoch) return;
    if (!result) return;
    const profile=result.record?.payload?.profile||{};
    const logs=[...(result.record?.payload?.logs||[]),...result.entries.map(trainerLog)].filter(row=>row.id&&Array.isArray(row.items)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    const I=window.PacefitMemberInsights;
    const P=window.PacefitRecordPeriod,period=P?periodFor(memberId):null;
    const filteredLogs=P?P.select(logs,period.mode,period.anchor):logs;
    const graph=I.workoutSummary(filteredLogs,profile,period?.mode||'week');
    const profileFields=[['운동 경험',profile.experienceOther||profile.experience],['운동 목표',profile.goalOther||profile.goal],['주간 목표',profile.days?`주 ${profile.days}회`:null],['성별',profile.sex||profile.gender],['키',profile.height?`${profile.height}cm`:null]];
    const profileHtml=`<div class="trainer-profile-grid">${profileFields.map(([label,value])=>`<div class="trainer-profile-item"><small>${esc(label)}</small><strong>${esc(value||'미입력')}</strong></div>`).join('')}${I.historyMarkup(result.record?.payload?.bodyMetricsV1,'weight',profile)}${I.historyMarkup(result.record?.payload?.bodyMetricsV1,'bmr',profile)}</div>${I.reportsMarkup(result.record?.payload?.sharedBodyReportsV1,memberId)}<p class="trainer-note">회원이 공유한 정보만 표시합니다. 검사표는 사진별 별도 공유 동의가 필요합니다.</p>`;
    const dietHtml=result.dietError?`<p class="trainer-error">식단 조회에 실패했어요. ${esc(result.dietError)}</p>`:I.dietMarkup(P?P.select(result.diets,period.mode,period.anchor,'entry_date'):result.diets,profile,undefined,P?P.bounds(period.mode,period.anchor):null,result.record?.payload?.bodyMetricsV1);
    const overviewHtml=`${result.dietError?`<p class="trainer-error">식단 조회 실패: ${esc(result.dietError)} · 식단 집계 제외</p>`:''}${I.monthlyOverview(logs,result.diets,result.sharePose?result.poses:[],result.record?.payload?.bodyMetricsV1,profile)}`;
    const poseHtml=!schemaAvailable.poseSharing?'<p class="trainer-empty">현재 서버는 자세 결과 공유를 지원하지 않습니다. 카메라 영상은 전송하거나 저장하지 않습니다.</p>':result.sharePose&&result.poses.length?result.poses.map(row=>`<div class="trainer-log"><h4>${esc(row.exercise_name)} · ${row.rep_count}회</h4><small>${esc(new Date(row.created_at).toLocaleString('ko-KR'))} · ${row.duration_seconds}초 · 최대 각도 ${row.max_angle??'—'}°</small><p>${esc(row.observed)}</p></div>`).join(''):'<p class="trainer-empty">공유 허용된 자세 분석 결과가 없어요. 카메라 영상은 저장하지 않습니다.</p>';
    const {data:sharedTrainerLogs}=schemaAvailable.trainerSharing ? await optionalQuery(s.client.from('trainer_shared_workouts').select('id,workout_date,title,items,note').eq('trainer_id',result.link.trainer_id).order('workout_date',{ascending:false}).limit(20),'trainerSharing') : {data:[]};
    if (!sameSession(s) || epoch !== viewEpoch) return;
    const trainerLogsHtml=(sharedTrainerLogs||[]).length?(sharedTrainerLogs||[]).map(row=>`<div class="trainer-log"><h4>${esc(row.title)}</h4><small>${esc(row.workout_date)} · 트레이너 공개 운동</small><p>${(row.items||[]).map(trainerItemMarkup).join('<br>')}</p>${row.note?`<p>${esc(row.note)}</p>`:''}</div>`).join(''):'<p class="trainer-empty">트레이너가 공개한 운동 기록이 없어요.</p>';
    const memberName=displayName(s.user.id,memberId,profile.name||'회원 기록');
    const latestWorkout=logs[0];
    const latestDiet=result.diets[0];
    const quickSummary=`<section class="trainer-card tw-member-overview" aria-label="최근 회원 활동"><h3>최근 활동</h3><div class="tw-member-overview-grid"><button type="button" data-detail="workout"><small>운동</small><strong>${latestWorkout?esc(latestWorkout.title||'운동 기록'):'공유 기록 없음'}</strong><span>${latestWorkout?esc(latestWorkout.date):'기록 또는 공유 상태를 확인하세요'}</span></button><button type="button" data-detail="diet"><small>식단</small><strong>${latestDiet?esc(latestDiet.food_name||'식단 기록'):'공유 기록 없음'}</strong><span>${latestDiet?esc(latestDiet.entry_date):'기록 또는 공유 상태를 확인하세요'}</span></button></div></section>`;
    show(shell(memberName, '회원이 허용한 운동·자세·식단 기록을 확인합니다.', `<button class="trainer-subtle" id="backToMembers" type="button">← 회원 목록</button><button class="trainer-subtle" id="openTrainerSchedule" type="button" style="margin-left:8px">수업 일정 · 일지</button><button class="trainer-primary" id="openTrainerPeriodReport" type="button" style="margin-left:8px">주·월 운동 리포트</button><button class="trainer-primary" id="trainerNewPlan" type="button" style="margin-left:8px">다음 운동 제안</button>${result.link.can_write?'<button class="trainer-primary" id="trainerNewLog" type="button" style="margin-left:8px">운동 기록 대신 작성</button>':''}${quickSummary}<details class="tw-help tw-alias-setting"><summary>회원 표시 이름 설정</summary><form class="pf-alias" id="trainerAliasForm"><label>내 화면에서 부를 이름<input name="alias" maxlength="40" value="${esc(window.PacefitTrainerWorkspace.loadAliases?.(s.user.id)?.[memberId]||'')}" placeholder="원래 이름 사용"></label><button class="trainer-subtle" type="submit">표시 이름 저장</button><small>현재 브라우저의 내 트레이너 계정에만 저장됩니다. 비우면 원래 이름으로 돌아갑니다.</small><span role="status" id="aliasStatus"></span></form></details><p class="trainer-note">아래 기간은 운동·식단 기록에 적용합니다. 프로필 이력과 자세 결과는 별도입니다.</p><div id="trainerRecordPeriod"></div><nav class="tw-detail-nav" aria-label="회원 정보 바로가기">${[['summary','종합'],['profile','프로필'],['workout','운동·변화'],['diet','식단'],['pose','자세']].map(([key,label])=>`<button type="button" data-detail="${key}" aria-current="${section===key}">${label}</button>`).join('')}</nav><div class="trainer-card tw-detail-section" id="trainerDetail-summary" tabindex="-1"><h3>월별 종합</h3>${overviewHtml}</div><div class="trainer-card tw-detail-section" id="trainerDetail-profile" tabindex="-1"><h3>회원 프로필</h3><p>${esc(profile.name||'이름 미입력')}님의 기본 정보와 운동 목표</p>${result.record?profileHtml:'<p class="trainer-empty">공유 프로필을 조회할 수 없어요. 미동의·미저장 등일 수 있으며 현재 화면에서 사유를 확인할 수 없습니다.</p>'}</div><div class="trainer-card tw-detail-section" id="trainerDetail-workout" tabindex="-1"><h3>운동 변화 그래프</h3>${graph}<h3>운동 기록 ${filteredLogs.length}회</h3>${I.workoutLogs(filteredLogs,profile)}</div><div class="trainer-card tw-detail-section" id="trainerDetail-pose" tabindex="-1"><h3>자세 체크 ${!schemaAvailable.poseSharing?'· 서버 미지원':result.sharePose?'· 공유 허용':'· 미공유'}</h3>${poseHtml}</div><div class="trainer-card tw-detail-section" id="trainerDetail-diet" tabindex="-1"><h3>식단 기록 · 회원이 공유한 데이터</h3>${dietHtml}</div><details class="trainer-card tw-management-setting"><summary>트레이너가 공개한 운동</summary>${trainerLogsHtml}</details><p class="trainer-note">식단·자세 데이터는 회원 동의가 있을 때만 서버에서 읽을 수 있습니다. 사진 분석 원본 영상은 전송하거나 저장하지 않습니다.</p>`));
    const sharing=document.createElement('details');sharing.className='tw-help tw-account-sharing';
    const memberGroup=window.PacefitTrainerWorkspace.loadGroups(s.user.id)[memberId]||'management';
    sharing.innerHTML='<summary>'+(window.PacefitTrainerWorkspace.memberBadges?.({group:memberGroup,accountState:'linked'})||'계정 연결')+' 공유 설정 확인</summary><p class="trainer-note">계정 연결: 현재 연결됨<br>트레이너 기록 작성: '+(result.link.can_write?'회원이 허용함':'현재 허용하지 않음')+'<br>공유 운동 데이터: '+(result.record?'조회됨':'현재 조회되지 않음')+'</p><p class="trainer-note">공유 범위는 회원 본인의 설정에 따릅니다. 데이터가 조회되지 않는 이유를 미기록으로 단정하지 않습니다.</p>';
    overlay.querySelector('#openTrainerSchedule').before(sharing);
    window.PacefitOTConnections?.memberDetail(overlay.querySelector('#trainerDetail-profile'),memberId);
    window.PacefitQuestionnaireSend?.mount(overlay.querySelector('#trainerDetail-profile'),{kind:'linked',id:memberId,name:memberName});
    const ptButton=document.createElement('button');ptButton.type='button';ptButton.className='trainer-subtle';ptButton.textContent='PT 세션지 · 서명본';overlay.querySelector('#openTrainerSchedule').after(ptButton);ptButton.onclick=()=>window.PacefitPTSheet?.member({client:s.client,trainerId:s.user.id,memberId,memberName,guard:()=>sameSession(s)});
    const dietPanel=overlay.querySelector('#trainerDetail-diet');
    if(dietPanel&&window.PacefitDietPlan){
      const planPanel=document.createElement('section');
      planPanel.className='trainer-card trainer-weekly-diet-plan';
      dietPanel.append(planPanel);
      window.PacefitDietPlan.mountTrainer(planPanel,memberId,result.link.can_write===true,result.record?.payload);
    }
    overlay.querySelector('#openTrainerSchedule').onclick=()=>trainerScheduleView();
    const periodReportButton=overlay.querySelector('#openTrainerPeriodReport');
    if(periodReportButton)periodReportButton.onclick=()=>openTrainerPeriodReport(memberId,memberName);
    // Directory cache contains only the last RLS-visible name/workout list, never report images.
    if(directoryOwner===s.user.id && directoryRows.length) {
      const content=overlay.querySelector('#trainerContent');
      const detail=document.createElement('div');detail.className='tw-detail-main';
      while(content.firstChild)detail.appendChild(content.firstChild);
      const split=document.createElement('div');split.className='tw-split';
      const aside=document.createElement('aside');aside.setAttribute('aria-label','회원 목록');
      split.appendChild(aside);split.appendChild(detail);content.appendChild(split);
      window.PacefitTrainerWorkspace.mount(aside,window.PacefitTrainerWorkspace.aliasRows?.(directoryRows,s.user.id)||directoryRows,directoryState,memberRecords,{groups:window.PacefitTrainerWorkspace.loadGroups(s.user.id),onManageMember:id=>window.PacefitDirectClients.manage(directOptions,id.slice(7)),onGroupChange:(id,group)=>sameSession(s)&&window.PacefitTrainerWorkspace.saveGroup(s.user.id,id,group)});
      aside.querySelectorAll('.tw-member').forEach(row=>row.dataset.selected=String(row.querySelector('[data-member]')?.dataset.member===memberId));
    }
    const aliasForm=overlay.querySelector('#trainerAliasForm');
    aliasForm.onsubmit=event=>{event.preventDefault();if(!sameSession(s))return;
      if(!window.PacefitTrainerWorkspace.saveAlias(s.user.id,memberId,aliasForm.elements.alias.value)){overlay.querySelector('#aliasStatus').textContent='저장하지 못했어요. 저장 공간과 40자 제한을 확인해주세요.';return;}
      memberRecords(memberId,section);
    };
    if(P)P.mount(overlay.querySelector('#trainerRecordPeriod'),period,()=>memberRecords(memberId,overlay.querySelector('[data-detail][aria-current="true"]')?.dataset.detail||section));
    const navigateDetail = (key, shouldScroll = true) => {
      const target=overlay.querySelector('#trainerDetail-'+key);
      if(!target) return;
      overlay.querySelectorAll('[data-detail]').forEach(control=>control.setAttribute('aria-current',String(control.dataset.detail===key)));
      overlay.querySelectorAll('.tw-detail-section').forEach(panel=>{panel.hidden=panel!==target;});
      if (shouldScroll) { target.focus(); target.scrollIntoView({block:'nearest'}); }
    };
    overlay.querySelectorAll('[data-detail]').forEach(control=>control.onclick=()=>navigateDetail(control.dataset.detail));
    navigateDetail(section, false);
    overlay.querySelector('#backToMembers').onclick=trainerView;
    overlay.querySelector('#trainerNewPlan').onclick=()=>window.PacefitTrainerPlans?.openComposer({memberId,memberName,memberLogs:logs});
    const newLog=overlay.querySelector('#trainerNewLog');if(newLog)newLog.onclick=()=>trainerRecordForm(memberId,memberName);
    overlay.querySelectorAll('[data-lesson-log]').forEach(card=>{const log=logs.find(row=>row.id===card.dataset.lessonLog);if(!log)return;const open=document.createElement('button');open.type='button';open.className='lj-new';open.textContent='사진·영상·펜 피드백';open.onclick=()=>window.PacefitLessonJournal?.open({memberId,memberName,log});card.appendChild(open);});
    overlay.querySelectorAll('[data-load-comment]').forEach(control=>control.onclick=()=>loadPortalThread(memberId,control.dataset.loadComment));
    for(const image of overlay.querySelectorAll('[data-diet-photo]')){const {data:signed}=await s.client.storage.from('diet-photos').createSignedUrl(image.dataset.dietPhoto,600);if (!sameSession(s) || epoch !== viewEpoch) return; if(signed?.signedUrl)image.src=signed.signedUrl;else image.hidden=true;}
    return epoch;
    } catch(error) {
      console.error('Pacefit member detail failed',error);
      showLoadFailure(error?.message||'회원 정보 화면을 만드는 중 오류가 났어요.');
    } finally {
      clearTimeout(loadingTimeout);
    }
  }
  async function loadPortalThread(memberId, logKey) {
    const root=Array.from(overlay.querySelectorAll('[data-thread]')).find(el=>el.dataset.thread===logKey);
    if (!root) return;
    try {
      const comments=await getComments(memberId,logKey);
      root.innerHTML=`${commentsMarkup(comments,memberId)}<form class="trainer-comment-form"><input maxlength="1000" aria-label="코멘트" placeholder="코멘트를 남겨주세요" required><button type="submit">보내기</button></form>`;
      root.querySelector('form').onsubmit=async event=>{event.preventDefault();const input=root.querySelector('input');if(!input.value.trim())return;try{await addComment(memberId,logKey,input.value);loadPortalThread(memberId,logKey)}catch(error){alert(error.message||'코멘트를 저장하지 못했어요.')}};
    } catch(error) { root.innerHTML=`<p class="trainer-error">${errorText(error)}</p>`; }
  }

  function trainerRecordForm(memberId, memberName) {
    const composerEpoch=++viewEpoch,composerSession=session();
    if(!composerSession)return;
    const now=new Date(),today=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    const drawer=document.createElement('section');drawer.className='pf-record-drawer';drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');drawer.setAttribute('aria-label','운동 기록 대신 작성');
    drawer.innerHTML=`<h3>${esc(memberName)} · 운동 기록 작성</h3><button class="trainer-subtle" id="backToMember" type="button">← 회원 기록</button><form id="trainerRecordForm" class="trainer-card"><label class="trainer-field">운동 날짜<input name="date" type="date" max="${today}" value="${today}" required></label><label class="trainer-field">운동 이름<input name="exercise" maxlength="80" list="trainerExercises" placeholder="예: 스쿼트" required><datalist id="trainerExercises">${(window.PACEFIT_LIBRARY||[]).filter(item=>['가슴','등','어깨','팔','하체'].includes(item.category)).map(item=>`<option value="${esc(item.name)}"></option>`).join('')}</datalist></label><div class="trainer-fields"><label class="trainer-field">무게 kg<input name="weight" type="number" min="0" max="1000" step="0.5" value="0" required></label><label class="trainer-field">세트 수<input name="sets" type="number" min="1" max="30" value="3" required></label><label class="trainer-field">세트당 횟수<input name="reps" type="number" min="1" max="100" value="10" required></label></div><label class="trainer-field">오늘 난이도<select name="effort"><option>적당했어요</option><option>쉬웠어요</option><option>힘들었어요</option><option>통증이 있었어요</option></select></label><label class="trainer-field">메모<textarea name="note" maxlength="1000" placeholder="지도 중 확인한 내용을 기록하세요"></textarea></label><p class="trainer-note">저장하면 회원 일지에 ‘트레이너 작성’으로 표시되고 작성한 계정과 시간이 서버에 남습니다.</p><button class="trainer-primary" type="submit">기록 저장 후 사진·영상·필기 추가</button></form>`;
    const shade=document.createElement('div');shade.className='pf-record-drawer-backdrop';
    const background=overlay.querySelector('.trainer-panel');background.inert=true;
    overlay.appendChild(shade);overlay.appendChild(drawer);drawer.querySelector('input')?.focus();
    drawer.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const controls=Array.from(drawer.querySelectorAll('button:not(:disabled),input,select,textarea'));const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});
    overlay.querySelector('#backToMember').onclick=()=>memberRecords(memberId,'workout');
    overlay.querySelector('#trainerRecordForm').onsubmit=async event=>{
      event.preventDefault();const form=event.currentTarget,fields=new FormData(form),date=String(fields.get('date')||''),name=String(fields.get('exercise')||'').trim(),weight=Number(fields.get('weight')),sets=Number(fields.get('sets')),reps=Number(fields.get('reps')),note=String(fields.get('note')||'').trim(),effort=String(fields.get('effort')||'적당했어요');
      if(!window.PacefitRecordPeriod.valid(date)||date>today||!name||name.length>80||!Number.isFinite(weight)||weight<0||weight>1000||!Number.isInteger(sets)||sets<1||sets>30||!Number.isInteger(reps)||reps<1||reps>100)return;
      const save=form.querySelector('[type=submit]');save.disabled=true;
      const s=composerSession;if(!sameSession(s)||composerEpoch!==viewEpoch)return;const {data:created,error}=await s.client.from('trainer_log_entries').insert({trainer_id:s.user.id,member_id:memberId,entry_date:date,title:`트레이너 기록 · ${name}`,effort,note,items:[{name,equipment:'',weight,sets,reps,rir:null,formOk:false}]}).select('id,trainer_id,entry_date,title,effort,note,items,created_at').single();
      if(!sameSession(s)||composerEpoch!==viewEpoch)return;
      if(error){save.disabled=false;form.insertAdjacentHTML('afterbegin',`<p class="trainer-error">${errorText(error)}</p>`);return;}
      const p=periodFor(memberId);p.anchor=date;
      const detailEpoch=await memberRecords(memberId,'workout');
      if(sameSession(s)&&detailEpoch===viewEpoch&&created)window.PacefitLessonJournal?.open({memberId,memberName,log:trainerLog(created)});
    };
  }

  async function loadJournalThread(logId, root) {
    const s=session();if(!s)return;
    try {
      const rows=await getComments(s.user.id,logId);
      root.innerHTML=`${commentsMarkup(rows,s.user.id)}<form class="trainer-comment-form"><input maxlength="1000" aria-label="코멘트" placeholder="트레이너와 대화할 내용을 적어주세요" required><button type="submit">보내기</button></form>`;
      root.querySelector('form').onsubmit=async event=>{event.preventDefault();const input=root.querySelector('input');if(!input.value.trim())return;try{await addComment(s.user.id,logId,input.value);loadJournalThread(logId,root)}catch(error){root.insertAdjacentHTML('afterbegin',`<p class="trainer-error">${errorText(error)}</p>`)}};
    } catch(error) {root.innerHTML=`<p class="trainer-error">${errorText(error)}</p>`;}
  }
  function decorateJournal() {
    const s=session();if(!s||!s.exerciseConsent)return;
    document.querySelectorAll('#logList .log-item[data-log-id], #calendarDayLogs .log-item[data-log-id]').forEach(item=>{
      const logId=item.dataset.logId,detail=item.querySelector('.log-details');
      if(!logId||!detail||detail.querySelector('.trainer-journal-comments'))return;
      const root=document.createElement('div');root.className='trainer-journal-comments';root.innerHTML='<button type="button" class="trainer-subtle">코멘트 보기</button>';
      root.querySelector('button').onclick=()=>loadJournalThread(logId,root);
      detail.appendChild(root);
    });
  }
  const list=document.getElementById('logList');if(list)new MutationObserver(()=>queueMicrotask(decorateJournal)).observe(list,{childList:true});
  const calendarLogs=document.getElementById('calendarDayLogs');if(calendarLogs)new MutationObserver(()=>queueMicrotask(decorateJournal)).observe(calendarLogs,{childList:true});
  button.onclick=()=>{ activeRole='personal'; session()?memberView():localView(); };
  switchButton.onclick=showEntry;
  overlay.addEventListener('click',event=>{if(event.target===overlay && activeRole!=='trainer')close()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!overlay.hidden && activeRole!=='trainer')close()});
  overlay.addEventListener('keydown',event=>{
    if(event.key!=='Tab' || activeRole!=='trainer' || !overlay.contains(document.activeElement)) return;
    const controls=Array.from(overlay.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]')).filter(el=>el.getClientRects().length);
    const first=controls[0],last=controls[controls.length-1];
    if(!first)return;
    if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}
  });
  window.addEventListener('refit:session-ready',()=>{button.textContent='트레이너 연결';refreshTrainerEntries();decorateJournal();if(activeRole==='trainer')trainerLanding();else showEntry()});
  window.addEventListener('refit:local-ready',()=>{ if (activeRole!=='trainer' && (!document.getElementById('accountGate') || document.getElementById('accountGate').hidden)) showEntry(); });
  window.addEventListener('refit:session-ended',()=>{overlay.hidden=true;entry.hidden=true;activeRole=null;scheduleCopy=null;scheduleNotice='';viewEpoch++;Object.assign(directoryState,{query:'',filter:'all',group:'all',page:1});overlay.innerHTML='';directoryRows=[];directoryOwner=null;memberPeriods.clear();syncWorkspace();button.textContent='트레이너 연결'});
  try { if (JSON.parse(localStorage.getItem('refit-local-consent-v2')||'null')?.acceptedAt && !window.REFIT_CONFIG?.supabaseUrl && !window.REFIT_CONFIG?.supabasePublishableKey) showEntry(); } catch {}
  window.setInterval?.(()=>{if(!document.hidden&&session()?.exerciseConsent&&activeRole!=='trainer')refreshTrainerEntries();},5000);
  window.PacefitDrafts?.register('linked','수업일지',async data=>{activeRole='trainer';entry.hidden=true;await trainerScheduleView(data.meta.day,'today',data);});
  window.PacefitTrainerNavigation={resumePersonal:()=>{activeRole='personal';entry.hidden=true;overlay.hidden=true;syncWorkspace();},schedule:()=>{activeRole='trainer';entry.hidden=true;return trainerScheduleView(seoulDay(new Date()),'today');},settings:lessonSettingsView,isActive:()=>activeRole==='trainer'&&!overlay.hidden};
  let lastRefresh=0;
  window.addEventListener('focus',()=>{if(session()&&Date.now()-lastRefresh>60000){lastRefresh=Date.now();refreshTrainerEntries()}});
})();



/* Supplemental inputs stay in the original form; closing never rebuilds the journal. */
window.PacefitMountLessonFocus=(form,sections)=>{
  const button=document.createElement('button');button.type='button';button.className='class-extras-launch';button.textContent='코멘트 · 첨부';button.setAttribute('aria-haspopup','dialog');
  const dialog=document.createElement('dialog');dialog.className='class-extras-dialog';dialog.setAttribute('aria-label','수업 코멘트와 첨부');
  dialog.innerHTML='<header><h3>코멘트 · 사진 · 영상</h3><button type="button" data-extras-done>일지로 돌아가기</button></header><p>입력한 내용은 유지되며, 수업일지 저장 시 함께 저장해요.</p><div data-exercise-comments></div><div data-extra-sections></div><p data-extra-error role="alert" hidden></p><footer><button type="button" data-extras-done>입력 완료 · 일지로</button></footer>';
  [...sections].slice(1).forEach(section=>dialog.querySelector('[data-extra-sections]').append(section));
  form.append(button,dialog);
  const comments=dialog.querySelector('[data-exercise-comments]');
  let returnTarget=null;
  button.onclick=()=>{
    returnTarget=document.activeElement;comments.replaceChildren();
    form.querySelectorAll('[data-exercise-entry]').forEach((entry,index)=>{
      const source=entry.querySelector('[name=exercise_note]');if(!source)return;
      const label=document.createElement('label');label.className='trainer-field';label.textContent=(entry.querySelector('[name=exercise_name]')?.value||`${index+1}번째 운동`)+' · 코멘트';
      const input=document.createElement('textarea');input.maxLength=300;input.value=source.value;input.placeholder='이 운동에서 관찰한 점';input.oninput=()=>{source.value=input.value;source.dispatchEvent(new Event('input',{bubbles:true}));};label.append(input);comments.append(label);
    });
    dialog.showModal();dialog.scrollTop=0;
  };
  dialog.querySelectorAll('[data-extras-done]').forEach(control=>control.onclick=()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{dialog.querySelectorAll('video').forEach(video=>video.pause());returnTarget?.focus({preventScroll:true});});
};

/* A single expanded exercise, with optional prior lesson comparison. */
window.PacefitFindPreviousExercise=(lessons,name)=>{
  const key=String(name||'').replace(/\s+/g,'').toLowerCase();if(!key)return null;
  for(const lesson of [...lessons].sort((a,b)=>String(b.session_at).localeCompare(String(a.session_at)))){
    const item=(lesson.items||[]).find(item=>String(item.name||'').replace(/\s+/g,'').toLowerCase()===key);
    const sets=(item?.sets||[]).filter(s=>s.weight!==''&&s.weight!=null&&s.reps!==''&&s.reps!=null&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number(s.weight)<=1000&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0&&Number(s.reps)<=100).slice(0,30);
    if(sets.length)return {date:new Date(lesson.session_at).toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'}),sets};
  }return null;
};
window.PacefitLessonInputError=(form,input,message)=>{
  form.querySelectorAll('[data-lesson-field-error]').forEach(node=>node.remove());
  form.querySelectorAll('[aria-invalid="true"]').forEach(node=>{node.removeAttribute('aria-invalid');if(node.dataset.lessonErrorId){node.removeAttribute('aria-describedby');delete node.dataset.lessonErrorId;}});
  if(input){
    for(let parent=input.parentElement;parent&&parent!==form;parent=parent.parentElement){if(parent.tagName==='DETAILS')parent.open=true;if(parent.hidden)parent.hidden=false;}
    const entry=input.closest('[data-exercise-entry]');if(entry){entry.classList.add('class-card-open');entry.querySelector('[data-card-toggle]')?.setAttribute('aria-expanded','true');entry.querySelector('.class-set-list')?.classList.add('show-all');}
    const note=document.createElement('p');note.dataset.lessonFieldError='';note.id='lesson-field-error-'+Math.random().toString(36).slice(2);note.setAttribute('role','alert');note.style.cssText='color:#a33232;font-size:14px;overflow-wrap:anywhere;margin:6px 0';note.textContent=message;
    (input.closest('.class-set-row')||input).after(note);input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',note.id);input.dataset.lessonErrorId=note.id;
    requestAnimationFrame(()=>{if(input.isConnected){input.focus({preventScroll:true});input.scrollIntoView({block:'center',behavior:'smooth'});}});
  }
  return Error(message);
};
window.PacefitValidateLessonFields=form=>{
  const input=[...form.querySelectorAll('input,select,textarea')].find(node=>node.willValidate&&!node.validity.valid);
  if(!input)return;
  const entry=input.closest('[data-exercise-entry]'),row=input.closest('.class-set-row');
  const exercise=entry?(entry.querySelector('[name=exercise_name]')?.value.trim()||'운동')+' · ':'';
  const set=row?([...entry.querySelectorAll('.class-set-row')].indexOf(row)+1)+'세트 · ':'';
  const labels={lesson_date:'수업 날짜',lesson_time:'시작 시간',duration_minutes:'수업 시간',set_weight:'무게',set_reps:'횟수',exercise_name:'운동 이름'};
  const label=labels[input.name]||input.getAttribute('aria-label')||input.labels?.[0]?.textContent.trim()||'입력값';
  const reason=input.validity.valueMissing?'입력해주세요.':input.name==='set_weight'?'0~1000kg, 0.5kg 단위로 입력해주세요. 맨몸 운동은 0kg이에요.':input.name==='set_reps'?'1~100 사이 정수로 입력해주세요.':input.name==='duration_minutes'?'5~240분으로 입력해주세요.':'형식을 확인해주세요.';
  throw window.PacefitLessonInputError(form,input,exercise+set+label+'을(를) '+reason);
};
window.PacefitCollectLessonWorkout=form=>{
  window.PacefitValidateLessonFields(form);
  const entries=[...form.querySelectorAll('[data-exercise-entry]')];
  if(entries.length>30)throw Error('운동은 최대 30개까지 저장할 수 있어요.');
  return entries.map((entry,entryIndex)=>{
    const name=String(entry.querySelector('[name=exercise_name]').value||'').trim(),note=String(entry.querySelector('[name=exercise_note]').value||'').trim(),sameWeight=entry.querySelector('[data-same-weight]').checked;
    const rows=[...entry.querySelectorAll('.class-set-row')].map(row=>({weight:row.querySelector('[name=set_weight]').value,reps:row.querySelector('[name=set_reps]').value}));
    const sets=rows.filter((set,index)=>{
      if(set.weight===''&&set.reps==='')return false;
      // A trailing carry-forward weight is the next-set placeholder, not a performed set.
      const previous=rows[index-1];
      if(index===rows.length-1&&set.reps===''&&((sameWeight&&set.weight===rows[0]?.weight)||(previous?.reps!==''&&previous?.reps!=null&&set.weight===previous.weight)))return false;
      return true;
    });
    if(!name&&(sets.length||note))throw window.PacefitLessonInputError(form,entry.querySelector('[name=exercise_name]'),`${entryIndex+1}번째 운동 이름을 입력해주세요.`);
    if(!name)return null;
    if(name.length>80||note.length>300||sets.length>30)throw Error('운동명·코멘트 길이와 세트 수를 확인해주세요.');
    for(const set of sets){
      const index=rows.indexOf(set),row=entry.querySelectorAll('.class-set-row')[index];
      if(set.weight===''||!Number.isFinite(Number(set.weight))||Number(set.weight)<0||Number(set.weight)>1000){throw window.PacefitLessonInputError(form,row.querySelector('[name=set_weight]'),`${name} · ${index+1}세트 무게를 0~1000kg으로 입력해주세요. 맨몸 운동은 0kg이에요.`);}
      if(set.reps===''||!Number.isInteger(Number(set.reps))||Number(set.reps)<1||Number(set.reps)>100){throw window.PacefitLessonInputError(form,row.querySelector('[name=set_reps]'),`${name} · ${index+1}세트 횟수를 1~100 사이 정수로 입력해주세요.`);}
    }
    const teaching=window.PacefitPicks?.snapshot(entry,name)||'';
    return{name,note,sameWeight,teaching,sets:sets.map(set=>({weight:Number(set.weight),reps:Number(set.reps)}))};
  }).filter(Boolean);
};
window.PacefitKeepLessonCardVisible=(entry,change)=>{
  const panel=entry.closest('.dc-body,.trainer-panel');
  if(!panel){change();return;}
  const bounds=panel.getBoundingClientRect(),before=entry.getBoundingClientRect().top;
  const target=before<bounds.top+12||before>bounds.bottom-72?bounds.top+20:before;
  change();
  const restore=()=>{
    if(!entry.isConnected||!panel.isConnected)return;
    const delta=entry.getBoundingClientRect().top-target;
    if(Math.abs(delta)>1)panel.scrollTop=Math.max(0,Math.min(panel.scrollHeight-panel.clientHeight,panel.scrollTop+delta));
  };
  restore();
  // A second layout pass settles native scroll anchoring after height changes.
  if(window.requestAnimationFrame)window.requestAnimationFrame(restore);
};
window.PacefitMountLessonCards=(form,{loadHistory,appendSet})=>{
  form.noValidate=true;
  form.addEventListener('input',event=>{const input=event.target;if(!input.dataset.lessonErrorId)return;document.getElementById(input.dataset.lessonErrorId)?.remove();input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');delete input.dataset.lessonErrorId;});
  const list=form.querySelector('.class-exercises'),history=new WeakMap();let initial=true;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const entries=()=>[...list.querySelectorAll('[data-exercise-entry]')];
  const open=(entry,preserve=true)=>{const change=()=>entries().forEach(card=>{const active=card===entry;card.classList.toggle('class-card-open',active);card.querySelector('[data-card-toggle]')?.setAttribute('aria-expanded',String(active));card.querySelector('.class-card-body').hidden=!active;});if(preserve)window.PacefitKeepLessonCardVisible(entry,change);else change();};
  const sync=(changed)=>{
    (changed?[changed]:entries()).forEach(entry=>{
      if(!entry.querySelector('[data-card-toggle]')){
        const body=document.createElement('div');body.className='class-card-body';while(entry.firstChild)body.append(entry.firstChild);
        const toggle=document.createElement('button');toggle.type='button';toggle.dataset.cardToggle='';toggle.className='class-card-toggle';toggle.innerHTML='<strong></strong><span></span><i aria-hidden="true">⌄</i>';entry.append(toggle,body);
        const compare=document.createElement('details');compare.className='class-previous-compare';compare.innerHTML='<summary>지난 수업 비교</summary><div data-compare-content></div>';
        body.append(compare);
        compare.addEventListener('toggle',async()=>{
          if(!compare.open)return;const name=entry.querySelector('[name=exercise_name]').value.trim(),target=compare.querySelector('[data-compare-content]');
          if(!name){target.textContent='먼저 운동 이름을 입력해주세요.';return;}
          if(history.get(entry)?.name===name)return;
          target.textContent='지난 수업을 불러오는 중…';
          try{
            const prior=await loadHistory(name);if(!entry.isConnected||entry.querySelector('[name=exercise_name]').value.trim()!==name)return;
            history.set(entry,{name,prior});
            target.innerHTML=prior?.sets.length?`<p>${esc(prior.date)} · 같은 운동 기록</p>${prior.sets.map((set,i)=>`<div class="class-previous-row"><span>${i+1}세트 · ${esc(set.weight)}kg × ${esc(set.reps)}회</span><button type="button" data-copy-prior="${i}">${i+1}세트 복사</button></div>`).join('')}<button type="button" data-copy-all-prior>전체 복사</button><small>복사한 무게·횟수를 확인하고 수업일지를 저장해주세요.</small>`:'이전 20개 수업에서 같은 운동 기록을 찾지 못했어요.';
          }catch{target.textContent='지난 기록을 불러오지 못했어요. 닫았다 다시 열어주세요.';}
        });
        const header=document.createElement('div');header.className='class-set-columns';header.innerHTML='<span>세트</span><span>무게 kg</span><span>횟수</span><span></span>';body.querySelector('.class-set-list').before(header);
        const copy=document.createElement('button');copy.type='button';copy.dataset.copyLastSet='';copy.className='class-copy-last';copy.textContent='지난 세트 복사';body.querySelector('[data-add-set]').before(copy);
        window.PacefitPicks?.attach(entry);
        if(initial){body.hidden=true;toggle.setAttribute('aria-expanded','false');}else open(entry);
      }
      const name=entry.querySelector('[name=exercise_name]').value.trim()||'운동 이름 입력';
      const title=entry.querySelector('[data-card-toggle] strong');if(title.textContent!==name)title.textContent=name;
      const count=[...entry.querySelectorAll('.class-set-row')].filter(row=>{const w=row.querySelector('[name=set_weight]').value,r=row.querySelector('[name=set_reps]').value;return w!==''&&r!==''&&Number.isFinite(Number(w))&&Number(w)>=0&&Number(w)<=1000&&Number.isInteger(Number(r))&&Number(r)>=1&&Number(r)<=100;}).length;
      const status=entry.querySelector('[data-card-toggle] span'),label=count?`${count}세트 입력`:'기록 대기';if(status.textContent!==label)status.textContent=label;
      entry.querySelectorAll('.class-set-row').forEach((row,i)=>{const label=row.querySelector('small');if(label.textContent!==`${i+1}`)label.textContent=`${i+1}`;});
    });
    if(initial){initial=false;if(entries()[0])open(entries()[0],false);}
  };
  const rows=entry=>[...entry.querySelectorAll('.class-set-row')];
  const apply=(entry,index,set)=>{while(rows(entry).length<=index)appendSet(entry);const row=rows(entry)[index];row.querySelector('[name=set_weight]').value=set.weight;row.querySelector('[name=set_reps]').value=set.reps;};
  const hasValues=row=>row.querySelector('[name=set_weight]').value!==''||row.querySelector('[name=set_reps]').value!=='';
  form.addEventListener('click',event=>{
    const entry=event.target.closest('[data-exercise-entry]');if(!entry)return;
    if(event.target.closest('[data-card-toggle]')){const body=entry.querySelector('.class-card-body');if(body.hidden)open(entry);else window.PacefitKeepLessonCardVisible(entry,()=>{body.hidden=true;entry.classList.remove('class-card-open');entry.querySelector('[data-card-toggle]').setAttribute('aria-expanded','false');});return;}
    const one=event.target.closest('[data-copy-prior]'),all=event.target.closest('[data-copy-all-prior]');
    if(one||all){const prior=history.get(entry)?.prior;if(!prior)return;const indices=one?[Number(one.dataset.copyPrior)]:prior.sets.map((_,i)=>i);if(indices.some(i=>rows(entry)[i]&&hasValues(rows(entry)[i]))&&!window.confirm('이미 입력한 세트 값을 지난 기록으로 바꿀까요?'))return;indices.forEach(i=>apply(entry,i,prior.sets[i]));sync(entry);}
    if(event.target.closest('[data-copy-last-set]')){const sets=rows(entry),filled=sets.filter(row=>row.querySelector('[name=set_weight]').value!==''&&row.querySelector('[name=set_reps]').value!=='');const source=filled.at(-1);if(!source)return;let index=sets.findIndex((row,i)=>i>sets.indexOf(source)&&!hasValues(row));if(index<0)index=sets.length;if(index>=30)return;apply(entry,index,{weight:source.querySelector('[name=set_weight]').value,reps:source.querySelector('[name=set_reps]').value});sync(entry);}
  });
  form.addEventListener('input',event=>{const entry=event.target.closest('[data-exercise-entry]');if(!entry)return;
    if(event.target.name==='exercise_name'){history.delete(entry);const compare=entry.querySelector('.class-previous-compare');if(compare)compare.open=false;}

    sync(entry);
  });
  let focusedSet=null;
  form.addEventListener('focusin',event=>{
    const next=event.target.closest('.class-set-row');
    if(focusedSet!==next){focusedSet?.classList.remove('class-set-current');focusedSet=next;focusedSet?.classList.add('class-set-current');}

  });
  form.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.target.readOnly&&event.target.matches('[name=set_weight],[name=set_reps]')){event.preventDefault();event.stopPropagation();const row=event.target.closest('.class-set-row');(event.target.name==='set_weight'?row.querySelector('[name=set_reps]'):(row.nextElementSibling?.querySelector('[name=set_weight]')||row.closest('[data-exercise-entry]').querySelector('[data-add-set]'))).focus();}});
  // Only structural edits need a refresh. Title/count text mutations must not scan the journal again.
  const dirty=new Set();let queued=false;
  const observer=new MutationObserver(records=>{
    for(const record of records){
      if(record.target===list){for(const node of record.addedNodes)if(node.nodeType===1&&node.matches('[data-exercise-entry]'))dirty.add(node);}
      else if(record.target.nodeType===1&&record.target.matches('.class-set-list')){const entry=record.target.closest('[data-exercise-entry]');if(entry)dirty.add(entry);}
    }
    if(!dirty.size||queued)return;queued=true;queueMicrotask(()=>{queued=false;const changed=[...dirty];dirty.clear();for(const entry of changed)if(list.contains(entry))sync(entry);});
  });
  sync();observer.observe(list,{childList:true,subtree:true});
  return ()=>{observer.disconnect();dirty.clear();};
};




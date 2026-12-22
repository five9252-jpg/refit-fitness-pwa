const CACHE_NAME = 'refit-shell-v250-boot-20261222';
const SHELL_ASSETS = [
  './schedule-photo-fields.js?v=20261222-2',
  './schedule-photo-reader.js?v=20261222-1',
  './schedule-photo-grid.js?v=20261222-2',
  './schedule-photo-core.js?v=20261222-paddle-1',
  './schedule-photo.js?v=20261222-lazy-1',
  './schedule-import.css?v=20261222-photo-2',
  './schedule-import-core.js?v=20261221-1',
  './schedule-import.js?v=20261222-paddle-1',
  './schedule-import-worker.js?v=20261221-1',
  './sprout-context.css?v=20261221-1',
  './sprout-context.js?v=20261221-1',
  './exercise-coaching.css?v=20261221-highlight-1',
  './assets/exercises/pacefit-barbell-back-squat-v2.jpg',
  './assets/exercises/pacefit-barbell-curl-v2.jpg',
  './assets/exercises/pacefit-barbell-row-v2.jpg',
  './assets/exercises/pacefit-bench-press-v2.jpg',
  './assets/exercises/pacefit-bulgarian-split-squat-v2.jpg',
  './assets/exercises/pacefit-deadlift-v2.jpg',
  './assets/exercises/pacefit-front-squat-v2.jpg',
  './assets/exercises/pacefit-goblet-squat-v2.jpg',
  './assets/exercises/pacefit-hip-thrust-v2.jpg',
  './assets/exercises/pacefit-jump-squat-v2.jpg',
  './assets/exercises/pacefit-lateral-raise-v2.jpg',
  './assets/exercises/pacefit-leg-extension-v2.jpg',
  './assets/exercises/pacefit-leg-press-v2.jpg',
  './assets/exercises/pacefit-lunge-v2.jpg',
  './assets/exercises/pacefit-overhead-press-v2.jpg',
  './assets/exercises/pacefit-pull-up-v2.jpg',
  './assets/exercises/pacefit-romanian-deadlift-v2.jpg',
  './assets/exercises/pacefit-seated-leg-curl-v2.jpg',
  './assets/exercises/pacefit-standing-calf-raise-v2.jpg',
  './assets/exercises/pacefit-sumo-deadlift-v2.jpg',
  './assets/exercises/pacefit-hack-squat-v2.jpg',
  './assets/exercises/pacefit-hip-adduction-v2.jpg',
  './assets/exercises/pacefit-hip-abduction-v2.jpg',
  './assets/exercises/pacefit-seated-calf-raise-v2.jpg',
  './assets/exercises/pacefit-nordic-hamstring-curl-v2.jpg',

  './assets/brand/facefit-logo-compact.png',
  './startup.js?v=20261221-1',
  './vendor/supabase.js',
  './assets/mascot/sprout-loading.png',
  './recommendation-core.js?v=20261221-1',
  './recommendation-core.js?v=20261221-1',
  './pacefit-app-refresh.css?v=20261219-2',
  './pacefit-app-refresh.js?v=20261219-2',
  './assets/ui-refresh/schedule.png',
  './assets/ui-refresh/member.png',
  './assets/ui-refresh/workout.png',
  './assets/ui-refresh/help.png',
  './assets/ui-refresh/settings.png',
  './assets/ui-refresh/notice.png',
  './assets/ui-refresh/nutrition.png',
  './assets/ui-refresh/body-area.png',
  './direct-clients.css?v=20261218-journal-parity-1',
  './direct-client-store.js?v=20261218-direct-schedule-1',
  './direct-client-report.js?v=20261217-direct-1',
  './direct-client-schedule.js?v=20261218-direct-schedule-1',
  './direct-clients.js?v=20261218-direct-schedule-1',
  './trainer-schedule-hours.js?v=20261217-hours-1',
  './pt-session-sheet.js?v=20261217-pt-sheet-1',
  './ot-intake.css?v=20261216-ot-1',
  './ot-intake.js?v=20261216-ot-1',
  './ot-guide.html',
  './pacefit-services-core.js?v=20261117-services-1',
  './pacefit-services.js?v=20261219-navigation-1',
  './pacefit-select-ui.css?v=20261218-modal-select-1',
  './pacefit-select-ui.js?v=20261218-modal-select-1',
  './pacefit-push.js?v=20261205-1',
  './home-entry.css?v=20261207-search-1',
  './home-entry.js?v=20261219-navigation-1',
  './pacefit-file-ui.js?v=20261207-1',
  './pacefit-file-ui.css?v=20261207-1',
  './pacefit-services.css?v=20261117-services-1',
  './pacefit-depth.css?v=20261203-signup-flow-1',
  './navigation.css?v=20261121-report-nav-1',
  './pacefit-premium.css?v=20261121-management-1',
  './pacefit-unified-ui.css?v=20261203-calendar-fold-2',
  './pacefit-palette.css?v=20261204-1',
  './pacefit-detail-refresh.css?v=20261208-compact-weight-1',
  './profile-onboarding.js?v=20261203-transitions-1',
  './pacefit-ui-details.js?v=20261219-navigation-1',
  './prototype-planners.js?v=20261117-services-1',
  './assets/ui-3d-web/body-area.png',
  './assets/ui-3d-web/exercise-search.png',
  './assets/ui-3d-web/journal.png',
  './assets/ui-3d-web/nutrition.png',
  './assets/ui-3d-web/pose-check.png',
  './assets/ui-3d-web/profile.png',
  './assets/ui-3d-web/workout-log.png',
  './assets/ui-3d-web/workout-start.png',
  './',
  './index.html',
  './가이드-미리보기.html',
  './lesson-journal.css?v=20261116-lesson-1',
  './lesson-journal-core.js?v=20261116-lesson-1',
  './lesson-journal-store.js?v=20261116-lesson-1',
  './lesson-journal-ui.js?v=20261116-lesson-1',
  './pacefit-prototype.css?v=20261116-prototype-1',
  './record-period.js?v=20261121-detail-overview-1',
  './assets/fonts/suit/SUIT-Regular.ttf',
  './assets/fonts/suit/SUIT-Bold.ttf',
  './privacy.html',
  './manifest.webmanifest',
  './pwa-register.js?v=20261222-idle-1',
  './backend-config.js?v=20261114-food-search-1',
  './member-insights.css?v=20261207-clay-icons-1',
  './nutrition-targets.js?v=20261216-food-volume-1',
  './member-insights.js?v=20261207-clay-icons-1',
  './body-records.js?v=20261116-prototype-1',
  './account.js?v=20261203-signup-flow-1',
  './operator-dashboard.js?v=20261113-raw-sync-1',
  './pose-squat-metrics.js?v=20261207-pose-detail-1',
  './pose-check.js?v=20261207-pose-detail-2',
  './voice-transcribe.js?v=20261207-server-voice-1',
  './voice-journal.js?v=20261207-keyboard-1',
  './voice-workout-entry.js?v=20261207-auto-fill-1',
  './pacefit-fold.js?v=20261208-diet-tips-first-1',
  './diet-journal.js?v=20261216-food-volume-1',
  './diet-plan.js?v=20261216-food-volume-1',
  './diet-journal.css?v=20261208-summary-tabs-1',
  './docs/diet-guidance.md',
  './assets/diet/grain-clay.png',
  './assets/diet/protein-clay.png',
  './assets/diet/vegetable-clay.png',
  './assets/diet/fruit-clay.png',
  './assets/diet/seafood-clay.png',
  './assets/diet/dairy-clay.png',
  './routine-by-part.js?v=20261216-three-sets-1',
  './workout-enhancements.js?v=20261208-summary-tabs-1',
  './workout-focus.css?v=20261216-session-keep-1',
  './workout-focus.js?v=20261216-three-sets-1',
  './exercise-loop-videos.js?v=20261219-loops-1',  './assets/exercises/videos/pacefit-squat-poster.jpg',  './assets/exercises/videos/pacefit-deadlift-poster.jpg',  './assets/exercises/videos/pacefit-bench-press-poster.jpg',  './assets/exercises/videos/pacefit-overhead-press-poster.jpg',  './assets/exercises/videos/pacefit-barbell-row-poster.jpg',
  './member-notifications.js?v=20261125-1',
  './calorie-estimate.js',
  './docs/운동-칼로리-추정-근거.md',
  './trainer-workspace.css?v=20261216-notice-media-1',
  './trainer-workspace.js?v=20261218-journal-parity-1',
  './notice-media.js?v=20261216-notice-media-1',
  './trainer.js?v=20261222-ocr-name-1',
  './trainer-plans.js?v=20261105-plans-2',
  './pose-check.js?v=18',
  './data/burnfit-library.js',
  './exercise-library-ui.js?v=20261125-1',
  './exercise-art-data.js',
  './exercise-art-lower-1.js',
  './exercise-art-lower-2.js',
  './exercise-art-lower-3.js',
  './exercise-visuals.js?v=20261119-consistent-art-1',
  './assets/exercises/pacefit-area-chest-v2.jpg',
  './assets/exercises/pacefit-area-back-v2.jpg',
  './assets/exercises/pacefit-area-shoulders-v2.jpg',
  './assets/exercises/pacefit-area-arms-v2.jpg',
  './assets/exercises/pacefit-area-legs-v2.jpg',
  './assets/exercises/pacefit-area-core-v2.jpg',
  './assets/exercises/pacefit-area-whole-body-v2.jpg',
  './supabase/schema.sql',
  './supabase/diet.sql',
  './supabase/README.md',
  './assets/brand/facefit-logo-web.png',  './assets/pwa/icon-192.png',
  './assets/pwa/icon-512.png',
  './assets/pwa/apple-touch-icon.png',
];

const SHELL_REVISIONS = {"./schedule-photo.js?v=20261222-lazy-1":"4011d45a965ce062a8cae5fff37746395a8e91c31dbe36b554b03fbb8dc9d3b4","./schedule-photo-reader.js?v=20261222-1":"b2bba3f6c2dc498568719478aa1d01966fc4be3167300736a1d6879d7975aa2e","./schedule-import.css?v=20261222-photo-2":"26d3cb9b10ccbd5d29dc9bcd675280734d60a624096b404b7d7c17f460a33b13","./schedule-photo-grid.js?v=20261222-2":"9bb9d3ae964bda382e1c918c7128742ca48a9132b0b4eec7e6e69f41f005f8aa","./schedule-photo-core.js?v=20261222-paddle-1":"ab44556bd6ab0399d9ff39132cf19299b963b96e32c42e7cefe3d3918029de81","./schedule-photo-fields.js?v=20261222-2":"0a4142de31d714164fe14b8463d27ed51ceceb45272e7ba8e7e3d6210a065f43","./schedule-import-worker.js?v=20261221-1":"9a6fba59432a006e1b37418869c94a9a6c4ba4874c1e47b471c1cfe67a9675cb","./schedule-import.js?v=20261222-paddle-1":"27c97cb6ee8c59213e2e15c6cdc7d62723faa1fab508a7739bb84bdf23a78870","./schedule-import-core.js?v=20261221-1":"23ba2ec9be53c6caf5c65d8e3a36432e98a2291b50a056229a44097c441ebcda","./sprout-context.css?v=20261221-1":"4c102cccf5d656d459d12f5b975c4a2c9d4b6b24ae8ef0916137f7faae1d851c","./sprout-context.js?v=20261221-1":"f0a804299b00ec000fae89346e6ee5b17d85f786c3d3b098e1d9f92afb1c67ea","./exercise-coaching.css?v=20261221-highlight-1":"0554f1c0098d07ff19768b15fefb14316ed7314ed4e00f6e479cc5e4a6710bfe","./assets/exercises/pacefit-barbell-back-squat-v2.jpg":"4aa0705c3a92439363c49f299107b93ac43cf59485a44e92a9d02b0037ea91f2","./assets/exercises/pacefit-barbell-curl-v2.jpg":"30ec114f467c46ee2614170f838f74a0eae07dbb91f0d302a6becc339a327ce8","./assets/exercises/pacefit-bench-press-v2.jpg":"1b803d4b9218f64cd46bd3dd12a24f295bd790e5a90740047ae6a5a10949ef64","./assets/exercises/pacefit-barbell-row-v2.jpg":"cebd29425642fe44ce2c44b28bc17524f440d6b9badde57b613d8c63216ab5e4","./assets/exercises/pacefit-bulgarian-split-squat-v2.jpg":"11d2607dc62dc52bb44a72a3e1b65012a4fc732d1723d665eb7a83b1688852f0","./assets/exercises/pacefit-deadlift-v2.jpg":"018ea1921bd453464890da006b3d6251b0a13abe3326f9a14d2ddafd34c93564","./assets/exercises/pacefit-hip-thrust-v2.jpg":"bee8131f56d755d87bb27f7a286ebf2aafc7eaa9642d1f5fb789f1ce95df7115","./assets/exercises/pacefit-front-squat-v2.jpg":"e5e16128993d85c62e7842a86ceef7678b0440ce1092681e8728e0da58645273","./assets/exercises/pacefit-goblet-squat-v2.jpg":"b4a84e0d8ca7155cf9068fbba7058382b91c1e0811996713aaeec373261b01b6","./assets/exercises/pacefit-lateral-raise-v2.jpg":"c9d276ba75b8dc05bf82f1b9accfd9e02c44064370d6fc9ffb34a86819818633","./assets/exercises/pacefit-jump-squat-v2.jpg":"48d1ca961ff7f7da2b8839e6310655f40142bba122852b2ce163c076fe16309f","./assets/exercises/pacefit-leg-extension-v2.jpg":"42cad95e50fc26820a70e7d407a724033d6a39cb7c48313214e6179e2c11fb70","./assets/exercises/pacefit-lunge-v2.jpg":"d2f87d99c3be0d172e40983892d74ff41753881d82e6f5a2da59b0ab7a654e39","./assets/exercises/pacefit-leg-press-v2.jpg":"c89d5af15600b01431c0cf6cf975e4514ce994b882359725c6d274155e401b27","./assets/exercises/pacefit-pull-up-v2.jpg":"6a2c8778f8cc7853f3c171deca980920d1cd743116438fa344be93fae1473e42","./assets/exercises/pacefit-overhead-press-v2.jpg":"42716106aa12f91ed0ce6bfce14feaacf789dc6017da74258b0790cb0cb47fb2","./assets/exercises/pacefit-seated-leg-curl-v2.jpg":"db17f833f68231da2954ae0efa6a25e6d03f9942e99c5cffb002e65a7b5ec216","./assets/exercises/pacefit-romanian-deadlift-v2.jpg":"455cdd0f674b819414d5f94b5c4b0b5026f1fc2b9e9e83b1298a41efe719e437","./assets/exercises/pacefit-standing-calf-raise-v2.jpg":"5a7d8a7c9849aad20d91dc07c45aca7a7667e0e1be50bd2dd981ce94ff3faf11","./assets/exercises/pacefit-hack-squat-v2.jpg":"0359a9c865244e717a44507f58a0a21b9cca06d7a578b4bef85e8fcdf5aeca28","./assets/exercises/pacefit-sumo-deadlift-v2.jpg":"22e4b8fa0fdfa86a235e697944d8563527daa0ab059b40068a77d3ee3545fffa","./assets/exercises/pacefit-hip-adduction-v2.jpg":"74ec7bc319f59a0965ae6e135b3fd91bab3dfab502b80154e91aa754992151ae","./assets/exercises/pacefit-hip-abduction-v2.jpg":"6922a6be6b9dd16a092ddfa79ea7f9b815a744ad7011221f20f21150dae6f1c7","./assets/exercises/pacefit-seated-calf-raise-v2.jpg":"0e4ba21142834d75a8cbad6c2751c945c14b3501ce7ea78344c0f955226c7e71","./assets/exercises/pacefit-nordic-hamstring-curl-v2.jpg":"b7d10e6c82d316fa6061306165d952010e89741efea2fd1e77cbf4e674edb919","./startup.js?v=20261221-1":"19cdfcc33fc894bc7a94a7341b6158589c628be0783dced9c1bbd7a5aac528be","./assets/brand/facefit-logo-compact.png":"eb7f197835f2cc3ce875c8dc65e8fc3b6416136b5cc719665d1e77957b8b72ca","./vendor/supabase.js":"cd6b2c20154d569a06b18f3e73493db0e2d59b2ae44dd8317a046a8613ca5246","./assets/mascot/sprout-loading.png":"0b5af45d970ba4c4810cdf8051fb459a4d839c3a9561f24ac720aa48025dccdc","./recommendation-core.js?v=20261221-1":"5742d28f4777f65f439ee6ff5ee97ed61d1effda7301141b1305cf27397d14cf","./pacefit-app-refresh.css?v=20261219-2":"34ed67b833c87fda5dd1d9e495d7afb9f39ea4b4cc58363c3b389935e72669d9","./pacefit-app-refresh.js?v=20261219-2":"7f1b130ffe4b4868ef139dfcf54b173c18f5306db0de6402bf43411b32a7ae01","./assets/ui-refresh/schedule.png":"65d7ec569200a1c2659bd28e70e648ba4c4212cd8dc563099b776d6f982f5146","./assets/ui-refresh/member.png":"accf2c6915f758efdd334c2c91984c56b41cfb1da51b9d7c204d371b8b07f0d9","./assets/ui-refresh/help.png":"b7aba3e59efb88eb289fcb80620d522b62ed26074d734967f91893b62bf0baab","./assets/ui-refresh/settings.png":"d0bbe0d83741b140b6ab36252ff14778b34d992ca050ac4afffdda7015b7f4fa","./assets/ui-refresh/notice.png":"a81d5c07f9e19598e44c5c6fe39f695d7264c2060b7f8fbd86c41bf9d00b7f1b","./assets/ui-refresh/nutrition.png":"e619cfb8ca3856c4bcb3ee3d9fbe88a2260bc61d24b31804bcb2ba01a9a7ad69","./assets/ui-refresh/body-area.png":"efed567facb43f6c9dc0937ea26a90c86efbc47660e30a6e8ebfcf41c91510d2","./direct-clients.css?v=20261218-journal-parity-1":"b4dbb92083ed0d7249cda1a579920a674e3ab00c94506e53599e394a074f7a06","./direct-client-store.js?v=20261218-direct-schedule-1":"be576b9502b35909845e88d5e61f780730c91ccc76d38d63dd0b00feaa319bb2","./assets/ui-refresh/workout.png":"c1abefdb680662d1f165c5e50b7fd064c75a47c2754624cdc23a7e8dc719a842","./direct-client-report.js?v=20261217-direct-1":"f8ac0f7c05419554eb2e49c4d8b1f8a72b892a15ec6aec4da82788ede4c2298b","./direct-client-schedule.js?v=20261218-direct-schedule-1":"0e0c769120845e6c36b4b7433f1ddf0ffd7c963d57f794bf0f380ceb3901c68a","./direct-clients.js?v=20261218-direct-schedule-1":"66533935e10e0fa11d3a94289acfd38133f907b37b243e6cf3a199d41db7d443","./trainer-schedule-hours.js?v=20261217-hours-1":"b354bb1280ef8da1728acb756a5bb7b6fd3e2b14610838caab0392620745cfbb","./pt-session-sheet.js?v=20261217-pt-sheet-1":"1642ffb1090e0ab83f501fc4f4eeb84a350ea9f2b0be0213ac6d00f546dbbb01","./ot-intake.css?v=20261216-ot-1":"9bb6073ae33a43ee7fe98c19ec627211820a2d32b2d0d147476590eab2f5f5bc","./ot-guide.html":"1b965d3b6242605900297064863c4539c6bc8dc0849e84ff8fa8be83105e78d8","./ot-intake.js?v=20261216-ot-1":"2085d3334899f53c18afcee1346612c5aae91ed4c70f7ec17ede9955d142b89b","./pacefit-services-core.js?v=20261117-services-1":"f44f90bccf9bcc13266c1f1703a713a572c5e9d8b0632d0dce70198e8389782f","./pacefit-services.js?v=20261219-navigation-1":"3339be6bc0ff7b882c0ae556689bcedb816ecd0e5ac42cafc1641051021e1917","./pacefit-select-ui.css?v=20261218-modal-select-1":"275f0d4ed28705b3ff0050575c16b033e230a71915a4d8f6bcc9ed74fb7c012c","./pacefit-push.js?v=20261205-1":"02a138296eba5138c3cb9028294770e51e08031c167fafd69952f2dec21dd216","./pacefit-select-ui.js?v=20261218-modal-select-1":"088df015022597fbe90ac7f5fe9b1f7a0a07a3fbf7a4dc0000667ba6c2a0816d","./home-entry.css?v=20261207-search-1":"ff9d94df24a14bfabc516ed5a4d48a0334f0f5003fd6e721e15abc03c50b2c97","./home-entry.js?v=20261219-navigation-1":"078366207951e57f808879fa766898ce32f3160a07be8acce303a374c14a52fe","./pacefit-file-ui.js?v=20261207-1":"0e21e1d1722f76d026e800af146f8968f30ba79ca9bcb36d67d8359a99c99b36","./pacefit-file-ui.css?v=20261207-1":"b8227a2777ce4f8c47f9c361501a7df6b7fa5a0367bd2edc0160a88d36c41965","./pacefit-services.css?v=20261117-services-1":"e322a00308bdf43ca0a4bc1f551bf0c649b88f7228840273ae4da330173753fb","./pacefit-depth.css?v=20261203-signup-flow-1":"cd5c8138bb1896395a51dcd769f0f9a8e872aff4851012ffa73c94202c612c50","./pacefit-premium.css?v=20261121-management-1":"34631b7179874a361673889f24f526e04cd7f77aef34b59ed571fc44f35308b1","./pacefit-unified-ui.css?v=20261203-calendar-fold-2":"4358a2361720aab313f021c5337ec47f393645d34dd7a6da4ea5210a17b86bce","./pacefit-palette.css?v=20261204-1":"91d68f2eaee4e2f08f2243998b9f3c86d9b8ae35ffe4065699c31f4d0c1833ca","./pacefit-detail-refresh.css?v=20261208-compact-weight-1":"5230037c0acdc78715523031aa002a3b7fad3926cc31461585e27c9f55482886","./navigation.css?v=20261121-report-nav-1":"e84c7a6a89c3833ca3c70368868f11bc8580c230f4f9b83814a81c20b21337fa","./profile-onboarding.js?v=20261203-transitions-1":"4f1cfbf8edd4bf46f723d2831a7f67783bebf25b355a262cab8055918936e2b4","./pacefit-ui-details.js?v=20261219-navigation-1":"75bfaee53f5fe4b62def6cc9c7716809e154219843cdcde6a7545e540182fd2e","./assets/ui-3d-web/body-area.png":"76738274c323ea1f571b119978bd735223ba29d6cbad9ad3e7f04c2b55419d29","./prototype-planners.js?v=20261117-services-1":"c22066938f56717c1c840fea25e444e256a7da960cb8419552ddb0771e8d7e76","./assets/ui-3d-web/journal.png":"e8f1fbc0d52b56d9c21c8f4656b528abfdb04b1614541dbb3e4e0a129af827e8","./assets/ui-3d-web/exercise-search.png":"eeb9259d58a755146129c2501316f3eb1ceecc9aa351a9c9e7c6735aaecc49e6","./assets/ui-3d-web/nutrition.png":"a91a47a1d5f442685c2340fa47334761ce3233df3357c98fabdf381c9e908195","./":"ead8161f30e6fb00a7effc43e2d3f128deec849c7a500da837913fc3b04f7bb4","./index.html":"ead8161f30e6fb00a7effc43e2d3f128deec849c7a500da837913fc3b04f7bb4","./assets/ui-3d-web/profile.png":"ac1e0f5fdc51f9b22262d91d7cb37e939d7564311bd537853de2f13dbc139f34","./assets/ui-3d-web/pose-check.png":"9636ff919a0b62c5fb14b41cf608d4fe7bcf42cc3621c6b2e97edbae6b213055","./assets/ui-3d-web/workout-start.png":"eaa5c8ce9e5eb27e5005ebca5ee971a8db3ab65a2e128f0899e0e976780b1f91","./assets/ui-3d-web/workout-log.png":"30f31bb41028c6ce944cf78e5d2764807b47cdc2fc2f4a7bda0611141167204f","./가이드-미리보기.html":"9f52519a17013f473ddbcd16462556b1451e61df511f59cd32beb151bea2a13b","./lesson-journal.css?v=20261116-lesson-1":"3d9f9d5d5aaa0a280b737f46a4bee625c8204fa3e30b2f9315db7d222ed9aadc","./lesson-journal-core.js?v=20261116-lesson-1":"64b1265108ca7ea9455a0bf4c7cbdf870d2ea93a7b8ec684adc9e74b775124fe","./lesson-journal-store.js?v=20261116-lesson-1":"8b3ec83563c9ffc928182c6801a23984695314a4d5c6a4925cc4eaea8aa32393","./lesson-journal-ui.js?v=20261116-lesson-1":"17de62346b3ef4f6355c757ed22a68138c0d4af7bc56faad80ed6eae3454fc83","./record-period.js?v=20261121-detail-overview-1":"95ba61548cbd499874f57e8c1bc901cd2d1ca7884817b0bfaa6057132cfe8510","./pacefit-prototype.css?v=20261116-prototype-1":"72cca72f9f58d9c33c2b8a5cb5c8f2264f04ff0e517cb821c014a8e756ec91e7","./pwa-register.js?v=20261222-idle-1":"af571f199bb3851b947551f95514e863dd78e64373ae44ba754e104fa8933e7f","./assets/fonts/suit/SUIT-Regular.ttf":"88c94c990b9996c558666ef07c11664ab177c3be191e2846950b48f245d02274","./privacy.html":"d9e66d58b47cc08d0a4dc909315025251393bcee15628fc6ba13dc2209188f5d","./assets/fonts/suit/SUIT-Bold.ttf":"e9b000dcc7a21bc82289fa7d159119ed6dbae621fabdb2553a104394a208e23d","./manifest.webmanifest":"fb4f8e9ff08e0a69f504c1e2cadca5719b66245e4e57cb7ab74633767d0c8821","./backend-config.js?v=20261114-food-search-1":"2d1530534be410be569f7e8eb5c022e976027bdf25e3d8abd02d8f85526f09a0","./member-insights.css?v=20261207-clay-icons-1":"09e3361c143c39df7c1aa0a2db4ea297365d49f5ef77f226b32d57e0ed58f970","./body-records.js?v=20261116-prototype-1":"eecd158ad0625b2027a4da3ce68639c66d62a80185edca996b08ed55a946f18d","./nutrition-targets.js?v=20261216-food-volume-1":"297b2cf32a082a059ed7824e152401c9b39060084c0557106a54d3506fd8cd66","./member-insights.js?v=20261207-clay-icons-1":"cda90c89e789b81db35b93dbc876b68ea6c141cef7d38fc6159383ee6d7a72b9","./account.js?v=20261203-signup-flow-1":"61188caa45cbafa33878cffad0ec894a20e81a3c952ec434d3ae487a1eedd826","./operator-dashboard.js?v=20261113-raw-sync-1":"f03adc829d2122f6b8f640259c08e7cdfa5296485216b57370017dceed8614d9","./pose-squat-metrics.js?v=20261207-pose-detail-1":"8bf26bbe191abc1c664c6dfd3967eb4cf41025339b6a29ca8933f471be433e2c","./pose-check.js?v=20261207-pose-detail-2":"412b06e9431b26d036662752fce7ecee4483318329e2e140f04954d3038946b8","./voice-transcribe.js?v=20261207-server-voice-1":"f47a15097226d2ade5e3100729e3eb57dfbee74abf0a18f4988074f6de888695","./voice-journal.js?v=20261207-keyboard-1":"592f0de498fb21e342c0d12c5f48bd429f7a3fbb08faecd91e57d6607d8b99d9","./voice-workout-entry.js?v=20261207-auto-fill-1":"fe91269fae5a68cd1b6163a22704ef12ef2b8946e0f9c95ef76c7983f953019f","./diet-journal.js?v=20261216-food-volume-1":"32442dc181d0ca9a043cdc044b6a7acffea85260adb95f40315a73c832740bcc","./pacefit-fold.js?v=20261208-diet-tips-first-1":"ade05c76ee9ae00eff1b994361da9701c3c85fd4750f3ef6e0c4518b20da3938","./diet-journal.css?v=20261208-summary-tabs-1":"c2fa6e3bb8a13cdc592bf42d031d0389c93bf9770a836727d2cdec466bfe0078","./diet-plan.js?v=20261216-food-volume-1":"69586ef1c8ff03724af2ca4362a6797fabf23e25c09bb36db323e2a5e1b99441","./docs/diet-guidance.md":"46095a0aef0bff2403b93a3a9a409e5c78ac6ed9d6fc4e17d214401def0438d2","./assets/diet/grain-clay.png":"bce46356e7787aa4a2175274a038c4c19552884034c57fe5d186a3bf0bc19e46","./assets/diet/protein-clay.png":"4d1bf2cd7fd70739ac7657f75c784049b97c40178e6aac68ff209acf80d935d3","./assets/diet/vegetable-clay.png":"9721567b7c4677df9a1affc1f187ba074b7891b8c8f1639a543484ea8274e7a8","./assets/diet/fruit-clay.png":"aac25e573218dea24b66c6051c54b1c35c7548e375be384c5d5933f188c50e5d","./assets/diet/seafood-clay.png":"5cb8d2ae312d43092fd9c5a422849fb6cfa52278395f11b3ae8ad99a9d7ba655","./assets/diet/dairy-clay.png":"dfd330c731655270cf60d3be603c2278342e7aeed2c1382ea2e4012b627b2a3b","./workout-focus.css?v=20261216-session-keep-1":"0fd42010f649b440b4ffc3492823edfaa28245211e7a8de0647c326ea3b27af8","./workout-enhancements.js?v=20261208-summary-tabs-1":"d6a74b8ed16b8a54e762a25e506f7b2f9c859da7837da3293def0204418f5e21","./routine-by-part.js?v=20261216-three-sets-1":"f9a0e4446760a282cb6971e6ca2a12b8cd466eb955830f0562ef4248934b9dd7","./workout-focus.js?v=20261216-three-sets-1":"3fc93598f08fff9f89f61b5ed632020fe57dea7760a5090c3986413171c2a7f2","./exercise-loop-videos.js?v=20261219-loops-1":"0ca7ee29d20ada33a253c6aa685f823f93893c537cac7397f954efd6e976d2ca","./assets/exercises/videos/pacefit-bench-press-poster.jpg":"a4eb4275e500d38f4f3f7745a2c74ad8b3b4f739e458e4eecc85c206ba7155d4","./assets/exercises/videos/pacefit-squat-poster.jpg":"5da9dcab8cb7449b58504d0eea95bf8a5d0cb78de669a26b20ff6c7ee16c3040","./assets/exercises/videos/pacefit-deadlift-poster.jpg":"1f54b551f753c0d551331209a09ea8827c431b40ae3bfc42309e85483f18a031","./assets/exercises/videos/pacefit-overhead-press-poster.jpg":"3a272150563635b63d21276f781d9af97d81c4c46721ae3f7fd5cdf3900ada41","./assets/exercises/videos/pacefit-barbell-row-poster.jpg":"ce54164251d6df65932e44ed66f0533d0ff578feb04797a28499093583cd2303","./member-notifications.js?v=20261125-1":"1afd4a7e5dee157b680506ff1bbe724786cacdff2076ada2201681e8708f1e1f","./calorie-estimate.js":"cd1f88aee7a6cd3bc5dd78e7454f4cc97db6b2bdd0de453c42d9ea1d58b189a1","./docs/운동-칼로리-추정-근거.md":"1df73239d563ea65ef261fa4aa556033c59d06414738feeb3b9bbd239879c26f","./trainer-workspace.css?v=20261216-notice-media-1":"60e055d141a355ef0ce49483da8ad9303d79e572acc794c8f85a275f2f9c15be","./pose-check.js?v=18":"412b06e9431b26d036662752fce7ecee4483318329e2e140f04954d3038946b8","./trainer-workspace.js?v=20261218-journal-parity-1":"0b088e4b8803ec37da068153f0d76634f6f6b173d03ac28600c9a4306b551701","./trainer-plans.js?v=20261105-plans-2":"62f3f5f2a884c1918bbe1e3beb084ba13d429a5571d068c00dd6affc4bd98bfc","./notice-media.js?v=20261216-notice-media-1":"028e51f2ee1a114f15baa7fc80d5a361182b5abc055bacf1190af678757b3645","./trainer.js?v=20261222-ocr-name-1":"3cb941280c224122ac386f958e54b43a8433c2578dc796e8947d85bb5a1551c0","./data/burnfit-library.js":"e52dad58f276e75e1da99fbd69c10590046a381cc4a17355f08b17702f3246bc","./exercise-library-ui.js?v=20261125-1":"5e1a11d1f2b09fc7a9ee9c4fb565b753cea99435de2a60acab52b2da300070a3","./exercise-art-data.js":"9186cad1d7f88821da82e2bfc3130d84d69752e6daf828c412a94bae133af070","./exercise-art-lower-1.js":"f155cc975cd54c5957be32d362b8729354299c28d006ac02a4e6983a08f4c66c","./exercise-art-lower-3.js":"f155cc975cd54c5957be32d362b8729354299c28d006ac02a4e6983a08f4c66c","./exercise-art-lower-2.js":"f155cc975cd54c5957be32d362b8729354299c28d006ac02a4e6983a08f4c66c","./exercise-visuals.js?v=20261119-consistent-art-1":"38e58c1b4a2f9aa599defb6927bd3cff66c28a9a5dcc9e6bde665ab712d4e402","./assets/exercises/pacefit-area-chest-v2.jpg":"d9137a2c41fe475e916847aae3eb7eabfbe5f6ea833ca375af9ca94639625863","./assets/exercises/pacefit-area-back-v2.jpg":"e2e2a1c3665e95afd0266238b6dd1bf818bec69be830a4c0a6e0183f07833a77","./assets/exercises/pacefit-area-shoulders-v2.jpg":"30d9de1a5339ec73dec04cea869b7903e9e63d8e6169ba48f503c18f512ecade","./assets/exercises/pacefit-area-arms-v2.jpg":"6425887cb88a8e8ea4ee0d007cc967d601cc3b6880162fa1f3db26f2565abe52","./assets/exercises/pacefit-area-legs-v2.jpg":"a75605c8ac8bacf0caa316ad5db9effe5128101ded530616ac4acf935c9b2b74","./assets/exercises/pacefit-area-whole-body-v2.jpg":"a00e4a92582603de94f2bb2d0d4223ae8f820e6a2b9a303ae1ef4025aec6e9cc","./supabase/schema.sql":"9984280d94f88455a798ba18c73fafc725f6d1efa4a702fcd3e0b9880444b91b","./assets/exercises/pacefit-area-core-v2.jpg":"56bca51bc4e6ec5058e4a73534f060b2c7b4adace9c740ce891c67c38b0876fa","./supabase/diet.sql":"1b675728dffda2e56536470441d19658365dbcbb3531cafea5ada25aaf6417fc","./supabase/README.md":"425fe71e9ec6d5b70ca3aae3ba429a4b0dfd4714447775afe6dae23c537791f8","./assets/pwa/icon-192.png":"43b6aff02ee714fd9d60331fae1ad2c7a75ad2fd7b88ddf5f6d35e6d6ae5f1b9","./assets/pwa/apple-touch-icon.png":"d8ab47b7641687d520d4470cf661a63e14507c4cc8791444a0f1625ed1b4c7e5","./assets/pwa/icon-512.png":"3fb79a43e3869ce8303d8b6d2526053e3a1392b47a0c696b2bb23d0f5b134488","./assets/brand/facefit-logo-web.png":"3940f02e8101de377cfef1ef856037e0bd5ebec0879078b79627e53343afcfcf"};

// Copy only byte-identical public shell assets from the previous release.
async function precacheShell(){
 const cache=await caches.open(CACHE_NAME),keys=await caches.keys();
 const previous=await Promise.all(keys.filter(k=>k.startsWith('refit-shell-')&&k!==CACHE_NAME).map(k=>caches.open(k)));
 const assets=[...new Set(SHELL_ASSETS)];let cursor=0;
 async function save(asset){const request=new Request(new URL(asset,self.location.href),{cache:'no-cache'});let response;
  if(SHELL_REVISIONS[asset]&&self.crypto?.subtle)for(const old of previous){const found=await old.match(request);if(!found?.ok)continue;try{const digest=await self.crypto.subtle.digest('SHA-256',await found.clone().arrayBuffer()),hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');if(hash===SHELL_REVISIONS[asset]){response=found;break;}}catch{}}
  if(!response){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);try{response=await fetch(request,{signal:controller.signal});}finally{clearTimeout(timer);}if(response.ok&&SHELL_REVISIONS[asset]&&self.crypto?.subtle){const digest=await self.crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()),hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');if(hash!==SHELL_REVISIONS[asset])throw Error('Offline asset revision mismatch');}}if(!response.ok||response.status===206)throw Error('Offline asset unavailable');await cache.put(request,response);
 }
 await Promise.all(Array.from({length:3},async()=>{while(cursor<assets.length)await save(assets[cursor++]);}));
}
self.addEventListener('install',event=>event.waitUntil(precacheShell().then(()=>self.skipWaiting())));

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('refit-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // Cache.put rejects 206 responses. Let the browser handle media byte ranges directly.
  if (request.headers.has('range') || /\.(mp4|webm|mov)$/i.test(new URL(request.url).pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const freshUI = request.mode === 'navigate' || /\.(css|js|html)$/.test(new URL(request.url).pathname);
      const url=new URL(request.url);
      const existing=(await cache.match(request)) || (request.mode==='navigate'&&(url.pathname==='/'||url.pathname.endsWith('/index.html'))?await cache.match('./index.html'):null),controller=new AbortController();
      // Static pictures/fonts can render immediately from the active release.
      if(existing&&/\.(png|jpe?g|webp|svg|ico|woff2?|ttf)$/i.test(url.pathname))return existing;
      const timer=setTimeout(()=>controller.abort(),existing?1500:15000);let response;
      try{response=await fetch(request,{...(freshUI?{cache:'no-cache'}:{}),signal:controller.signal});}finally{clearTimeout(timer);}
      if(existing&&freshUI&&response.status>=500)return existing;
      if (response.ok && response.status !== 206) {
        try { await cache.put(request, response.clone()); } catch { /* Cache storage must not fail a valid network response. */ }
      }
      return response;
    } catch {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        return (await cache.match('./index.html')) || Response.error();
      }
      return Response.error();
    }
  })());
});

self.addEventListener('push', (event) => {
  let message = {};
  try { message = event.data?.json() || {}; } catch { /* Ignore malformed payloads. */ }
  const title = typeof message.title === 'string' ? message.title.slice(0, 80) : 'PACEFIT에서 응원해요 💪';
  const body = typeof message.body === 'string' ? message.body.slice(0, 180) : '오늘도 내 페이스로 움직여봐요!';
  event.waitUntil(self.registration.showNotification(title, {
    body,
    icon: './assets/pwa/icon-192.png',
    badge: './assets/pwa/icon-192.png',
    tag: typeof message.id === 'string' ? message.id : 'pacefit-encouragement',
    data: { url: './index.html?open=workout' }
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const url = new URL('./index.html?open=workout', self.registration.scope).href;
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find(client => new URL(client.url).origin === self.location.origin);
    if (existing) { await existing.navigate(url); return existing.focus(); }
    return self.clients.openWindow(url);
  })());
});

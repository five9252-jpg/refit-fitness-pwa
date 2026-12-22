# Schedule photo OCR
Tesseract.js 6.0.1 official npm browser distributions. Downloaded 2026-12-22 from https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/ . Apache-2.0, LICENSE.md preserved.

tesseract.min.js: SHA-256 10fff78484067759c43028a02a72d76d0b90eb17302bb23b58a9ec5410bc928b
worker.min.js: SHA-256 38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842

Loaded only on explicit photo recognition. The worker loads pinned tesseract.js-core@6.0.0 WebAssembly from jsDelivr and official @tesseract.js-data Korean/English LSTM data, cached by Tesseract as language weights only. Photos/canvas bytes/OCR text are not sent to these hosts. No new backend or API key. UI/engine never write photos or recognized text to localStorage/IndexedDB; only confirmed schedule fields use the existing import RPC.

API references: https://github.com/naptha/tesseract.js/blob/v6.0.1/docs/api.md ; https://github.com/naptha/tesseract.js/blob/v6.0.1/src/worker-script/index.js .


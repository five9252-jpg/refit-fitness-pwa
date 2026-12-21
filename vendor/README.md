# Supabase browser SDK

Vendored `@supabase/supabase-js` 2.120.1 UMD from the same jsDelivr source previously loaded by the application:
https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js

Retrieved 2026-12-21. SHA-256: `cd6b2c20154d569a06b18f3e73493db0e2d59b2ae44dd8317a046a8613ca5246`.
MIT license is preserved in `supabase-LICENSE`. The runtime application loads the local copy instead of depending on a floating external CDN URL. Review and browser-test SDK updates before replacing this file. No account credentials or project keys are included here.

# SheetJS CE
Official SheetJS CE 0.20.3 browser distribution, retrieved 2026-12-21 from https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js . SHA-256: cc015130aa8521e7f088f88898eba949ccdcbfb38df0bd129b44b7273c3a6f41 . Apache-2.0 license in xlsx-LICENSE. Loaded in an on-demand Worker for XLSX schedule import/template generation; no workbook is uploaded to SheetJS or an OCR provider. Excluded from initial shell pre-cache.



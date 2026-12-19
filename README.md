# THERMOBIND

THERMOBIND is an offline-first, mobile-first prototype for interpreting a CTX-M lateral-flow strip alongside limited, non-identifying clinical context. It demonstrates the BIOVANTIQ concept workflow—AI binder design, yeast production, nitrocellulose strip, and human-led decision support.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, then preview it with `npm run preview`. The build output in `dist/` is suitable for static hosting. The PWA service worker precaches the app shell and bundled local reference data; load the app once online to make it available offline.

## Try the reader

- Choose **Control + Test**, **Control only**, or **Invalid / No control** under Manual read. This simulator is deterministic and does not require a physical strip.
- Select one of the sample presets to populate both strip outcome and non-identifying clinical context.
- Use the **Stewardship** tab to search/filter UCG 2023 and WHO AWaRe condition cards. The selected condition is shared with the Condition / Diagnosis field in Step 1.
- On a mobile browser, use **Capture photo** to open the rear camera when supported, or **Upload image** to pick an existing photo. The on-screen frame is an alignment guide. The app checks image brightness/contrast only; confirm line patterns manually using the test kit instructions.
- Try airplane mode after the first visit to verify cached UI and UCG/AWaRe notes.

## Privacy, clinical use, and limits

No patient identifiers or free-text patient data are collected. Context selections stay in page memory only and are cleared on refresh/close; selected image previews are also in-memory object URLs. Nothing is uploaded or persisted. This is prototype decision support, not a validated diagnostic, medical device, or autonomous prescribing tool. It does not diagnose infection, calculate doses, or replace culture/susceptibility, a qualified clinician or pharmacist, the current Uganda Clinical Guidelines, or facility antimicrobial policy. Verify local guidance before any treatment decision; urgent clinical deterioration requires immediate assessment.

The app's stewardship notes distinguish established concepts from prototype logic. They are intentionally conservative and are not a complete reproduction of Uganda Clinical Guidelines. WHO AWaRe labels are provided as reference categories, not a patient-specific prescription.

## Capacitor readiness

`capacitor.config.ts` points to the Vite `dist/` output, and Capacitor core, camera, CLI, Android, and iOS packages are included. Add a native platform with `npx cap add android` or `npx cap add ios` (iOS builds require macOS/Xcode), then run `npm run build` and `npm run cap:sync`. The web build and browser camera/file picker remain usable without launching a native runtime.

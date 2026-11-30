# Tasks: Collapsible Sections in Assistant Block

- [x] 1. Update `src/shared/storage.ts`: add `collapsedSections?: Record<string, boolean>` to `OverlayPrefs` and `DEFAULT_OVERLAY_PREFS`. <!-- id: 1 -->
- [x] 2. Update `src/content/overlay.ts`: <!-- id: 2 -->
  - [x] Add `collapsedSections: Record<string, boolean>` to `State`.
  - [x] Add section collapse toggle buttons (`▾` / `▸`) and compact collapsed views for `lot`, `seller`, `shop`, `wheel`, and `appraisal`.
  - [x] Handle `toggle-section` in `root.addEventListener('click')`, toggling section state and persisting to `savePrefs`.
  - [x] Update `setPrefs` to sync `collapsedSections`.
  - [x] Uncollapse appraisal on user-requested appraisal (`reveal: true`).
- [x] 3. Update overlay CSS (`STYLE`) in `src/content/overlay.ts` for section headers, toggle icons, and collapsed summaries. <!-- id: 3 -->
- [x] 4. Update side panel card headers or `<details>` in `src/sidepanel/` for collapsible sections. <!-- id: 4 -->
- [x] 5. Write unit tests in `src/content/overlay.test.ts` verifying each section can be collapsed and expanded. <!-- id: 5 -->
- [x] 6. Run typecheck, unit tests, canary test, and package release. <!-- id: 6 -->
- [x] 7. Bump version in `package.json`, commit, push, create PR, and merge into `main`. <!-- id: 7 -->

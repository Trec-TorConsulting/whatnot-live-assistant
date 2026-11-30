# Tasks: Apples-to-Apples Prize and Listing Deduplication

- [x] 1. Implement `stripDisambiguation(title: string)` in `src/shared/breaks.ts`: <!-- id: 1 -->
  - [x] Strip leading/trailing noise symbols, bullets, currency signs, and punctuation salads.
  - [x] Strip trailing duplicate numbers (` - #1`, `- 1`, `#2`, `(1)`, `copy 1`, `- A`, etc.) while protecting 4-digit years (`1700-2099`) and numbered envelope spots (`Item #1`, `Envelope #2`).
  - [x] Upgrade `prizeIdentity` to use `stripDisambiguation` and normalize internal noise (`us .mint` -> `us mint`).
- [x] 2. Update wheel prize aggregation in `src/shared/wheel.ts`: <!-- id: 2 -->
  - [x] Implement `canonicalSlotLabel` and slot aggregation (`aggregateSlots`).
  - [x] Update `wheelOdds` and `endOf` so floor grouping uses clean canonical titles, correctly calculating the combined floor probability and EV for duplicated floor items.
  - [x] Update `src/sidepanel/sections/wheel.ts` and `src/content/wheel.ts` to aggregate slots into unified rows.
- [x] 3. Update shop and sold history comp matching: <!-- id: 3 -->
  - [x] In `src/shared/soldHistory.ts`, apply `stripDisambiguation` in `findComps` and `matchScore` so `1921 Morgan Dollar - #1` matches comps for `1921 Morgan Dollar`.
  - [x] In `src/shared/shop.ts`, clean listing titles with `stripDisambiguation` for sold comp queries, melt calculation, and wishlist matching.
- [x] 4. Update OpenSpec specs (`openspec/specs/wheel-and-prizes/spec.md` and `openspec/specs/bin-product-appraisal/spec.md`). <!-- id: 4 -->
- [x] 5. Write comprehensive unit tests in `src/shared/breaks.test.ts`, `src/shared/wheel.test.ts`, `src/shared/soldHistory.test.ts`, and `src/shared/shop.test.ts`. <!-- id: 5 -->
- [x] 6. Run typecheck, unit tests, canary selector checks, package release, bump version, commit, PR, and merge. <!-- id: 6 -->

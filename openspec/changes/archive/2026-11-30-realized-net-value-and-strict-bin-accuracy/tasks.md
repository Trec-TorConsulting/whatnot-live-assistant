# Tasks: Realized Net Cash Valuation and Strict Buy-It-Now Accuracy

## Development

- [x] Create branch `feature/pro-advantage-play-and-strict-bin-deals`
- [x] Base metal and copper isolation:
  - [x] Update `src/shared/soldHistory.ts` so base-metal items (`copper`, `brass`, `bronze`, `clad`) never match unlabeled or precious metal sold comps.
  - [x] Add unit tests verifying a 10 oz copper bar/round never comps against 10 oz silver bars or silver dollars.
  - [x] Update `src/shared/appraisal.ts` and `src/shared/shop.ts` `shopMelt` to ensure copper and design-tribute listings never evaluate against silver or gold melt floors.
- [x] Realized Net Cash Valuation:
  - [x] Add net liquidation calculation function: `netRealizedValue(grossComp, { feePercent, outboundShipping, holdCostPercent })`.
  - [x] Refactor shop scoring in `src/shared/shop.ts` to score deals and steals using Net Realized Value vs All-in Landed Cost.
  - [x] Update listing spread display helper to surface Net Cash Margin alongside gross comp.
  - [x] Add tests in `src/shared/shop.test.ts` verifying that paper-positive / net-negative listings are rejected as deals.
- [x] UI integration:
  - [x] Update sidepanel shop and wheel view to display net realized value and fee deduction breakdown.
- [x] Verification:
  - [x] Run `npm test` to verify all existing and new unit tests pass.
  - [x] Run `npm run typecheck` to ensure type soundness.
  - [x] Run `npm run build` to update `dist/` and `dist-userscript/`.
  - [x] Bump version in `package.json` to 0.25.5.

## Ship Chain

- [x] Verify git status leaves tokens, `.env` files, and Chrome profiles out of the commit
- [x] Commit changes with descriptive message
- [x] Push branch `feature/pro-advantage-play-and-strict-bin-deals` to remote
- [x] Open detailed pull request into `main` with summary and verification evidence
- [x] Merge pull request with `gh pr merge --admin`
- [x] Archive OpenSpec change directory to `openspec/changes/archive/`

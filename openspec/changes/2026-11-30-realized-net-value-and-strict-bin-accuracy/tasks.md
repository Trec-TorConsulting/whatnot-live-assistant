# Tasks: Realized Net Cash Valuation and Strict Buy-It-Now Accuracy

## Development

- [ ] Create branch `feat/realized-net-value-strict-bin-deals`
- [ ] Base metal and copper isolation:
  - [ ] Update `src/shared/soldHistory.ts` so base-metal items (`copper`, `brass`, `bronze`, `clad`) never match unlabeled or precious metal sold comps.
  - [ ] Add unit tests verifying a 10 oz copper bar/round never comps against 10 oz silver bars or silver dollars.
  - [ ] Update `src/shared/appraisal.ts` and `src/shared/shop.ts` `shopMelt` to ensure copper and design-tribute listings never evaluate against silver or gold melt floors.
- [ ] Realized Net Cash Valuation:
  - [ ] Add net liquidation calculation function: `netRealizedValue(grossComp, { feePercent, outboundShipping, holdCostPercent })`.
  - [ ] Refactor shop scoring in `src/shared/shop.ts` to score deals and steals using Net Realized Value vs All-in Landed Cost.
  - [ ] Update listing spread display helper to surface Net Cash Margin alongside gross comp.
  - [ ] Add tests in `src/shared/shop.test.ts` verifying that paper-positive / net-negative listings are rejected as deals.
- [ ] UI integration:
  - [ ] Update sidepanel shop view in `src/sidepanel/sections/shop.ts` to display net realized value and fee deduction breakdown.
- [ ] Verification:
  - [ ] Run `npm test` to verify all existing and new unit tests pass.
  - [ ] Run `npm run typecheck` to ensure type soundness.
  - [ ] Run `npm run build` to update `dist/` and `dist-userscript/`.
  - [ ] Bump version in `package.json` to 0.26.0.

## Ship Chain

- [ ] Verify git status leaves tokens, `.env` files, and Chrome profiles out of the commit
- [ ] Commit changes with descriptive message
- [ ] Push branch `feat/realized-net-value-strict-bin-deals` to remote
- [ ] Open detailed pull request into `main` with summary and verification evidence
- [ ] Merge pull request with `gh pr merge --admin`
- [ ] Archive OpenSpec change directory to `openspec/changes/archive/`

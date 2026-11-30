# Proposal: Apples-to-Apples Prize and Listing Deduplication

## Problem
On Whatnot, hosts face platform restrictions forbidding duplicate titles in break spot options and listing forms. To work around this, hosts routinely append arbitrary numbers, letters, and punctuation salads to identical items:
1. **Floor prize noise padding**: On wheels with dozens or hundreds of identical floor items (e.g., 430 Wheat cents in a 500-spot mystery set), hosts add suffix salads (`poor.://`, `poor‘.,;//‘///••¥`), prefix noise (`•¥ random`, `<<<~> random`), and internal typos (`(us .mint)`).
2. **Sequential duplicate numbers**: For duplicate items in spins or BIN shop inventory, hosts append ` - #1`, ` - #2`, `#1`, `(1)`, `copy 1`, `- 1`, etc. (e.g., `1921 Morgan Dollar - #1`, `1 oz Silver Eagle #2`, `Crypto's Snag & Grab - #1`).

Currently:
- Wheel odds treat each noisy variant as an isolated 1-spot prize, fragmenting the floor into hundreds of separate rows and obscuring the real floor odds (e.g., seeing 160 rows of 1 spot instead of 1 unified row of 430 spots, 86% floor chance).
- In the Shop (BIN scan) and Sold History, titles with ` - #1` fail exact token overlap against sold comps, reference prices, and user wishlists that lack the suffix.

## Proposed Solution
1. **Canonical Disambiguation Stripping (`stripDisambiguation`)**:
   - Strip duplicate suffixes: ` - #\d+`, `[-–—]\s*\d+`, `\s*#\s*\d+`, `\s*\(\d+\)`, `copy \d+`, `dup \d+`, etc. (while protecting 4-digit years like `1921` and envelope placeholders like `Item #1`).
   - Strip leading and trailing noise salads (punctuation, bullets, emoji, currency symbols).
   - Normalize punctuation inside words (e.g., `us .mint` -> `us mint`).
2. **Wheel Prize Aggregation**:
   - In `breaks.ts` and `wheel.ts`, aggregate duplicate spots sharing the same canonical identity and detail into unified slots.
   - Combine remaining spot counts, calculating the true aggregate floor chance and EV.
   - Clean up display labels in the UI so the user sees `Random (.01) Wheat Cent (US Mint) Poor (430 spots left, 86% of wheel)`.
3. **Apples-to-Apples Shop & Sold Comps Matching**:
   - Normalize listing titles and sold comps using `stripDisambiguation` in `soldHistory.ts` (`findComps`), `shop.ts`, and `refPrices.ts`.
   - Ensure `1921 Morgan Dollar - #1` matches comps and reference prices for `1921 Morgan Dollar` with 100% token accuracy.

# Design: Realized Net Cash Valuation and Strict Buy-It-Now Accuracy

## Modules Touched

1. `src/shared/shop.ts`:
   - Add Net Realized Liquidation calculation factoring in selling fees, outbound shipping, and capital hold costs.
   - Refactor `score()` and `evaluateListingSpread()` to evaluate deals using Net Realized Value vs Landed Cost rather than Gross Paper Comps.
   - Guard against base-metal false positives in `shopMelt()` and `score()`.
   - Update `formatListingSpread()` to show both Paper Comp and Net Realized Cash Profit.

2. `src/shared/soldHistory.ts`:
   - Enhance `metalsOf()` and `metalsConflict()`:
     - Detect copper, brass, bronze, clad, plated, and base metals as distinct base-metal types.
     - Enforce asymmetric conflict: If listing `a` is a base metal (copper/brass/bronze), comp `b` MUST also explicitly identify as that same base metal. An unlabeled bullion comp (e.g., "10 oz Scottsdale Stacker") SHALL NOT match a copper listing.
   - Prevent design-tribute title confusion (e.g. "Morgan design copper round" matching "Morgan silver dollar").

3. `src/shared/appraisal.ts`:
   - In `quickRead()`, `parseBullionPieces()`, and `SILVER_SERIES_RE`:
     - Ensure any presence of `copper`, `cobre`, `brass`, `bronze`, `clad`, `plated`, or `tribute` completely disqualifies an item from falling through into silver bullion or gold bullion classifications.

4. `src/shared/prizeValue.ts`:
   - In `prizeMelt()`, ensure base metals and tributes return null for precious metal melt queries.

5. `src/sidepanel/sections/shop.ts`:
   - Render the Net Realized Liquidation Value, fee breakdown tooltip, and landed cost spread on shop item cards.

## Net Valuation Formula & Data Flow

```text
[Shop Listing] -> [Base Metal Filter] -> (Base metal? Block precious melt & require base comps)
       |
       v
[Find Comps]   -> (Filter out cross-metal / unlabeled comps) -> [Median Gross Market Comp]
       |
       v
[Friction Calculation]:
  - Gross Comp:                  $100.00
  - Marketplace Fees (15%):     -$15.00
  - Outbound Shipping:          -$5.00
  - Capital Hold / Illiquidity: -$3.00
  --------------------------------------
  = Net Realized Value:          $77.00

[Buyer Cost Calculation]:
  - Item Asking Price:           $60.00
  - Show Shipping (or Combined): +$4.00
  - Estimated Sales Tax:         +$4.00
  --------------------------------------
  = All-in Landed Cost:          $68.00

[Deal Determination]:
  - Net Spread: $77.00 - $68.00 = +$9.00 (+13.2% ROI)
  - Threshold check: > +15% net ROI required for 'deal' badge.
  - Result: Labeled "Fair / Modest Spread" rather than a misleading "Steal".
```

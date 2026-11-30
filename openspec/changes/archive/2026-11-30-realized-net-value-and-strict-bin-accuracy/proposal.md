# Proposal: Realized Net Cash Valuation and Strict Buy-It-Now Accuracy

## Why
When scanning Buy-It-Now (BIN) shop items across live shows, current deal evaluations present two major risks:
1. **Gross "Paper Comps" vs. Realized Net Cash:** Showing a deal based on gross market comps misleads buyers. Selling fees (13%–15%), outbound shipping ($4–$10), raw grading/condition variance, and capital illiquidity hold costs often turn a nominal +$5 spread into a net cash loss.
2. **False Metal Identification (e.g. Copper as Silver):** Listings for base metals (such as 10 oz copper bars or rounds titled with coin designs like "Morgan", "Walking Liberty", or "Scottsdale") can be misattributed to precious metal melt or compared against silver sold comps that omitted the metal name. This generates catastrophic false-positive "Steal" alerts.

To make BIN recommendations 100% reliable, we must enforce strict base-metal segregation and calculate deals based strictly on **Net Realized Liquidation Value** against **All-in Landed Buyer Cost**.

## What
1. **Net Realized Liquidation Value Formula:**
   $$\text{Net Value} = (\text{Market Comp} \times (1 - \text{Fee Rate})) - \text{Outbound Shipping} - \text{Capital Hold Cost}$$
   Default fee rate: 15%. Default outbound shipping: $5.00. Illiquidity discount applied to low-velocity items.
2. **Strict Base Metal & Copper Isolation:**
   - Explicit detection of base metals: `copper`, `cobre`, `brass`, `bronze`, `clad`, `plated`, `layered`, `tribute`, `novelty`.
   - Base metal items SHALL NEVER receive precious metal melt values (gold, silver, platinum, palladium).
   - Base metal items SHALL ONLY match sold comps that explicitly contain that same base metal descriptor. Comps lacking explicit metal labels SHALL NOT match base metal listings.
3. **Strict Deal Qualification Criteria:**
   - Items are only badged as **Deal** or **Steal** if the **Net Realized Margin** ($\text{Net Realized Value} - \text{Buyer Landed Cost}$) is positive with at least a 15% net margin buffer.
   - Raw items cannot be compared directly against graded slab comps without a standard raw condition discount.
   - Require at least 2 tightly grouped sold comps before declaring a comp-based steal.

## Scope and Branch
- Branch: `feat/realized-net-value-strict-bin-deals`
- Lands through a pull request into `main`, then merges with `gh pr merge --admin`.
- Version bump in `package.json` to 0.26.0 upon implementation.

## Out of Scope
- Automated bidding or purchasing (the assistant remains purely advisory).
- Submitting listings to eBay or third-party marketplaces.
- Dynamic web-scraping of live USPS freight APIs (standard configurable estimates are used).

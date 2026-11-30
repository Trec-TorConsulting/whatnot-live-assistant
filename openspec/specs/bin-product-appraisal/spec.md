# bin-product-appraisal Specification

## Purpose
Enables on-demand valuation of individual Buy-It-Now shop listings, comparing appraised market value against seller asking price, landed cost, and margin spread.

## Requirements

### Requirement: On-demand appraisal trigger for BIN listings
The system SHALL provide an "Appraise" button for each Buy-It-Now product displayed in the assistant's shop view. Clicking "Appraise" SHALL trigger a targeted valuation using the listing's title, subtitle, and stated condition, checking active reference guides, market comps, melt values, and model estimates.

#### Scenario: User clicks Appraise on a shop item
- **WHEN** the user clicks "Appraise" on a Buy-It-Now listing for a "1921 Morgan Silver Dollar BU" listed at $38
- **THEN** the system executes reference and model lookups and displays the appraised market value alongside the listing

#### Scenario: Appraisal in progress
- **WHEN** an appraisal is running for a shop listing
- **THEN** the listing displays a loading indicator and disables duplicate trigger clicks

### Requirement: Value versus asking price comparison
Upon receiving an appraisal result for a BIN listing, the system SHALL calculate and display the net spread and margin percentage between the appraised market value and the seller's asking price. If the market value exceeds asking price by more than 15%, the item SHALL be badged as a deal. If asking price exceeds market value by more than 15%, the item SHALL be labeled as overpriced.

### Requirement: Realized net liquidation value vs landed cost
The system SHALL evaluate Buy-It-Now deals using Net Realized Liquidation Value rather than gross market comps. Net Realized Value SHALL deduct selling marketplace fees (default 15%), standard outbound packaging and shipping (default $5.00), and capital illiquidity hold costs from the gross market comp. Buyer cost SHALL be the all-in landed cost including item asking price, applicable sales tax, and show shipping.

A listing SHALL only qualify as a **Deal** if the Net Realized Value exceeds the all-in landed cost by at least 15%. A listing SHALL only qualify as a **Steal** if the all-in landed cost is less than 60% of the Net Realized Value. If a listing shows a positive gross spread on paper but yields zero or negative net cash profit after friction, it SHALL NOT be badged as a deal or steal.

#### Scenario: Paper profit turns into net cash loss
- **WHEN** a BIN item is listed for $80, gross sold comps average $95, outbound shipping is $5, selling fee is 15% ($14.25), and buyer landed cost is $86 with tax
- **THEN** the net realized value is $75.75 ($95 - $14.25 - $5), resulting in a net cash loss of -$10.25, and the item is NOT badged as a deal

#### Scenario: Genuine net profit deal
- **WHEN** a BIN item is listed for $40 with $4 shipping/tax ($44 landed), and gross sold comps average $80
- **THEN** net realized value is $63 ($80 - $12 fee - $5 shipping), yielding +$19 net profit (+43% net margin), and the item is badged as a Deal

### Requirement: Strict base metal isolation (Copper, Brass, Bronze, Clad)
Any Buy-It-Now listing containing base metals—including `copper`, `cobre`, `brass`, `bronze`, `clad`, `nickel`, `plated`, or `tribute`—SHALL NEVER be evaluated against precious metal melt floors (silver, gold, platinum, or palladium) and SHALL NEVER match sold comps that omit explicit base metal identification.

A sold comp that does not explicitly state that it is copper or base metal SHALL NOT be used to value a copper listing, even if series names, weights, or bullion brands match.

### Requirement: Listing title disambiguation and comp normalization
Sellers on Whatnot frequently append duplicate suffixes (such as ` - #1`, ` - 2`, `#3`, `(1)`, `copy 1`, or punctuation tags) when listing multiple Buy-It-Now items of the same product.
The system SHALL strip duplicate disambiguation tags when evaluating BIN listings against sold history comps, reference prices, melt, and wishlists.
Both sold comp records and listing query titles SHALL be normalized apples-to-apples so that disambiguated items (e.g. `1921 Morgan Dollar - #1` and `1921 Morgan Dollar - #2`) match identically against historical comps for `1921 Morgan Dollar`.

#### Scenario: Shop BIN listing with duplicate suffix matches sold comps
- **WHEN** a BIN item is titled `1921 Morgan Dollar - #1` and historical sold comps record sales of `1921 Morgan Dollar`
- **THEN** the system strips the suffix and matches the comps with 100% token accuracy

#### Scenario: 10 oz copper bar titled with coin design
- **WHEN** the shop inventory includes a "10 oz Copper Bar - Morgan Dollar Design" listed at $25, and spot silver is $32/oz
- **THEN** the system does NOT compute a $320 silver melt floor, does NOT comp against unlabeled 10 oz silver bars, and does NOT badge the item as an under-melt steal

#### Scenario: Copper Libertad or round
- **WHEN** the shop inventory includes a "1 oz Copper Aztec Round" listed at $5
- **THEN** the listing is evaluated strictly against copper comps and base metal benchmarks, and is not compared against 1 oz silver rounds

Buy-It-Now listings for multi-coin sets, collector albums, or lots that do not state an explicit per-coin or total bullion weight SHALL NOT be evaluated against fabricated 1 oz melt floors or flagged as under melt steals. Listings for alternative silver currencies (such as NORFED Liberty Dollars) SHALL evaluate against silver spot rather than gold melt.

Buy-It-Now listings containing multiple precious metals (such as gold and silver in composite art bars or rounds) SHALL evaluate melt by computing each metal component's stated weight against that metal's spot price, and SHALL NOT misattribute silver weights to gold. Listings where gold weight is unstated in a silver piece SHALL NOT evaluate the silver weight as gold.

#### Scenario: Listing priced below market value
- **WHEN** a BIN item with asking price $40 has an appraised market value of $65
- **THEN** the listing displays "Value: $65 vs Ask: $40 (+$25 / +62%)" with a deal badge

#### Scenario: Listing priced above market value
- **WHEN** a BIN item with asking price $50 has an appraised market value of $28
- **THEN** the listing displays "Value: $28 vs Ask: $50 (-$22 / -44%)" with an overpriced indicator

#### Scenario: Unweighted coin set in shop inventory
- **WHEN** the shop inventory includes a "2007 Gold Krugerrand Investment Coin Set 3 Coins" listed at $325 without stated bullion weights
- **THEN** the listing is not flagged as a steal under $12,000+ melt value

#### Scenario: NORFED 1 oz silver round in shop inventory
- **WHEN** the shop inventory includes a "2009 NORFED $20 Liberty Dollar – 1 oz .999 Silver" listed at $350
- **THEN** the listing evaluates against 1 oz silver melt (~$32) and is not badged as an under-melt steal

#### Scenario: Mixed gold and silver item in shop inventory
- **WHEN** the shop inventory includes an "All Seeing Eye 2.5g Gold 3oz Silver" listed at $777 with gold spot $3,878 and silver spot $33.50
- **THEN** the listing evaluates against combined melt of 2.5g gold (~$312) plus 3 oz silver (~$101) totaling ~$413, and is not flagged as an under-melt steal under an inflated $11,000+ figure

### Requirement: Listing appraisal caching
Appraisal results for a shop listing SHALL be cached by listing identifier in session storage for the duration of the stream. Revisiting or re-opening a previously appraised listing SHALL retrieve the cached valuation without making new API or model calls.

#### Scenario: Repeated inspection of appraised listing
- **WHEN** the user navigates away and returns to a previously appraised BIN listing
- **THEN** the cached appraised value and spread are rendered immediately without sending new network requests

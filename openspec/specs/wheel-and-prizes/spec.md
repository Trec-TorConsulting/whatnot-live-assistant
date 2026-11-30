# Wheel odds and prizes

## Purpose
Wheel odds show whether the next spin is worth the current bid. Named instant hits use melt, watched sales, or a model. Envelopes stay sealed until the wheel or the show ends, and their items are the camera pool left after instant hits are matched. The number on an envelope does not say which item is inside. The wheel never places a bid.

## Requirements

### Requirement: Odds for the active break
The live wheel SHALL be the break whose id matches the session break. The spin price SHALL be the current bid of the matching lot, otherwise that lot's next bid. Each remaining copy SHALL be equally likely. Missing prices SHALL count as zero in the floor, and the expected value SHALL be labeled a floor while any remaining prize is unpriced.

#### Scenario: No spin price
- **WHEN** the active lot is not this break or has no positive bid
- **THEN** the verdict waits for a price

#### Scenario: Empty wheel
- **WHEN** no spots remain
- **THEN** the verdict is empty

### Requirement: Worth and not worth
The spin SHALL be worth it when the expected value minus the price is at least zero. It SHALL be not worth it when that edge is negative and every remaining prize has a price. It SHALL be unclear when some prizes are unpriced and the floor is still under the price. The side panel SHALL say a hot or cold streak does not change the next spin's odds.

#### Scenario: All prices known and edge negative
- **WHEN** every remaining prize has a price and the expected value is below the spin price
- **THEN** the verdict is not worth it

### Requirement: Net realized liquidation value and fee friction
The system SHALL compute and display both Paper EV and Net Realized EV for wheel breaks. Paper EV SHALL be the unadjusted average remaining prize value. Net Realized EV SHALL deduct marketplace selling friction (default 15%), estimated outbound shipping, and capital illiquidity hold costs from each prize value. The max profitable bid SHALL compare against Net Realized EV after buyer landed costs (taxes and show shipping).

#### Scenario: Paper EV positive but Net Realized EV negative
- **WHEN** a wheel has a Paper EV of $40, net liquidation value after 15% platform fees and $4 outbound shipping is $30, and the current spin auction bid with buyer shipping is $33
- **THEN** the system marks the spin as not profitable (negative Net EV) despite positive Paper EV

### Requirement: Bankroll risk and Kelly Criterion guidance
The wheel valuation SHALL evaluate prize variance against gambler's ruin using the Kelly Criterion. When high-variance top prizes create a low-probability, high-payoff distribution, the assistant SHALL display the recommended Kelly stake fraction and a risk-adjusted bankroll ceiling to prevent ruin.

#### Scenario: High variance jackpot wheel
- **WHEN** a 100-spot wheel has one $1,000 ceiling and 99 $1 floor items at $8 per spin
- **THEN** the system warns of severe variance (99% loss rate per spin) and restricts the suggested max bid to the user's fractional Kelly limit

### Requirement: Advantage play game state signals
The wheel status card SHALL detect and badge three specific market inefficiency game states:
1. **Cold Streak Compression**: When 30% or more of total spots have cleared with zero or few ceilings hit, concentrating top prizes in the remaining pool and raising EV by 20% or more.
2. **End-Game Liquidation**: When 15% or fewer spots remain with at least one major ceiling live.
3. **Price Anchoring Trap**: When buyers continue bidding at pre-hit levels after major ceilings have been hit, resulting in an overvalued auction.

#### Scenario: Cold streak compression detected
- **WHEN** 15 of 40 spots have spun, all hits were floor items, and remaining EV has increased by 35%
- **THEN** the wheel card displays a "Cold Streak Compression" indicator with the concentrated ceiling odds

#### Scenario: Price anchoring warning
- **WHEN** both top prizes have been won early, reducing remaining EV to $15, but bids continue at $35
- **THEN** the wheel card displays a "Negative EV Trap: Price Anchored" warning

### Requirement: Clean wheel status card layout
The wheel status card SHALL display a structured overview containing:
- Spots remaining and ceiling count (e.g., `14/40 spots left (2 Ceilings)`)
- Paper EV vs Net Realized EV (with fee breakdown note)
- Max Profitable Bid (landed cost ceiling)
- Hit Probability for top prizes
- Kelly Recommended bankroll stake
- Game State badge (e.g., Cold Streak, End-Game, or Price Anchored)
- Actionable Signal (BET / SNIPE / SIT OUT)

#### Scenario: Clean card presentation
- **WHEN** the wheel card renders an active break
- **THEN** all seven structural indicators are formatted cleanly in the card header without requiring manual calculations

### Requirement: Cumulative multi-spin hypergeometric odds
When evaluating multi-spin purchases or end-of-show runouts, the system SHALL calculate the cumulative probability of hitting at least one top prize using the hypergeometric distribution rather than multiplying single-spin odds.

#### Scenario: Evaluating 5 spins on 20 remaining spots with 2 ceilings
- **WHEN** a buyer considers buying 5 spins on a 20-spot pool containing 2 ceilings
- **THEN** the system calculates exact hypergeometric odds (44.7% chance of at least 1 ceiling) rather than a linear 5 x (2/20) = 50% approximation

### Requirement: Infinite and refill wheel detection
The system SHALL monitor total spots and prize identities on active breaks. If a seller resets the wheel, increases total spots mid-game, or introduces new floor prizes without resetting the hit history, the assistant SHALL invalidate previous streak statistics and warn the user of an unverified or refilled pool.

#### Scenario: Seller adds spots mid-show
- **WHEN** an active break's total spots count increases from 25 to 50
- **THEN** the system flags a "Refill / Infinite Wheel" warning and recalculates odds against the new pool baseline

### Requirement: Readable break name
The wheel card SHALL show the break name and the spots left as separate wrapping lines.

#### Scenario: Long break name
- **WHEN** the break title plus the spots-left count do not fit on one line
- **THEN** both are fully readable and neither is cut off with an ellipsis

### Requirement: Prize title disambiguation and canonical deduplication
Hosts on Whatnot commonly add trailing duplicate tags (e.g. ` - #1`, ` - #2`, `#1`, `(1)`, `copy 1`, `dup 2`) or leading/trailing ASCII punctuation noise salads (e.g. `poor.://`, `poor‘.,;//‘///•`, `•¥ random (...)`, `<<<~>`) to bypass Whatnot's restriction against duplicate option titles in break spots.
The system SHALL strip duplicate disambiguation suffixes and punctuation noise salads from named prize titles (preserving envelope placeholders like `Item #1` and 4-digit years like `1921`).
All prize options sharing the same canonical prize identity and detail SHALL be unified and aggregated into a single slot for odds, EV, hypergeometric calculations, and floor odds.
The floor calculation SHALL recognize all disambiguated floor spots as a unified floor pool rather than splitting them into dozens of isolated 1-spot prizes.

#### Scenario: 430 Wheat cents with noisy punctuation salads on a 500-spot wheel
- **WHEN** a wheel has 430 floor Wheat cents titled across 160 noisy variants (e.g. `random (.01) Wheat cent poor.://`, `•¥ random (...) poor‘.,;//‘///••¥`)
- **THEN** the system unifies them into a single aggregate floor slot with 430 spots left (86% floor probability) under a clean canonical title, and calculates accurate EV and floor loss

#### Scenario: Duplicate named prizes with numbers
- **WHEN** a wheel contains `2024 1 oz Silver Eagle #1` and `2024 1 oz Silver Eagle #2`
- **THEN** both spots map to the same canonical identity `2024 1 oz silver eagle`, sharing auto valuations and aggregate counts

### Requirement: Top and floor
The wheel card SHALL report the best remaining priced prizes as the top, and the lowest priced prizes you can still win as the floor when they cost less than the top. A high quantity SHALL mark that cheap prize as the floor. It SHALL NOT add a separate most-spots line. Each report SHALL include the name, the value when known, how many are left, and the chance. When a spin price is known, the top and the floor SHALL also say the gain or the loss against that price.

#### Scenario: Lowest price is the floor
- **WHEN** the wheel has one $40 prize, eight $5 prizes, and one $1 prize, and the spin price is $12
- **THEN** the card shows the $40 prize as the top with a gain and the $1 prize as the floor with a loss, and does not list the $5 prizes as their own row

#### Scenario: Several prizes share the lowest price
- **WHEN** several remaining prizes share the lowest price and one of them has more copies than the others
- **THEN** the floor names that higher-quantity prize first and does not add another line for it

### Requirement: Floor in the side panel
The side panel prize list SHALL tag the top and the floor rows. When the spin is not worth it yet and the cheap hits still needed are within the floor's remaining copies, the side panel SHALL say those hits are the floor and name it.

#### Scenario: Waiting on floor hits
- **WHEN** the spin is not worth the bid yet and clearing the floor would make it worth the bid
- **THEN** the side panel names that floor prize as the hits still needed

### Requirement: Values do not bid
A typed prize value SHALL beat an automatic value. The displayed max bid SHALL be the floor of the expected value as text. It SHALL NOT be written into the bid box and SHALL NOT change the bid guard. Quick bid and Appraise SHALL be hidden while the wheel card is showing. Manual hit, undo, and reset SHALL edit only the saved wheel.

#### Scenario: User marks a hit
- **WHEN** the user marks a hit on the manual wheel
- **THEN** the saved wheel changes and no Whatnot control is clicked

### Requirement: Hidden prize titles
A prize whose title or detail is an envelope, lope, bag, mystery, or a similar hidden name SHALL NOT be priced from that name. A title that states a metal and a weight MAY use melt when spot is available, except chase, rip, box, pack, break, mystery, random, chance, and spot titles. Otherwise a named prize SHALL use watched sales, then a model. The model SHALL NOT be asked to answer zero, and non-positive answers SHALL be dropped.

#### Scenario: Envelope title
- **WHEN** a prize title is an envelope number
- **THEN** that title is not sent to the model for a name-only price

#### Scenario: Envelope only in the description
- **WHEN** a prize title is "Family Pack #7" and its description is "Envelope"
- **THEN** that prize is an envelope and is not priced from the title

#### Scenario: Numbered placeholder
- **WHEN** a prize title is "Item #12" or "Spot #3"
- **THEN** that prize is not priced from the title

### Requirement: Punctuation is not a different prize
Titles that match once punctuation and symbols are removed SHALL share one price. A decimal, a fraction (including an ordinal fraction such as `1/10th oz`, `1/4th oz`, or `1/2nd oz`), and a slash between words SHALL stay, so "1.51 grams", "1/10 oz", "1/10th oz", and "rip/ship" do not collapse into a different prize and fractional bullion prizes melt at their fractional ounce weight.

#### Scenario: Wheat cent copied with junk characters
- **WHEN** two spots are "random (.01) Wheat cent (us mint) poor.://" and "random (.01) Wheat cent (us .mint) poor"
- **THEN** both use one price

#### Scenario: Ordinal fractional gold eagle prize
- **WHEN** a wheel prize is titled "1/10th oz Gold Eagle" and gold spot is $4,130
- **THEN** its melt value is 0.1 oz ($413) rather than 1 oz ($4,130)

### Requirement: Break description lists the numbered hits
The break description SHALL be read with the prize list. When that description has no such list, or the list was cut off, the same lines in the seller's published show notes SHALL be read too. A line already named in a complete break description SHALL NOT be added again. Lines of the form "2x 2024 1oz silver" SHALL be priced and split across the numbered spots still on the wheel. A trailing "good", "fair", or "poor" SHALL NOT replace a grade such as PR70 or MS69. "Ase" SHALL be read as American Silver Eagle. "Clad" and "gilt" SHALL NOT be melted. A face value such as "(.01)" or ".50" SHALL NOT be read as a weight. "1/1000 gold" SHALL be read as one one-thousandth of an ounce. Whatnot keeps 1000 characters: a description that long, or one that ends mid-word, is incomplete, the coins it does not list count as zero, and the numbered hits SHALL be labeled a floor. A repeated list after that cutoff SHALL NOT be added again. A sticker whose number is N SHALL price "Item #N" or "Spot #N" from the camera, and SHALL NOT price an envelope.

#### Scenario: Description cut off
- **WHEN** the wheel has Item #1 through Item #90 and the description names fewer coins before it is cut off
- **THEN** each Item #N is worth the named coins divided by all 90, the unlisted coins count as zero, and the value is a floor

#### Scenario: Mix only in the show notes
- **WHEN** the break description is empty and the show notes list "298x 1964 90% silver dime"
- **THEN** those dimes are priced and split across the numbered spots

#### Scenario: Sticker matches Item #N
- **WHEN** the camera shows a note numbered 12 and the wheel lists Item #12
- **THEN** that item prices Item #12

#### Scenario: Sticker matches an envelope
- **WHEN** the camera shows a note numbered 2 and the wheel lists Envelope #2
- **THEN** that item stays in the envelope pool

### Requirement: Camera reads
A visible item SHALL be tied to a named instant-hit prize only when its label matches that prize. A number on the shelf SHALL NOT assign an item to an envelope, including when that number matches an envelope on the wheel. Unmatched items SHALL become the shared envelope pool. The pool SHALL keep its highest-priced item when the photo shows more items than envelopes left. Items that were not on camera SHALL stay unpriced.

#### Scenario: Number not on this wheel
- **WHEN** the model pairs an item with an envelope number that is not on this wheel
- **THEN** that pairing is discarded

#### Scenario: Shelf number matches an envelope
- **WHEN** a shelf label shows the same number as an envelope still on the wheel
- **THEN** that item stays in the pool and is not assigned to that envelope

#### Scenario: Empty later read
- **WHEN** a later camera read returns no items
- **THEN** the last board remains

#### Scenario: Shelf mixes floors and instant hits
- **WHEN** the photo shows a named instant hit beside other items and envelopes remain
- **THEN** the instant hit prices that spot and the other items stay in the envelope pool

#### Scenario: Extra items include the top item
- **WHEN** the photo shows more unmatched items than envelopes left, and one item is priced higher than the rest
- **THEN** that higher-priced item stays in the pool

### Requirement: Envelope average
When the unmatched items are no more than the original envelope count, each sealed envelope SHALL be worth their average. A missing or unpriced item SHALL count as zero and the average SHALL be labeled a floor. When more unmatched items remain than that count, the card SHALL keep showing the top item and SHALL label the envelope average incomplete.

#### Scenario: Priced pool
- **WHEN** the wheel has two envelopes and the unmatched pool is a $1000 item and a $20 item, both priced
- **THEN** each envelope is worth $510

#### Scenario: Shelf still larger than the wheel
- **WHEN** unmatched items outnumber the envelopes the wheel started with
- **THEN** the top item stays on the card and the envelope average is incomplete

### Requirement: Sealed jackpot share
Until a reveal, the top pool item's share of each envelope SHALL be its price divided by the original envelope count. That count SHALL be the remaining envelope spots plus the sold envelope spots. The wheel card SHALL show the top item, that share, and the envelope average. Selling a sealed envelope SHALL NOT raise the value of the envelopes still left.

#### Scenario: Most envelopes already sold
- **WHEN** the wheel started with 10 envelopes, 2 remain, none are opened, and the top item is $1000
- **THEN** each remaining envelope's jackpot share is $100

### Requirement: Incomplete envelope history
When the sold list is incomplete, the jackpot share SHALL be shown as incomplete. It SHALL NOT use the envelopes still left as the divisor.

#### Scenario: Joined after envelopes sold
- **WHEN** envelopes remain, the top item is priced, and the sold list is incomplete
- **THEN** the card does not divide the top item by the envelopes still left

### Requirement: Opened envelopes leave the pool
When a later camera read shows fewer pool items after an envelope spot is won, the missing items SHALL leave the pool, unless that read drops most of the previous board at once. The top item's share SHALL then be its price divided by the envelopes still sealed. An empty read SHALL keep the last board.

#### Scenario: Seller opens as they go
- **WHEN** an envelope is won and the next read no longer shows the previous top item, with one envelope still sealed
- **THEN** that item leaves the pool and the remaining envelope does not keep a share of it

#### Scenario: Read loses most of the board
- **WHEN** an envelope is won and the next camera read is missing most of the previous pool items
- **THEN** that read does not count as a reveal and the last board remains

### Requirement: Next spin mix
The next spin's expected value SHALL weight each remaining envelope at the envelope average and each remaining instant hit at its own price, divided by spots left. It SHALL rise when a cheaper instant hit leaves and the envelope average is higher. It SHALL NOT rise only because a sealed envelope was sold.

#### Scenario: Cheap spots still in
- **WHEN** 2 envelopes average $118 and 18 instant hits are priced at $8
- **THEN** the next spin is worth $19

#### Scenario: Cheap spots gone
- **WHEN** only those 2 envelopes remain
- **THEN** the next spin is worth $118

### Requirement: Talk is not a prize
A chat or host line that is not a listed prize SHALL NOT change wheel odds.

#### Scenario: Unlock talk
- **WHEN** chat says "Unlocked Second cousin" and the prize list is unchanged
- **THEN** the odds stay the same

### Requirement: Share worker and hidden tab
The share-worker tab SHALL NOT refetch breaks or request prize values. Envelope and named-prize camera reads SHALL be skipped while the document is hidden. Odds SHALL still render from the last break snapshot.

#### Scenario: Hidden document
- **WHEN** the show tab is hidden
- **THEN** no new envelope frame is read

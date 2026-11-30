# Proposal: Collapsible Sections in Assistant Block

## Problem
In the on-page Whatnot Assistant overlay and side panel, multiple data cards and panels (Current Lot / Bid Guard, Intel/Seller profiles, Shop deals & hits, Wheel Game odds & advantage play breakdown, and Appraisal cards) can occupy significant vertical screen space during fast-moving live shows. While the entire assistant block has a whole-card collapse toggle, users cannot independently collapse or expand individual sections they do not currently need (e.g., collapsing Shop or Seller intel to keep only the active Wheel odds or Current Lot visible, or collapsing bulky appraisal comps while retaining the max bid).

## Proposed Solution
1. **Per-Section Collapse Controls in Assistant Overlay:**
   - Add individual collapse/expand toggle buttons (`▾` / `▸`) to every major section:
     - `lot`: Current Lot / Bid Guard (collapses pusher, perOz, allIn to a compact single-line strip)
     - `seller`: Seller & Show Intel (collapses estate, electronics, runner, case pack rows)
     - `shop`: Shop Hits & Deals (collapses itemized steals/deals list to a compact summary)
     - `wheel`: Wheel Game (collapses multi-spin facts, Kelly stake, and warnings to compact verdict line)
     - `appraisal`: Appraisal Card (collapses reasons, facts grid, cautions, and checks to a compact max bid highlight)
2. **Persistent Preferences:**
   - Store `collapsedSections: Record<string, boolean>` in `OverlayPrefs` (`src/shared/storage.ts`) so user preferences persist across live auctions and page reloads.
3. **Smart Uncollapse on User Action:**
   - When a user actively triggers an appraisal (via "Appraise" or `Alt+Shift+V`), ensure the appraisal section auto-expands so results are immediately visible.
4. **Side Panel Card Accordion / Details:**
   - Ensure side panel sections support collapsible header states or detail toggles so users can minimize cards they aren't monitoring.

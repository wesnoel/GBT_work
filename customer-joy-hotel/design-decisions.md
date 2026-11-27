# Customer Joy: hotel quick wins. Design decisions

Status: draft for Product and Eng review. Source: Customer Joy Master Register, Hotel team tab (36 items). Concepts are based on register text only. The Slack threads have not been read yet.

## How items were triaged

Four buckets, scored on four questions: is it design or content only, does it need new data or backend work, is it web or native (native follows the app release train), and is the root cause confirmed.

| Bucket | Count | Meaning |
|---|---|---|
| Quick win: start now | 4 | Low risk, design-led, can start immediately |
| Quick win after one check | 4 | Small, but one question for Product or Eng must be answered first |
| Needs vetting | 15 | Needs a product decision, new design, or Eng triage |
| Not a design fix | 13 | Data, inventory, configuration, performance, already fixed, or not reproduced (SF-003) |

The full table is in `triage.html`.

## Decisions by concept

### SF-003 Mobile price truncation (on hold: not reproduced)
- **Finding:** the mobile web results for Chicago show prices stacked and untruncated, so the bug does not reproduce there. The register lists the touchpoint as Mobile app.
- **Hypothesis, unconfirmed:** it happens in the native app, or when the price carries a currency prefix such as "US$".
- **Concept, if it reproduces:** the price column never shrinks and the hotel name wraps to two lines. Price is the comparison point.
- **Follow-up:** someone captures it in the native app or with a non-USD currency. Without that, do not size it.
- **Side finding, not in the register:** on mobile web the Feedback tab covers the right edge of the price text on some cards.

### SF-046 Map refresh loading
- **Decision:** reuse the light filter-change spinner, add a thin progress bar on the map, dim the list. No modal.
- **Why:** the pattern already exists, so this removes inconsistency instead of adding a component.
- **Follow-up:** panning during a refresh cancels and restarts it. Confirm with Eng. Long refreshes (SF-230) may need a "still working" message.

### SF-181, SF-099 Map search discoverability
- **Decision:** a persistent "Search this area" pill after any move, plus a labeled "Search as I move the map" switch. A stale-results notice appears in the list.
- **Why:** the system should never show results for an area the map no longer shows without saying so.
- **Open:** the switch defaults to off to avoid surprise reloads. Product should confirm. SF-100 (markers missing on zoom) looks like a data-loading defect and is not solved here.

### SF-063 Brand filter
- **Decision:** a "Hotel brand" pill in the main filter bar. One search matches brand, parent group and loyalty program. Choosing a group selects its brands.
- **Why:** travelers think in terms of the group they earn points with, not the brand name.
- **Open:** label wording ("Hotel brand", "Hotel group", "Chain"). Whether brand data carries group and loyalty names.

### SF-016 Map type sizes
- **Decision:** six elements map to three tokens: 300 bold, 200 bold, 200 regular. Nothing below 12px.
- **Open:** the current sizes shown are illustrative until the real screenshot is added. Verify before sharing.

### SF-193 Rate order
- **Decision:** Option A reorders and tags. Option B only tags. The tag appears only when one rate is equal or better on price, cancellation and inclusions.
- **Why:** a tag that appears sometimes and is always correct is more trusted than one that always appears.
- **Open:** who owns rate ordering. Whether policy compliance should outrank price.

### SF-120, SF-123 Rate names
- **Decision:** normalized room name, fact chips, labeled rate with a tooltip (link plus info icon, no side sheet), raw supplier text behind a disclosure.
- **Why:** the raw string is useful to agents and support, so it is demoted, not removed.
- **Evidence:** a mobile web room list shows "AMEX GBT GHP VALUE RATE 1 King NSMK with Free wifi for members, free hot breakfast, mini fridge, microwave, AC" as a room title, which confirms the problem on a real screen.
- **Open:** what the supplier payload exposes. If it is raw text only, the fallback view applies. SF-168 (empty room details) is a data gap that no display change hides.

## Not wireframed, and why

- **Performance, data and inventory** (SF-230, SF-237, SF-290, VOC-002, 015, 020, 042, 044, 052): not design fixes. Routed to engineering or the data owner.
- **Roadmap features** (SF-054, 070, 122, 126, 140): new controls or features that need a product decision. SF-122 and SF-126 describe the same feature and should be merged before sizing.
- **Needs clarification** (SF-165, 168, 204): SF-165 may already be fixed. SF-204 has no repro.
- **Larger design themes** (VOC-019, 027, 039, 040, 050 and SF-098, 128, 133, 162): need design exploration beyond a quick win. The concepts above are the quick slices of VOC-019, 027 and 039.

## Evidence

The register links each item to a Slack thread. None of the current-experience views are captured screenshots. Each concept page has a slot for the real screenshot at `assets/<id>-current.png`.

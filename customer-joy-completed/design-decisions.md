# Customer Joy: completed items, design decisions

Prototype set for the Customer Joy hotel items on the CJ Completed page of the Hotel joy working file. Each page has a Before and After view.

## Decisions

1. **One page per item, grouped by surface on the hub.** 13 pages in six groups (PDP gallery, PDP booking area, PDP right rail, Search form, SRP, Change page). Items that share a surface reuse the same page chrome so before and after differences are easy to see.
2. **HOT-119 follows what shipped.** The Figma sketch proposed relabeling to "Bed preference: none requested". The ticket outcome removed the Bed type row because it is a legacy field that cannot be selected since the move to MPP. The prototype shows the row removed. The Figma HOT-119 frame is out of date.
3. **HOT-014 follows the Figma blocks, not the ticket title.** The ticket says the arrows are too large, while the Figma Before block has no arrows at all and the fifth thumbnail is cut off. The prototype shows no arrows in Before and small 28px arrows in After.
4. **HOT-016 keeps the stars.** Stars are the industry hotel rating. The review score gets a "Reviews:" label and wraps on longer text. A width slider on the page shows the wrap.
5. **HOT-016, HOT-103 and SF-099 show expected behavior, not shipped behavior.** The tickets are open and unassigned or just started. The hub and each page label them "In progress, expected behavior".
6. **HOT-103 extras are proposed.** The ticket gives "No hotels match". The sentence below it and the removable filter chips are proposed and need Content sign-off.
7. **SF-063 is awaiting localization.** Release is expected in January. The prototype uses the ticket wording ("Loyalty & brands") for Before, because the Figma SRP example shows the pill as "Loyalty".
8. **HOT-005 respects reduced motion.** A checkbox simulates the OS setting. With it on, the page jumps instantly and focus still moves to the heading.
9. **Tooltips and info triggers follow the house pattern.** Label first, circle-i icon to its right, hover or focus on either reveals the tooltip. Used in HOT-019.
10. **No photography.** Hotel photos are tokenized gradient placeholders with a simple skyline, so the layouts stay accurate without implying real imagery.

## Open questions

- HOT-004: confirm 8px against the spec. The Figma After block already looked even.
- HOT-054: wording "Copy link" is a draft for Content.
- HOT-055: Product to confirm the maximum of 9 travelers per room.
- HOT-019: engineering to confirm the exact bounds of the clickable element.
- SF-063: UX to decide whether the pill should also move earlier in the filter row.
- SF-099: root cause is not confirmed.

## Tokens and type

Colors resolve to Egencia tokens listed at the top of `styles.css`. Open Sans is the only typeface. Plain HTML, CSS and JS, no build step.

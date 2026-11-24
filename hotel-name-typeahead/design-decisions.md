# Hotel name typeahead: design decisions

## Problem
In the Hotel name filter, the "Search for “Hilton”" row sits at the bottom of the suggestion list. With 7 or 8 suggestions above it, the row is easy to miss and sometimes below the fold. People who want every Hilton property in the main list and map have to find it first.

## Decisions

**1. Search row goes first.**
The row that searches for exactly what was typed is the most general action, so it leads. Hotels below it are shortcuts to a single property. This also matches the pattern most search fields use (Google, Linear, Stripe).

**2. The search row is selected by default.**
Enter applies the whole term. Arrow Down moves into specific hotels. Before this change, Enter on a fresh query behaved differently depending on list length.

**3. The search row shows a count.**
"23 hotels" tells people the list is a sample and the row returns everything. It removes the need to guess.

**4. Hotel suggestions stay capped at 8, with a footer.**
"Showing 8 of 23 matching hotels" explains why the list is shorter than the count.

**5. Picking a hotel applies immediately.**
One property is a complete intent, so a second click on Apply adds no value. Apply remains for the typed term and for keyboard and assistive tech users who expect a commit button.

**6. Empty and no-result states.**
Empty: a hint with examples (or recents in concept 04). No result: the search row still shows, with "No matches", and a message suggests checking spelling or trying a brand. Apply is disabled.

**7. Sentence case, Open Sans, grayscale.**
Type uses the Egencia scale. Color is neutral tokens only for now.

## Concepts beyond the core change
- **02 Live preview.** Needs a count endpoint fast enough for per-keystroke updates. Could be debounced at 200 ms.
- **03 Brand aware.** Today a name search for "Hilton" misses Hampton Inn and Embassy Suites. Depends on brand data per property. Overlaps with the Loyalty and brands filter.
- **04 Multi select and recents.** Most useful for people comparing a few properties. Needs a decision on where recents live.

## Open questions
- Is 2 characters the right minimum before the search row appears?
- Should the main list update behind the popover in concept 02, or only after Apply?
- Does the brand-aware match replace or duplicate Loyalty and brands?
- Accessibility: confirm combobox pattern with the engineering team (aria-activedescendant, live region announcing the count).
- Loading state not drawn. If suggestions take longer than ~300 ms, keep the search row visible and show a skeleton for hotels only.

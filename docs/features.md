# Features

- Start with an existing fixture error: the synthetic NDA's permitted-disclosure clause is rated high in the reference and medium in the fixed review. Open that finding and its exact quotation, or move directly into exploration.
- Choose a contract and failure scenario. Each choice is re-scored by the bounded server API; the first view is a deterministic reference snapshot. A failed request keeps the previous result and offers a retry.
- Read a compact result summary first, then expand metric definitions and detailed scores.
- Work in a three-column desktop review sheet. On phones, use the finding, explanation and contract steps; transitions move keyboard focus to the selected panel.
- Findings are grouped and ordered by seriousness. Hidden exposure (a missed, under-rated or contradictory risk) ranks above any false alarm, and ties go to the higher-severity clause.
- See every quoted passage highlighted and numbered in the contract. The selected clause carries a margin rule and its reference anchor is underlined, so a missed risk shows where the review should have looked.
- Compare all four scenarios in a sensitivity matrix, list every clause, flag and quotation that differs between two scenarios, and reopen server runs from this session.
- Read the status of every finding in a clause by scenario grid. A cell opens its finding in its scenario and moves focus to the explanation.
- Share contract, scenario, selected comparison, tab, list, finding, exact quotation index, phone panel and language. Removed comparison quotations have their own `cquote` index. Reference-edition mismatches show a warning; they do not silently claim to restore an old result. Legacy findings/evidence links still work.
- Copy a link to one finding or quotation from its row in the list. The open selection stays as it is.
- The workspace header and the report page name the bundled reference edition: scoring edition, harness version and source commit. The label opens the provenance panel in the Method tab.
- Score your own review of one of the three contracts under **Your review**: paste JSON or open a file in the harness's [review-output format](https://github.com/sebastianfoerste/contract-review-eval-harness/blob/main/schemas/review-output.schema.json), up to 256 KiB, and choose the case. The browser validates it, names the places to correct if it does not fit, and shows the scores, findings and quotation checks. The review is not sent to a server, stored or put into the address, and a reload clears it. The result JSON can be downloaded.
- Use English or German controls, explanations and reports. Original English contracts, quotations, reference rationales, identifiers and raw JSON retain their original wording and are labeled accordingly.
- Download Markdown and JSON, or open `/report` for a readable print view with a browser **Print / Save as PDF** action. The app does not generate or confirm a saved PDF. The print route reconstructs the deterministic snapshot; export JSON or Markdown from the workspace to retain a session run's original timestamp and identifier. Historical print views are blocked when the reference edition differs.
- Light and dark themes follow the system and remain switchable when local storage fails. A versioned, vendored design package supplies the shared palette and licensed local Newsreader/Geist fonts. No font CDN is required.

The app calls no live model, accepts no contract uploads and stores no shared user history. Session runs are held in memory, capped at 30 and cleared on refresh. Reports must be downloaded for retention. The evaluation API accepts only allowlisted synthetic cases and scenarios, with a 1 KiB input limit.

## Screenshot

How the image in the [README](../README.md) was captured:

*Local screenshot: the production build served by `npm start` at `http://127.0.0.1:8787`, captured with Playwright in a 1440 × 900 viewport after **Inspect this finding**, scrolled down to the review sheet, so the page header and result summary above it are not shown (synthetic mutual NDA, original fixture scenario).*

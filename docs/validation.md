# Reference status and validation

## Reference status

This release scores reviews against the v1 reference answers from the Python repository. At the recorded harness commit, the exported evidence gate for the v2 candidate answers stands at `awaiting_returns`: independent returns, written adjudication and a verified freeze are still missing. This app cannot verify or publish a v2 benchmark until those artifacts are imported and checked in the Python harness. It issues no release certificate. The Python harness version remains 0.7.0rc1.

The interface reads the exported `referenceEvidence` gate directly. The gate describes the v2 candidate answers, not the v1 answers used for scoring, and the report and Method tab label the two separately. A missing denominator appears as N/A in the interface and report; JSON results retain the Python-compatible numeric values.

## Incorporating adjudicated evidence

1. Import all three original independent return files and the written adjudication records into the Python repository.
2. Validate the return hashes and source offsets, resolve every disagreement, and freeze the v2 gold sets through the repository's workflow.
3. Regenerate and verify the evidence-bound campaign and certificates there.
4. Extend this app's versioned input export and scoring parity coverage to the v2 scorer before displaying v2 validation status.

Never replace missing annotation evidence with generated answers or remove the Python release hold based on this web app.

An [independent challenge-set protocol](challenge-set-protocol.md) records the acceptance criteria for a future blinded evaluation. No unseen, independently adjudicated challenge set is claimed in this release.

## Validation limits

The 2026-10-10 local browser check covered guided entry, DE/EN switching, keyboard finding navigation, a 390 CSS-pixel phone view, exact own/comparison quotation restoration, theme cycling, server scenario selection, reference-edition warnings and EN/DE print views. Print CSS was inspected; no saved PDF or deployment is claimed. Core text and status color pairs were checked at 4.5:1 or better in both themes. This is not a full screen-reader, browser-matrix or WCAG conformance audit.

The 2026-12-22 local check in Chromium covered the link action with an allowed and a refused clipboard, grid cells at 1440 and 375 CSS pixels, a cell chosen while another result was loading, a failed request with its retry, and the edition label on both pages. The header was measured from 320 to 1000 CSS pixels in both languages. The new list actions and grid cells add no page scrolling outside their own scroll regions. The new text and background pairs measured 5.26:1 or better in both themes. These interactions have no automated test, because the repository has no browser test setup.

The 2026-12-25 local check in Chrome covered the **Your review** tab against the production build: invalid JSON, a wrong shape, an oversized file, a pasted and an opened review, a change of case, the result download, keyboard use, a tab change and a reload. The recorded requests contained no part of the opened review and used no method other than GET, and neither the address nor the browser storage contained it. At 375 CSS pixels in German and the dark theme the page did not scroll sideways. The new text and background pairs measured 5.35:1 or better in both themes. The script is not part of the repository.

Tests cover denied-storage theme behavior, locale-invariant score identities and URL allowlists. The HTTP gate checks the report route and the workspace page alongside the original scoring requests. See [implementation and acceptance notes](product-experience-acceptance.md) for the scope and remaining human acceptance work.

The optional WebMCP registration is feature-detected. Ordinary app functions use the visible controls and evaluation API independently of WebMCP.

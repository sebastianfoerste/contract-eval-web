# Product experience foundation: implementation and acceptance

Local implementation, 2026-10-10. No push, deployment, model call or independent legal acceptance is recorded here.

The separate `/candidates` replay viewer and `/candidates/experiment` bundle viewer that earlier versions of this note described were removed on 2026-10-13. The bundled replay held only hand-authored placeholder findings with empty amendments, and the experiment bundle's single attempt was that replay, so neither showed a review result.

## Implemented

- Guided entry uses the existing NDA permitted-disclosure finding and exact quotation. The compact summary precedes expandable scores and metric definitions.
- English and German cover the guided flow, workspace, scenarios, method, status/error states and reports. English evidence and canonical identifiers remain original and labeled. JSON retains the native schemas.
- Phone review separates the list, explanation and contract into three explicit steps. Panel changes move focus. Desktop keeps the established three-column sheet, arrow-key navigation, quotation highlights and reference anchors.
- URLs preserve case/scenario, comparison, exact own or comparison quotation index, clause, list, tab, language, phone step and source edition. Unknown inputs are allowlisted or safely defaulted. Links reconstruct current deterministic snapshots, not historical server run IDs or session histories.
- The theme uses its applied DOM state when storage is denied. The shared design package is vendored for independent builds; Newsreader/Geist assets are local with their upstream licenses.
- Markdown/JSON actions say that a download was requested. `/report` provides browser printing with A4 styles, visible save instructions and edition checks. It does not generate a binary PDF or confirm that the user saved one.

## Added on 2026-12-22

- Every finding and quotation row carries an action that copies a link to that entry. The link names only its own item, so the open selection is neither changed nor included. A refused clipboard falls back to a prompt with the address.
- The Compare tab shows the status of every finding in a clause by scenario grid. A cell opens its finding in its scenario and moves focus to the explanation at every width. A cell chosen while another result loads is queued and displayed last. After a failed request, focus moves to the message, and its retry completes the jump.
- The workspace header and the report page name the bundled reference edition and lead to the provenance panel. The printed report omits the label.
- A retry after a failed queued choice now repeats that choice. Before, it repeated the first choice of the queue.

The unit tests cover the links, the grid rows and the edition label, and the HTTP suite checks that the server renders them. Clicks, focus and the queue were checked in a scripted Chromium session. That script is not part of the repository.

## Added on 2026-12-25

- The **Your review** tab scores a review that the user pastes or opens as JSON against one of the three bundled cases, with the same TypeScript scorer. The text stays in the page's memory. It is not sent, stored or added to the address.
- The bundled fixtures and an opened review are validated through one definition of the review format, `lib/review-schema.ts`.
- Annotation and adjudication screens for a second annotator were not added. No independent return exists yet, and this app holds the v1 reference answers, which the annotation pack withholds from that annotator.

## Verification evidence

- `npm run check`: lint, TypeScript, unit/parity tests, production build and local Worker HTTP checks. The HTTP suite includes 12 scored scenarios, five invalid requests and content checks on six server-rendered pages.
- Unit coverage includes all 30 existing Python v1 parity vectors, locale identity invariance, exact URL restoration and range validation, English/German report preservation, missing denominators and theme cycles with denied storage.
- Chrome at 390 CSS pixels: finding to explanation to contract, focus placement, exact quotation highlight after reload and no document-level horizontal overflow. The comparison table intentionally has a labeled, keyboard-focusable horizontal scroll region.
- Chrome desktop: arrow navigation changed focus and selected finding together; scenario selection returned the expected server-scored result; DE/EN switches preserved selection. Own and removed comparison quotation links restored the exact passage. A changed harness edition visibly warned in the workspace and blocked the historical print report.
- EN/DE SaaS baseline reports were generated locally through Chromium, six A4 pages each. All 12 final page renders were inspected. Section grouping keeps quotation statuses with their text and findings intact; original evidence and complete hashes remain legible. Whitespace-normalized PDF text matches the displayed report. The local receipt is `outputs/acceptance/2026-10-10-pdf/receipt.json`. This verifies generated test files, not a user download or other browsers.
- Read-only WCAG contrast calculation: ink/muted/subtle against paper/surface/sunken; danger/warning/accent against their soft backgrounds; button text/accent; contract text/quotation highlight. All measured pairs exceeded 4.5:1 in both themes; the lowest was 5.10:1. This covers these pairs, not every possible state or a full accessibility audit.

## Remaining acceptance work

The planned lawyer/client-role usability sessions have not occurred. Screen-reader testing, a wider browser/device matrix, wider PDF/browser coverage and deployed smoke tests remain separate gates. The fixed examples do not establish general model quality or legal correctness. Independent annotations and any later live recording must enter through the harness workflow before the viewer can support new result claims.

The roadmap's editor, ownership handover and supervised public-document pilot are outside this repository's current implementation. The app continues to score only against bundled synthetic contracts and accepts no contract upload.

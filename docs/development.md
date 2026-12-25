# Development

Use Node 22.13 or later. [CONTRIBUTING.md](../CONTRIBUTING.md) has the ground rules for a change.

```bash
npm run install:ci
npm run dev
npm test
npm run test:types
npm run build
npm run check
```

`npm run build` writes a Cloudflare Worker to `dist/`, and `npm start` serves that build locally with Wrangler. This repository is the app's source, maintained separately from the Python harness. See [PROJECT_ARCHITECTURE.md](https://github.com/sebastianfoerste/contract-review-eval-harness/blob/main/docs/PROJECT_ARCHITECTURE.md) for architectural details.

The production scoring port is `lib/scoring.ts`. Regenerate inputs and expected parity scores from the harness:

```bash
npm run export:benchmark
# or with an explicit harness path:
python3 scripts/export-benchmark.py --repo /path/to/contract-review-eval-harness
```

`npm run check` also starts the built local Worker and runs the HTTP contract checks. To run the same checks against a server you started yourself, for example with `npm start`, or against a copy you host, pass its origin:

```bash
node tests/api-check.mjs http://127.0.0.1:8787
```

Every supported case and scenario is checked against Python `score_review` (30 parity vectors in `tests/scoring.test.mjs`). Additional tests cover edge cases, score presentation, alias-resolved risk findings, the finding grid, severity direction, the plain-language readout, clause coverage, comparison changes, contract rendering offsets, source offsets after characters outside the Basic Multilingual Plane, the evidence report, shareable URL parsing, links to single findings and quotations, the edition label and the reference gate. `tests/export.test.mjs` recomputes the export's integrity and source hashes and checks that its schema, scoring edition and release match this app, so a hand-edited `lib/benchmark.json` fails `npm test`. `tests/own-review.test.mjs` covers a review the user opens: parity with the Python scores, the format checks and their messages in both languages, and a check that neither the module nor its view uses a network, storage or history interface. The HTTP suite checks 12 supported case-scenario combinations, five invalid requests and the server-rendered content of six pages. These checks cover the bounded API inputs; they do not establish general equivalence for arbitrary documents or Unicode inputs.

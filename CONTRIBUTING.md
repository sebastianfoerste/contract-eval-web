# Contributing

This is the interactive explorer for the
[contract-review-eval-harness](https://github.com/sebastianfoerste/contract-review-eval-harness),
a personal, public-safe prototype. Issues, corrections and pull requests are welcome.

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Where a change belongs

| Change | Repository |
|---|---|
| Interface, wording, accessibility, reports, shareable links, the TypeScript port of the scorer | this one |
| Contracts, reference answers, severities, clause aliases, the scoring method, adapters, annotations | the [harness](https://github.com/sebastianfoerste/contract-review-eval-harness/blob/main/CONTRIBUTING.md) |

The Python harness is the source of truth. This app displays its export and never edits it.

## Ground rules

1. **Synthetic data only.** Never add real client data, privileged material, negotiation
   history or personal data. This applies to code, tests, fixtures, screenshots, issues
   and pull requests. Use labels such as "Annotator A" or "Sample X" instead of names.
2. **No live model, no document upload.** The server scores only the bundled cases. A
   review opened under **Your review** is scored in the browser and must not be sent,
   stored or put into the address.
3. **Never edit generated data by hand.** `lib/benchmark.json` and
   `tests/python-parity.json` come from the harness through `npm run export:benchmark`.
   `tests/grounding-vectors.json` is byte-identical to the harness's copy; change both
   together.
4. **Keep scoring parity.** A change to `lib/scoring.ts` must pass every Python parity
   vector. A different scoring method starts in the harness.
5. **Fix the code, not the check.** Do not weaken, skip or delete a test to make it pass.
6. **Not legal advice.** Keep the framing as a review and evaluation artifact.

## Set up and check

You need Node 22.13 or later.

```bash
npm run install:ci   # the locked dependencies
npm run dev          # http://localhost:5173
npm run check        # the checks CI runs
```

`npm run check` must pass before a pull request. It stops at the first failure and runs
the same checks as CI, in the same order:

| Step | Command |
|---|---|
| Lint | `npm run lint` |
| Type check | `npm run test:types` |
| Unit and parity tests | `npm test` |
| Production build of the Worker | `npm run build` |
| HTTP checks against the built Worker | `npm run test:api:local` |

The last step needs the build before it. Neither these commands nor CI deploy anything.

With the harness checked out next to this repository, `make web-check` in the harness
confirms that the bundled export still matches its source.
[Development](docs/development.md) describes the tests and the export in more detail.

## Interface changes

- Provide every new text in English and German. Original English evidence, quotations and
  identifiers stay untranslated.
- Use the colours defined in `app/globals.css`. Red marks hidden exposure and amber marks
  false alarms. New text needs a contrast of at least 4.5:1 in both themes.
- There is no browser test setup. Say in the pull request what you checked by hand: the
  browser, the widths, both themes, both languages and the keyboard.

## Reporting an issue

Name the contract, the scenario, the language and the browser, and say what you expected
and what happened. A copied link restores the view, but not a review you opened yourself;
describe that in words or with a synthetic example. Corrections to a reference answer
belong in the harness.

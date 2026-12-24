# Contract Review Evidence Lab — Interactive Web Explorer

A browser evaluation workspace for the synthetic NDA, SaaS and DPA cases in Sebastian Förste's [contract-review-eval-harness](https://github.com/sebastianfoerste/contract-review-eval-harness).

This application is the interactive explorer for the Contract Review Evaluation project. The authoritative Python engine owns evaluation methodology, reference answers, scoring and release evidence. The web app makes fixed results, failure scenarios and source quotations inspectable. It uses Next.js App Router conventions through vinext on Vite and runs as a Cloudflare Worker.

![Review sheet for the synthetic mutual NDA: the findings list, the selected "Permitted disclosure" finding and the highlighted source contract](docs/screenshot-review-sheet.png)

*Local screenshot of the synthetic mutual NDA ([capture details](docs/features.md#screenshot)).*

## Run it locally

The app needs Node 22.13 or later:

```bash
npm run install:ci
npm run dev
```

Then open `http://localhost:5173`. To serve the production build instead, run `npm run build` and then `npm start`, which serves it at `http://127.0.0.1:8787`.

## Status

This release scores reviews against the v1 reference answers. The evidence gate for the v2 candidate answers stands at `awaiting_returns`, and no v2 benchmark is claimed. The app calls no live model, accepts no contract uploads and stores no shared user history.

## Deployment

Nothing is deployed from this repository, and it offers no hosted demo. You can [host your own copy](docs/deployment.md) as a Cloudflare Worker.

## Documentation

- [Features](docs/features.md)
- [Development, tests and benchmark export](docs/development.md)
- [Deployment](docs/deployment.md)
- [Reference status and validation limits](docs/validation.md)
- [Implementation and acceptance notes](docs/product-experience-acceptance.md)
- [Independent challenge-set protocol](docs/challenge-set-protocol.md)

## License

MIT. Python-derived scoring and synthetic reference inputs copyright 2026 Sebastian Förste. See LICENSE.

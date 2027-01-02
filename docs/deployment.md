# Deployment

Nothing is deployed from this repository, and it offers no hosted demo. Run the app locally as described under [Development](development.md). GitHub Actions runs lint, types, tests, the build and the local Worker API check on every pull request and on every push to `main`; it publishes nothing. `.node-version` names the Node major that CI uses.

The build is a Cloudflare Worker named `contract-eval-web` that uses no database, storage bucket or secret. To host your own copy in your Cloudflare account, sign in once with `npx wrangler login`, then run:

```bash
npm run build
npx wrangler deploy
```

`npm run build` writes the Worker and its configuration to `dist/`, and `.wrangler/deploy/config.json` points `wrangler deploy` there. `wrangler deploy` also uploads the source maps of the server code to your Cloudflare account; the Worker does not serve them.

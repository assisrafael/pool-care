# pool-care
Pool water dosing calculator (PWA), in Portuguese and English

**Open the app:** https://assisrafael.github.io/pool-care/

Every change to `main` is published there automatically once its checks pass. Pull requests are not published.

## Development

Needs Node.js 22.12+, 24 or 26+, and the pnpm version named in `packageManager` in `package.json`.

```sh
pnpm install
pnpm dev        # run locally at http://localhost:5173/pool-care/
pnpm check      # formatting, code style, types, tests and build (what CI runs)
pnpm format     # fix formatting
pnpm build      # static files in dist/
pnpm preview    # serve the built files at http://localhost:4173/pool-care/
```

Everything runs in the browser: there is no server, account or analytics.

## Publishing

The `CI` workflow publishes `dist/` to GitHub Pages. This needs one setting in the GitHub repository: under **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.

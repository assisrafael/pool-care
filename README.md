# pool-care
Pool water dosing calculator (PWA), in Portuguese and English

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

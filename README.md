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

Everything runs in the browser: there is no server, account or analytics. The saved pool and the
chosen products stay on the device; test readings and dose plans are not saved.

## Theme

Settings → Theme offers Auto (the default, which follows the phone's light or dark setting), Light
and Dark. The choice is remembered on the device. A small script in `index.html` applies it before
the first paint, so it repeats the saved key and header colours of `src/theme.tsx`. The installed
app's launch splash stays light.

## Install and offline use

The built app can be added to a phone's home screen and, after one opening online, works with no
connection. A newly published version is downloaded when the app is opened or brought back to the
front online. The home screen then says "New version available", with a "Reload" button that shows
it; without the button, it shows on the next opening. The app never reloads by itself. Saved data is
kept.

Settings → About shows the date and short commit the app was built from, to compare with the latest
commit on `main`. A build without the Git history shows the version as unknown.

The offline copy is made by `src/sw.js`, which `pnpm build` turns into `dist/sw.js` with the list of
built files. It is not used by `pnpm dev`; to try it, run `pnpm build` and `pnpm preview`.

## Publishing

The `CI` workflow publishes `dist/` to GitHub Pages. This needs one setting in the GitHub repository: under **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.

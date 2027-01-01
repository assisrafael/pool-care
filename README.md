# pool-care
Pool water dosing calculator (PWA), in Portuguese and English

**Open the app:** https://assisrafael.github.io/pool-care/

Every change to `main` is published there automatically once its checks pass. Pull requests are not published.

## Reference documents

- [Dosing rules](docs/DOSING.md): targets, formulas, order of correction and safety warnings.
- [Product database](docs/PRODUCTS.md): real products sold in Brazil, with the makers' figures
  (chlorine and water correction products so far).

A bar at the bottom of the screen has three tabs: Home, History and Products. The gear in the header
of Home opens Settings.

With two or more pools, the app opens on Home, which lists them all (see [Pools](#pools)); tapping one
opens its page. With one pool, the app opens on that pool's page, with the tabs and the gear.

A pool's page shows, from the top, with the pool's name and a pencil (which edits its name, size and
test interval) in the header:

1. Its volume in m³, shape, litres and test interval.
2. The treatment in progress, when there is one: a card with its next step, what to add, the time to
   test again while waiting, and "Continue treatment", which opens the plan. Otherwise, when the pool
   is to be tested (see [When to test](#when-to-test)).
3. "Routine chlorine" (water already in range: the dose to keep it that way), "Green water?" (water
   turned green: step-by-step recovery) and "Pool history", which shows the date and outcome of the
   last test ("Nothing to add" or "Correction needed"; only the date for a test saved by an earlier
   version with nothing marked as added). With several pools, or when the pool has a product list of
   its own, "Pool products" too.
4. At the bottom, "Test the water" (the main button, or a secondary one during a treatment) and
   "Visited today, no test".

With several pools the page has a back arrow and no tabs. With one, it also has "Add pool" at the
bottom. The new version notice and the install banner, when they show, come first on the first
screen: the pool's page with one pool, Home with several.

The app offers these real products, next to the generic types: add the ones you own in the
Products tab, and remove the ones you no longer have (with "Undo" if it was a mistake). "Add product"
asks what it is for, then the brand, then the product; tapping a purpose with nothing added starts
at the brand. "Other brand" offers the generic types. That screen
shows only yours, and marks the one in use where a purpose has more than one. The list is shared by
all pools, unless a pool has [its own](#pools). The dose plan names
the one each step uses and, when more than one of yours fits the step, lets you switch. Their data is listed in the [product database](docs/PRODUCTS.md).

A plan with nothing to do says so and then shows the routine dose of the chlorine in use, as its
label gives it: the amount or tablet count for the saved pool, and how often. A chlorine with no
published dose says there is none, and one that must not be added now says why.

A pool page's "Routine chlorine" shows the same dose at any time, without testing the water:
for that pool and the chlorine in use. With no reading to go by, it says the dose is for water
that is already in range, to be tested regularly.

Under the dose, on either screen, "I added it" records it in the history. The amount (grams,
millilitres or tablets) starts at the suggested one and can be changed first. After a test, it goes
with that test's entry. From "Routine chlorine" it is an entry of its own, which is not a test: the
last test and the next test date stay as they were. There is no button when there is no dose to add.

### Pools

With two or more pools, Home lists them in three groups, each pool a card with its name and one status
line: "Treatment in progress" (in name order; the time to test again while waiting, or else the next
step), "To test" (most overdue first, never tested ahead of all) and "Up to date" (soonest first),
with ties in name order (see [When to test](#when-to-test)). With more than 6 pools, a search field
filters them by name, ignoring capitals and accents. "Add pool" stays above the tabs.

Tapping a card opens the pool's page: the water test, the plan, routine chlorine, green water and its
history are all for that pool. The back arrow, and the phone's back, return to Home. Closing a test or
a plan returns to the pool's page; "Go to home" goes to Home. With more than one pool, each of those
screens names the pool in its header, cutting a long name short on screen. Settings and the safety
warnings name no pool.

"Add pool" asks for a name and the size and shape, then opens the new pool's page; leaving without
saving adds nothing. The pool described on first use may be left without a name, and is then
"My pool"; an added pool needs one.

The Products tab shows "Your products", one list shared by all pools. A pool's "Pool products" shows
the list that pool uses and can give it its own: a copy of the shared one, with the same products in
use, whose changes affect only that pool. "Use the shared list" asks first, then discards the pool's
own list. The plan, its product switch, routine chlorine and the green water guide use the list of
their pool; a plan already in progress keeps its products until one is switched. A pool with its own
list keeps it, and can still go back, when it is the only pool left.

"Remove pool", on the screen that edits one, asks first, then removes the pool with its history,
treatment in progress, green water picks and own product list, and shows Home. There is no undo. The
only pool cannot be removed. The shared product list, language and theme are not touched.

### When to test

Each pool has a test interval in days, 7 unless changed on the screen that edits the pool (1 to
365). A pool is due once that many calendar days have passed since its last test in the history or
its last visit without one, whichever is later, and when it has neither. It then shows "Test due
today" or how many days late it is; before that, how many days to the next test. A treatment in
progress shows instead of either.

"Visited today, no test", on the pool's page, starts the count again. It adds nothing to the history, and the
date of the last test stays as it was. It is not offered during a treatment, or when the pool was
already tested or visited today. The app sends no notifications.

### Keeping a treatment

A plan with something to do is kept on the device as soon as it is shown. The pool's page shows
"Treatment in progress" with its next step, and "Continue treatment" opens the plan with the same
amounts.
"Test the water" from there asks before it starts over with a new treatment.

### Marking steps done

"Done" on the next step records it with the suggested amount and the time. The recorded amount can
be changed, or typed for a step that had none, and the last step marked can be undone. A done step
shows the clock time to test again, which the pool's page and Home also show while waiting. Its product can
no longer be switched.

### Retesting

"Retest", on the plan, opens the reading screens, also before the wait is
over. Nothing is pre-filled from the previous test, except that "I have just added a part of the
reducer" starts ticked, where it is asked, when the last step done was such a part. The new plan
replaces the steps still to do, in the same treatment: the steps done stay listed, but can no longer
be undone and show no time to test again. Leaving the readings before the new plan changes nothing.

### Ending a treatment

A treatment ends from the plan itself ("End treatment", which asks first), when a retest or a new
test finds nothing to do (the plan then shows the routine chlorine dose), or when the plan of a new
test replaces it.

### History

History, a tab at the bottom of the screen, lists, newest first, every test of every pool, each naming
its pool when there are several, with a filter by pool ("Pool history", on a pool's page, lists only
that pool's). It holds every test that reached the plan screen (date, time and
readings, with "not measured" for those skipped or left out) and the products marked as added after
it, with their amounts, and each routine dose recorded without a test. Changing a reading and returning to the plan updates the same test. Changing
or undoing a done step updates it, and ending or replacing a treatment keeps it. Replacing water and
waiting are not listed as additions. Each entry can be deleted, with "Undo" for the last one deleted;
the treatment in progress is not changed.

Brand and product names are used only to identify the products; the app is not affiliated with
the makers.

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

Everything runs in the browser: there is no server, account or analytics. The saved pool, the
chosen products, the treatment in progress (its plan, the steps done and the readings behind it) and the
history stay on the device; readings entered before a plan is shown are not saved.

The app can keep several pools, each with its own size and shape, history, treatment and green water
picks; the language and theme are shared, and so is the product list unless a pool has its own (see
[Pools](#pools)).

## Backup and restore

Settings → Backup keeps a copy of the data, to bring back on the same phone or another one.

"Save a copy" saves a file named `pool-care-<date>.json` with the phone's downloads. It holds every
pool (with its test interval, last visit, history, treatment in progress, green water guide picks and own product list), which
one is chosen, the shared product list, language and theme. It is not encrypted, and the app sends it nowhere: to move to another phone,
take the file there yourself.

"Restore a copy" asks for a file and then for confirmation. It replaces all of the data above, with
no merging: what the file does not have, such as a treatment, is cleared. The app then opens again on
the home screen with the restored data. A file that is damaged, is not from this app or is of a
version the app does not know is refused with a message, and nothing changes. A copy saved
before the app could keep several pools is restored as a single pool. Dismissing the
"Install the app" banner belongs to the device and is not in the file.

## Theme

Settings → Theme offers Auto (the default, which follows the phone's light or dark setting), Light
and Dark. The choice is remembered on the device. A small script in `index.html` applies it before
the first paint, so it repeats the saved key and header colours of `src/theme.tsx`. The installed
app's launch splash is the header teal in both themes: it comes from the manifest, which is read
before the app runs.

## Install and offline use

The built app can be added to a phone's home screen and, after one opening online, works with no
connection. A newly published version is downloaded when the app is opened or brought back to the
front online. The home screen then says "New version available", with a reload icon button that
shows it; without the button, it shows on the next opening. The app never reloads by itself. Saved
data is kept.

In a browser, the home screen invites installing the app with an "Install the app" banner. Where the
browser can install from a button (such as Chrome on Android and on a computer), "Install" opens its
dialog; on iPhone and iPad the banner says "Share, then Add to Home Screen"; other browsers show no
banner. Dismissing it is remembered on the device. It never shows in the installed app, and it gives
way to the new version notice.

Settings → About shows the date and short commit the app was built from, to compare with the latest
commit on `main`. A build without the Git history shows the version as unknown.

The offline copy is made by `src/sw.js`, which `pnpm build` turns into `dist/sw.js` with the list of
built files. It is not used by `pnpm dev`; to try it, run `pnpm build` and `pnpm preview`.

## Publishing

The `CI` workflow publishes `dist/` to GitHub Pages. This needs one setting in the GitHub repository: under **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.

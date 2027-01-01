# Dosing rules: targets, products, doses, order, shock and safety

This is the reference the calculator is checked against. It covers home pools.

- **Sources:** `[S1]`, `[S2]`, … point to [Sources](#sources), all opened on 2026-12-29, except `[S37]` to `[S45]`, opened on 2026-12-30. A `PROD-` ID points to an entry of the [product database](PRODUCTS.md), which names the sources of its label figures.
- **Author choice:** a decision made for this calculator, not taken from a source.
- **Estimate:** a figure worked out by the author that no source states.
- **Stable IDs:** `T-` targets, `VOL-` volume formulas, `P-` products and their dose formulas, `R-` rules, `SAFE-` safety warnings, `EX-` complete examples. Code and tests refer to these; do not renumber them.
- **All doses are estimates.** The product label prevails over this document (`R-6`), and the water must be tested again after each step (`R-3`).
- The owner does not sign off these rules. They have not been reviewed by a pool chemist.

## Units

| Symbol | Meaning |
| --- | --- |
| ppm | mg per litre, the same as g per m³ (1 m³ = 1,000 L `[S1]`) |
| `V` | pool volume in m³ |
| `Δ` | change wanted in ppm: the gap between the reading and the aim, always positive |
| g, mL | amount of product as bought |

## Targets

The calculator corrects a value only when it is outside the range, and then doses towards the aim (`R-1`, author choice).

| ID | Value | Required | Range | Aim | Source of the range |
| --- | --- | --- | --- | --- | --- |
| `T-FC` | Free chlorine (cloro livre) | yes | 1–3 ppm | 2 ppm (author choice) | `[S1]` `[S2]` |
| `T-PH` | pH | yes | 7.2–7.6 | 7.5 (author choice, the value the dose tables `[S6]` `[S9]` raise or lower to) | `[S1]` |
| `T-TA` | Total alkalinity (alcalinidade total) | no (`R-14`) | 80–120 ppm | 100 ppm (author choice) | `[S1]` `[S2]` `[S3]` |
| `T-CYA` | Cyanuric acid (ácido cianúrico) | no | 30–50 ppm, never above 100 ppm | 40 ppm (author choice) | `[S4]` |
| `T-CH` | Calcium hardness (dureza cálcica) | no | 200–400 ppm | 250 ppm (author choice) | `[S5]` `[S7]` |

Sources disagree, and the range chosen is an author choice:

- **pH:** 7.2–7.6 `[S1]`, 7.2–7.8 with an ideal of 7.4–7.6 `[S5]`, 7.0–7.4 `[S2]`, 7.4–7.6 `[S7]`.
- **Free chlorine:** one maker asks for 2–4 ppm when stabilised chlorine is used `[S8]`. The aim of 2 ppm fits both ranges.
- **Calcium hardness:** another maker gives 100–250 ppm `[S10]`. A trade body accepts 150–1,000 ppm, with 200–400 ppm as ideal `[S5]`.
- **Total alkalinity:** the trade body accepts 60–180 ppm and, depending on the chlorine used, narrows the ideal to 80–100 or 100–120 ppm `[S3]`.

Local rules for public and shared pools differ and are outside this document.

### Too low and too high

| Value | Too low | Too high |
| --- | --- | --- |
| Free chlorine | Add chlorine: `P-CAH`, `P-DIC`, `P-LIQ` (or `P-TRI` for upkeep). With calcium hardness above 400 ppm and no drain step, not `P-CAH` (`R-16`). | No product in this list lowers it. Stop adding chlorine, keep the filter running and test again after 6 hours or the next day. Do not swim until it is back in range `[S11]`. The one exception is a plan with a shock step, whose chlorine is for the shock (`R-15`). |
| pH | Add `P-BAR` or `P-PHUL`. | Add `P-PHDD`, `P-PHDL` or `P-PHDX`. |
| Total alkalinity | Add `P-BIC`. | With pH 7.2 or higher, add acid in parts: `P-PHDD`, `P-PHDL` or `P-PHDX` `[S1]`. With pH below 7.2, add no acid and raise pH first (`R-8`, author choice). |
| Cyanuric acid | Outdoor pool using chlorine without stabiliser: add `P-CYA`. It slows the loss of chlorine to sunlight `[S12]`. | No product lowers it. Stop using stabilised chlorine (`P-DIC`, `P-TRI`) `[S4]`. Above 100 ppm, drain part of the water and refill (`R-DRAIN`) `[S4]` `[S12]`. From 50 to 100 ppm, do not drain (author choice). |
| Calcium hardness | Add `P-CAL`. | No product lowers it. Drain part of the water and refill (`R-DRAIN`) `[S4]` `[S13]`, and prefer chlorine without calcium (`P-LIQ`, `P-DIC`, `P-TRI`) `[S4]`. A plan with no drain step never doses `P-CAH` (`R-16`). Keeping pH and alkalinity towards the low end of their ranges offsets the scaling risk `[S4]`. |

Never drain the whole pool: it can crack it or move it and its tiles `[S1]`.

## Rules for applying doses

- `R-2` **Order:** correct total alkalinity first, then pH `[S3]` `[S14]`, then chlorine `[S3]`. The exception is pH below 7.2, which comes before alkalinity (`R-8`, author choice). Calcium hardness and cyanuric acid after those (author choice). The full order, with the reasons and the drain exception, is in `R-9`.
- `R-3` **One correction at a time:** add the dose with the filter running, wait, test again, repeat if needed `[S14]` `[S15]`. Waiting time is on the product label; 6 hours is typical for alkalinity and pH powders `[S16]` `[S30]`.
- `R-4` **Acid for alkalinity and pH together:** when both are high, dose for alkalinity only, then test pH again (author choice, following `[S14]`). Never add both doses at once.
- `R-5` **Never mix products** with each other, in a bucket or in a feeder. Chlorine products in particular can react violently `[S1]` `[S17]`.
- `R-6` **The label wins** when the product in hand has a strength or dose different from the one here (author choice).
- `R-7` **Rounding:** grams and millilitres to the nearest whole number; tablets up to the next whole tablet (author choice).
- `R-8` **No acid while pH is below 7.2**, however high the alkalinity is (author choice). Water that low irritates eyes and skin and corrodes equipment `[S1]`, and acid lowers pH further `[S3]`. When alkalinity is above 120 ppm:
  - **pH below 7.2 at the reading:** raise pH first with `P-BAR` or `P-PHUL` and do not swim until it is back in range. This raises alkalinity further; accept that and test both again (author choice).
  - **pH 7.2 or higher:** add acid in parts, each lowering alkalinity by no more than 10 ppm, and test pH and alkalinity after each part. Add the next part only if pH is still 7.2 or higher (author choice).
  - **pH below 7.2 after a part:** stop the acid, keep the filter running, do not swim and test again the next day. With high alkalinity, pH tends to drift back up `[S3]`. If it is still below 7.2, raise it as above (author choice).

## Pool volume

Lengths in metres, result in m³. Multiply by 1,000 for litres `[S1]`.

Average depth: `d = (shallow + deep) / 2` `[S1]`. It assumes the floor slopes evenly (estimate); a pool with a large flat shallow area holds a different volume.

| ID | Shape | Formula |
| --- | --- | --- |
| `VOL-RECT` | Rectangle | `V = length × width × d` `[S1]` |
| `VOL-ROUND` | Round | `V = diameter × diameter × d × 0.785` `[S1]` |
| `VOL-OVAL` | Oval | `V = length × width × d × 0.785` `[S1]` |

`d` is the depth of **water**, not the height of the wall (author choice).

Worked examples:

| ID | Inputs | Steps | Result |
| --- | --- | --- | --- |
| `VOL-RECT` | length 8, width 4, shallow 1.0, deep 1.8 | d = (1.0 + 1.8) / 2 = 1.4; 8 × 4 × 1.4 | 44.8 m³ |
| `VOL-ROUND` | diameter 4, shallow 1.0, deep 1.2 | d = 1.1; 4 × 4 × 1.1 × 0.785 | 13.816 m³ |
| `VOL-OVAL` | length 6, width 3, shallow 1.0, deep 1.4 | d = 1.2; 6 × 3 × 1.2 × 0.785 | 16.956 m³ |

## Products

These are the generic types, the default. Their strengths are typical ones; a real product chosen from the database is dosed by `R-19` to `R-23`. Brands differ, and some granulated chlorine sold as "cloro" is only about 40% `[S18]`, so the shopper should check the label (`R-6`). Clarifier, own products and custom strengths are out of scope. Algaecide and flocculant are not in this table and are never in the dose plan: their label doses appear in the green water guide only (`R-17`, `R-18`).

| ID | Name on the label (Portuguese) | What it is | Typical strength | Raises | Lowers |
| --- | --- | --- | --- | --- | --- |
| `P-CAH` | Cloro granulado; hipoclorito de cálcio; cloro concentrado tradicional | Calcium hypochlorite | 65% available chlorine `[S1]` `[S11]` `[S19]` | free chlorine | |
| `P-DIC` | Cloro granulado estabilizado; dicloro | Sodium dichloroisocyanurate | 56% available chlorine `[S8]` (another source: 60–63% `[S1]`) | free chlorine | |
| `P-TRI` | Pastilha / tablete de cloro; tricloro | Trichloroisocyanuric acid | 90% available chlorine `[S17]` `[S20]` | free chlorine | |
| `P-LIQ` | Cloro líquido; hipoclorito de sódio | Sodium hypochlorite solution | 12% available chlorine (sources: 12–13% `[S1]`) | free chlorine | |
| `P-BAR` | Barrilha; elevador de pH (pó); pH+ Mais | Sodium carbonate | 90–100% `[S21]` | pH (and alkalinity) | |
| `P-PHUL` | Elevador de pH líquido; pH+ Mais líquido | Sodium hydroxide solution | 10–20% `[S22]` | pH | |
| `P-PHDD` | Redutor de pH e alcalinidade (pó / granulado) | Sodium bisulfate | at least 50% `[S23]`; a 94% grade is also cited `[S3]` | | pH, alkalinity |
| `P-PHDL` | pH− Menos líquido; redutor de pH | Liquid acid | not published `[S24]` | | pH, alkalinity |
| `P-PHDX` | Redutor de alcalinidade e pH extra forte | Hydrochloric acid solution | 20–25% `[S25]` | | pH, alkalinity |
| `P-BIC` | Elevador de alcalinidade; bicarbonato de sódio | Sodium bicarbonate | 100% (the grade the dose in `[S3]` assumes) | alkalinity | |
| `P-CAL` | Elevador de dureza cálcica | Calcium chloride | about 74% (estimate, see `P-CAL` below) | calcium hardness | |
| `P-CYA` | Estabilizante de cloro; ácido cianúrico | Cyanuric acid | 99–100% `[S26]` | cyanuric acid | |

**Name trap:** Genco sells an alkalinity raiser as "pH CERTO, estabilizante de pH" `[S27]`. It is not the chlorine stabiliser `P-CYA`.

### Side effects on other values

| Product | Side effect |
| --- | --- |
| `P-CAH` | Adds calcium hardness, up to about 0.8 ppm per 1 ppm of chlorine `[S4]`. Tends to raise pH `[S3]`. |
| `P-DIC` | Adds 0.9 ppm cyanuric acid per 1 ppm of chlorine `[S4]`. Tends to lower pH `[S3]` and uses up alkalinity `[S27]`. |
| `P-TRI` | Adds 0.6 ppm cyanuric acid per 1 ppm of chlorine `[S4]` `[S12]`. Lowers pH and alkalinity over time `[S12]`. |
| `P-LIQ` | Tends to raise pH `[S3]`. |
| `P-BAR` | Raises alkalinity: about 0.94 ppm per g/m³ of pure product (estimate: 100.09 ÷ 105.99, molar masses `[S28]`). |
| `P-PHUL` | Raises alkalinity somewhat (estimate: it is a strong base). |
| `P-PHDD`, `P-PHDL`, `P-PHDX` | Lower pH and alkalinity together `[S3]` `[S14]` `[S24]`. |
| `P-BIC` | Can move pH; test it the next day `[S27]`. |
| `P-CAL` | Test pH the next day `[S13]`. |
| `P-CYA` | Counts towards the total alkalinity reading, roughly one third of its ppm `[S3]`. |

## Dose formulas

All worked examples use the rectangular pool above, `V = 44.8` m³.

### Chlorine

1 ppm of free chlorine is 1 g of available chlorine per m³, so the mass of product is `Δ × V / strength`. This is arithmetic from the definition of ppm (estimate). It ignores chlorine used up by dirt and sunlight during application.

| ID | Formula | Example: free chlorine 0.5 → 2 ppm (Δ = 1.5) | Result |
| --- | --- | --- | --- |
| `P-CAH` | `g = Δ × V / 0.65` | 1.5 × 44.8 / 0.65 | 103 g |
| `P-DIC` | `g = Δ × V / 0.56` | 1.5 × 44.8 / 0.56 | 120 g |
| `P-TRI` | `g = Δ × V / 0.90` | 1.5 × 44.8 / 0.90 | 75 g |
| `P-LIQ` | `mL = Δ × V / (0.12 × 1.15)` | 1.5 × 44.8 / 0.138 | 487 mL |

- `P-LIQ` density of 1.15 g/mL is derived from "23 g (20 mL)" in `[S1]`. That table gives 20 mL per m³ for 3 ppm; this formula gives 21.7 mL (at 12% instead of 13%).
- The same table gives 4 g of calcium hypochlorite and 4.3 g of dichlor for 3 ppm `[S1]`, which is less than the arithmetic above (4.6 g and 5.4 g). The formulas are kept (author choice).
- `P-TRI` tablets dissolve slowly and are for upkeep, not for a quick correction `[S20]`. Upkeep: `tablets = V / 30`, rounded up, one 200 g tablet per 30 m³, lasting 7–10 days, in a floating or automatic feeder `[S20]`. Example: 44.8 / 30 = 1.49, so **2 tablets**. Do not put tablets straight in the pool (author choice).

### Raising pH

Use only when pH is below 7.2. The doses come from label tables that aim at pH 7.5.

**`P-BAR`** `g = rate × V`, with `rate` in g/m³ from `[S6]`:

| Current pH | TA 80 ppm | TA 120 ppm |
| --- | --- | --- |
| 6.4 | 46 | 74 |
| 6.6 | 38 | 61 |
| 6.8 | 30 | 48 |
| 7.0 | 21 | 34 |
| 7.2 | 13 | 21 |

Between rows and between the two alkalinity columns, interpolate in a straight line. Below 80 ppm use the 80 column, above 120 ppm the 120 column, below pH 6.4 the 6.4 row (all author choices). Another maker gives much less, 5 g/m³ for pH 6.8–7.0 and 10 g/m³ below 6.8, aiming at 7.0–7.4 `[S16]`.

Example: pH 7.0, TA 100 → rate = (21 + 34) / 2 = 27.5; 27.5 × 44.8 = **1,232 g**. Alkalinity rises by about 27.5 × 0.944 = 26 ppm (estimate).

**`P-PHUL`** `mL = rate × V`, from `[S29]`:

| Current pH | Rate (mL/m³) |
| --- | --- |
| 7.0 up to below 7.2 | 10 |
| 6.8 up to below 7.0 | 15 |
| below 6.8 | 20 |

The label repeats 7.0 and 6.8 in two rows; the smaller dose is taken (author choice). Another maker: 15 mL/m³ for 6.8–7.0, 20 below 6.8 `[S15]`.

Example: pH 6.9 → 15 × 44.8 = **672 mL**.

### Lowering pH

Use only when pH is above 7.6 and alkalinity is not above 120 ppm (`R-4`). When alkalinity was not measured, the reducer is added in the smaller parts of `R-14`, not in the doses below.

**`P-PHDD`** `g = rate × V`, with `rate` in g/m³ to reach pH 7.5, from `[S9]`:

| Current pH | TA 80 ppm | TA 120 ppm |
| --- | --- | --- |
| 7.8 | 7 | 10 |
| 8.0 | 12 | 16 |
| 8.2 | 17 | 23 |
| 8.4 | 20 | 29 |

Interpolate as for `P-BAR`. Above 8.4 use the 8.4 row. Between 7.6 and 7.8 interpolate from zero at pH 7.5 (author choices; values in that gap are estimates).

Example: pH 8.0, TA 100 → rate = (12 + 16) / 2 = 14; 14 × 44.8 = **627 g**.

**`P-PHDL`** `mL = rate × V`, from `[S24]`:

| Current pH | Rate (mL/m³) |
| --- | --- |
| above 7.6, below 7.8 | `10 × (pH − 7.5) / 0.3` (estimate) |
| 7.8 to 8.0 | 10 |
| above 8.0 | 20 |

Example: pH 8.2 → 20 × 44.8 = **896 mL**. Example in the gap: pH 7.7 → 10 × 0.2 / 0.3 = 6.67; × 44.8 = **299 mL**.

**`P-PHDX`** `mL = rate × V`: 5 mL/m³ for pH above 7.6 up to 8.0, 10 mL/m³ above 8.0 `[S14]`.

Example: pH 7.8 → 5 × 44.8 = **224 mL**.

### Lowering total alkalinity

Use when alkalinity is above 120 ppm **and** pH is 7.2 or higher (`R-8`). Each dose is one part: `Δ` is the gap to the aim, but never more than 10 ppm (author choice).

| ID | Formula for one part | Example: TA 150, pH 7.4, first part (Δ = 10) | Result |
| --- | --- | --- | --- |
| `P-PHDD` | `g = 2.4 × Δ × V` (24 g/m³ per 10 ppm `[S9]`) | 2.4 × 10 × 44.8 | 1,075 g |
| `P-PHDL` | `mL = 1.0 × Δ × V` (10 mL/m³ per 10 ppm `[S24]`) | 1.0 × 10 × 44.8 | 448 mL |
| `P-PHDX` | `mL = 0.5 × Δ × V` (5 mL/m³ per 10 ppm `[S14]`) | 0.5 × 10 × 44.8 | 224 mL |

Example with low pH: TA 150, pH 7.0 → **no acid**. Raise pH first: `P-BAR` with the 120 column, 34 × 44.8 = **1,523 g** (`R-8`).

- `P-PHDD`: `[S3]` agrees (2.1 lb of 94% bisulfate per 10,000 US gallons per 10 ppm, about 25 g/m³). The same label gives less than a straight line for big drops (60 g/m³ for 40 ppm, 96 g/m³ for 75 ppm) `[S9]`; the calculator keeps the straight-line rate, one part at a time (author choice). A product with only 50% bisulfate `[S23]` will lower less.
- **Warning on liquid acid labels.** `[S3]` gives 1.6 US pints of 31% muriatic acid per 10,000 gallons per 10 ppm, about 20 mL/m³. The two labels above claim the same drop with 10 mL and 5 mL. A 20–25% acid `[S25]` cannot do that with 5 mL (estimate, from the acid content). Expect a smaller drop than the label says. The calculator keeps the label dose because too little acid is corrected by repeating, and too much is harder to undo (author choice).
- Never add the whole gap at once: a large gap takes several parts, tested between each (`R-3`, `R-8`, author choice).

### Raising alkalinity, calcium hardness and cyanuric acid

| ID | Formula | Source of the rate | Example | Result |
| --- | --- | --- | --- | --- |
| `P-BIC` | `g = 1.7 × Δ × V` | 17 g/m³ per 10 ppm `[S27]` `[S30]`; `[S3]` gives about 18 | TA 60 → 100: 1.7 × 40 × 44.8 | 3,046 g |
| `P-CAL` | `g = 1.5 × Δ × V` | 15 g/m³ per 10 ppm `[S13]` | CH 150 → 250: 1.5 × 100 × 44.8 | 6,720 g |
| `P-CYA` | `g = 1.0 × Δ × V` | 20 g/m³ raises about 20 ppm `[S31]` (a Spanish maker) | CYA 10 → 40: 1.0 × 30 × 44.8 | 1,344 g |

`P-CAL` strength: 10 ppm of hardness needs about 11.1 g/m³ of pure calcium chloride (110.98 ÷ 100.09 × 10, molar masses `[S28]`). The label's 15 g suggests about 74% (estimate).

`P-CYA` dissolves slowly; dissolve it first or put it in the skimmer with the filter running, as its label says `[S31]`. Wait several days before testing again (estimate).

### `R-DRAIN`: partial drain and refill

For cyanuric acid or calcium hardness that is too high. `current` is the reading, `aim` is the target, `fill` is the same value in the new water.

```
fraction to replace = (current − aim) / (current − fill)
water to replace (m³) = fraction × V
```

This is dilution arithmetic (estimate). For cyanuric acid `fill` is 0 (estimate). For calcium hardness test the tap or well water; if `fill` is at or above `aim`, draining cannot reach the aim. Replace in stages and test between them (author choice), and never empty the pool `[S1]`.

| Example | Steps | Result |
| --- | --- | --- |
| Cyanuric acid 120 → 40, fill 0 | (120 − 40) / (120 − 0) = 0.667; × 44.8 | replace 67%, 29.9 m³ |
| Calcium hardness 500 → 250, fill 50 | (500 − 250) / (500 − 50) = 0.556; × 44.8 | replace 56%, 24.9 m³ |

One maker's fixed advice for cyanuric acid above 100 ppm is to replace 40% `[S32]`.

## Order of correction

`R-9` The plan follows this order and leaves out every step whose value is in range. A reading on a limit of a range is in range (author choice).

| Step | What | When | Why here |
| --- | --- | --- | --- |
| 1 | `R-DRAIN`: partial drain and refill | cyanuric acid above 100 ppm, or calcium hardness above 400 ppm | The limits are from `[S4]`. New water changes all five readings, so doses added before it would be partly thrown away (author choice). |
| 2 | Raise pH | pH below 7.2 | Low water irritates and corrodes `[S1]`, and acid must not go into it (`R-8`, author choice). |
| 3 | Total alkalinity | outside 80–120 ppm | Alkalinity comes before pH `[S3]` `[S14]`; while it is being corrected, pH is not adjusted `[S14]`. |
| 4 | pH | still outside 7.2–7.6 after step 3 | The alkalinity products move pH too `[S3]` `[S14]`, so the pH dose is worked out from a new reading. |
| 5 | Free chlorine, or the shock dose (`R-13`); the product follows `R-16` when calcium hardness is high | free chlorine below 1 ppm, or a shock is wanted | Chlorine does not disinfect well unless pH and alkalinity are in range `[S1]`. |
| 6 | Calcium hardness | below 200 ppm | After alkalinity, pH and chlorine (author choice). Calcium chloride and sodium bicarbonate are never added at the same time `[S33]`, and pH is tested the next day `[S13]`. |
| 7 | Cyanuric acid | below 30 ppm, outdoor pool, chlorine without stabiliser (`P-CAH`, `P-LIQ`) | It dissolves slowly and takes days to confirm `[S31]` `[S33]`, so it goes last and holds nothing else up (author choice). |

- When alkalinity was not measured, step 3 is left out and steps 2 and 4 follow `R-14`.
- With `P-DIC` or `P-TRI` as the chosen chlorine, step 7 is left out, because they add cyanuric acid themselves `[S4]` (author choice).
- Free chlorine above 3 ppm needs no product: stop adding chlorine and test again `[S11]`. A shock that is wanted is the exception (`R-15`). Cyanuric acid from 50 to 100 ppm needs no product either: stop stabilised chlorine `[S4]`.
- When both cyanuric acid and calcium hardness call for a drain, do one drain using the larger fraction (author choice).

### `R-10`: how the plan is worked out

- Amounts are first worked out from the starting readings. After each step the new readings replace the old ones and the rest of the plan is worked out again (author choice, following `[S14]` `[S16]`).
- A step that depends on a retest (step 4 after step 3, later acid parts) has no final amount until that reading exists (author choice).

### `R-11`: waiting time and retest

The wait starts when the product is in the water, with the filter running the whole time `[S14]` `[S16]`. A longer time on the label prevails (`R-6`).

| After | Wait | Retest | Source of the wait |
| --- | --- | --- | --- |
| `P-BIC` | 6 h | alkalinity and pH; pH again the next day `[S27]` | `[S30]` |
| `P-BAR` | 6 h | pH and alkalinity | `[S16]` |
| `P-PHUL` | 2 h | pH and alkalinity | `[S15]` |
| `P-PHDD`, `P-PHDL`, `P-PHDX` | 6 h | alkalinity and pH | `[S14]` for `P-PHDX`; the same for the other two (author choice; the `P-PHDL` label asks for at least 30–60 minutes of filtering `[S24]`) |
| `P-CAH`, `P-DIC`, `P-LIQ` | 2 h | free chlorine | `[S2]` |
| Shock dose | 4 h | free chlorine only (`R-13`) | `[S1]` |
| `P-CAL` | 24 h | calcium hardness and pH | `[S13]` says the next day |
| `P-CYA` | 72 h | cyanuric acid | author choice; `[S33]` adds it over at least 3 days |
| `R-DRAIN` | 6 h after refilling | all five values | author choice |

`P-TRI` tablets are upkeep and are not a step with a wait (author choice); check free chlorine daily `[S1]`.

`R-12` **Swimming:** nobody swims while a plan is in progress. Swim again when the last wait is over, free chlorine is 1–3 ppm `[S1]` `[S2]` and pH is 7.2–7.6 (author choice). After acid or `P-PHUL`, at least 1 hour must also have passed `[S14]` `[S15]`. A plan with no steps does not stop anyone swimming.

## `R-14`: alkalinity not measured

Total alkalinity is optional; free chlorine and pH stay required. Without it the plan is as follows. These rules were approved by the owner; the details marked below are author choices or estimates. Plans with an alkalinity reading follow the rules above, unchanged.

- **No alkalinity step.** Step 3 of `R-9` is left out: no `P-BIC`, and no acid for alkalinity. No alkalinity value is assumed or shown as a reading.
- **pH below 7.2:** raise pH with the smaller dose, then retest. For `P-BAR` this is the 80 ppm column of its table. `P-PHUL` rates do not depend on alkalinity, so its table is used as it is. If pH is still below 7.2, dose again from the new reading (`R-3`).
- **pH above 7.6:** add the reducer in small parts, retesting after each. Each part is worked out from the latest pH reading. Stop when pH is 7.6 or lower.
- **pH below 7.2 after a part:** stop the acid, keep the filter running, do not swim and test pH again the next day (author choice). If it is still below 7.2, raise it as above.
- **Advice in every such plan:** measure total alkalinity, above all if pH will not settle. Once it is measured, work the plan out again with it (author choice).

### Size of a reducer part

A part is **half** of what the [pH tables](#lowering-ph) give for the current reading, taking the 80 ppm column for `P-PHDD` (author choice). The `P-PHDL` and `P-PHDX` tables do not depend on alkalinity. A part is therefore never larger than the table dose for the same reading with 80 ppm. Halving leaves room for water whose alkalinity is below 80 ppm, where the same acid is likely to move pH further (estimate).

`g` or `mL` of one part `= rate × V`:

| Current pH | `P-PHDD` (g/m³) | `P-PHDL` (mL/m³) | `P-PHDX` (mL/m³) |
| --- | --- | --- | --- |
| above 7.6, below 7.8 | `3.5 × (pH − 7.5) / 0.3` | `5 × (pH − 7.5) / 0.3` | 2.5 |
| 7.8 | 3.5 | 5 | 2.5 |
| 8.0 | 6 | 5 | 2.5 |
| 8.2 | 8.5 | 10 | 5 |
| 8.4 and above | 10 | 10 | 5 |

- `P-PHDD`: interpolate in a straight line between rows. The rates are half of the source figures `[S9]`; between 7.6 and 7.8 they are estimates.
- `P-PHDL`: 5 above pH 7.8 up to 8.0, 10 above 8.0: half of the source figures `[S24]`; between 7.6 and 7.8 estimates.
- `P-PHDX`: 2.5 above pH 7.6 up to 8.0, 5 above 8.0: half of the source figures `[S14]`.

| Reducer | Worked part: pH 8.0, `V` = 44.8 m³ | Amount |
| --- | --- | --- |
| `P-PHDD` | 6 × 44.8 = 268.8 | 269 g |
| `P-PHDL` | 5 × 44.8 = 224 | 224 mL |
| `P-PHDX` | 2.5 × 44.8 = 112 | 112 mL |

### Waiting and retesting without alkalinity

The waits of `R-11` and the swimming rule `R-12` are unchanged. Only what is retested differs:

| After | Retest |
| --- | --- |
| `P-BAR`, `P-PHUL`, a reducer part | pH |
| Chlorine or shock dose | free chlorine |
| `P-CAL` | calcium hardness and pH |
| `P-CYA` | cyanuric acid |
| `R-DRAIN` | free chlorine and pH, plus cyanuric acid and calcium hardness if they were measured |

Chlorine, the shock dose (`R-13`, which then needs only pH corrected first), calcium hardness, cyanuric acid and the partial drain are otherwise unchanged.

## `R-13`: shock dose (supercloração)

A shock is a much larger chlorine dose than usual, to destroy organic matter, chloramines and algae `[S1]`. The person asks for it; the five readings cannot show that it is needed (author choice).

**When it is wanted** `[S1]`: starting or restarting treatment; contaminated water; extreme heat; heavy use; heavy rain; a strong "chlorine" smell; stinging eyes with pH in range; algae; chlorine that disappears quickly.

**Level aimed for**, in ppm of free chlorine:

```
shock level = larger of 10 and 0.4 × cyanuric acid reading
```

- 10 ppm, held for 1 to 4 hours, is the level the Abiclor manual takes from the World Health Organization `[S1]`.
- **Cyanuric acid** slows chlorine's action on dirt, germs and algae `[S12]`, so more chlorine is needed when there is more of it. The 40% figure is a convention of a pool owners' community, **not** an official standard `[S34]`.
- With no cyanuric acid reading, use 10 ppm and recommend measuring it (author choice).
- Above 100 ppm of cyanuric acid, drain first (`R-DRAIN`) `[S4]` `[S12]`, then work out the level from the new reading.

**How**

- Correct alkalinity and pH first `[S1]`.
- Use only `P-CAH` or `P-LIQ`. Do not shock with stabilised chlorine (`P-DIC`, `P-TRI`) `[S35]`. `P-LIQ` adds neither cyanuric acid nor calcium hardness `[S36]`. With calcium hardness above 400 ppm and no drain step, use `P-LIQ` only (`R-16`).
- `Δ = shock level − free chlorine reading`, then the `P-CAH` or `P-LIQ` formula. If `Δ` is zero or less, add nothing.
- With free chlorine already above 3 ppm, the message follows `R-15`.
- Apply after sunset, because sunlight destroys chlorine `[S1]`.
- Keep the filter running and test free chlorine after 4 hours. Very high chlorine can make a test read very low, and pH should not be tested straight after a shock `[S4]`.

**Safe to swim again:** only when free chlorine is back to 1–3 ppm `[S1]`. There is no fixed number of hours. One maker allows use below 10 ppm `[S8]`; the stricter limit is kept (author choice). Test pH then too (`R-12`).

## `R-15`: shock wanted and free chlorine already high

A plan never says to add no more chlorine and also adds chlorine (author choice). Which message free chlorine above 3 ppm gets depends on whether the plan lists a shock step:

| Plan | Message |
| --- | --- |
| Lists a shock step | "Free chlorine is high: the chlorine in this plan is for the shock. Do not swim until it is back in range." |
| Lists no shock step | "Free chlorine is high: add no chlorine and do not swim until it is in range." |

- A shock step is listed when a shock is wanted and free chlorine is below the shock level (`R-13`). From 3 ppm up to that level, the shock dose is added and the first message is given.
- A plan that starts with a drain lists the shock step whatever the reading before the drain, so it gets the first message too. The amount comes from the reading after the drain, and nothing is added if that reading is at or above the shock level (`R-10`, `R-13`).
- Without a drain, free chlorine at or above the shock level means no shock step, so the second message is given.
- Swimming waits in both cases (`R-12`, `R-13`).

## `R-16`: chlorine when calcium hardness is high

`P-CAH` adds calcium, which raises the risk of scale `[S4]`. With calcium hardness above 400 ppm and **no drain step** in the plan, `P-CAH` is never dosed (author choice):

- Chlorine and shock steps use `P-LIQ` wherever `P-CAH` would be used: as the chosen or default chlorine, or in place of another chlorine (tablets, or stabilised chlorine in a shock or with cyanuric acid above 50).
- When `P-LIQ` is used because of this rule, the plan says why: "Calcium hardness is high: this plan uses liquid chlorine, not calcium hypochlorite, which would add more calcium." A plan with no chlorine or shock step, or with `P-LIQ` already chosen, does not say it.
- When another chosen chlorine is replaced, the message about the replacement names liquid chlorine: "The chosen chlorine is not suited here: the plan uses liquid chlorine."
- A chosen `P-DIC` that would be used as it is stays.

A plan with a drain step keeps the other rules unchanged. When the readings after the drain still show hardness above 400 ppm and draining cannot reach the aim, the plan worked out from them (`R-10`) has no drain step, so this rule applies.

## `R-17`: recovering a green pool

Green water is usually algae, from missing or too little chlorine `[S1]`. This is a procedure for the person to follow. It adds no target or tracking over days: chlorine, pH and alkalinity amounts, their order and waits come from the rules above. Algaecide and flocculant are extras of this procedure only, with label amounts (`R-18`); the dose plan never has them.

| Step | What to do | Sources and rules |
| --- | --- | --- |
| 1 | **Do not swim** until the water is clear enough to see the bottom, free chlorine is 1 to 3 ppm and pH is 7.2 to 7.6. | `[S37]` (see the drain at the bottom), `[S38]` `[S1]`; `R-12` |
| 2 | **Clean first:** net out leaves and debris, then brush the walls and floor. | `[S1]` p. 24 and 46, `[S38]` |
| 3 | **Test** pH and, if possible, total alkalinity; free chlorine will probably read zero. Correct alkalinity and pH before chlorine, which works poorly otherwise. | `[S1]` p. 35, `[S38]` `[S39]`; order in `R-2`, `R-8` and `R-9`, acid in `R-4`, no alkalinity reading in `R-14` |
| 4 | **In the evening, shock** with calcium hypochlorite (`P-CAH`) or liquid chlorine (`P-LIQ`), never stabilised chlorine or tablets. | `[S1]` `[S35]` `[S38]` `[S39]`; level and dose in `R-13`, high calcium hardness in `R-16` |
| 5 | **Keep the filter running continuously**, and backwash or clean it often. | `[S1]` p. 46, `[S38]` `[S39]` |
| 6 | **Test again and repeat the shock** until chlorine stays in the water. One dose is often not enough. | `[S1]` p. 36, `[S38]` `[S39]`; test after 4 hours (`R-13`), each dose from the new reading (`R-3`) |
| 6a | **Optional: algaecide**, once chlorine stays in the water and free chlorine is below 5 ppm, at least 12 hours from chlorine. | `[S44]`; the 12 hours are an author choice, from the longest label gap (`PROD-GENCO-ALGCHOQUE`); [details](#algaecide-step-6a) |
| 7 | **Vacuum what settles.** For cloudy water a clarifier or flocculant can help: follow its label. A flocculant goes here, after any algaecide, and needs a filter with a drain position. | `[S1]` p. 24 and 46, `[S38]` `[S39]`; `R-6`; [details](#flocculant-step-7) |

### Algaecide (step 6a)

- **Optional.** Chlorine does the killing; an algaecide can help but does not replace it `[S44]`. Abiclor gives it as an alternative to another shock `[S1]` p. 46. Only a product sold for algae already present ("choque", shock) is offered; maintenance products are for prevention (author choice).
- **Place:** after step 6, when chlorine stays in the water and free chlorine has fallen below 5 ppm `[S44]`, and before any flocculant (author choice).
- **From chlorine:** at least **12 hours** after the last chlorine dose, and no chlorine for at least 12 hours after the algaecide (author choice, from the longest gap on a database label, `PROD-GENCO-ALGCHOQUE`; `PROD-HIDROAZUL-ALGCHOQUE` asks for 8). A longer time on the label wins (`R-6`).
- **Never** add or mix it with chlorine or a flocculant: not in the pool at the same time, a bucket or a feeder (`R-5`, `SAFE-4`; `[S42]` for the flocculant).
- **Afterwards:** filter, rest and vacuum as the label says. A rest with the pump off is the exception to step 5 (`R-6`).
- **Staining (copper):** an algaecide with copper can stain the walls and floor `[S43]`, and copper-free formulas are sold as not leaving green stains on hair or lining `[S45]`. With well water, metals in the water or metal stains, use a copper-free one `[S43]` `[S44]`. In the database, `PROD-GENCO-ALGCHOQUE`, `PROD-HIDROALL-ALGCHOQUE` and `PROD-HIDROAZUL-ALGCHOQUE` contain copper; `PROD-HTH-ALGCHOQUE` and `PROD-GENCO-GENPOOL` do not.
- **Never more than the label dose** (author choice): more copper means more risk of stains `[S44]`, and too much quaternary ammonium algaecide is a cause of foam `[S1]` p. 46.

### Flocculant (step 7)

- **Only with a filter that has a drain position and a way to vacuum the bottom** (a manual vacuum). The settled dirt is vacuumed straight to drain, not through the filter `[S42]` (`PROD-HTH-MAXFLOC`, `PROD-SUALL-SULFATO`). A cartridge filter will not do unless it can be bypassed `[S42]`. Without both, do not flocculate: keep filtering and cleaning the filter (author choice).
- **Place:** step 7, when chlorine stays in the water, the water is still cloudy and any algaecide has had its time (author choice).
- **From chlorine:** only after the retest that follows the last chlorine dose, so at least 4 hours after a shock (`R-13`) or 2 hours after another chlorine dose (`R-11`), author choice. `PROD-HTH-MAXFLOC` asks for 10 minutes. A longer time on the label wins (`R-6`).
- **From the algaecide:** at least **12 hours** after it, and only when its filtering, rest and vacuuming are done (author choice). A longer time on the label wins.
- **Never** add or mix it with chlorine or an algaecide (`R-5`; `[S42]` for the algaecide).
- **Before:** correct alkalinity and pH as the label asks (`PROD-SUALL-SULFATO`; step 3).
- **Afterwards:** settle for the label's time with the pump off, vacuum slowly to drain, top up the water that left, then test and correct `[S42]` (`PROD-SUALL-SULFATO`). Where the label gives its own procedure, follow it (`R-6`).

Nobody swims until the sediment is vacuumed, the label's wait is over and step 1 is met (`PROD-HTH-ALGCHOQUE`, `PROD-HTH-MAXFLOC`, `R-12`).

### `R-18`: amount of algaecide or flocculant

A label dose is per volume of water (per 1,000 L is per m³): `amount = label rate × V`, in mL for liquids and g for powders, rounded once (`R-7`) and shown as in the [display units](#complete-examples). It is not a gap formula: no reading changes it. The label of the product in hand wins (`R-6`). Which figure is shown (author choices):

| The label gives | Figure shown | Example in the database |
| --- | --- | --- |
| One dose | that dose | `PROD-HIDROAZUL-ALGCHOQUE`, 7 mL/m³ (its database figure, the owner's choice) |
| A range, with a headline figure | the headline figure, with the range beside it | `PROD-GENCO-ALGCHOQUE`, 5–7: shows 7 |
| A range, no headline figure | the upper end, as a green pool is the heavy case, with the range beside it | `PROD-GENCO-GENPOOL` shock, 20–30: shows 30 |
| Cases by cloudiness | the cloudiest one | `PROD-HIDROALL-HIDROFLOC`, 3–6: shows 6 |
| Cases by use | the shock or flocculation case, never the weekly, prevention or clarifier one | `PROD-HTH-MAXFLOC`, 6 and not 1.5 |

"Repeat if needed" does not raise the figure: a repeat is a new dose, after the label's times and the gaps above.

Worked examples, `V` = 44.8 m³:

| Product | Working | Amount |
| --- | --- | --- |
| `PROD-HIDROAZUL-ALGCHOQUE` (owner's algaecide) | 7 × 44.8 = 313.6 | 314 mL, diluted in a bucket |
| `PROD-SUALL-SULFATO` (owner's flocculant) | 40 × 44.8 = 1,792 | 1,792 g (1.79 kg), dissolved in pool water as the label says |
| `PROD-GENCO-GENPOOL` (range, upper end) | 30 × 44.8 = 1,344 (range from 20 × 44.8 = 896) | 1,344 mL (1.34 L) |
| `PROD-HIDROALL-HIDROFLOC` (cases) | 6 × 44.8 = 268.8 | 269 mL |

### Always and where sources differ

**Always**

- Never mix products, and add one at a time `[S1]` (`R-3`, `R-5`, [Safety](#safety)). The app's guide does not repeat this line: the never-mix warning (`SAFE-1`) is on the safety screen.
- Never empty the whole pool `[S1]`.
- If the bottom is still not visible after several days, or there is sludge or larvae, consider a pool service and replacing part of the water (author choice). Larvae may be the dengue mosquito's: health workers treat pools that have them `[S40]`.

**Where sources differ** (the procedure above is kept, author choice):

- One maker starts with an algaecide, lets the pool rest with the filter off, vacuums and only then superchlorinates, and allows dichlor when cyanuric acid is below 50 ppm `[S41]`. The Abiclor dose table also lists dichlor for a shock `[S1]`. `R-13` rules out stabilised chlorine `[S35]`, and the shock comes first here: the algaecide is step 6a `[S44]`. `PROD-HTH-ALGCHOQUE` also puts chlorine after the algaecide.
- `PROD-HIDROALL-ALGCHOQUE` adds a flocculant along with the algaecide, and the `PROD-HTH-MAXFLOC` page says it may be applied with other products. Neither is followed: algaecide and flocculant are never added together `[S42]` (`R-5`).
- `PROD-GENCO-GENFLOC` filters and vacuums through the filter, with no drain. The drain position is still required here (author choice). A database label with a shorter gap from chlorine than the ones above does not shorten them (author choice).
- For a pool abandoned for a long time that needs many backwashes, Abiclor puts shock and clarification before pH and alkalinity, to save water `[S1]` p. 40. It also says chlorination is not effective against algae with pH or alkalinity out of range `[S1]` p. 35, so they stay first here.
- One vendor leaves a diatomaceous earth (DE) filter off for some hours after the treatment `[S38]`. The filter maker's instructions prevail for such a filter.

## Doses from a real product

The plan can dose with a real product of the [product database](PRODUCTS.md) in place of a generic type. The generic types stay the default and keep every dose above. These rules cover the water-correction entries, not algaecides or flocculants (`R-18`).

### `R-19`: label figures or strength

- Each step with a real product uses **one** of two ways, and the plan says which:
  - **label:** the maker's own dose figures, where the entry publishes one that applies to the step (owner's choice);
  - **strength:** otherwise, the published strength in the [formulas above](#dose-formulas). No water corrector publishes a strength, so all of them use the label.
- The **type** of the entry (`P-`), not the brand, decides its purposes, warnings, side effects, place in the order (`R-9`) and waits (`R-11`, `R-22`).
- The safety rules apply unchanged: the order (`R-9`), no acid below pH 7.2 (`R-8`), acid for alkalinity and pH not at once (`R-4`), alkalinity parts of at most 10 ppm, small parts without alkalinity (`R-14`), no shock with stabilised chlorine (`R-13`), liquid chlorine in hard water (`R-16`) and the warnings in [Safety](#safety).
- A generic type that the plan puts in place of a chosen product is dosed as today.

### `R-20`: applying label figures

All are author choices. The app's targets (`T-`) always decide **whether** to dose; a maker's other targets are never used, and a label dose for a reading inside the app's range is ignored.

| The label | Rule |
| --- | --- |
| Gives a rate per 10 ppm | `rate × Δ / 10 × V`, with `Δ` to the app's aim; an alkalinity reducer part has `Δ` of at most 10 |
| Gives a table with points or an alkalinity column | interpolate in a straight line between rows and columns; hold the first and last row and column beyond them; alkalinity not measured, the 80 ppm column (`R-14`) |
| Gives a range | the lower end: too little is corrected by repeating from a new reading (`R-3`) |
| Has no alkalinity column | the same dose whatever the alkalinity |
| pH raiser with no dose just below 7.2 | the smallest dose the label gives, but never more than the generic table for that reading |
| Reducer with no dose just above 7.6 | the lowest dose × `(pH − 7.5) / (its lowest pH − 7.5)` |
| Reducer states no drop for its alkalinity dose | that one dose is one part |
| Reducer, alkalinity not measured | half the label dose for the reading, from the 80 ppm column where there is one (`R-14`) |
| Routine chlorine dose, a day or every other day | one dose per chlorine step, then retest (`R-22`); it does not change with the reading below 1 ppm |

### `R-21`: chlorine with a real product

- **Chlorine step:** the label dose per m³ times `V` (lower end of a range). A granulated product with no label dose uses its strength.
- **Shock step:** label doses are routine doses, never a shock. A `P-CAH` entry with a strength uses `(shock level − free chlorine) × V / strength` (`R-13`). A `P-CAH` entry with no strength is replaced by generic `P-CAH`, and a stabilised entry is replaced as in `R-13`; the plan says the chosen chlorine is not suited. Genco's 30 g/m³ is not used.
- **Hard water:** `R-16` replaces a real `P-CAH` with generic `P-LIQ`.
- **Tablets (`P-TRI`)** are never dosed in a chlorine or shock step: they are replaced as today. For upkeep their way is the label: `V / 30` tablets of 200 g, or `3 × V / 10` of `PROD-GENCO-T20`, rounded up.
- A single label dose can lift free chlorine slightly above 3 ppm when the reading is close to 1 (estimate: up to about 3.6 ppm, from 4 g/m³ at 65%). The label is kept (`R-6`); the retest then follows the rules for high chlorine.

### `R-22`: waiting with a real product

The wait is the longer of `R-11` and the label's (`R-6`). Author choices for reading a label: a range of hours counts as its upper end; "the next morning" as 12 hours; "the next day" or "after 24 hours" as 24 hours; "after some hours or the next day" as the hours; a next-day check of pH that comes on top of an earlier retest stays a second check (`retest again the next day`) and does not lengthen the wait. A shock keeps 4 hours. The values retested are those of `R-11` and `R-14`, and the swimming rule is `R-12`.

### `R-23`: the way for each entry

Rates are per m³. "Wait" is in hours, after `R-22`.

| Entry | Way | Dose used, and the rule needed | Wait |
| --- | --- | --- | --- |
| `PROD-GENCO-LE` | label | 3 g (range 3–4) | 2 |
| `PROD-GENCO-GENCLOR` | label | 2 g (range 2–3) | 2 |
| `PROD-GENCO-POOLTRAT` | label; shock by strength 65% | 3 g (range 3–6) | 2 |
| `PROD-HTH-TRADICIONAL` | label; shock by strength 65% | 4 g | 2 |
| `PROD-HTH-SMART` | strength 40% | no label dose: `Δ × V / 0.40` | 2 |
| `PROD-HTH-10EM1` | label | 4.4 g; no strength, so no shock | 2 |
| `PROD-HTH-DICLORO` | label | 4 g | 2 |
| `PROD-HIDROALL-HIDROSAN` | label | 4 g (single fixed dose) | 12 |
| `PROD-HIDROALL-HIDROSAN5` | label | 4 g (single fixed dose) | 12 |
| `PROD-HIDROALL-MAXDICLORO` | label | 4 g (single fixed dose) | 12 |
| `PROD-HIDROALL-MAXHIPO` | label; shock by strength 65% | 4 g (single fixed dose) | 12 |
| `PROD-HIDROAZUL-DICLORO` | label | 2 g (the routine dose; the 10 g shock is not used) | 2 |
| `PROD-GENCO-TAB3EM1`, `PROD-GENCO-T200`, `PROD-HIDROALL-PAST5`, `PROD-HIDROALL-MAXTRICLORO` | label, upkeep only | 1 tablet per 30 m³ | none |
| `PROD-GENCO-T20` | label, upkeep only | 3 tablets per 10 m³ | none |
| `PROD-HTH-PHPO` | label | below 6.8: 10 g; 6.8 to below 7.2: 5 g (gap from 7.0) | 6 |
| `PROD-GENCO-BARRILHA` | label | its table, the same as generic `P-BAR` | 6 |
| `PROD-MONTREAL-BARRILHA` | label | lower ends as points: 6.8 → 20 g, 7.0 → 10 g, 7.2 → 5 g, interpolated; below 6.8: 20 g | 24 |
| `PROD-SUALL-BARRILHA` | label | below 6.8: 20 g; 6.8 to below 7.2: 10 g (ranges; gap above 7.0) | 24 |
| `PROD-HTH-PHLIQ` | label | below 6.8: 20 mL; 6.8 to below 7.0: 15 mL; 7.0 to below 7.2: 10 mL (gap, held at the generic rate) | 2 |
| `PROD-GENCO-PHLIQ` | label | its table, the same as generic `P-PHUL` | 2 |
| `PROD-HTH-REDUTOR` | label | above 7.6 to 8.0: 5 mL; above 8.0: 10 mL; alkalinity part: 5 mL per 10 ppm | 6 |
| `PROD-MONTREAL-REDUTOR` | label | above 7.6 to 8.0: 5 mL; above 8.0: 10 mL; alkalinity part: 5 mL (no drop stated) | 12 |
| `PROD-GENCO-PHMENOS` | label | above 7.6 below 7.8: `10 × (pH − 7.5) / 0.3` mL (gap); 7.8 to 8.0: 10 mL; above 8.0: 20 mL; alkalinity part: 10 mL per 10 ppm | 24 |
| `PROD-HIDROALL-REDUTOR` | label | its table by pH and alkalinity (more than generic `P-PHDL`); alkalinity part: 15 mL per 10 ppm | 24 |
| `PROD-HTH-ALCALINIDADE` | label | 17 g per 10 ppm | 6 |
| `PROD-GENCO-PHCERTO` | label | 17 g per 10 ppm | 6 |
| `PROD-HIDROALL-ALCALINIDADE` | label | 20 g per 10 ppm (more than generic `P-BIC`) | 6 |
| `PROD-HIDROALL-DUREZA` | label | 15 g per 10 ppm | 24 |

### `R-24`: the routine chlorine dose

The dose that keeps good water good: chlorine only, no algaecide or other upkeep. It is not a correction and not a shock, so it changes no dose, target or order of the rules above.

- **When:** the plan has no step, and free chlorine and pH have been read. A free chlorine reading below 1 ppm is a chlorine step instead (`R-21`).
- **Amount and frequency:** as the label of the chlorine in use gives them (`R-6`). Nothing is worked out from a reading, a gap or a strength, and no other product's dose is borrowed (author choice).
- **Amount:** label rate per m³ × `V`, rounded once (`R-7`), shown as in the [display units](#complete-examples). A range shows its lower end, as in `R-20` (author choice). The reading does not change the amount; makers' advice to raise or lower it by their own targets is not applied (author choice).
- **Tablets:** the label's count for `V`, rounded up. The frequency is how long the label says a tablet lasts, in a floating or automatic feeder, never straight in the pool.
- **Frequency:** only what the label states. A dose without one is shown as "the label does not say how often". None is called "weekly" unless its label is.
- **No published dose:** the chlorine is listed as having none, and no amount or estimate is shown.

| Chlorine | Routine dose per m³ | How often | Source |
| --- | --- | --- | --- |
| `PROD-GENCO-LE` | 3 g (range 3–4) | every day | `PROD-GENCO-LE` |
| `PROD-GENCO-GENCLOR` | 2 g (range 2–3) | every day | `PROD-GENCO-GENCLOR` |
| `PROD-GENCO-POOLTRAT` | 3 g (range 3–6) | every day | `PROD-GENCO-POOLTRAT` |
| `PROD-GENCO-TAB3EM1` | 1 tablet of 200 g per 30 m³ | a tablet lasts 7–10 days | `PROD-GENCO-TAB3EM1` |
| `PROD-GENCO-T200` | 1 tablet of 200 g per 30 m³ | a tablet lasts 7–10 days | `PROD-GENCO-T200` |
| `PROD-GENCO-T20` | 3 tablets of 20 g per 10 m³ | a tablet lasts 3–4 days | `PROD-GENCO-T20` |
| `PROD-HTH-TRADICIONAL` | 4 g | every other day | `PROD-HTH-TRADICIONAL` |
| `PROD-HTH-SMART` | no published routine dose | | `PROD-HTH-SMART` |
| `PROD-HTH-10EM1` | 4.4 g | every other day | `PROD-HTH-10EM1` |
| `PROD-HTH-DICLORO` | 4 g | every other day | `PROD-HTH-DICLORO` |
| `PROD-HIDROALL-HIDROSAN` | 4 g | the label does not say how often | `PROD-HIDROALL-HIDROSAN` |
| `PROD-HIDROALL-HIDROSAN5` | 4 g | the label does not say how often | `PROD-HIDROALL-HIDROSAN5` |
| `PROD-HIDROALL-MAXDICLORO` | 4 g | the label does not say how often | `PROD-HIDROALL-MAXDICLORO` |
| `PROD-HIDROALL-MAXHIPO` | 4 g | the label does not say how often | `PROD-HIDROALL-MAXHIPO` |
| `PROD-HIDROALL-PAST5` | 1 tablet of 200 g per 30 m³ | the label does not say how often | `PROD-HIDROALL-PAST5` |
| `PROD-HIDROALL-MAXTRICLORO` | 1 tablet of 200 g per 30 m³ | the label does not say how often | `PROD-HIDROALL-MAXTRICLORO` |
| `PROD-HIDROAZUL-DICLORO` | 2 g | every other day | `PROD-HIDROAZUL-DICLORO` |
| `P-CAH` (generic granulated) | no published routine dose | | `[S1]` p. 35 |
| `P-DIC` (generic stabilised granulated) | no published routine dose | | `[S1]` p. 35 |
| `P-LIQ` (generic liquid) | no published routine dose | | `[S1]` p. 35 |
| `P-TRI` (generic tablets) | 1 tablet of 200 g per 30 m³ | a tablet lasts 7–10 days | `[S20]` |

- **Generic granulated and liquid:** they have no label. The Abiclor manual gives no fixed routine dose or interval: maintenance chlorine is added when a test shows less than 1 ppm `[S1]` p. 35. Its dose table is for reaching a level, not a routine dose.
- **Generic tablets:** the upkeep figure already used for `P-TRI`, from one maker's label `[S20]` (author choice).
- **Hidroall granulated:** 4 g/m³ is the label's starting dose. It is then raised or lowered daily until free chlorine is 1–3 ppm, and "maintenance" is weekly or every two weeks with no amount given. No frequency is taken from either.
- **Hidroall tablets:** the label says to check free chlorine after 8 hours and adjust the number of tablets; it gives no duration.
- **Heated pools:** the Genco tablet labels ask for 50% more. The amounts here are for an unheated pool; the note is shown with them (author choice).

**When the water needs nothing but this chlorine should not be added:** no routine amount is shown, the reason is, and no other chlorine is put in its place (author choice). The limits are the ones above:

| Case | Chlorine | What is said |
| --- | --- | --- |
| Free chlorine above 3 ppm (`T-FC`, `R-15`) | every chlorine | "Free chlorine is high: add no chlorine and do not swim until it is in range." |
| Cyanuric acid above 50 ppm (`T-CYA`) | stabilised: `P-DIC`, `P-TRI` and every product of those types | "Cyanuric acid is high: do not add stabilised chlorine." |
| Calcium hardness above 400 ppm, no drain step (`R-16`) | `P-CAH` and every product of that type | "Calcium hardness is high: do not add calcium hypochlorite." |

A reading on a limit is in range (`R-9`). A value that was not measured blocks nothing. When more than one case applies, each reason is shown.

## Safety

| ID | Warning |
| --- | --- |
| `SAFE-1` | **Never mix pool products** with each other: not in a bucket, a scoop or a feeder. It can cause fire, explosion or toxic gas `[S1]`. |
| `SAFE-2` | **Chlorine and acid (pH reducers) must never meet** outside the pool water: chlorine gas is released at once `[S1]`. |
| `SAFE-3` | **Never mix two kinds of chlorine.** Stabilised chlorine (`P-DIC`, `P-TRI`) with calcium hypochlorite (`P-CAH`) or liquid chlorine (`P-LIQ`), and `P-CAH` with `P-LIQ`, can react violently `[S1]` `[S17]`. |
| `SAFE-4` | **Keep chlorine away from** ammonia products (some algaecides, disinfectants, fertilisers), oil, grease, alcohol and other things that burn `[S1]`. |
| `SAFE-5` | **Add the product to water, never water to the product** `[S1]` `[S2]` `[S25]`. |
| `SAFE-6` | **One product at a time.** Where the label says to dissolve or dilute, use plenty of pool water in a clean bucket used for that product only, then spread it over the pool `[S1]` `[S2]`. Pour liquids slowly, close to the water `[S36]`. A bucket of calcium chloride gets hot `[S33]`. |
| `SAFE-7` | **Protect yourself:** gloves `[S1]` and goggles or a face shield `[S36]`. Do not breathe dust or fumes, do not smoke, and wash your hands afterwards `[S1]`. |
| `SAFE-8` | **On skin or in eyes:** rinse at once with plenty of water, for a long time `[S1]`, and get medical help for eyes `[S25]`. |
| `SAFE-9` | **Storage:** original closed container with its label, in a dry, shaded, ventilated place, off the floor, out of reach of children and animals. Keep chlorine and acids apart, and liquids below solids `[S1]`. |

One maker's label says its acid reducer may be applied at the same time as other products `[S14]`. This calculator does not follow that (`SAFE-1`, `R-3`, author choice).

### Where the app shows each warning

The safety screen lists all nine in full. It opens from the "Safety" link of the plan and of the green water guide, and from the settings. A step of the plan also shows what is about its own product (author choice).

| ID | Safety screen | On the step of the plan |
| --- | --- | --- |
| `SAFE-1` | yes | not shown |
| `SAFE-2` | yes | short line, without opening anything, on a step with chlorine, a shock or a pH reducer |
| `SAFE-3` | yes | short line, without opening anything, on a chlorine or shock step |
| `SAFE-4` | yes | full text in the details of a chlorine or shock step |
| `SAFE-5` | yes | not shown |
| `SAFE-6` | yes | not shown |
| `SAFE-7` | yes | not shown |
| `SAFE-8` | yes | not shown |
| `SAFE-9` | yes | not shown |

The short lines are "Chlorine and acid must never meet." (`SAFE-2`) and "Never mix two kinds of chlorine." (`SAFE-3`), in the chosen language.

## Complete examples

These are exact inputs and outputs for automated tests.

**Conventions**

- `V` is not rounded before the dose is worked out. Each amount is rounded once, at the end (`R-7`), halves up (author choice).
- **Display units** (author choice): below 1,000 g or mL show whole g or mL; from 1,000 show kg or L with two decimals, rounded from the whole number (1,075 g → 1.08 kg). Show pool volume and drained water in m³ with one decimal, and the drained share as a whole percentage. The decimal separator follows the chosen language.
- "Retest" values are **assumed readings** given as test inputs. They are not predictions of what the water will do.
- Units: free chlorine, alkalinity, cyanuric acid and calcium hardness in ppm.

### `EX-1`: everything in range

- **Pool:** rectangle 8 × 4 m, water 1.0 to 1.8 m deep: `V` = 44.8 m³ (`VOL-RECT`).
- **Readings:** free chlorine 2, pH 7.4, alkalinity 100, cyanuric acid 40, calcium hardness 300.
- **Products:** none needed.
- **Plan:** no steps, no amounts, no waiting. Swimming is allowed (`R-12`).

### `EX-2`: several values low, optional ones left out

- **Pool:** round, 4 m across, water 1.0 to 1.2 m deep: `V` = 13.816 m³ (`VOL-ROUND`).
- **Readings:** free chlorine 0.5, pH 7.0, alkalinity 50. Cyanuric acid and calcium hardness not given.
- **Products:** `P-BAR`, `P-BIC`, `P-CAH`.

| Step | Do | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- |
| 1 | Raise pH with `P-BAR`; alkalinity is below 80, so the 80 column: 21 × 13.816 = 290.1 | 290 g | 6 h | pH 7.4, alkalinity 70 |
| 2 | Raise alkalinity with `P-BIC`: 1.7 × (100 − 70) × 13.816 = 704.6 | 705 g | 6 h | alkalinity 100, pH 7.5 |
| 3 | Chlorine with `P-CAH`: (2 − 0.5) × 13.816 / 0.65 = 31.9 | 32 g | 2 h | free chlorine 2 |

Swim after step 3. No step for cyanuric acid or calcium hardness.

### `EX-3`: several values high, optional ones given

- **Pool:** the `EX-1` pool, `V` = 44.8 m³.
- **Readings:** free chlorine 5, pH 8.0, alkalinity 150, cyanuric acid 120, calcium hardness 500. Fill water: calcium hardness 50, cyanuric acid 0.
- **Products:** `P-PHDD`; `P-LIQ` as the chlorine for later upkeep.
- **At the start:** add no chlorine and no stabiliser.

| Step | Do | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- |
| 1 | `R-DRAIN`: cyanuric acid needs (120 − 40) / 120 = 0.667, calcium hardness (500 − 250) / (500 − 50) = 0.556; use 0.667, in stages: 0.667 × 44.8 = 29.9 | replace 67%, 29.9 m³ | 6 h after refilling | free chlorine 2, pH 8.0, alkalinity 150, cyanuric acid 40, calcium hardness 200 |
| 2 | Lower alkalinity, part 1, `P-PHDD`: 2.4 × 10 × 44.8 = 1,075.2 | 1,075 g (1.08 kg) | 6 h | pH 7.9, alkalinity 140 |
| 3 | Part 2, same formula | 1,075 g (1.08 kg) | 6 h | pH 7.8, alkalinity 130 |
| 4 | Part 3, same formula | 1,075 g (1.08 kg) | 6 h | pH 7.8, alkalinity 120 |
| 5 | Lower pH, `P-PHDD`, alkalinity 120 column at pH 7.8: 10 × 44.8 | 448 g | 6 h | pH 7.5, alkalinity 115, free chlorine 2 |

Swim after step 5. No chlorine, calcium or stabiliser step.

### `EX-4`: shock dose

- **Pool:** oval 6 × 3 m, water 1.0 to 1.4 m deep: `V` = 16.956 m³ (`VOL-OVAL`).
- **Readings:** free chlorine 0.5, pH 7.8, alkalinity 110, cyanuric acid 40, calcium hardness 300. A shock is asked for because of algae.
- **Products:** `P-PHDD`, `P-LIQ`.

| Step | Do | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- |
| 1 | Lower pH, `P-PHDD`: at pH 7.8 and alkalinity 110 the rate is 7 + (10 − 7) × 30/40 = 9.25; × 16.956 = 156.8 | 157 g | 6 h | pH 7.5, alkalinity 105 |
| 2 | After sunset, shock with `P-LIQ`: level = larger of 10 and 0.4 × 40 = 16; (16 − 0.5) × 16.956 / 0.138 = 1,904.5 | 1,904 mL (1.90 L) | 4 h | free chlorine 14 |
| 3 | Add nothing; keep filtering and test again until free chlorine is 1–3 | none | 6 h, or until the next day `[S2]`; repeat if still above 3 | free chlorine 2.5, pH 7.5 |

Swim only after step 3.

### `EX-5`: alkalinity not measured, pH below 7.2

- **Pool:** round, 4 m across, water 1.0 to 1.2 m deep: `V` = 13.816 m³ (`VOL-ROUND`).
- **Readings:** free chlorine 0.5, pH 6.9. Alkalinity not measured. Cyanuric acid and calcium hardness not given.
- **Products:** `P-BAR`, `P-CAH`.

| Step | Do | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- |
| 1 | Raise pH with `P-BAR`, 80 column: (30 + 21) / 2 = 25.5; × 13.816 = 352.3 | 352 g | 6 h | pH 7.4 |
| 2 | Chlorine with `P-CAH`: (2 − 0.5) × 13.816 / 0.65 = 31.9 | 32 g | 2 h | free chlorine 2 |

Swim after step 2. **Advice:** measure total alkalinity, above all if pH will not settle.

With `P-PHUL` in place of `P-BAR`, step 1 is 15 × 13.816 = 207.2, **207 mL**, wait 2 h, retest pH.

### `EX-6`: alkalinity not measured, pH above 7.6

- **Pool:** the `EX-1` pool, `V` = 44.8 m³.
- **Readings:** free chlorine 0.5, pH 8.0. Alkalinity not measured. Cyanuric acid and calcium hardness not given.
- **Products:** `P-PHDD`, `P-LIQ`.

| Step | Do | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- |
| 1 | Lower pH, first part of `P-PHDD` at pH 8.0: 6 × 44.8 = 268.8 | 269 g | 6 h | pH 7.8 |
| 2 | Further part at pH 7.8: 3.5 × 44.8 = 156.8 | 157 g | 6 h | pH 7.5 |
| 3 | Chlorine with `P-LIQ`: (2 − 0.5) × 44.8 / 0.138 = 487.0 | 487 mL | 2 h | free chlorine 2 |

Swim after step 3. **Advice:** measure total alkalinity, above all if pH will not settle. The amount of step 2 is known only after the retest of step 1 (`R-10`).

### `EX-7`: alkalinity not measured, pH in range

- **Pool:** oval 6 × 3 m, water 1.0 to 1.4 m deep: `V` = 16.956 m³ (`VOL-OVAL`).
- **Readings:** free chlorine 0.5, pH 7.4. Alkalinity not measured. Cyanuric acid and calcium hardness not given.
- **Products:** `P-LIQ`.

| Step | Do | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- |
| 1 | Chlorine with `P-LIQ`: (2 − 0.5) × 16.956 / 0.138 = 184.3 | 184 mL | 2 h | free chlorine 2 |

No pH step and no alkalinity step. Swim after step 1. **Advice:** measure total alkalinity, above all if pH will not settle.

### `EX-8`: shock with free chlorine already high

- **Pool:** the `EX-1` pool, `V` = 44.8 m³.
- **Readings:** free chlorine 5, pH 7.4, alkalinity 100, cyanuric acid 40, calcium hardness 300. A shock is asked for.
- **Products:** `P-LIQ`.

| Step | Do | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- |
| 1 | After sunset, shock with `P-LIQ`: level = larger of 10 and 0.4 × 40 = 16; (16 − 5) × 44.8 / 0.138 = 3,571.0 | 3,571 mL (3.57 L) | 4 h | free chlorine 14 |
| 2 | Add nothing; keep filtering and test again until free chlorine is 1–3 | none | 6 h, or until the next day `[S2]`; repeat if still above 3 | free chlorine 2.5, pH 7.4 |

Swim only after step 2. **Messages:**

- "Free chlorine is high: the chlorine in this plan is for the shock. Do not swim until it is back in range." (`R-15`)

### `EX-9`: high calcium hardness that draining cannot fix, chlorine

- **Pool:** round, 4 m across, water 1.0 to 1.2 m deep: `V` = 13.816 m³ (`VOL-ROUND`).
- **Readings:** free chlorine 0.5, pH 7.4, alkalinity 100, cyanuric acid 40, calcium hardness 500. Fill water: calcium hardness 300. No shock.
- **Products:** `P-CAH` is chosen.

| Step | Do | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- |
| 1 | Chlorine with `P-LIQ` in place of `P-CAH` (`R-16`): (2 − 0.5) × 13.816 / 0.138 = 150.2 | 150 mL | 2 h | free chlorine 2 |

No drain step: the fill water (300) is above the aim (250). Swim after step 1. **Messages:**

- "Calcium hardness is high: prefer chlorine without calcium."
- "The refill water already has the value aimed for or more: replacing water will not help."
- "Calcium hardness is high: this plan uses liquid chlorine, not calcium hypochlorite, which would add more calcium." (`R-16`)

### `EX-10`: high calcium hardness that draining cannot fix, shock

- **Pool:** oval 6 × 3 m, water 1.0 to 1.4 m deep: `V` = 16.956 m³ (`VOL-OVAL`).
- **Readings:** free chlorine 4, pH 7.4, alkalinity 100, cyanuric acid 40, calcium hardness 450. Fill water: calcium hardness 250. A shock is asked for.
- **Products:** `P-DIC` is chosen.

| Step | Do | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- |
| 1 | After sunset, shock with `P-LIQ`, not `P-DIC` (`R-13`) or `P-CAH` (`R-16`): level = larger of 10 and 0.4 × 40 = 16; (16 − 4) × 16.956 / 0.138 = 1,474.4 | 1,474 mL (1.47 L) | 4 h | free chlorine 14 |
| 2 | Add nothing; keep filtering and test again until free chlorine is 1–3 | none | 6 h, or until the next day `[S2]`; repeat if still above 3 | free chlorine 2.5, pH 7.4 |

No drain step: the fill water (250) is at the aim. Swim only after step 2. **Messages:**

- "Calcium hardness is high: prefer chlorine without calcium."
- "The refill water already has the value aimed for or more: replacing water will not help."
- "The chosen chlorine is not suited here: the plan uses liquid chlorine."
- "Calcium hardness is high: this plan uses liquid chlorine, not calcium hypochlorite, which would add more calcium." (`R-16`)
- "Free chlorine is high: the chlorine in this plan is for the shock. Do not swim until it is back in range." (`R-15`)

**Real products** (`R-19` to `R-23`). In `EX-11` to `EX-15` a pool with no cyanuric acid or calcium hardness reading has neither step. `EX-11`, `EX-13`, `EX-14` and `EX-15` use the `EX-1` pool, `V` = 44.8 m³; `EX-12` uses the `EX-2` pool, `V` = 13.816 m³.

### `EX-11`: the owner's chlorine and Montreal pH raiser

- **Readings:** free chlorine 0.5, pH 7.0, alkalinity 100.
- **Products:** `PROD-MONTREAL-BARRILHA`, `PROD-GENCO-LE`.

| Step | Do | Way | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- | --- |
| 1 | Raise pH: 10 × 44.8 | label (range 10–20) | 448 g | 24 h | pH 7.4, alkalinity 105 |
| 2 | Chlorine: 3 × 44.8 = 134.4 | label (range 3–4) | 134 g | 2 h | free chlorine 2 |

Swim after step 2.

### `EX-12`: the owner's Suall pH raiser, a reading the label does not cover

- **Readings:** free chlorine 2, pH 7.1, alkalinity 90.
- **Products:** `PROD-SUALL-BARRILHA`.

| Step | Do | Way | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- | --- |
| 1 | Raise pH: no dose above 7.0 on the label, so its smallest, 10 × 13.816 = 138.2 (`R-20`) | label | 138 g | 24 h | pH 7.4, alkalinity 95 |

Swim after step 1. With pH 6.6 instead, step 1 is 20 × 13.816 = 276.3, **276 g**.

### `EX-13`: the owner's HTH reducer, alkalinity and pH high

- **Readings:** free chlorine 2, pH 7.8, alkalinity 130.
- **Products:** `PROD-HTH-REDUTOR`.

| Step | Do | Way | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- | --- |
| 1 | Lower alkalinity, one part: 5 × 44.8 | label | 224 mL | 6 h | alkalinity 120, pH 7.8 |
| 2 | Lower pH: 5 × 44.8 | label | 224 mL | 6 h | alkalinity 115, pH 7.5 |

Swim after step 2. The amount of step 2 is known only after the retest of step 1 (`R-10`).

### `EX-14`: the owner's Montreal reducer, alkalinity not measured

- **Readings:** free chlorine 2, pH 8.2.
- **Products:** `PROD-MONTREAL-REDUTOR`.

| Step | Do | Way | Amount | Wait | Retest (assumed) |
| --- | --- | --- | --- | --- | --- |
| 1 | First part: half of 10, × 44.8 | label | 224 mL | 12 h | pH 7.8 |
| 2 | Further part, only if pH is still above 7.6: half of 5, × 44.8 | label | 112 mL | 12 h | pH 7.5 |

Swim after step 2. **Advice:** measure total alkalinity.

### `EX-15`: strength in place of a label dose, and a shock

- **Readings:** free chlorine 0.5, pH 7.4, alkalinity 100, cyanuric acid 40, calcium hardness 300.

| Case | Products | Do | Way | Amount | Wait |
| --- | --- | --- | --- | --- | --- |
| No label dose | `PROD-HTH-SMART` | Chlorine: (2 − 0.5) × 44.8 / 0.40 | strength | 168 g | 2 h |
| Shock | `PROD-HIDROALL-MAXHIPO` | Shock, level 16: (16 − 0.5) × 44.8 / 0.65 = 1,068.3 | strength | 1,068 g (1.07 kg) | 4 h |
| Shock with the owner's chlorine | `PROD-GENCO-LE` | Stabilised, so generic `P-CAH`: the same amount, "The chosen chlorine is not suited here" | as generic | 1,068 g (1.07 kg) | 4 h |

Each shock is applied after sunset and followed by the `wait` step of `EX-4`.

### Other label cases

One step each, `V` = 44.8 m³:

| Product | Reading | Working | Amount |
| --- | --- | --- | --- |
| `PROD-HTH-PHPO` | pH 7.1 | 5 × 44.8 | 224 g |
| `PROD-HIDROALL-REDUTOR` | pH 8.0, alkalinity 100 | 23 × 44.8 = 1,030.4 | 1,030 mL (1.03 L) |
| `PROD-HIDROALL-ALCALINIDADE` | alkalinity 60 | 20 × 40 / 10 × 44.8 | 3,584 g (3.58 kg) |

### Routine chlorine dose

`R-24`, the `EX-1` pool, `V` = 44.8 m³. The plan of each has no step. Readings not listed are as in `EX-1`.

| ID | Case | Product | Reading | Working | Shown |
| --- | --- | --- | --- | --- | --- |
| `EX-16` | Daily granulated, the owner's chlorine | `PROD-GENCO-LE` | as `EX-1` | 3 × 44.8 = 134.4 | 134 g, every day |
| `EX-17` | Every other day | `PROD-HTH-TRADICIONAL` | as `EX-1` | 4 × 44.8 = 179.2 | 179 g, every other day |
| `EX-18` | Tablets | `PROD-GENCO-T200` | as `EX-1` | 44.8 / 30 = 1.49, up | 2 tablets, lasting 7–10 days |
| `EX-19` | No published dose | `PROD-HTH-SMART` | as `EX-1` | none | no published routine dose |
| `EX-20` | Stabilised chlorine, high cyanuric acid | `PROD-GENCO-LE` | cyanuric acid 60 | none | no amount; "Cyanuric acid is high: do not add stabilised chlorine." |

## Sources

| ID | Source |
| --- | --- |
| S1 | Abiclor (Brazilian chlor-alkali industry association), [pool treatment manual](https://www.abiclor.com.br/wp-content/uploads/2025/04/manual-piscina-sem-lagrimas-abiclor.pdf): volume formulas p. 25, alkalinity p. 27, pH p. 28, chlorine types p. 33–34, maintenance chlorination p. 35, dose table p. 37, cleaning equipment and flocculants p. 24, initial chlorination p. 35, emptying p. 39, opening a neglected pool p. 40, green water p. 46 |
| S2 | HTH, [calcium hypochlorite product page](https://www.hth.com.br/produtos/cloro-concentrado-tradicional): 1–3 ppm, pH 7.0–7.4, alkalinity 80–120 |
| S3 | Pool & Hot Tub Alliance (PHTA), [Alkalinity fact sheet, 2021](https://www.phta.org/pub/?id=ea5e2253-1866-daac-99fb-ddddeab0439d) |
| S4 | PHTA, [Water Conservation During Droughts fact sheet, 2022](https://www.phta.org/pub/?id=50ffe77d-1866-daac-99fb-9719108d1367): calcium hardness, cyanuric acid |
| S5 | PHTA, [Winterizing technical bulletin, table of levels](https://www.phta.org/pub/?id=095C0401-1866-DAAC-99FB-99416FCE1312) |
| S6 | Genco, [barrilha dose table](https://www.genco.com.br/imagens/tabela-ph-mais-granulado.jpg) (image), from [the product page](https://www.genco.com.br/ph-mais-barrilha/) |
| S7 | Genco, [liquid pH reducer page](https://www.genco.com.br/ph-menos/): pH 7.4–7.6, alkalinity 80–120, hardness 200–400 |
| S8 | Genco, [stabilised granulated chlorine (dichlor)](https://www.genco.com.br/genclor/) |
| S9 | Aquapool (Start Química), [pH and alkalinity reducer technical sheet](https://www.startquimica.com.br/storage/PIM_6766dec4-8b4a-4ca3-b01e-52fac19bd5ff.pdf) |
| S10 | Hidroall, [trichlor tablet page](https://www.hidroall.com.br/produto/max-tricloro-90-pastilha-200g) |
| S11 | Same page as S2: 65% strength; above 3 ppm stop dosing, filter, test again |
| S12 | PHTA, [Trichlor fact sheet](https://www.phta.org/pub/?id=09389576-1866-DAAC-99FB-F58144F4F5DF) |
| S13 | Genco Gencalcio label text, reproduced by retailers [Igarapé Piscinas](https://www.lojaigarapepiscinas.com.br/gencalcio-elevador-de-dureza-calcica-15kg-genco) and [Marol](https://www.marol.com.br/tratamento-para-piscinas/corretivos/corretivo-dureza-calcica-gencalcio-genco-1-5-kg) |
| S14 | HTH, [extra strong alkalinity and pH reducer](https://www.hth.com.br/produtos/redutor-de-alcalinidade-e-ph-extra-forte) |
| S15 | HTH, [liquid pH raiser](https://www.hth.com.br/produtos/elevador-de-ph-liquido) |
| S16 | HTH, [powder pH raiser](https://www.hth.com.br/produtos/elevador-de-ph-po) |
| S17 | Domclor, [trichlor technical sheet](https://www.dominusquimica.com.br/common/uploads/produto/b2e386a3505c74fafcb072c3cb1a7d28.pdf) |
| S18 | HTH, [Cloro Granulado Smart, 40%](https://www.hth.com.br/produtos/cloro-granulado-smart) |
| S19 | Aquapool, [calcium hypochlorite technical sheet](https://www.startquimica.com.br/storage/PIM_be11a03c-7cfa-43fd-a51d-15230144bc31.pdf) |
| S20 | Genco, [200 g trichlor tablets](https://www.genco.com.br/genclor-t200/) |
| S21 | HTH, [powder pH raiser safety sheet](https://www.hth.com.br/file/FDS_HTH%20Elevador%20de%20pH%20Pouch.pdf) |
| S22 | HTH, [liquid pH raiser safety sheet](https://www.hth.com.br/file/FDS_HTH_Elevador%20de%20pH%20Liquido.pdf) |
| S23 | Aquapool, [pH reducer safety sheet](https://www.startquimica.com.br/storage/PIM_f0d18d93-4b95-4652-bf4c-10e1375f8660.pdf) |
| S24 | Genco, [liquid pH reducer dose table](https://www.genco.com.br/imagens/tabela-ph-menos.jpg) (image), from [the product page](https://www.genco.com.br/ph-menos/), which states no strength |
| S25 | HTH, [extra strong reducer safety sheet](https://www.hth.com.br/file/FDS_HTH%20Redutor%20de%20Alcalinidade%20e%20pH%20Extra%20Forte.pdf) |
| S26 | HTH, [chlorine stabiliser safety sheet](https://www.hth.com.br/file/FISPQ%20-%20HTH%20-%20Estabilizador%20de%20Cloro.pdf) |
| S27 | Genco, [pH CERTO alkalinity raiser](https://www.genco.com.br/ph-certo/) |
| S28 | PubChem molar masses: [sodium carbonate](https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/sodium%20carbonate/property/MolecularWeight/CSV), [calcium carbonate](https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/calcium%20carbonate/property/MolecularWeight/CSV), [calcium chloride](https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/calcium%20chloride/property/MolecularWeight/CSV) |
| S29 | Genco, [liquid pH raiser dose table](https://www.genco.com.br/imagens/tabela-ph-mais.jpg) (image), from [the product page](https://www.genco.com.br/ph-mais) |
| S30 | HTH, [alkalinity raiser](https://www.hth.com.br/produtos/elevador-de-alcalinidade) |
| S31 | New Chem (Spain), [chlorine stabiliser technical sheet](https://www.newchem.es/wp-content/uploads/2019/12/ESTABILIZADOR-DE-CLORO.pdf) |
| S32 | HTH, [basic treatment guide](https://www.hth.com.br/como-tratar/tratamento-basico) |
| S33 | PHTA, [pool start-up fact sheet, 2020](https://www.phta.org/pub/?id=33925d23-1866-daac-99fb-dbf23704fd63): calcium chloride and bicarbonate, stabiliser, dissolving |
| S34 | Trouble Free Pool (pool owners' community), [CYA chlorine relationship](https://www.troublefreepool.com/wiki/index.php?title=CYA_Chlorine_Relationship): "Shock FC" is 40% of the CYA level |
| S35 | Illinois Department of Public Health, [hyperchlorination procedure](https://idph.illinois.gov/envhealth/factsheets/Hyperchlorination.htm) |
| S36 | PHTA, [sodium hypochlorite fact sheet](https://www.phta.org/pub/?id=0905861a-1866-daac-99fb-b239bf43994b): adding, protection, shocking |
| S37 | US Centers for Disease Control and Prevention, [preventing swimming-related illnesses](https://www.cdc.gov/healthy-swimming/prevention/index.html): see the drain at the bottom before getting in |
| S38 | Orenda (pool chemical maker), [green pool cleanup](https://procedures.orendatech.com/green-pool-cleanup) |
| S39 | Swim University (pool care guide), [green pool](https://www.swimuniversity.com/green-pool/) |
| S40 | São Paulo State Health Department, [mechanical and alternative control of *Aedes aegypti*](https://portal.saude.sp.gov.br/resources/vetores/homepage/downloads/arquivos-arboviroses/controle_mecanico_e_alternativo_aedes_aegypti.pdf): pools with larvae |
| S41 | HTH, [green water guide](https://hth.com.br/como-tratar/agua-verde) |
| S42 | Swim University (pool care guide), [pool flocculant](https://www.swimuniversity.com/pool-flocculant/): waste setting, manual vacuum, cartridge filters, never at the same time as algaecide |
| S43 | Swim University, [pool stains](https://www.swimuniversity.com/pool-stains/): algaecides with copper, well water and metals |
| S44 | Swim University, [pool algaecide](https://www.swimuniversity.com/pool-algaecide/): chlorine first, algaecide below 5 ppm, copper staining |
| S45 | HTH, [Algicida Choque page](https://www.hth.com.br/produtos/solucao-agua-verde-algicida-choque): copper free, no green stains on hair or lining |

# Dosing rules: targets, products, volume and dose formulas

This is the reference the calculator is checked against. It covers home pools.

- **Sources:** `[S1]`, `[S2]`, … point to [Sources](#sources), all opened on 2026-12-29.
- **Author choice:** a decision made for this calculator, not taken from a source.
- **Estimate:** a figure worked out by the author that no source states.
- **Stable IDs:** `T-` targets, `VOL-` volume formulas, `P-` products and their dose formulas, `R-` rules. Code and tests refer to these; do not renumber them.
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
| `T-TA` | Total alkalinity (alcalinidade total) | yes | 80–120 ppm | 100 ppm (author choice) | `[S1]` `[S2]` `[S3]` |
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
| Free chlorine | Add chlorine: `P-CAH`, `P-DIC`, `P-LIQ` (or `P-TRI` for upkeep). | No product in this list lowers it. Stop adding chlorine, keep the filter running and test again after 6 hours or the next day. Do not swim until it is back in range `[S11]`. |
| pH | Add `P-BAR` or `P-PHUL`. | Add `P-PHDD`, `P-PHDL` or `P-PHDX`. |
| Total alkalinity | Add `P-BIC`. | With pH 7.2 or higher, add acid in parts: `P-PHDD`, `P-PHDL` or `P-PHDX` `[S1]`. With pH below 7.2, add no acid and raise pH first (`R-8`, author choice). |
| Cyanuric acid | Outdoor pool using chlorine without stabiliser: add `P-CYA`. It slows the loss of chlorine to sunlight `[S12]`. | No product lowers it. Stop using stabilised chlorine (`P-DIC`, `P-TRI`) `[S4]`. Above 100 ppm, drain part of the water and refill (`R-DRAIN`) `[S4]` `[S12]`. From 50 to 100 ppm, do not drain (author choice). |
| Calcium hardness | Add `P-CAL`. | No product lowers it. Drain part of the water and refill (`R-DRAIN`) `[S4]` `[S13]`, and prefer chlorine without calcium (`P-LIQ`, `P-DIC`, `P-TRI`) `[S4]`. Keeping pH and alkalinity towards the low end of their ranges offsets the scaling risk `[S4]`. |

Never drain the whole pool: it can crack it or move it and its tiles `[S1]`.

## Rules for applying doses

- `R-2` **Order:** correct total alkalinity first, then pH `[S3]` `[S14]`, then chlorine `[S3]`. The exception is pH below 7.2, which comes before alkalinity (`R-8`, author choice). Calcium hardness and cyanuric acid after those (author choice).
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

Strengths are typical ones. Brands differ, and some granulated chlorine sold as "cloro" is only about 40% `[S18]`, so the shopper should check the label (`R-6`). Algaecide, clarifier, own products and custom strengths are out of scope.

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

Use only when pH is above 7.6 and alkalinity is not above 120 ppm (`R-4`).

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

## Sources

| ID | Source |
| --- | --- |
| S1 | Abiclor (Brazilian chlor-alkali industry association), [pool treatment manual](https://www.abiclor.com.br/wp-content/uploads/2025/04/manual-piscina-sem-lagrimas-abiclor.pdf): volume formulas p. 25, alkalinity p. 27, pH p. 28, chlorine types p. 33–34, dose table p. 37 |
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

# Product database: real products sold in Brazil

The real products the app will offer, with figures read from their makers. It covers the chlorine products, pH raisers and reducers, alkalinity raisers, hardness raisers and chlorine stabilisers of **HTH**, **Genco** and **Hidroall**, plus the owner's products of **Montreal** and **Suall**. Algaecides and flocculants are not in it yet.

**Kinds with nothing to list:** no chlorine stabiliser of the three makers has a usable figure, so the database has none; HTH and Genco have no hardness raiser with one, and Hidroall has no pH raiser with one. See [Left out](#left-out). The generic types remain for these.

Brand and product names are used only to identify the product. This app is not affiliated with, sponsored or endorsed by the makers.

## How to read an entry

- **ID:** stable, `PROD-<maker>-<product>`. Code and tests refer to these; do not rename or reuse them.
- **Type:** a `P-` ID of [DOSING.md](DOSING.md#products): `P-CAH` calcium hypochlorite, `P-DIC` dichlor, `P-TRI` trichlor, `P-LIQ` liquid chlorine, `P-BAR` powder pH raiser, `P-PHUL` liquid pH raiser, `P-PHDL` liquid pH and alkalinity reducer, `P-PHDX` extra strong reducer, `P-BIC` alkalinity raiser, `P-CAL` hardness raiser. The type decides the warnings and side effects. `P-DIC` and `P-TRI` are **stabilised chlorine**.
- **Strength:** available chlorine as the maker states it. "Not published" means the maker gives no figure; the content of the ingredient in a safety sheet is a different quantity and is not used as a strength. Water correctors have no available chlorine: their content, where known, is given with the active ingredient.
- **Label dose:** the figures on the maker's product page or safety sheet. The page is taken to repeat the label (assumption); no printed label of HTH, Genco or Hidroall was read. **Owner's label** means the figures read from the package the owner has, sent on 2026-12-30.
- **Wait:** what the maker says before swimming or testing again.
- **Sources:** `[M1]`, `[M2]`, … point to [Sources](#sources), with the address and the date read.
- **Notes:** where the maker's figures cannot be applied as they are, or differ widely from the generic formula. "Adds about x ppm" is an **estimate**: dose in g/m³ × strength. The rule to apply belongs in `DOSING.md`, not here.

## Summary

| ID | Brand | Name on the label | Type | Strength | Label dose |
| --- | --- | --- | --- | --- | --- |
| `PROD-GENCO-LE` | Genco | L.E. Cloro Granulado Múltipla Ação 3 em 1 | `P-DIC` | 40.8% | 3–4 g/m³ a day |
| `PROD-GENCO-GENCLOR` | Genco | GENCLOR Cloro Granulado Estabilizado | `P-DIC` | 56% | 2–3 g/m³ a day |
| `PROD-GENCO-POOLTRAT` | Genco | POOL-TRAT Cloro Granulado | `P-CAH` | 65% | 3–6 g/m³ a day |
| `PROD-GENCO-TAB3EM1` | Genco | Tabletes Múltipla Ação 3 em 1 (200 g) | `P-TRI` | 85% | 1 tablet per 30 m³ |
| `PROD-GENCO-T200` | Genco | GENCLOR T-200 Tabletes Cloro Estabilizado | `P-TRI` | 90% | 1 tablet per 30 m³ |
| `PROD-GENCO-T20` | Genco | GENCLOR T-20 Tabletes Cloro Estabilizado | `P-TRI` | 90% | 3 tablets per 10 m³ |
| `PROD-HTH-TRADICIONAL` | HTH | Cloro Concentrado Tradicional | `P-CAH` | 65% | 4 g/m³ every other day |
| `PROD-HTH-SMART` | HTH | Cloro Granulado Smart | `P-CAH` | 40% | not published |
| `PROD-HTH-10EM1` | HTH | Cloro Multiação 10 em 1 | `P-CAH` | not published | 4.4 g/m³ every other day |
| `PROD-HTH-DICLORO` | HTH | Dicloro Estabilizado | `P-DIC` | not published | 4 g/m³ every other day |
| `PROD-HIDROALL-HIDROSAN` | Hidroall | Hidrosan | `P-DIC` | 43% | 4 g/m³ |
| `PROD-HIDROALL-HIDROSAN5` | Hidroall | Hidrosan 5 em 1 | `P-DIC` | 43% | 4 g/m³ |
| `PROD-HIDROALL-MAXDICLORO` | Hidroall | Max Dicloro 60 | `P-DIC` | 60% | 4 g/m³ |
| `PROD-HIDROALL-MAXHIPO` | Hidroall | Max Hipoclorito 65 | `P-CAH` | 65% | 4 g/m³ |
| `PROD-HIDROALL-PAST5` | Hidroall | Hidrosan 5 em 1 Pastilha | `P-TRI` | 85.5% | 1 tablet per 30 m³ |
| `PROD-HIDROALL-MAXTRICLORO` | Hidroall | Max Tricloro 90 Pastilha | `P-TRI` | 90% | 1 tablet per 30 m³ |

### Water correctors

| ID | Brand | Name on the label | Type | Label dose |
| --- | --- | --- | --- | --- |
| `PROD-HTH-PHPO` | HTH | Elevador de pH Pó | `P-BAR` | 5 g/m³ at pH 6.8–7.0, 10 below |
| `PROD-GENCO-BARRILHA` | Genco | pH+ MAIS Barrilha | `P-BAR` | table by pH and alkalinity, 13–74 g/m³ |
| `PROD-MONTREAL-BARRILHA` | Montreal | Barrilha pH+ | `P-BAR` | table by pH, 5–40 g/m³ |
| `PROD-SUALL-BARRILHA` | Suall | Elevador de pH Barrilha | `P-BAR` | 10–20 g/m³ at pH 6.8–7.0, 20–40 below |
| `PROD-HTH-PHLIQ` | HTH | Elevador de pH Líquido | `P-PHUL` | 15 mL/m³ at pH 6.8–7.0, 20 below |
| `PROD-GENCO-PHLIQ` | Genco | pH+ MAIS Líquido | `P-PHUL` | 10–20 mL/m³ by pH |
| `PROD-HTH-REDUTOR` | HTH | Redutor de Alcalinidade e pH Extra Forte | `P-PHDX` | 5 mL/m³, 10 above pH 8.0 |
| `PROD-MONTREAL-REDUTOR` | Montreal | Super Redutor | `P-PHDX` | 5 mL/m³, 10 above pH 8.0 |
| `PROD-GENCO-PHMENOS` | Genco | pH- MENOS Líquido | `P-PHDL` | 10 mL/m³, 20 above pH 8.0 |
| `PROD-HIDROALL-REDUTOR` | Hidroall | Redutor de pH e alcalinidade | `P-PHDL` | table by pH and alkalinity, 9–30 mL/m³ |
| `PROD-HTH-ALCALINIDADE` | HTH | Elevador de Alcalinidade | `P-BIC` | 17 g/m³ per 10 ppm |
| `PROD-GENCO-PHCERTO` | Genco | pH CERTO Estabilizante de pH | `P-BIC` | 17 g/m³ per 10 ppm |
| `PROD-HIDROALL-ALCALINIDADE` | Hidroall | Elevador de alcalinidade | `P-BIC` | 20 g/m³ per 10 ppm |
| `PROD-HIDROALL-DUREZA` | Hidroall | Elevador de dureza cálcica | `P-CAL` | 15 g/m³ per 10 ppm |

## What applies to many entries

- **Granulated doses are not gap formulas.** Every granulated label gives a routine dose, or a range, to be adjusted from the next reading. None says how much raises free chlorine from one reading to a target.
- **Other targets.** The app aims at free chlorine 1–3 ppm (`T-FC`), pH 7.2–7.6 (`T-PH`) and alkalinity 80–120 ppm (`T-TA`). Each entry below points out where its maker differs.
- **Genco** asks for free chlorine of 2–4 ppm and allows swimming below **10 ppm** `[M1]` `[M3]` `[M5]`. `DOSING.md` keeps 1–3 ppm before swimming (`R-12`, `R-13`).
- **Tablets** are upkeep in a floating or automatic feeder, not a quick correction, as in `DOSING.md`.

### Genco's 30 g/m³ shock

Genco's pages on [green water](https://www.genco.com.br/problemas-solucoes/algas-agua-verde-e-turva/) and [cloudy water](https://www.genco.com.br/problemas-solucoes/agua-turva-nao-se-enxerga-o-fundo/) say to shock with **30 g/m³** of GENCLOR, POOL-TRAT or L.E. `[M13]` `[M14]`. GENCLOR and L.E. are stabilised chlorine, so this **conflicts with `R-13`**. The shock stays with unstabilised chlorine (`P-CAH` or `P-LIQ`), with the amount worked out by `R-13`, not 30 g/m³.

## Genco

### `PROD-GENCO-LE`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | GENCO L.E. Cloro Granulado Múltipla Ação 3 em 1 (1, 2.5, 7.5 and 10 kg) `[M1]` |
| Type | `P-DIC`, stabilised chlorine: the stabilised-chlorine rules apply |
| Active ingredient | Sodium dichloroisocyanurate dihydrate `[M2]` |
| Strength | 40.8% `[M1]` (the safety sheet lists 40.8% as the concentration of the ingredient `[M2]`) |
| Label dose | 3–4 g/m³, every day; raise it if free chlorine is below 2 ppm at the next test, lower it above 4 ppm `[M1]` |
| Wait | No time published. Use the pool only with free chlorine below 10 ppm `[M1]` |
| Sources | `[M1]` `[M2]` |

Notes: a range, not a formula for a gap; adds about 1.2–1.6 ppm (estimate). The strength is well below the 56% of `P-DIC`, so the generic formula would give too little. Other targets: free chlorine 2–4 ppm, alkalinity 100–120 ppm `[M1]`. In vinyl, fibre or painted pools, dissolve first and use only the clear liquid `[M1]`. Genco also names it for the 30 g/m³ shock, which is not used (above).

### `PROD-GENCO-GENCLOR`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | GENCLOR Cloro Granulado Estabilizado (1 and 10 kg) `[M3]` |
| Type | `P-DIC`, stabilised chlorine |
| Active ingredient | Sodium dichloroisocyanurate dihydrate `[M4]` |
| Strength | 56% `[M3]` `[M4]` |
| Label dose | 2–3 g/m³, every day; adjust to keep 2–4 ppm `[M3]` |
| Wait | No time published. Use the pool only with free chlorine below 10 ppm `[M3]` |
| Sources | `[M3]` `[M4]` |

Notes: a range; adds about 1.1–1.7 ppm (estimate). The page's first step writes "2 a 3 g/m³ (3 gramas por 1.000 litros)" `[M3]`. Other targets: free chlorine 2–4 ppm, alkalinity 100–120 ppm. Genco also names it for the 30 g/m³ shock, which is not used.

### `PROD-GENCO-POOLTRAT`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | POOL-TRAT Cloro Granulado (1, 10 and 40 kg) `[M5]` |
| Type | `P-CAH` |
| Active ingredient | Calcium hypochlorite `[M5]` |
| Strength | 65% `[M5]` |
| Label dose | 3–6 g/m³, every day; adjust to keep 2–4 ppm `[M5]` |
| Wait | No time published. Use the pool only with free chlorine below 10 ppm `[M5]` |
| Sources | `[M5]` |

Notes: a wide range; adds about 2–3.9 ppm (estimate). Other targets: free chlorine 2–4 ppm, alkalinity **80–100** ppm. The product page is online but was not linked from Genco's chlorine list or sitemap on the date read, so it may be discontinued.

### `PROD-GENCO-TAB3EM1`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | GENCO Tabletes Múltipla Ação 3 em 1 (200 g) `[M6]` |
| Type | `P-TRI`, stabilised chlorine |
| Active ingredient | Trichloroisocyanuric acid `[M7]` |
| Strength | 85% `[M6]` (safety sheet: at least 85% `[M7]`) |
| Label dose | 1 tablet per 30 m³ in a feeder, lasting 7–10 days; 50% more in heated pools `[M6]` |
| Wait | Not published `[M6]` |
| Sources | `[M6]` `[M7]` |

Notes: other target: alkalinity 100–120 ppm.

### `PROD-GENCO-T200`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | GENCLOR T-200 Tabletes Cloro Estabilizado (200 g) `[M8]` |
| Type | `P-TRI`, stabilised chlorine |
| Active ingredient | Trichloroisocyanuric acid `[M9]` |
| Strength | 90% `[M8]` (safety sheet: at least 90% `[M9]`) |
| Label dose | 1 tablet per 30 m³ in a feeder, lasting 7–10 days; 50% more in heated pools `[M8]` |
| Wait | Not published `[M8]` |
| Sources | `[M8]` `[M9]` |

Notes: other target: alkalinity 100–120 ppm.

### `PROD-GENCO-T20`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | GENCLOR T-20 Tabletes Cloro Estabilizado (20 g tablets, 900 g pack) `[M10]` |
| Type | `P-TRI`, stabilised chlorine |
| Active ingredient | Trichloroisocyanuric acid `[M10]` |
| Strength | 90% `[M10]` |
| Label dose | 3 tablets per 10 m³ in a feeder, lasting 3–4 days; 50% more in heated pools `[M10]` |
| Wait | Not published `[M10]` |
| Sources | `[M10]` |

Notes: **20 g tablets**, so the generic 200 g tablet rule does not apply. Other target: alkalinity 100–120 ppm.

## HTH

HTH's pages ask for pH **7.0–7.4** and alkalinity 80–120 ppm before chlorine, and free chlorine 1–3 ppm `[M15]` `[M17]` `[M19]`.

### `PROD-HTH-TRADICIONAL`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Cloro Concentrado Tradicional (1, 10 and 45 kg) `[M15]` |
| Type | `P-CAH` |
| Active ingredient | Calcium hypochlorite `[M16]` |
| Strength | 65% `[M15]` |
| Label dose | About 4 g/m³ every other day, preferably at the end of the day (100 g for 25,000 L, 200 g for 50,000 L, 300 g for 75,000 L) `[M15]` |
| Wait | Swim with free chlorine at 1–3 ppm. Below 1 ppm add more and test after 2 hours; above 3 ppm stop, filter and test after 6 hours or the next day `[M15]` |
| Sources | `[M15]` `[M16]` |

Notes: a routine dose; adds about 2.6 ppm (estimate). Other target: pH 7.0–7.4. The footnote under the dose table on this page names "Cloro Aditivado 10 em 1" instead of this product `[M15]`; 4 g/m³ of the Tradicional is also given on the floater page `[M23]`.

### `PROD-HTH-SMART`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Cloro Granulado Smart (10 kg) `[M17]` |
| Type | `P-CAH` |
| Active ingredient | Calcium hypochlorite `[M18]` |
| Strength | 40% `[M17]` |
| Label dose | Not published: the instructions on the page are empty `[M17]`, and the safety sheet gives none `[M18]` |
| Wait | Not published `[M17]` |
| Sources | `[M17]` `[M18]` |

Notes: only the strength can be used. It is far below the 65% of `P-CAH`, so the generic formula would give too little.

### `PROD-HTH-10EM1`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Cloro Multiação 10 em 1 (5.5, 10 and 12 kg) `[M19]` |
| Type | `P-CAH` |
| Active ingredient | Calcium hypochlorite `[M20]` |
| Strength | Not published `[M19]` (safety sheet: calcium hypochlorite 30% to under 50% of the mass `[M20]`) |
| Label dose | About 4.4 g/m³ every other day (100 g for 22,000 L, 200 g for 44,000 L, 300 g for 66,000 L) `[M19]` |
| Wait | Same as `PROD-HTH-TRADICIONAL` `[M19]` |
| Sources | `[M19]` `[M20]` |

Notes: **no strength**, so no formula can be used, only the label's routine dose. Contains a metal sulfate `[M20]`. Dissolve 10 g per litre of water first in vinyl and fibre pools `[M19]`. Other target: pH 7.0–7.4.

### `PROD-HTH-DICLORO`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Dicloro Estabilizado (10 kg) `[M21]` |
| Type | `P-DIC`, stabilised chlorine |
| Active ingredient | Sodium dichloroisocyanurate (troclosene sodium) `[M22]` |
| Strength | Not published `[M21]` (safety sheet: troclosene sodium 50% to under 70% of the mass `[M22]`) |
| Label dose | About 4 g/m³ every other day (90 g for 22,000 L, 180 g for 44,000 L, 270 g for 66,000 L) `[M21]` |
| Wait | Same as `PROD-HTH-TRADICIONAL` `[M21]` |
| Sources | `[M21]` `[M22]` |

Notes: **no strength**, so only the label's routine dose can be used. Contains a little metal sulfate `[M22]`. Other target: pH 7.0–7.4.

## Hidroall

Hidroall's pages ask for alkalinity 80–120 ppm, pH 7.2–7.6, calcium hardness 100–250 ppm (the app's `T-CH` is 200–400) and free chlorine 1–3 ppm `[M24]`–`[M35]`.

For the four granulated products the label gives one fixed starting dose, adjusted daily from the next morning's reading, then weekly or every two weeks. Dissolve it in a bucket of pool water first and filter for 1 hour.

### `PROD-HIDROALL-HIDROSAN`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Hidrosan (1, 2.5, 10 and 50 kg) `[M24]` |
| Type | `P-DIC`, stabilised chlorine |
| Active ingredient | Sodium dichloroisocyanurate dihydrate, with a pH and alkalinity control agent `[M25]` |
| Strength | 43% `[M24]` |
| Label dose | 4 g/m³, then adjust daily to 1–3 ppm `[M24]` |
| Wait | Filter for 1 hour; test the next morning; swim with 1–3 ppm `[M24]` |
| Sources | `[M24]` `[M25]` |

Notes: a single fixed dose; adds about 1.7 ppm (estimate). The strength is well below the 56% of `P-DIC`. Hidroall says it does not lower pH or alkalinity `[M24]`, unlike the side effect `DOSING.md` gives for `P-DIC`.

### `PROD-HIDROALL-HIDROSAN5`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Hidrosan 5 em 1 (1, 2.5, 10 and 50 kg) `[M26]` |
| Type | `P-DIC`, stabilised chlorine |
| Active ingredient | Sodium dichloroisocyanurate dihydrate, with a pH and alkalinity control agent `[M27]` |
| Strength | 43% `[M26]` |
| Label dose | 4 g/m³, then adjust daily to 1–3 ppm `[M26]` |
| Wait | Filter for 1 hour; test the next morning; swim with 1–3 ppm `[M26]` |
| Sources | `[M26]` `[M27]` |

Notes: as `PROD-HIDROALL-HIDROSAN`.

### `PROD-HIDROALL-MAXDICLORO`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Max Dicloro 60 (1, 10 and 45 kg) `[M28]` |
| Type | `P-DIC`, stabilised chlorine |
| Active ingredient | Sodium dichloroisocyanurate `[M29]` |
| Strength | 60% `[M28]` |
| Label dose | 4 g/m³, then adjust daily to 1–3 ppm `[M28]` |
| Wait | Filter for 1 hour; test the next morning; swim with 1–3 ppm `[M28]` |
| Sources | `[M28]` `[M29]` |

Notes: a single fixed dose; adds about 2.4 ppm (estimate).

### `PROD-HIDROALL-MAXHIPO`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Max Hipoclorito 65 (1, 10 and 45 kg) `[M30]` |
| Type | `P-CAH` |
| Active ingredient | Calcium hypochlorite `[M31]` |
| Strength | 65% `[M30]` |
| Label dose | 4 g/m³, then adjust daily to 1–3 ppm `[M30]` |
| Wait | Filter for 1 hour; test the next morning; swim with 1–3 ppm `[M30]` |
| Sources | `[M30]` `[M31]` |

Notes: a single fixed dose; adds about 2.6 ppm (estimate).

### `PROD-HIDROALL-PAST5`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Hidrosan 5 em 1 Pastilha (200 g tablet; 1.4 kg tube, with or without floater) `[M32]` |
| Type | `P-TRI`, stabilised chlorine |
| Active ingredient | Trichloroisocyanuric acid, with functional additives `[M33]` |
| Strength | 85.5% `[M32]` |
| Label dose | Start with 1 tablet of 200 g per 30 m³ in a floating or automatic feeder, then adjust to 1–3 ppm `[M32]` |
| Wait | No swimming time published; check the level after 8 hours `[M32]` |
| Sources | `[M32]` `[M33]` |

Notes: no duration per tablet is published. Can stain fibre and vinyl on direct contact `[M32]`.

### `PROD-HIDROALL-MAXTRICLORO`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Max Tricloro 90 Pastilha (200 g tablet; 800 g and 1.4 kg tubes) `[M34]` |
| Type | `P-TRI`, stabilised chlorine |
| Active ingredient | Trichloroisocyanuric acid `[M35]` |
| Strength | 90% `[M34]` |
| Label dose | Start with 1 tablet of 200 g per 30 m³ in a floating or automatic feeder, then adjust to 1–3 ppm `[M34]` |
| Wait | No swimming time published; check the level after 8 hours `[M34]` |
| Sources | `[M34]` `[M35]` |

Notes: no duration per tablet is published. Can stain fibre and vinyl on direct contact `[M34]`.

## pH raisers

### `PROD-HTH-PHPO`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Elevador de pH Pó (1.5 kg) `[M36]` |
| Type | `P-BAR` |
| Active ingredient | Sodium carbonate, 90–100% `[M37]` |
| Strength | Not published |
| Label dose | 5 g/m³ for pH 6.8 to 7.0; 10 g/m³ below 6.8. Dilute in a bucket of pool water `[M36]` |
| Wait | Filter for 6 hours, then test again. No swimming time published `[M36]` |
| Sources | `[M36]` `[M37]` |

Notes: **much less than the generic table** (21–34 g/m³ at pH 7.0 in `P-BAR`). No alkalinity column, and no dose from pH 7.0 to 7.2. Other target: pH 7.0–7.4.

### `PROD-GENCO-BARRILHA`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | pH+ MAIS Barrilha GENCO (2 kg) `[M38]` |
| Type | `P-BAR` |
| Active ingredient | Sodium carbonate, at least 95% `[M40]` |
| Strength | Not published |
| Label dose | To reach pH 7.5, in g/m³ at alkalinity 80 / 120 ppm: pH 6.4: 46 / 74; 6.6: 38 / 61; 6.8: 30 / 48; 7.0: 21 / 34; 7.2: 13 / 21 `[M39]` |
| Wait | Filter for 30–60 minutes; test after 1 hour; swim 30 minutes after application `[M38]` |
| Sources | `[M38]` `[M39]` `[M40]` |

Notes: this is the table the generic `P-BAR` already uses. The page says to use it when pH is below 7.2 `[M38]`.

### `PROD-MONTREAL-BARRILHA`

| Field | Value |
| --- | --- |
| Brand | Montreal |
| Name on the label | Montreal Barrilha pH+ (2 kg), owner's label |
| Type | `P-BAR` |
| Active ingredient | Sodium carbonate, at least 95% `[M54]` |
| Strength | Not published |
| Label dose | Per 1,000 L, by current pH: 7.6: 0 g; 7.4: 5 g; 7.2: 5 to 10 g; 7.0: 10 to 20 g; 6.8: 20 to 40 g `[M53]`. Dissolve in a bucket and spread around the pool (owner's label, `[M53]`) |
| Wait | Filter on recirculate for some hours; retest the next day and repeat if needed (owner's label). No swimming time on the label |
| Sources | Owner's label (read 2026-12-30), `[M53]` `[M54]` |

Notes: the label says to keep pH 7.2–7.6. The dose table is from the maker's page, not from the photos of the bag. No alkalinity column, and nothing below pH 6.8. The table gives amounts at 7.2 and 7.4, inside the app's range, where the app doses nothing. The page's second table (30 g per 1,000 L) is for settling dirt with aluminium sulfate, not for pH.

### `PROD-SUALL-BARRILHA`

| Field | Value |
| --- | --- |
| Brand | Suall |
| Name on the label | Suall Elevador de pH Barrilha (2 kg), owner's label |
| Type | `P-BAR` |
| Active ingredient | Not on the label: it could not be read in the photo and was not given by the owner. "Barrilha" in the name is the usual word for sodium carbonate |
| Strength | Not published |
| Label dose | Per 1,000 L: below pH 6.8, 20 to 40 g; 6.8 to 7.0, 10 to 20 g; no dose given above 7.0. Dissolve in about 10 L and spread over the surface (owner's label) |
| Wait | Recirculate at least 3 hours; retest after 24 hours. No swimming time on the label |
| Sources | Owner's label (read 2026-12-30) |

Notes: ideal pH 7.2–7.6; the label says to correct alkalinity (80–120 ppm) first. Ranges, no alkalinity column, and no dose from pH 7.0 to 7.2.

### `PROD-HTH-PHLIQ`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Elevador de pH Líquido (1 L) `[M41]` |
| Type | `P-PHUL` |
| Active ingredient | Sodium hydroxide, 10% to under 20% `[M42]` |
| Strength | Not published |
| Label dose | 15 mL/m³ for pH 6.8 to 7.0; 20 mL/m³ below 6.8. Dilute in a bucket of pool water `[M41]` |
| Wait | Filter for 2 hours, then test again; swim 1 hour after application, with the values in range `[M41]` |
| Sources | `[M41]` `[M42]` |

Notes: no dose from pH 7.0 to 7.2. More than the generic `P-PHUL` rate (10 and 15 mL/m³ in the same bands). Other target: pH 7.0–7.4.

### `PROD-GENCO-PHLIQ`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | pH+ MAIS Líquido GENCO (1 L) `[M43]` |
| Type | `P-PHUL` |
| Active ingredient | Sodium hydroxide, 15–20% `[M45]` |
| Strength | Not published |
| Label dose | To reach pH 7.5: 10 mL/m³ for pH 7.0 to 7.2; 15 for 6.8 to 7.0; 20 below 6.8 `[M44]`. Dilute in a bucket `[M43]` |
| Wait | Filter at least 30–60 minutes; test after 2 hours or the next day; swim 30 minutes after application `[M43]` |
| Sources | `[M43]` `[M44]` `[M45]` |

Notes: this is the table the generic `P-PHUL` already uses.

## pH and alkalinity reducers

### `PROD-HTH-REDUTOR`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Redutor de Alcalinidade e pH Extra Forte (1 L) `[M46]` |
| Type | `P-PHDX`; a saved `P-PHDX` choice stands for this product's figures |
| Active ingredient | Hydrochloric acid, 20% to under 25% `[M47]` |
| Strength | Not published |
| Label dose | Alkalinity above 120 ppm: 5 mL/m³; pH 7.4 to 8.0: 5 mL/m³; pH above 8.0: 10 mL/m³. Each 5 mL/m³ lowers alkalinity by 10 ppm and pH by 0.2. Poured straight into the pool `[M46]` |
| Wait | Filter for 6 hours, then test again; swim 1 hour after application, with the values in range `[M46]` |
| Sources | `[M46]` `[M47]` |

Notes: the owner has this product. The page doses from pH 7.4; the app lowers pH only above 7.6 (`T-PH`). Other target: pH 7.0–7.4. The page says to adjust alkalinity before looking at pH, and that it may be applied with other products, which the app does not follow (`SAFE-1`). The claimed drop is larger than the acid content can give (see [DOSING.md](DOSING.md#lowering-total-alkalinity)). Same figures as `S14` and `S25` there.

### `PROD-MONTREAL-REDUTOR`

| Field | Value |
| --- | --- |
| Brand | Montreal |
| Name on the label | Montreal Super Redutor (liquid, 1 L; corrosive, "Perigo"), owner's label |
| Type | `P-PHDX` |
| Active ingredient | Liquid mixture: hydrochloric acid 32% and sodium bisulfate 10% `[M56]` |
| Strength | Not published |
| Label dose | pH 7.6 to 8.0 or alkalinity above 120 ppm: 5 mL per 1,000 L; pH above 8.0: double. Dilute in a bucket of water. Correct gradually, no shock dose (owner's label; same figures in `[M55]`) |
| Wait | Filter on recirculate with the pump running 2 to 4 hours; retest the next morning and repeat if needed; wait 2 hours before swimming (owner's label) |
| Sources | Owner's label (read 2026-12-30), `[M55]` `[M56]` |

Notes: no drop in ppm or pH is stated per dose, so the label gives no rate for a gap. A stronger acid than the generic `P-PHDX` (20–25%) at the same dose.

### `PROD-GENCO-PHMENOS`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | pH - MENOS Líquido GENCO (1 L) `[M48]` |
| Type | `P-PHDL` |
| Active ingredient | Hydrochloric acid, 30–35%; aluminium polychloride, at most 1% `[M50]` |
| Strength | Not published |
| Label dose | pH 7.8 to 8.0: 10 mL/m³; above 8.0: 20 mL/m³. Alkalinity: 10 mL/m³ per 10 ppm `[M49]`. Dilute in a bucket `[M48]` |
| Wait | Filter at least 30–60 minutes; test the next day; swim 30 minutes after application `[M48]` |
| Sources | `[M48]` `[M49]` `[M50]` |

Notes: this is the table the generic `P-PHDL` already uses. The page acts on pH above 7.8 and aims at 7.4–7.6.

### `PROD-HIDROALL-REDUTOR`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Redutor de pH e alcalinidade (1 L) `[M51]` |
| Type | `P-PHDL` |
| Active ingredient | Hydrochloric acid; content not published (industrial secret) `[M52]` |
| Strength | Not published |
| Label dose | Alkalinity above 120 ppm: 15 mL/m³ per 10 ppm `[M51]`. For pH, in mL/m³ at alkalinity 80 / 100 / 120 ppm: pH 7.6: 9 / 12 / 14; 7.8: 14 / 18 / 21; 8.0: 19 / 23 / 27; 8.2: 21 / 26 / 30; 7.4: 0 `[M57]`. Dilute in a bucket `[M51]` |
| Wait | Filter on recirculate for 1 hour; test the next day. No swimming time published `[M51]` |
| Sources | `[M51]` `[M52]` `[M57]` |

Notes: **more than the generic `P-PHDL`** (10 mL/m³ per 10 ppm and at pH 7.8–8.0). The table doses at pH 7.6, which is in the app's range. The table image states no volume; "per m³" is from the page text.

## Alkalinity raisers

### `PROD-HTH-ALCALINIDADE`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Elevador de Alcalinidade (2 kg) `[M58]` |
| Type | `P-BIC` (taken from its use and dose) |
| Active ingredient | Not published. The sheet lists only sodium carbonate, 1% to under 5%, as a hazardous ingredient `[M59]` |
| Strength | Not published |
| Label dose | 17 g/m³ raises alkalinity about 10 ppm. Dilute in a bucket and spread along the sides `[M58]` |
| Wait | Filter for 6 hours, then test again; swim 1 hour after application, with the values in range `[M58]` |
| Sources | `[M58]` `[M59]` |

Notes: same rate as the generic `P-BIC`.

### `PROD-GENCO-PHCERTO`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | pH CERTO Estabilizante de pH (2 kg) `[M60]` |
| Type | `P-BIC`. It is **not** a chlorine stabiliser |
| Active ingredient | Sodium bicarbonate, at least 95% `[M61]` |
| Strength | Not published |
| Label dose | 17 g/m³ raises alkalinity 10 ppm; straight into the pool or dissolved first `[M60]` |
| Wait | Filter for 30–60 minutes; test pH the next day. No swimming time published `[M60]` |
| Sources | `[M60]` `[M61]` |

Notes: same rate as the generic `P-BIC`.

### `PROD-HIDROALL-ALCALINIDADE`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Elevador de alcalinidade (2 kg) `[M62]` |
| Type | `P-BIC` |
| Active ingredient | Sodium hydrogen carbonate, 100% `[M63]` |
| Strength | Not published |
| Label dose | 20 g/m³ raises alkalinity 10 ppm `[M62]` |
| Wait | Filter on recirculate for 3 hours; use the pool with alkalinity 80–120 ppm and free chlorine 1–3 ppm; check pH after 24 hours `[M62]` |
| Sources | `[M62]` `[M63]` |

Notes: more than the generic `P-BIC` rate (17 g/m³).

## Hardness raisers

### `PROD-HIDROALL-DUREZA`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Elevador de dureza cálcica (5 kg), also called HidroCálcio `[M64]` |
| Type | `P-CAL` |
| Active ingredient | Calcium chloride; the sheet gives "calcium chloride and inerts, 100%" `[M65]` |
| Strength | Not published |
| Label dose | 15 g/m³ raises calcium hardness 10 ppm. Dilute in a bucket `[M64]` |
| Wait | Filter on recirculate for 30 minutes, then the pool may be used; check pH and alkalinity the next day `[M64]` |
| Sources | `[M64]` `[M65]` |

Notes: same rate as the generic `P-CAL`. Other target: hardness 100–250 ppm, below the app's `T-CH` of 200–400.

## Chlorine stabilisers

None of the three makers has one with a usable figure. See [Left out](#left-out).

## Left out

| Product | Reason |
| --- | --- |
| Liquid chlorine (`P-LIQ`) of HTH, Genco or Hidroall | None was found on the three makers' sites on 2026-12-30 ([HTH list](https://www.hth.com.br/produtos), [Genco sitemap](https://www.genco.com.br/sitemap.xml), [Hidroall liquids](https://www.hidroall.com.br/produtos/liquidos)). The generic `P-LIQ` remains. |
| HTH Cloro Flutuador `[M23]` | No usable figure: no strength, and the dose is a floater opening by pool size, not an amount. It mixes trichlor and dichlor. |
| Pace products (HTH's menu links to [a separate brand site](https://www.cloropace.com.br/)) | Another brand name, outside the three listed; its figures were not read. |
| Hidrosan Penta, HCL Plus and HCL Penta (Hidroall) | Seen in shop listings only, not on [Hidroall's chlorine list](https://www.hidroall.com.br/produtos/cloros): no figure from the maker. |
| GENCO Super Tratamento Semanal Oxigenco | Not chlorine: potassium monopersulfate ([safety sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo13.pdf), read 2026-12-30). |
| HTH Estabilizador de Cloro (stabiliser) | No usable figure: only a [safety sheet](https://www.hth.com.br/file/FISPQ%20-%20HTH%20-%20Estabilizador%20de%20Cloro.pdf) (revision of 06.04.2020, read 2026-12-30), with cyanuric acid content 99–100% and no dose. It has no page on [HTH's product list](https://www.hth.com.br/produtos). |
| Genco chlorine stabiliser | None found in [Genco's sitemap](https://www.genco.com.br/sitemap.xml) or [safety sheet list](https://www.genco.com.br/downloads/fispq/), read 2026-12-30. |
| Hidroall chlorine stabiliser | None found on [Hidroall's site](https://www.hidroall.com.br/produtos/auxiliares), read 2026-12-30. |
| HTH hardness raiser | None on [HTH's product list](https://www.hth.com.br/produtos), read 2026-12-30. |
| Genco Gencalcio (hardness raiser) | No figure from the maker: its [address](https://www.genco.com.br/gencalcio/) showed only the general catalogue, and it has no sheet on [Genco's list](https://www.genco.com.br/downloads/fispq/) (read 2026-12-30). The label text that `S13` of `DOSING.md` cites comes from shops. |
| Hidroall Elevador de pH (liquid, 1 L) | No usable figure: the [product page](https://www.hidroall.com.br/produto/elevador-de-ph-1l)'s dose table gives mL with no water volume (read 2026-12-30). |
| Hidroall Elevador de pH (barrilha, 2 kg) | No usable figure: the [product page](https://www.hidroall.com.br/produto/elevador-de-ph-barrilha-2kg) shows the liquid product's table, in mL, for this powder (read 2026-12-30). |

## Sources

All read on 2026-12-30. "Sheet" is the maker's safety sheet (FDS).

| ID | Source | Date read |
| --- | --- | --- |
| M1 | Genco, [L.E. product page](https://www.genco.com.br/genco-le/) | 2026-12-30 |
| M2 | Genco, [L.E. sheet, rev. 11](https://www.genco.com.br/imagens/produtos/produto-arquivo11.pdf) | 2026-12-30 |
| M3 | Genco, [GENCLOR product page](https://www.genco.com.br/genclor/) | 2026-12-30 |
| M4 | Genco, [GENCLOR sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo8.pdf) | 2026-12-30 |
| M5 | Genco, [POOL-TRAT product page](https://www.genco.com.br/pool-trat/) | 2026-12-30 |
| M6 | Genco, [3 em 1 tablets page](https://www.genco.com.br/multipla-acao-3em1-t-200/) | 2026-12-30 |
| M7 | Genco, [3 em 1 tablets sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo12.pdf) | 2026-12-30 |
| M8 | Genco, [GENCLOR T-200 page](https://www.genco.com.br/genclor-t200/) | 2026-12-30 |
| M9 | Genco, [GENCLOR T-200 sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo10.pdf) | 2026-12-30 |
| M10 | Genco, [GENCLOR T-20 page](https://www.genco.com.br/genclor-t20/) | 2026-12-30 |
| M13 | Genco, [green water page](https://www.genco.com.br/problemas-solucoes/algas-agua-verde-e-turva/) | 2026-12-30 |
| M14 | Genco, [cloudy water page](https://www.genco.com.br/problemas-solucoes/agua-turva-nao-se-enxerga-o-fundo/) | 2026-12-30 |
| M15 | HTH, [Concentrado Tradicional page](https://www.hth.com.br/produtos/cloro-concentrado-tradicional) | 2026-12-30 |
| M16 | HTH, [Tradicional sheet](https://www.hth.com.br/file/6e093197a09cff73df31b9638912e98f.pdf) | 2026-12-30 |
| M17 | HTH, [Granulado Smart page](https://www.hth.com.br/produtos/cloro-granulado-smart) | 2026-12-30 |
| M18 | HTH, [Smart sheet](https://www.hth.com.br/file/FDS_HTH%20Smart.pdf) | 2026-12-30 |
| M19 | HTH, [Multiação 10 em 1 page](https://www.hth.com.br/produtos/cloro-multicao-10em1) | 2026-12-30 |
| M20 | HTH, [10 em 1 sheet](https://www.hth.com.br/file/9ee89c478e5fd1239effef5d9235b665.pdf) | 2026-12-30 |
| M21 | HTH, [Dicloro Estabilizado page](https://www.hth.com.br/produtos/dicloro-estabilizado) | 2026-12-30 |
| M22 | HTH, [Dicloro sheet](https://www.hth.com.br/file/FDS_HTH%20Dicloro%20Multia%C3%A7%C3%A3o.pdf) | 2026-12-30 |
| M23 | HTH, [Cloro Flutuador page](https://www.hth.com.br/produtos/cloro-flutuador) | 2026-12-30 |
| M24 | Hidroall, [Hidrosan page](https://www.hidroall.com.br/produto/hidrosan-10kg) | 2026-12-30 |
| M25 | Hidroall, [Hidrosan sheet](https://www.hidroall.com.br/api/media/file/FDS049_HIDROSAN_ABNT14725.pdf) | 2026-12-30 |
| M26 | Hidroall, [Hidrosan 5 em 1 page](https://www.hidroall.com.br/produto/hidrosan-5-em-1-10kg) | 2026-12-30 |
| M27 | Hidroall, [Hidrosan 5 em 1 sheet](https://www.hidroall.com.br/api/media/file/FDS050_%20HIDROSAN5EM1_ABNT14725_TERRESTRE.pdf) | 2026-12-30 |
| M28 | Hidroall, [Max Dicloro 60 page](https://www.hidroall.com.br/produto/max-dicloro-60-10kg) | 2026-12-30 |
| M29 | Hidroall, [Max Dicloro 60 sheet](https://www.hidroall.com.br/api/media/file/FDS051_MAXDICLORO60_ABNT14725.pdf) | 2026-12-30 |
| M30 | Hidroall, [Max Hipoclorito 65 page](https://www.hidroall.com.br/produto/max-hipoclorito-65-10kg) | 2026-12-30 |
| M31 | Hidroall, [Max Hipoclorito 65 sheet](https://www.hidroall.com.br/api/media/file/FDS052_MAXHIPOCLORITO65_ABNT14725.pdf) | 2026-12-30 |
| M32 | Hidroall, [Hidrosan 5 em 1 Pastilha page](https://www.hidroall.com.br/produto/hidrosan-5-em-1-pastilha-200g) | 2026-12-30 |
| M33 | Hidroall, [Pastilha sheet](https://www.hidroall.com.br/api/media/file/FDS054_HIDROSAN_%205EM1_PASTILHA_NORMA14725.pdf) | 2026-12-30 |
| M34 | Hidroall, [Max Tricloro 90 page](https://www.hidroall.com.br/produto/max-tricloro-90-pastilha-200g) | 2026-12-30 |
| M35 | Hidroall, [Max Tricloro 90 sheet](https://www.hidroall.com.br/api/media/file/FDS053_MAXTRICLORO90%20_ABNT14725.pdf) | 2026-12-30 |
| M36 | HTH, [powder pH raiser page](https://www.hth.com.br/produtos/elevador-de-ph-po) | 2026-12-30 |
| M37 | HTH, [powder pH raiser sheet](https://www.hth.com.br/file/FDS_HTH%20Elevador%20de%20pH%20Pouch.pdf) | 2026-12-30 |
| M38 | Genco, [pH+ MAIS Barrilha page](https://www.genco.com.br/ph-mais-barrilha/) | 2026-12-30 |
| M39 | Genco, [barrilha dose table](https://www.genco.com.br/imagens/tabela-ph-mais-granulado.jpg) (image) | 2026-12-30 |
| M40 | Genco, [barrilha sheet, rev. 16](https://www.genco.com.br/imagens/produtos/produto-arquivo24.pdf) | 2026-12-30 |
| M41 | HTH, [liquid pH raiser page](https://www.hth.com.br/produtos/elevador-de-ph-liquido) | 2026-12-30 |
| M42 | HTH, [liquid pH raiser sheet](https://www.hth.com.br/file/FDS_HTH_Elevador%20de%20pH%20Liquido.pdf) | 2026-12-30 |
| M43 | Genco, [pH+ MAIS Líquido page](https://www.genco.com.br/ph-mais) | 2026-12-30 |
| M44 | Genco, [liquid raiser dose table](https://www.genco.com.br/imagens/tabela-ph-mais.jpg) (image) | 2026-12-30 |
| M45 | Genco, [liquid raiser sheet, rev. 13](https://www.genco.com.br/imagens/produtos/produto-arquivo47.pdf) | 2026-12-30 |
| M46 | HTH, [extra strong reducer page](https://www.hth.com.br/produtos/redutor-de-alcalinidade-e-ph-extra-forte) | 2026-12-30 |
| M47 | HTH, [extra strong reducer sheet](https://www.hth.com.br/file/FDS_HTH%20Redutor%20de%20Alcalinidade%20e%20pH%20Extra%20Forte.pdf) | 2026-12-30 |
| M48 | Genco, [pH- MENOS page](https://www.genco.com.br/ph-menos/) | 2026-12-30 |
| M49 | Genco, [reducer dose table](https://www.genco.com.br/imagens/tabela-ph-menos.jpg) (image) | 2026-12-30 |
| M50 | Genco, [pH- MENOS sheet, rev. 17](https://www.genco.com.br/imagens/produtos/produto-arquivo25.pdf) | 2026-12-30 |
| M51 | Hidroall, [reducer page](https://www.hidroall.com.br/produto/redutor-de-ph-e-alcalinidade-1l) | 2026-12-30 |
| M52 | Hidroall, [reducer sheet](https://www.hidroall.com.br/api/media/file/FDS057_REDUTORPH_ALCALINIDADE_ABNT14725.pdf) | 2026-12-30 |
| M53 | Montreal, [Barrilha pH+ page](https://www.montrealpiscinas.com.br/produto/montreal-barrilha-ph/) | 2026-12-30 |
| M54 | Montreal, [Barrilha pH+ sheet, rev. 05](https://www.montrealpiscinas.com.br/wp-content/uploads/2020/12/FDS_BARRILHA_pH_15-1.pdf) | 2026-12-30 |
| M55 | Montreal, [Super Redutor page](https://www.montrealpiscinas.com.br/produto/montreal-super-redutor/) | 2026-12-30 |
| M56 | Montreal, [Super Redutor sheet, rev. 02](https://www.montrealpiscinas.com.br/wp-content/uploads/2022/01/FDS_MONTREAL_SUPER_REDUTOR_18-1-1.pdf) | 2026-12-30 |
| M57 | Hidroall, [reducer dose table](https://www.hidroall.com.br/api/media/file/Redutor%20de%20pH%20e%20Alcalinidade.png) (image) | 2026-12-30 |
| M58 | HTH, [alkalinity raiser page](https://www.hth.com.br/produtos/elevador-de-alcalinidade) | 2026-12-30 |
| M59 | HTH, [alkalinity raiser sheet](https://www.hth.com.br/file/FDS_HTH%20Elevador%20de%20Alcalinidade.pdf) | 2026-12-30 |
| M60 | Genco, [pH CERTO page](https://www.genco.com.br/ph-certo/) | 2026-12-30 |
| M61 | Genco, [pH CERTO sheet, rev. 16](https://www.genco.com.br/imagens/produtos/produto-arquivo23.pdf) | 2026-12-30 |
| M62 | Hidroall, [alkalinity raiser page](https://www.hidroall.com.br/produto/elevador-de-alcalinidade-2kg) | 2026-12-30 |
| M63 | Hidroall, [alkalinity raiser sheet](https://www.hidroall.com.br/api/media/file/FDS061_ELEVADOR_ALCALINIDADE_ABNT14725.pdf) | 2026-12-30 |
| M64 | Hidroall, [hardness raiser page](https://www.hidroall.com.br/produto/elevador-de-dureza-calcica-5kg) | 2026-12-30 |
| M65 | Hidroall, [hardness raiser sheet](https://www.hidroall.com.br/api/media/file/FDS062_ELEVADOR_DUREZACALCICA_HIDROCALCIO_ABNT14725.pdf) | 2026-12-30 |

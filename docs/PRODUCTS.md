# Product database: real products sold in Brazil

The real products the app will offer, with figures read from their makers. It covers the chlorine products, pH raisers and reducers, alkalinity raisers, hardness raisers and chlorine stabilisers of **HTH**, **Genco** and **Hidroall**, the owner's chlorine of **Hidroazul**, algaecides of HTH, Genco, Hidroall and **Hidroazul**, flocculants of HTH, Genco, Hidroall and **Suall**, plus the owner's water correctors of **Montreal** and **Suall**. Other product kinds, including clarifiers that do not also flocculate, are not in it. Algaecides and flocculants are not part of the dose plan.

**Kinds with nothing to list:** no chlorine stabiliser of the three makers has a usable figure, so the database has none; HTH and Genco have no hardness raiser with one, and Hidroall has no pH raiser with one. See [Left out](#left-out). The generic types remain for these.

Brand and product names are used only to identify the product. This app is not affiliated with, sponsored or endorsed by the makers.

## How to read an entry

- **ID:** stable, `PROD-<maker>-<product>`. Code and tests refer to these; do not rename or reuse them.
- **Type:** a `P-` ID of [DOSING.md](DOSING.md#products): `P-CAH` calcium hypochlorite, `P-DIC` dichlor, `P-TRI` trichlor, `P-LIQ` liquid chlorine, `P-BAR` powder pH raiser, `P-PHUL` liquid pH raiser, `P-PHDL` liquid pH and alkalinity reducer, `P-PHDX` extra strong reducer, `P-BIC` alkalinity raiser, `P-CAL` hardness raiser. The type decides the warnings and side effects. `P-DIC` and `P-TRI` are **stabilised chlorine**. Algaecides and flocculants have no `P-` ID; their type is written in words.
- **Strength:** available chlorine as the maker states it. "Not published" means the maker gives no figure; the content of the ingredient in a safety sheet is a different quantity and is not used as a strength. Water correctors have no available chlorine: their content, where known, is given with the active ingredient.
- **Label dose:** the figures on the maker's product page or safety sheet. The page is taken to repeat the label (assumption); no printed label of HTH, Genco or Hidroall was read. **Owner's label** means the figures read from the package the owner has, sent on 2026-12-30 (Hidroazul's chlorine: 2027-01-01). Suall's flocculant is read from the owner's photos of its bag, and the Hidroazul algaecide comes from shop pages.
- **Wait:** what the maker says before swimming or testing again. For algaecides and flocculants it also gives the filtering and settling times.
- **Gap from chlorine** and **Steps** (algaecides and flocculants only): the time the maker asks between the product and chlorine, and the maker's procedure, shortened. "Not on the label" means no time is given, not that none is needed.
- **Sources:** `[M1]`, `[M2]`, … point to [Sources](#sources), with the address and the date read.
- **Notes:** where the maker's figures cannot be applied as they are, or differ widely from the generic formula. "Adds about x ppm" is an **estimate**: dose in g/m³ × strength. The rule to apply belongs in `DOSING.md`, not here.
- **Dosing rule:** how the plan doses with each chlorine product and water corrector (label figures or strength) is in [DOSING.md](DOSING.md#r-23-the-way-for-each-entry) `R-23`, with `R-19` to `R-22`.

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
| `PROD-HIDROAZUL-DICLORO` | Hidroazul | Cloro Dicloro Orgânico | `P-DIC` | 56% | 2 g/m³ every other day; 10 g/m³ shock |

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

### Algaecides and flocculants

| ID | Brand | Name on the label | Type | Label dose | Gap from chlorine |
| --- | --- | --- | --- | --- | --- |
| `PROD-HTH-ALGCHOQUE` | HTH | Algicida Choque | Algaecide | 7 mL/m³ | not on the label |
| `PROD-HTH-ALGMANUT` | HTH | Algicida de Manutenção | Algaecide | 5 mL/m³ a week | 10 min after chlorine |
| `PROD-HTH-ULTRACLEAR` | HTH | Ultra Clear | Algaecide, also settles dirt | 10 mL/m³ a week | 10 min after chlorine |
| `PROD-GENCO-ALGCHOQUE` | Genco | Algicida de Choque | Algaecide | 5–7 mL/m³ | 12 h |
| `PROD-GENCO-ALGMANUT` | Genco | Algicida de Manutenção | Algaecide | 3–5 mL/m³ a week | 12 h |
| `PROD-GENCO-GENPOOL` | Genco | GENPOOL Algicida sem Cobre | Algaecide | 20–30 mL/m³ shock; 10 mL/m³ a week | not on the label |
| `PROD-HIDROALL-ALGCHOQUE` | Hidroall | Algicida de Choque | Algaecide | 6 mL/m³ | not on the label |
| `PROD-HIDROALL-ALGMANUT` | Hidroall | Algicida de Manutenção | Algaecide | 4 mL/m³ a week | not on the label |
| `PROD-HIDROAZUL-ALGCHOQUE` | Hidroazul | Algicida Choque | Algaecide (shop sources) | 7 mL/m³ | at least 8 h |
| `PROD-HTH-MAXFLOC` | HTH | Clarifica Maxfloc | Flocculant and clarifier | 6 mL/m³ | 10 min after chlorine |
| `PROD-HTH-AGUATURVA` | HTH | Solução Água Turva | Flocculant and clarifier | 20 mL/m³ | not on the label |
| `PROD-GENCO-GENFLOC` | Genco | Clarificante e Auxiliar de Filtração GENFLOC | Flocculant and clarifier | 3–6 mL/m³ | not on the label |
| `PROD-GENCO-SULFATO` | Genco | Sulfato de Alumínio | Flocculant | 40 g/m³ | not on the label |
| `PROD-HIDROALL-HIDROFLOC` | Hidroall | Hidrofloc | Flocculant and clarifier | 3–6 mL/m³ | not on the label |
| `PROD-HIDROALL-SULFATO` | Hidroall | Sulfato de alumínio | Flocculant | 30 g/m³ | not on the label |
| `PROD-SUALL-SULFATO` | Suall | Decantador de Impurezas, Sulfato de Alumínio | Flocculant | 40 g/m³ | not on the label |

## What applies to many entries

- **Granulated doses are not gap formulas.** Every granulated label gives a routine dose, or a range, to be adjusted from the next reading. None says how much raises free chlorine from one reading to a target.
- **Other targets.** The app aims at free chlorine 1–3 ppm (`T-FC`), pH 7.2–7.6 (`T-PH`) and alkalinity 80–120 ppm (`T-TA`). Each entry below points out where its maker differs.
- **Genco** asks for free chlorine of 2–4 ppm and allows swimming below **10 ppm** `[M1]` `[M3]` `[M5]`. `DOSING.md` keeps 1–3 ppm before swimming (`R-12`, `R-13`).
- **Tablets** are upkeep in a floating or automatic feeder, not a quick correction, as in `DOSING.md`.
- **Algaecides do not replace chlorine**, and in `DOSING.md` `R-17` one is only an optional step after the chlorine shock. Several contain quaternary ammonium compounds or polymers, or copper (safety sheets and listings below). Keep them apart from chlorine in storage and never mix them (`SAFE-4`), even where no gap is on the label.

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

## Hidroazul

### `PROD-HIDROAZUL-DICLORO`

| Field | Value |
| --- | --- |
| Brand | Hidroazul |
| Name on the label | Hidroazul Cloro Dicloro Orgânico (10 kg bucket; Reg. M.S. 3.2108.0010), owner's label |
| Type | `P-DIC`, stabilised granulated chlorine |
| Active ingredient | Sodium dichloroisocyanurate dihydrate, 100% |
| Strength | 56% w/w |
| Label dose | Routine: 2 g/m³, every other day. Shock: 10 g/m³. Conditioning: 2 g/m³ every day for 4 weeks (owner's label) |
| Wait | Routine and conditioning: dissolve in a bucket of pool water, spread over the surface, recirculate 2 hours; swim after 30 minutes. Shock: dissolve, spread, recirculate 1 hour, apply a Hidroazul decanter, rest 12 hours, vacuum to drain; swim after vacuuming and with chlorine below 4 ppm (owner's label) |
| Sources | Owner's label (read 2027-01-01) |

Notes: the owner's chlorine. Adds about 1.1 ppm (estimate). The 4-week daily conditioning is left out: the app has no multi-week programmes. The 10 g/m³ shock is recorded but **not used**: this is stabilised chlorine, and the shock stays with unstabilised chlorine (`R-13`). The label says to keep chlorine at 1–3 ppm, pH 7.4–7.6 and alkalinity 100–120 ppm; the app's targets do not change.

## pH raisers

### `PROD-HTH-PHPO`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Elevador de pH Pó (1.5 kg) `[M64]` |
| Type | `P-BAR` |
| Active ingredient | Sodium carbonate, 90–100% `[M65]` |
| Strength | Not published |
| Label dose | 5 g/m³ for pH 6.8 to 7.0; 10 g/m³ below 6.8. Dilute in a bucket of pool water `[M64]` |
| Wait | Filter for 6 hours, then test again. No swimming time published `[M64]` |
| Sources | `[M64]` `[M65]` |

Notes: **much less than the generic table** (21–34 g/m³ at pH 7.0 in `P-BAR`). No alkalinity column, and no dose from pH 7.0 to 7.2. Other target: pH 7.0–7.4.

### `PROD-GENCO-BARRILHA`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | pH+ MAIS Barrilha GENCO (2 kg) `[M66]` |
| Type | `P-BAR` |
| Active ingredient | Sodium carbonate, at least 95% `[M68]` |
| Strength | Not published |
| Label dose | To reach pH 7.5, in g/m³ at alkalinity 80 / 120 ppm: pH 6.4: 46 / 74; 6.6: 38 / 61; 6.8: 30 / 48; 7.0: 21 / 34; 7.2: 13 / 21 `[M67]` |
| Wait | Filter for 30–60 minutes; test after 1 hour; swim 30 minutes after application `[M66]` |
| Sources | `[M66]` `[M67]` `[M68]` |

Notes: this is the table the generic `P-BAR` already uses. The page says to use it when pH is below 7.2 `[M66]`.

### `PROD-MONTREAL-BARRILHA`

| Field | Value |
| --- | --- |
| Brand | Montreal |
| Name on the label | Montreal Barrilha pH+ (2 kg), owner's label |
| Type | `P-BAR` |
| Active ingredient | Sodium carbonate, at least 95% `[M82]` |
| Strength | Not published |
| Label dose | Per 1,000 L, by current pH: 7.6: 0 g; 7.4: 5 g; 7.2: 5 to 10 g; 7.0: 10 to 20 g; 6.8: 20 to 40 g `[M81]`. Dissolve in a bucket and spread around the pool (owner's label, `[M81]`) |
| Wait | Filter on recirculate for some hours; retest the next day and repeat if needed (owner's label). No swimming time on the label |
| Sources | Owner's label (read 2026-12-30), `[M81]` `[M82]` |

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
| Name on the label | HTH Elevador de pH Líquido (1 L) `[M69]` |
| Type | `P-PHUL` |
| Active ingredient | Sodium hydroxide, 10% to under 20% `[M70]` |
| Strength | Not published |
| Label dose | 15 mL/m³ for pH 6.8 to 7.0; 20 mL/m³ below 6.8. Dilute in a bucket of pool water `[M69]` |
| Wait | Filter for 2 hours, then test again; swim 1 hour after application, with the values in range `[M69]` |
| Sources | `[M69]` `[M70]` |

Notes: no dose from pH 7.0 to 7.2. Same rates as the generic `P-PHUL` in both bands (15 mL/m³ from 6.8 to below 7.0, 20 below 6.8). Other target: pH 7.0–7.4.

### `PROD-GENCO-PHLIQ`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | pH+ MAIS Líquido GENCO (1 L) `[M71]` |
| Type | `P-PHUL` |
| Active ingredient | Sodium hydroxide, 15–20% `[M73]` |
| Strength | Not published |
| Label dose | To reach pH 7.5: 10 mL/m³ for pH 7.0 to 7.2; 15 for 6.8 to 7.0; 20 below 6.8 `[M72]`. Dilute in a bucket `[M71]` |
| Wait | Filter at least 30–60 minutes; test after 2 hours or the next day; swim 30 minutes after application `[M71]` |
| Sources | `[M71]` `[M72]` `[M73]` |

Notes: this is the table the generic `P-PHUL` already uses.

## pH and alkalinity reducers

### `PROD-HTH-REDUTOR`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Redutor de Alcalinidade e pH Extra Forte (1 L) `[M74]` |
| Type | `P-PHDX`; a saved `P-PHDX` choice stands for this product's figures |
| Active ingredient | Hydrochloric acid, 20% to under 25% `[M75]` |
| Strength | Not published |
| Label dose | Alkalinity above 120 ppm: 5 mL/m³; pH 7.4 to 8.0: 5 mL/m³; pH above 8.0: 10 mL/m³. Each 5 mL/m³ lowers alkalinity by 10 ppm and pH by 0.2. Poured straight into the pool `[M74]` |
| Wait | Filter for 6 hours, then test again; swim 1 hour after application, with the values in range `[M74]` |
| Sources | `[M74]` `[M75]` |

Notes: the owner has this product. The page doses from pH 7.4; the app lowers pH only above 7.6 (`T-PH`). Other target: pH 7.0–7.4. The page says to adjust alkalinity before looking at pH, and that it may be applied with other products, which the app does not follow (`SAFE-1`). The claimed drop is larger than the acid content can give (see [DOSING.md](DOSING.md#lowering-total-alkalinity)). Same figures as `S14` and `S25` there.

### `PROD-MONTREAL-REDUTOR`

| Field | Value |
| --- | --- |
| Brand | Montreal |
| Name on the label | Montreal Super Redutor (liquid, 1 L; corrosive, "Perigo"), owner's label |
| Type | `P-PHDX` |
| Active ingredient | Liquid mixture: hydrochloric acid 32% and sodium bisulfate 10% `[M84]` |
| Strength | Not published |
| Label dose | pH 7.6 to 8.0 or alkalinity above 120 ppm: 5 mL per 1,000 L; pH above 8.0: double. Dilute in a bucket of water. Correct gradually, no shock dose (owner's label; same figures in `[M83]`) |
| Wait | Filter on recirculate with the pump running 2 to 4 hours; retest the next morning and repeat if needed; wait 2 hours before swimming (owner's label) |
| Sources | Owner's label (read 2026-12-30), `[M83]` `[M84]` |

Notes: no drop in ppm or pH is stated per dose, so the label gives no rate for a gap. A stronger acid than the generic `P-PHDX` (20–25%) at the same dose.

### `PROD-GENCO-PHMENOS`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | pH - MENOS Líquido GENCO (1 L) `[M76]` |
| Type | `P-PHDL` |
| Active ingredient | Hydrochloric acid, 30–35%; aluminium polychloride, at most 1% `[M78]` |
| Strength | Not published |
| Label dose | pH 7.8 to 8.0: 10 mL/m³; above 8.0: 20 mL/m³. Alkalinity: 10 mL/m³ per 10 ppm `[M77]`. Dilute in a bucket `[M76]` |
| Wait | Filter at least 30–60 minutes; test the next day; swim 30 minutes after application `[M76]` |
| Sources | `[M76]` `[M77]` `[M78]` |

Notes: this is the table the generic `P-PHDL` already uses. The page acts on pH above 7.8 and aims at 7.4–7.6.

### `PROD-HIDROALL-REDUTOR`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Redutor de pH e alcalinidade (1 L) `[M79]` |
| Type | `P-PHDL` |
| Active ingredient | Hydrochloric acid; content not published (industrial secret) `[M80]` |
| Strength | Not published |
| Label dose | Alkalinity above 120 ppm: 15 mL/m³ per 10 ppm `[M79]`. For pH, in mL/m³ at alkalinity 80 / 100 / 120 ppm: pH 7.6: 9 / 12 / 14; 7.8: 14 / 18 / 21; 8.0: 19 / 23 / 27; 8.2: 21 / 26 / 30; 7.4: 0 `[M85]`. Dilute in a bucket `[M79]` |
| Wait | Filter on recirculate for 1 hour; test the next day. No swimming time published `[M79]` |
| Sources | `[M79]` `[M80]` `[M85]` |

Notes: **more than the generic `P-PHDL`** (10 mL/m³ per 10 ppm and at pH 7.8–8.0). The table doses at pH 7.6, which is in the app's range. The table image states no volume; "per m³" is from the page text.

## Alkalinity raisers

### `PROD-HTH-ALCALINIDADE`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Elevador de Alcalinidade (2 kg) `[M86]` |
| Type | `P-BIC` (taken from its use and dose) |
| Active ingredient | Not published. The sheet lists only sodium carbonate, 1% to under 5%, as a hazardous ingredient `[M87]` |
| Strength | Not published |
| Label dose | 17 g/m³ raises alkalinity about 10 ppm. Dilute in a bucket and spread along the sides `[M86]` |
| Wait | Filter for 6 hours, then test again; swim 1 hour after application, with the values in range `[M86]` |
| Sources | `[M86]` `[M87]` |

Notes: same rate as the generic `P-BIC`.

### `PROD-GENCO-PHCERTO`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | pH CERTO Estabilizante de pH (2 kg) `[M88]` |
| Type | `P-BIC`. It is **not** a chlorine stabiliser |
| Active ingredient | Sodium bicarbonate, at least 95% `[M89]` |
| Strength | Not published |
| Label dose | 17 g/m³ raises alkalinity 10 ppm; straight into the pool or dissolved first `[M88]` |
| Wait | Filter for 30–60 minutes; test pH the next day. No swimming time published `[M88]` |
| Sources | `[M88]` `[M89]` |

Notes: same rate as the generic `P-BIC`.

### `PROD-HIDROALL-ALCALINIDADE`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Elevador de alcalinidade (2 kg) `[M90]` |
| Type | `P-BIC` |
| Active ingredient | Sodium hydrogen carbonate, 100% `[M91]` |
| Strength | Not published |
| Label dose | 20 g/m³ raises alkalinity 10 ppm `[M90]` |
| Wait | Filter on recirculate for 3 hours; use the pool with alkalinity 80–120 ppm and free chlorine 1–3 ppm; check pH after 24 hours `[M90]` |
| Sources | `[M90]` `[M91]` |

Notes: more than the generic `P-BIC` rate (17 g/m³).

## Hardness raisers

### `PROD-HIDROALL-DUREZA`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Elevador de dureza cálcica (5 kg), also called HidroCálcio `[M92]` |
| Type | `P-CAL` |
| Active ingredient | Calcium chloride; the sheet gives "calcium chloride and inerts, 100%" `[M93]` |
| Strength | Not published |
| Label dose | 15 g/m³ raises calcium hardness 10 ppm. Dilute in a bucket `[M92]` |
| Wait | Filter on recirculate for 30 minutes, then the pool may be used; check pH and alkalinity the next day `[M92]` |
| Sources | `[M92]` `[M93]` |

Notes: same rate as the generic `P-CAL`. Other target: hardness 100–250 ppm, below the app's `T-CH` of 200–400.

## Chlorine stabilisers

None of the three makers has one with a usable figure. See [Left out](#left-out).

## Algaecides

### `PROD-HTH-ALGCHOQUE`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Algicida Choque (1 and 5 L, 900 mL refill) `[M36]` |
| Type | Algaecide |
| Active ingredient | A quaternary polymer, 30% to under 50% `[M37]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 7 mL/m³ `[M36]` |
| Wait | Recirculate 6 hours, rest 8 to 12 hours. Use the pool only after vacuuming and adjusting the water `[M36]` |
| Gap from chlorine | Not on the label; chlorine goes in after vacuuming `[M36]` |
| Steps | Check and adjust the water; brush walls and floor; recirculate and spread; rest; vacuum to drain; top up; with the filter on, add HTH chlorine `[M36]` |
| Sources | `[M36]` `[M37]` |

Notes: copper free `[M36]`.

### `PROD-HTH-ALGMANUT`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Algicida de Manutenção (1 and 5 L, 900 mL refill) `[M38]` |
| Type | Algaecide, for prevention |
| Active ingredient | A quaternary polymer, 20% to under 25% `[M39]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 5 mL/m³, once a week `[M38]` |
| Wait | Use the pool after 1 hour `[M38]` |
| Gap from chlorine | Apply it 10 minutes after the chlorine `[M38]` |
| Steps | Alkalinity 80–120 ppm and pH 7.0–7.4 first; filter on; add straight to the pool `[M38]` |
| Sources | `[M38]` `[M39]` |

Notes: copper free. Other target: pH 7.0–7.4.

### `PROD-HTH-ULTRACLEAR`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Ultra Clear (1 L, 900 mL refill) `[M40]` |
| Type | Algaecide for prevention that also settles dirt |
| Active ingredient | A quaternary polymer, 10% to under 20% `[M41]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 10 mL/m³, once a week `[M40]` |
| Wait | Use the pool after 1 hour `[M40]` |
| Gap from chlorine | Apply it 10 minutes after the chlorine `[M40]` |
| Steps | Alkalinity 80–120 ppm and pH 7.0–7.4 first; filter on; add to the pool `[M40]` |
| Sources | `[M40]` `[M41]` |

Notes: copper free. Listed by HTH as an algaecide; not a treatment for a green pool. Other target: pH 7.0–7.4.

### `PROD-GENCO-ALGCHOQUE`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | ALGICIDA DE CHOQUE GENCO (1 and 5 L) `[M42]` |
| Type | Algaecide |
| Active ingredient | Chelated copper 15–20% and a quaternary polymer 5–10% `[M43]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 5–7 mL/m³; repeat if algae remain. The headline figure on the same page is 7 mL/m³ `[M42]` |
| Wait | Filter or recirculate 30 to 60 minutes. Use the pool after 30 minutes `[M42]` |
| Gap from chlorine | 12 hours; never apply with granulated or liquid chlorine `[M42]` |
| Steps | pH 7.4–7.6; add; filter or recirculate; when the algae die, brush and remove them by vacuuming or filtering; keep free chlorine at 2–4 ppm `[M42]` |
| Sources | `[M42]` `[M43]` |

Notes: contains copper. Other target: free chlorine 2–4 ppm.

### `PROD-GENCO-ALGMANUT`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | ALGICIDA DE MANUTENÇÃO GENCO (1 and 5 L) `[M44]` |
| Type | Algaecide, for prevention |
| Active ingredient | Chelated copper 5–10% and a quaternary polymer 1–5% `[M45]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 3–5 mL/m³, once a week. The headline figure on the same page is 5 mL/m³ `[M44]` |
| Wait | Use the pool after 30 minutes `[M44]` |
| Gap from chlorine | 12 hours; never apply with granulated or liquid chlorine `[M44]` |
| Steps | pH 7.4–7.6; add weekly; vacuum at least twice a week; keep free chlorine at 2–4 ppm `[M44]` |
| Sources | `[M44]` `[M45]` |

Notes: contains copper. Other target: free chlorine 2–4 ppm.

### `PROD-GENCO-GENPOOL`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | GENPOOL Algicida sem Cobre (1 L) `[M46]` |
| Type | Algaecide |
| Active ingredient | A quaternary polymer, 35–40% `[M47]` |
| Strength | Does not apply (no chlorine) |
| Label dose | Shock: 20–30 mL/m³ when needed. Prevention: 10 mL/m³ a week `[M46]` |
| Wait | Filter or recirculate 30 to 60 minutes. Use the pool after 30 minutes `[M46]` |
| Gap from chlorine | Not on the label `[M46]` |
| Steps | Add straight to the water; filter or recirculate; for a shock, brush when the algae die and remove them by vacuuming or filtering `[M46]` |
| Sources | `[M46]` `[M47]` |

Notes: copper free. The prevention steps also write "10 a 20 mL" before giving 10 mL as the weekly dose `[M46]`.

### `PROD-HIDROALL-ALGCHOQUE`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Algicida de Choque (1 and 5 L) `[M48]` |
| Type | Algaecide |
| Active ingredient | Copper sulfate pentahydrate 17.5% and a quaternary ammonium polymer 2.5% `[M49]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 6 mL/m³ `[M48]` |
| Wait | Filter 3 hours, then off 8 hours. The pool is free for use after vacuuming `[M48]` |
| Gap from chlorine | Not on the label `[M48]` |
| Steps | Alkalinity 80–120 ppm, pH 7.2–7.6; dilute in half a bucket; spread on recirculate; add 6 mL/m³ of Hidrofloc to speed settling; filter, stop, wait; vacuum to drain `[M48]` |
| Sources | `[M48]` `[M49]` |

Notes: contains copper. Its steps also use `PROD-HIDROALL-HIDROFLOC`.

### `PROD-HIDROALL-ALGMANUT`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Algicida de Manutenção (1 and 5 L) `[M50]` |
| Type | Algaecide, for prevention |
| Active ingredient | Copper sulfate pentahydrate 7% and a quaternary ammonium polymer 0.6% `[M51]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 4 mL/m³, once a week `[M50]` |
| Wait | Filter 1 hour; the pool is then free for use `[M50]` |
| Gap from chlorine | Not on the label `[M50]` |
| Steps | Dilute in half a bucket; spread on recirculate; filter `[M50]` |
| Sources | `[M50]` `[M51]` |

Notes: contains copper. For algae already present Hidroall points to the shock algaecide.

### `PROD-HIDROAZUL-ALGCHOQUE`

| Field | Value |
| --- | --- |
| Brand | Hidroazul |
| Name on the label | Algicida Choque (1 L) `[L1]` |
| Type | Algaecide. **Retailer sources only** |
| Active ingredient | Copper sulfate 19.5%, with a chelating agent and carrier `[L1]` `[L3]` `[L4]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 7 mL/m³, diluted in a bucket `[L1]` `[L2]` `[L3]` |
| Wait | Recirculate about 1 hour, rest 12 hours `[L1]` `[L2]` `[L3]`. No swimming time given |
| Gap from chlorine | At least 8 hours; do not use together with chlorine `[L1]`–`[L4]` |
| Steps | Alkalinity 80–120 ppm, pH 7.4–7.6; spread over the surface; recirculate; decant with a Hidroazul product; rest; vacuum on drain `[L1]` `[L2]` `[L3]` |
| Sources | `[L1]`–`[L4]` (shop pages, not the maker) |

Notes: the maker's site refused automated reading (HTTP 403, recorded on 2026-12-30), and the owner accepted shop pages for this product. One shop gives 7–10 mL/m³ and about 2 hours of recirculation `[L4]`; 7 mL/m³ is the owner's choice. Contains copper.

## Flocculants

### `PROD-HTH-MAXFLOC`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Clarifica Maxfloc (1 and 5 L, 900 mL refill) `[M52]` |
| Type | Flocculant and clarifier |
| Active ingredient | Flocculating agent not named in the safety sheet `[M53]` |
| Strength | Does not apply (no chlorine) |
| Label dose | Dirty water (flocculant use): 6 mL/m³ `[M52]` |
| Wait | Filter 6 hours, then off 12 hours. Use the pool after 1 hour and only after vacuuming `[M52]` |
| Gap from chlorine | Apply it 10 minutes after the chlorine `[M52]` |
| Steps | Alkalinity 80–120 ppm and pH 7.0–7.4 first; recirculate and add; filter; rest; vacuum on drain `[M52]` |
| Sources | `[M52]` `[M53]` |

Notes: the weekly clarifier dose of 1.5 mL/m³ is not a flocculation. For very dirty water HTH names `PROD-HTH-AGUATURVA`. Other target: pH 7.0–7.4.

### `PROD-HTH-AGUATURVA`

| Field | Value |
| --- | --- |
| Brand | HTH |
| Name on the label | HTH Solução Água Turva (1 L) `[M54]` |
| Type | Flocculant and clarifier |
| Active ingredient | Flocculating agent not named in the safety sheet `[M55]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 20 mL/m³; repeat when needed `[M54]` |
| Wait | Recirculate 5 to 10 minutes, rest 12 hours. Use the pool only after vacuuming and adjusting the water `[M54]` |
| Gap from chlorine | Not on the label; chlorine goes in after vacuuming `[M54]` |
| Steps | Check and adjust the water; recirculate and add; rest; vacuum to drain; top up; with the filter on, add HTH chlorine `[M54]` |
| Sources | `[M54]` `[M55]` |

Notes: no pH or alkalinity range on the page.

### `PROD-GENCO-GENFLOC`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | Clarificante e Auxiliar de Filtração GENFLOC (1 and 5 L) `[M56]` |
| Type | Flocculant and clarifier (single dose), filter aid (weekly) |
| Active ingredient | Aluminium polychloride, 65–75% `[M57]` |
| Strength | Does not apply (no chlorine) |
| Label dose | Cloudy or very dirty water: 3–6 mL/m³ `[M56]` |
| Wait | Filter 6 to 8 hours, then vacuum. No swimming time for this dose (30 minutes after the weekly one) `[M56]` |
| Gap from chlorine | Not on the label `[M56]` |
| Steps | Backwash if needed; filter on; dilute in a bucket and spread; filter; vacuum, filtering `[M56]` |
| Sources | `[M56]` `[M57]` |

Notes: the steps filter and do not rest or drain. The weekly filter-aid dose of 1.5 mL/m³ is not a flocculation.

### `PROD-GENCO-SULFATO`

| Field | Value |
| --- | --- |
| Brand | Genco |
| Name on the label | Sulfato de Alumínio GENCO (2 kg) `[M58]` |
| Type | Flocculant |
| Active ingredient | Aluminium sulfate, at most 99% `[M59]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 40 g/m³, with 16 g/m³ of pH+ MAIS Barrilha `[M58]` |
| Wait | Settle 6 to 12 hours. No swimming time given `[M58]` |
| Gap from chlorine | Not on the label `[M58]` |
| Steps | Alkalinity 80–120 ppm, calcium hardness 200–400 ppm; if pH is outside 7.2–7.8, set it to 7.4–7.6; dissolve in a bucket and apply with the pump off; then apply the dissolved barrilha; vacuum on drain `[M58]` |
| Sources | `[M58]` `[M59]` |

Notes: the page calls 40 g/m³ a daily dose; read here as one treatment (assumption).

### `PROD-HIDROALL-HIDROFLOC`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Hidrofloc (1 and 5 L) `[M60]` |
| Type | Flocculant and clarifier |
| Active ingredient | Aluminium polychloride, 28% `[M61]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 3 mL/m³ (slightly cloudy) to 6 mL/m³ (very cloudy) `[M60]` |
| Wait | Filter 1 hour, off until the dirt settles (no time given). The pool is free for use after vacuuming `[M60]` |
| Gap from chlorine | Not on the label `[M60]` |
| Steps | Alkalinity 80–120 ppm, pH 7.2–7.6; dilute in half a bucket; spread on recirculate; filter; stop; vacuum on drain `[M60]` |
| Sources | `[M60]` `[M61]` |

Notes: the weekly dose of 1.5 mL/m³ keeps water clear and is not a flocculation.

### `PROD-HIDROALL-SULFATO`

| Field | Value |
| --- | --- |
| Brand | Hidroall |
| Name on the label | Sulfato de alumínio (2 kg) `[M62]` |
| Type | Flocculant |
| Active ingredient | Aluminium sulfate `[M63]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 30 g/m³, with 20 g/m³ of Elevador de pH `[M62]` |
| Wait | Filter 3 hours, off until the dirt settles (no time given). No swimming time given `[M62]` |
| Gap from chlorine | Not on the label `[M62]` |
| Steps | Alkalinity 80–120 ppm, pH 7.2–7.6; dilute in half a bucket; spread on recirculate; add the diluted pH raiser; filter; stop; vacuum on drain; correct pH and free chlorine `[M62]` |
| Sources | `[M62]` `[M63]` |

Notes: the pH raiser is part of the label procedure.

### `PROD-SUALL-SULFATO`

| Field | Value |
| --- | --- |
| Brand | Suall |
| Name on the label | Decantador de Impurezas, Sulfato de Alumínio (2 kg) `[U1]` |
| Type | Flocculant |
| Active ingredient | Aluminium sulfate `[U1]` |
| Strength | Does not apply (no chlorine) |
| Label dose | 40 g/m³, dissolved in about 10 L of pool water `[U1]` |
| Wait | Recirculate at least 1 hour, pump off 12 hours. No swimming time among the figures read `[U1]` |
| Gap from chlorine | Not on the label (none in the figures read) `[U1]` |
| Steps | Correct alkalinity (80–120 ppm) and pH (7.2–7.6) first; filter on recirculate; add product to water, never water to product; recirculate; pump off; vacuum with the filter on drain; top up; correct alkalinity, pH and free chlorine (1–3 ppm) `[U1]` |
| Sources | `[U1]` |

Notes: read from the owner's photos of the bag.

## Left out

| Product | Reason |
| --- | --- |
| Liquid chlorine (`P-LIQ`) of HTH, Genco or Hidroall | None was found on the three makers' sites on 2026-12-30 ([HTH list](https://www.hth.com.br/produtos), [Genco sitemap](https://www.genco.com.br/sitemap.xml), [Hidroall liquids](https://www.hidroall.com.br/produtos/liquidos)). The generic `P-LIQ` remains. |
| HTH Cloro Flutuador `[M23]` | No usable figure: no strength, and the dose is a floater opening by pool size, not an amount. It mixes trichlor and dichlor. |
| Pace products (HTH's menu links to [a separate brand site](https://www.cloropace.com.br/)) | Another brand name, outside the three listed; its figures were not read. |
| Hidrosan Penta, HCL Plus and HCL Penta (Hidroall) | Seen in shop listings only, not on [Hidroall's chlorine list](https://www.hidroall.com.br/produtos/cloros): no figure from the maker. |
| Other Hidroazul algaecides (Manutenção, Multiação) | Seen in a shop page only `[L1]`; the maker's site refused automated reading, and shop figures were accepted for the Algicida Choque only. |
| Suall liquid clarifier and flocculant (5 L) | Seen in a shop search listing only: no figure from a label or the maker. Suall's [product page](https://www.suall.com.br/produtos) lists categories, not pool doses (read 2026-12-30). |
| Pace algaecides and flocculants | Another brand name, as above; not read. |
| GENCO Super Tratamento Semanal Oxigenco | Not chlorine: potassium monopersulfate ([safety sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo13.pdf), read 2026-12-30). |
| HTH Estabilizador de Cloro (stabiliser) | No usable figure: only a [safety sheet](https://www.hth.com.br/file/FISPQ%20-%20HTH%20-%20Estabilizador%20de%20Cloro.pdf) (revision of 06.04.2020, read 2026-12-30), with cyanuric acid content 99–100% and no dose. It has no page on [HTH's product list](https://www.hth.com.br/produtos). |
| Genco chlorine stabiliser | None found in [Genco's sitemap](https://www.genco.com.br/sitemap.xml) or [safety sheet list](https://www.genco.com.br/downloads/fispq/), read 2026-12-30. |
| Hidroall chlorine stabiliser | None found on [Hidroall's site](https://www.hidroall.com.br/produtos/auxiliares), read 2026-12-30. |
| HTH hardness raiser | None on [HTH's product list](https://www.hth.com.br/produtos), read 2026-12-30. |
| Genco Gencalcio (hardness raiser) | No figure from the maker: its [address](https://www.genco.com.br/gencalcio/) showed only the general catalogue, and it has no sheet on [Genco's list](https://www.genco.com.br/downloads/fispq/) (read 2026-12-30). The label text that `S13` of `DOSING.md` cites comes from shops. |
| Hidroall Elevador de pH (liquid, 1 L) | No usable figure: the [product page](https://www.hidroall.com.br/produto/elevador-de-ph-1l)'s dose table gives mL with no water volume (read 2026-12-30). |
| Hidroall Elevador de pH (barrilha, 2 kg) | No usable figure: the [product page](https://www.hidroall.com.br/produto/elevador-de-ph-barrilha-2kg) shows the liquid product's table, in mL, for this powder (read 2026-12-30). |

## Sources

All read on 2026-12-30, except where a date says otherwise. "Sheet" is the maker's safety sheet (FDS). `M` sources are makers, `L` are shop listings and `U` is a label sent by the owner.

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
| M36 | HTH, [Algicida Choque page](https://www.hth.com.br/produtos/solucao-agua-verde-algicida-choque) | 2026-12-30 |
| M37 | HTH, [Algicida Choque sheet](https://www.hth.com.br/file/FDS_HTH%20Algicida%20Choque.pdf) | 2026-12-30 |
| M38 | HTH, [Algicida de Manutenção page](https://www.hth.com.br/produtos/algicida-manutencao) | 2026-12-30 |
| M39 | HTH, [Algicida de Manutenção sheet](https://www.hth.com.br/file/FDS_HTH%20Algicida%20de%20Manuten%C3%A7%C3%A3o.pdf) | 2026-12-30 |
| M40 | HTH, [Ultra Clear page](https://www.hth.com.br/produtos/ultra-clear) | 2026-12-30 |
| M41 | HTH, [Ultra Clear sheet](https://www.hth.com.br/file/FDS_HTH%20Ultra-Clear.pdf) | 2026-12-30 |
| M42 | Genco, [Algicida de Choque page](https://www.genco.com.br/algicida-de-choque/) | 2026-12-30 |
| M43 | Genco, [Algicida de Choque sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo18.pdf) | 2026-12-30 |
| M44 | Genco, [Algicida de Manutenção page](https://www.genco.com.br/algicida-de-manutencao/) | 2026-12-30 |
| M45 | Genco, [Algicida de Manutenção sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo19.pdf) | 2026-12-30 |
| M46 | Genco, [GENPOOL page](https://www.genco.com.br/genpool/) | 2026-12-30 |
| M47 | Genco, [GENPOOL sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo15.pdf) | 2026-12-30 |
| M48 | Hidroall, [Algicida de Choque page](https://www.hidroall.com.br/produto/algicida-de-choque-1l) | 2026-12-30 |
| M49 | Hidroall, [Algicida de Choque sheet](https://www.hidroall.com.br/api/media/file/FDS055%20_HIDROALL_ALGICIDACHOQUE%20_ABNT14725.pdf) | 2026-12-30 |
| M50 | Hidroall, [Algicida de Manutenção page](https://www.hidroall.com.br/produto/algicida-de-manutencao-1l) | 2026-12-30 |
| M51 | Hidroall, [Algicida de Manutenção sheet](https://www.hidroall.com.br/api/media/file/FDS058_HIDROALL_ALGICIDAMANUTENCAO_ABNT14725.pdf) | 2026-12-30 |
| M52 | HTH, [Clarifica Maxfloc page](https://www.hth.com.br/produtos/clarifica-maxfloc) | 2026-12-30 |
| M53 | HTH, [Clarifica Maxfloc sheet](https://www.hth.com.br/file/FDS_HTH%20Clarifica%20Maxfloc.pdf) | 2026-12-30 |
| M54 | HTH, [Solução Água Turva page](https://www.hth.com.br/produtos/solucao-agua-turva) | 2026-12-30 |
| M55 | HTH, [Solução Água Turva sheet](https://www.hth.com.br/file/FDS_HTH%20Solu%C3%A7%C3%A3o%20%C3%81gua%20Turva.pdf) | 2026-12-30 |
| M56 | Genco, [GENFLOC page](https://www.genco.com.br/genfloc/) | 2026-12-30 |
| M57 | Genco, [GENFLOC sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo16.pdf) | 2026-12-30 |
| M58 | Genco, [Sulfato de Alumínio page](https://www.genco.com.br/sulfato-de-aluminio/) | 2026-12-30 |
| M59 | Genco, [Sulfato de Alumínio sheet](https://www.genco.com.br/imagens/produtos/produto-arquivo21.pdf) | 2026-12-30 |
| M60 | Hidroall, [Hidrofloc page](https://www.hidroall.com.br/produto/hidrofloc-1l) | 2026-12-30 |
| M61 | Hidroall, [Hidrofloc sheet](https://www.hidroall.com.br/api/media/file/FDS064_HIDROFLOC_ABNT14725.pdf) | 2026-12-30 |
| M62 | Hidroall, [Sulfato de alumínio page](https://www.hidroall.com.br/produto/sulfato-de-aluminio-2kg) | 2026-12-30 |
| M63 | Hidroall, [Sulfato de alumínio sheet](https://www.hidroall.com.br/api/media/file/FDS066_SULFATOALUMINIO_ABNT14725.pdf) | 2026-12-30 |
| M64 | HTH, [powder pH raiser page](https://www.hth.com.br/produtos/elevador-de-ph-po) | 2026-12-30 |
| M65 | HTH, [powder pH raiser sheet](https://www.hth.com.br/file/FDS_HTH%20Elevador%20de%20pH%20Pouch.pdf) | 2026-12-30 |
| M66 | Genco, [pH+ MAIS Barrilha page](https://www.genco.com.br/ph-mais-barrilha/) | 2026-12-30 |
| M67 | Genco, [barrilha dose table](https://www.genco.com.br/imagens/tabela-ph-mais-granulado.jpg) (image) | 2026-12-30 |
| M68 | Genco, [barrilha sheet, rev. 16](https://www.genco.com.br/imagens/produtos/produto-arquivo24.pdf) | 2026-12-30 |
| M69 | HTH, [liquid pH raiser page](https://www.hth.com.br/produtos/elevador-de-ph-liquido) | 2026-12-30 |
| M70 | HTH, [liquid pH raiser sheet](https://www.hth.com.br/file/FDS_HTH_Elevador%20de%20pH%20Liquido.pdf) | 2026-12-30 |
| M71 | Genco, [pH+ MAIS Líquido page](https://www.genco.com.br/ph-mais) | 2026-12-30 |
| M72 | Genco, [liquid raiser dose table](https://www.genco.com.br/imagens/tabela-ph-mais.jpg) (image) | 2026-12-30 |
| M73 | Genco, [liquid raiser sheet, rev. 13](https://www.genco.com.br/imagens/produtos/produto-arquivo47.pdf) | 2026-12-30 |
| M74 | HTH, [extra strong reducer page](https://www.hth.com.br/produtos/redutor-de-alcalinidade-e-ph-extra-forte) | 2026-12-30 |
| M75 | HTH, [extra strong reducer sheet](https://www.hth.com.br/file/FDS_HTH%20Redutor%20de%20Alcalinidade%20e%20pH%20Extra%20Forte.pdf) | 2026-12-30 |
| M76 | Genco, [pH- MENOS page](https://www.genco.com.br/ph-menos/) | 2026-12-30 |
| M77 | Genco, [reducer dose table](https://www.genco.com.br/imagens/tabela-ph-menos.jpg) (image) | 2026-12-30 |
| M78 | Genco, [pH- MENOS sheet, rev. 17](https://www.genco.com.br/imagens/produtos/produto-arquivo25.pdf) | 2026-12-30 |
| M79 | Hidroall, [reducer page](https://www.hidroall.com.br/produto/redutor-de-ph-e-alcalinidade-1l) | 2026-12-30 |
| M80 | Hidroall, [reducer sheet](https://www.hidroall.com.br/api/media/file/FDS057_REDUTORPH_ALCALINIDADE_ABNT14725.pdf) | 2026-12-30 |
| M81 | Montreal, [Barrilha pH+ page](https://www.montrealpiscinas.com.br/produto/montreal-barrilha-ph/) | 2026-12-30 |
| M82 | Montreal, [Barrilha pH+ sheet, rev. 05](https://www.montrealpiscinas.com.br/wp-content/uploads/2020/12/FDS_BARRILHA_pH_15-1.pdf) | 2026-12-30 |
| M83 | Montreal, [Super Redutor page](https://www.montrealpiscinas.com.br/produto/montreal-super-redutor/) | 2026-12-30 |
| M84 | Montreal, [Super Redutor sheet, rev. 02](https://www.montrealpiscinas.com.br/wp-content/uploads/2022/01/FDS_MONTREAL_SUPER_REDUTOR_18-1-1.pdf) | 2026-12-30 |
| M85 | Hidroall, [reducer dose table](https://www.hidroall.com.br/api/media/file/Redutor%20de%20pH%20e%20Alcalinidade.png) (image) | 2026-12-30 |
| M86 | HTH, [alkalinity raiser page](https://www.hth.com.br/produtos/elevador-de-alcalinidade) | 2026-12-30 |
| M87 | HTH, [alkalinity raiser sheet](https://www.hth.com.br/file/FDS_HTH%20Elevador%20de%20Alcalinidade.pdf) | 2026-12-30 |
| M88 | Genco, [pH CERTO page](https://www.genco.com.br/ph-certo/) | 2026-12-30 |
| M89 | Genco, [pH CERTO sheet, rev. 16](https://www.genco.com.br/imagens/produtos/produto-arquivo23.pdf) | 2026-12-30 |
| M90 | Hidroall, [alkalinity raiser page](https://www.hidroall.com.br/produto/elevador-de-alcalinidade-2kg) | 2026-12-30 |
| M91 | Hidroall, [alkalinity raiser sheet](https://www.hidroall.com.br/api/media/file/FDS061_ELEVADOR_ALCALINIDADE_ABNT14725.pdf) | 2026-12-30 |
| M92 | Hidroall, [hardness raiser page](https://www.hidroall.com.br/produto/elevador-de-dureza-calcica-5kg) | 2026-12-30 |
| M93 | Hidroall, [hardness raiser sheet](https://www.hidroall.com.br/api/media/file/FDS062_ELEVADOR_DUREZACALCICA_HIDROCALCIO_ABNT14725.pdf) | 2026-12-30 |
| L1 | Cosmos Piscinas (shop), [Hidroazul Algicida Choque listing](https://www.cosmospiscinas.com.br/produtos/algicida-choque-hidroazul) | 2026-12-30 |
| L2 | Kisol Piscinas (shop), [Hidroazul Algicida Choque listing](https://www.kisolpiscinas.com.br/158) | 2026-12-30 |
| L3 | Hidromartin (shop), [Hidroazul Algicida Choque listing](https://hidromartin.com.br/product/algicida-choque-hidro-azul/) | 2026-12-30 |
| L4 | Cobasi (shop), [Hidroazul Algicida Choque listing](https://www.cobasi.com.br/algicida-choque-1l-hidroazul-3730289/p) | 2026-12-30 |
| U1 | Suall, bag label of the 2 kg Decantador de Impurezas, from the owner's photos | 2026-12-30 |

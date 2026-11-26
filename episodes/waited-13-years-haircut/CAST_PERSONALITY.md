# CAST PERSONALITY: He Waited 13 Years For A Haircut (Stage 3, v2 — Carry-Over Synced)

Rules followed: `CB_RULES.md` sec 4 (`ONE FIXED SIGNATURE DETAIL`), sec 5 (character personality & contrast), sec 9 (`ONE CHARACTER FIRST`, locked character bible), `SKILL.md` (instant-read traits, 3 locked body sizes + story forms), `SI-A7` (bent poses).
All 6 cast roles are picked from the locked character bible (`templates/vector2d_characters/code/bible_sizes.mjs` `bibleChar(name)`) and dressed from the locked 500-outfit library (`templates/vector2d_characters/code/outfit_lib.mjs` + `outfits_200.mjs` / `outfits_300.mjs`). **Zero edits to `templates/vector2d_characters/`.**
The guy's 7-stage growing hair lives exclusively inside `episodes/waited-13-years-haircut/cast/guy_hair.mjs`.

**Silhouette & Colour Separation (Zero Overlap, Zero Red Clothing):**
- **The Guy:** `standard` (`size: 'standard'`) — Deep Teal zip hoodie (`#257c7a`) + glossy espresso-black hair (`#2a222b`).
- **The Barber:** `fat` (`size: 'fat'`) — Crisp White pinstripe shirt & Navy barber apron (`#f4f2ec` / `#22365c`) + brown pompadour.
- **The Boss:** `thin` (`size: 'thin'`) — Mustard-Ochre work shirt (`#d4a644`) + grey comb-over.
- **The Mom:** `lady` — Olive-Sage knit cardigan (`#5e7e46`) + chestnut low bun.
- **The Kids (x2):** `kid` — Kid A in Amber/Denim dungarees (`#e69b2e` / `#3b65a4`); Kid B in Sky/Gold block tee (`#4ca6c9` / `#f2c83b`).
- **The Wig Maker:** `elder` — Plum-Violet artisan blouse/skirt (`#6c4284`) + silver-grey curls/bun + yellow tape measure.
*(ONE RED `#cf2e2e` is reserved strictly for the intact virgin braid's elastic ties ONLY — never on any outfit, never on the navy/gold/cream barber pole, never on the amber-orange delay cards, never on the tan price-tag twine.)*

---

## 1. THE GUY (Hero — Calm Strategist)
- **Locked bible base:** `bibleChar('newdad')` (`sheet13.mjs`, mapped by `bibleSpec` to `form: 'standard'`, `size: 'standard'`; `bodyTop: 333, bodyBot: 695, headK: 1.62`; sheet props/hat/details stripped before `dress()`).
- **Outfit (`outfits_200.mjs` line 42):** `hoodieZip`, palette `{ a: '#257c7a', b: '#f4f2ec', c: '#2e3440' }` (deep teal zip hoodie, white drawstrings, charcoal trim).
- **Hair (episode-local `cast/guy_hair.mjs`):** Glossy espresso-black `#2a222b` across **7 stages**: `short` (2013), `ears` (2016), `shoulders` (2019–2025), `waist` (early 2026), `knees` (late 2026), `short_braid` (post-snip neat 2013 cut holding intact bound braid), and `knees_braided` (Nov 2026 midnight walk-in `f1183–f1282`: knee-length hair braided down his back with both ONE RED ties, ready for `"Snip."`).
- **Instant-read traits (`SKILL.md`):** Relaxed posture, steady half-lidded eyes, quiet amused smile; never rushes, never argues, never explains.
- **ONE fixed signature detail (`CB_RULES.md` sec 4):** Crisp white hoodie drawstrings with tiny silver tips hanging evenly at his collar in every stage and view.
- **Temperament & rhythm:** Unflappable, economical movement; slow calm brushing strokes and knowing micro-smiles while everyone around him overreacts.
- **Speech:** Speaks **L01** (`"I'll cut my hair when GTA VI comes out."` — bold, grinning, hand raised to stop scissors). Silent for the rest of the film; answers Mom's scissors with a quiet shrug and the Barber's laughter with a calm smile.
- **Views needed:** `front`, `34`, `side`, `back` (all 4 views tested across all 7 stages in `hair_sheet_v3.png`).
- **Bent poses (`SI-A7`):** Seated in barber chair (`chairPose`, L01–L02), seated at gaming desk (`chairPose`, L03, L05, L30), bending to place intact braid into shipping box (`bend_down` + `hand_at`, L24).

## 2. THE BARBER (Jovial Rival & Foil)
- **Locked bible base:** `bibleChar('chef')` (`sheet06.mjs`, `form: 'bigboi'` -> mapped by `bibleSpec` to `form: 'standard'`, `size: 'fat'`; `bodyTop: 333, bodyBot: 730, headK: 1.74` — big round jovial silhouette!).
- **Outfit (`outfits_300.mjs` line 50):** `bartender`, palette `{ a: '#f4f2ec', b: '#22365c', c: '#d8a632' }` (white pinstripe barber shirt, navy waist apron, gold clasp, brown suspenders).
- **Hair (`hair_lib.mjs` line 158):** `withHair(spec, 'pompadour', { col: '#5a3a26' })` — immaculately coiffed warm-brown pompadour (visual irony: the proud hair-pro mocking the uncut customer).
- **Instant-read traits:** Big round belly, animated eyebrows, loud fast reactions — quick to mock, quick to laugh, instantly floored when he realizes he swept the floor while the guy boxed a fortune.
- **ONE fixed signature detail:** A wide black barber's pocket comb sticking visibly out of his left breast pocket (`u: 0.46`) in every front/3-4/side view.
- **Temperament & rhythm:** Big theatrical energy — double-snips scissors in mid-air, leans all the way back laughing, freezes dead still in jaw-dropped shock at the end.
- **Speech:** Speaks **L04** nickname (`"Rapunzel."`, cupped hand to mouth) and **L12** (`"See you soon, Rapunzel."`, smug grin + double scissor-snip).
- **Views needed:** `front`, `34`, `side`, `back`.
- **Bent poses (`SI-A7`):** Leaning out barbershop doorway yelling (L04), leaning over counter sharpening scissors on whetstone (L11), slight forward sweep lean holding wooden broom with two hands (`bend_down` + `pole` grip, L23).

## 3. THE BOSS (Stressed Counter-Bay Manager)
- **Locked bible base:** `bibleChar('scientist')` (`sheet06.mjs`, `form: 'noodle'` -> mapped by `bibleSpec` to `form: 'standard'`, `size: 'thin'`; `bodyTop: 333, bodyBot: 660, headK: 1.50` — tall narrow stick-of-rules silhouette!).
- **Outfit (`outfits_200.mjs` line 29):** `workShirt`, palette `{ a: '#d4a644', b: '#5a3f24', c: '#f4f2ec' }` (mustard-ochre short-sleeve manager shirt, brown buttons, breast pocket with two pens, crisp white name tag).
- **Hair (`hair_lib.mjs` line 161):** `withHair(spec, 'combOver', { col: '#6d655e' })` — thin stressed grey-brown comb-over.
- **Instant-read traits:** Ramrod-straight posture, furrowed `angry` brows, zero patience for hair near his counter.
- **ONE fixed signature detail:** Crisp white clip-on `"MGR"` name tag on his left chest pocket (`u: -0.45`) in every view.
- **Temperament & rhythm:** Snappy, clipped motions — leans out of the open shop counter bay, thrusts the pale-blue hairnet forward on a tight beat, holds a rigid glare.
- **Speech:** Speaks **L07** (`"Wear it."`, sharp jab of the hairnet on `f497`).
- **Views needed:** `front`, `34`, `side`.
- **Bent poses (`SI-A7`):** Leaning forward over the counter sill extending right arm with hairnet (`hand_at`, L06–L07).

## 4. THE MOM (Quietly Concerned Parent)
- **Locked bible base:** `bibleChar('soccermom')` (`sheet13.mjs`, `form: 'lady'`, `head: 'egg'` — story form preserved by `bibleSpec`; sheet visor/props stripped before `dress()`).
- **Outfit (`outfits_200.mjs` line 39):** `cardigan`, palette `{ a: '#5e7e46', b: '#f3ebd8', c: '#7a4a2a' }` (warm olive-sage button cardigan over cream top, brown buttons, side pockets).
- **Hair (`hair_lib.mjs` line 172):** `withHair(spec, 'lowBun', { col: '#6a4630' })` — tidy warm-chestnut low bun.
- **Instant-read traits:** Gentle worried brows (`sad`/`judging`), neat tidy silhouette, communicates by silent pointed hints rather than shouting.
- **ONE fixed signature detail:** A small round gold brooch pinned right at the V-neck notch of her olive cardigan in every view.
- **Temperament & rhythm:** Careful, deliberate placement of the gleaming scissors squarely on the pillow, followed by a baffled blink when her son just shrugs and picks up his brush.
- **Speech:** Never speaks.
- **Views needed:** `front`, `34`, `side`.
- **Bent poses (`SI-A7`):** Gentle forward bend beside the bed (`bend_down` + `hand_at`) placing scissors onto white pillow (L08).

## 5. THE KIDS (Two Awestruck Neighborhood Kids)
- **Kid A (Front — Reaches to Touch Hair):**
  - **Locked bible base:** `bibleChar('backpack')` (`sheet12.mjs`, `form: 'kid'` — half-height big-head story form preserved by `bibleSpec`).
  - **Outfit (`outfits_300.mjs` line 94):** `kidDungarees`, palette `{ a: '#e69b2e', b: '#3b65a4', c: '#f2c83b' }` (amber/white striped tee under denim dungarees with yellow star emblem — NO red!).
  - **Hair (`hair_lib.mjs` line 153):** `withHair(spec, 'cowlick', { col: '#8a5232' })`.
  - **ONE fixed signature detail:** Bright yellow five-point star badge centered on his denim dungaree bib.
- **Kid B (Beside Kid A — Claps in Wonder):**
  - **Locked bible base:** `bibleChar('jumprope')` (`sheet12.mjs`, `form: 'kid'`, `head: 'egg'` — preserved by `bibleSpec`).
  - **Outfit (`outfits_200.mjs` line 16):** `teeBlock`, palette `{ a: '#4ca6c9', b: '#f2c83b', c: '#f4f2ec' }` (sky-blue & warm-gold colour-block tee).
  - **Hair (`hair_lib.mjs` line 181):** `withHair(spec, 'pigtails', { col: '#3a2a22' })`.
  - **ONE fixed signature detail:** Twin bright yellow hair ties on both pigtails.
- **Instant-read traits:** Half the Guy's height so the knee-length hair hangs right at their eye level! Huge `starstruck` eyes, bouncy quick trot up to the sidewalk.
- **Speech:** Never speak (action tells `"asked to touch it for luck"` cleanly at `f1154`).
- **Views needed:** `front`, `34`, `side`.
- **Bent poses (`SI-A7`):** Kid A leans forward slightly with outstretched right fist gently touching the knee-length hair hem (`hand_at`, L18).

## 6. THE WIG MAKER (Master Artisan — The Twist Payoff)
- **Locked bible base:** `bibleChar('knitgran')` (`sheet13.mjs`, `form: 'elder'`, `head: 'potato'` — hunched elder artisan form preserved by `bibleSpec`; `cane: false`; sheet scarf/needles stripped before `dress()`).
- **Outfit (`outfits_300.mjs` line 48):** `librarian`, palette `{ a: '#6c4284', b: '#f3ebd8', c: '#e2b13c' }` (deep plum-violet artisan cardigan-blouse & long work skirt with cream Peter Pan collar and gold buttons).
- **Hair (`hair_lib.mjs` line 196):** `withHair(spec, 'grannyBun', { col: '#d4d0de', pieces: ['barrette'] })` — silver-grey curls + neat top bun pinned with a gold barrette.
- **Instant-read traits:** Sharp appreciative eyes behind warm gold reading glasses (optional `faceTop`), practiced expert hands that immediately recognize priceless uncut virgin hair.
- **ONE fixed signature detail:** A bright yellow tailor's measuring tape (`#f2c83b` with crisp black inch hash marks) draped around her neck/shoulders in every view — which she pulls straight off her shoulders to measure the braid on `"inch."` (`f1641`)!
- **Temperament & rhythm:** Measured, reverent, decisive — inspects the pristine braid under her warm lamp, stretches the tape measure with crisp precision, and slides fat cash stacks across the counter without hesitation.
- **Speech:** Never speaks (her expert hands and cash stacks carry the `"You see"` twist).
- **Views needed:** `front`, `34`, `side`.
- **Bent poses (`SI-A7`):** Slight workbench lean (`bend_down` + `hand_at`) pushing dye/bleach/shears off the bench, stretching tape measure along the braid, and clipping the `$500` / `$1,200` / `$2,500` price tags directly onto the cut braid Guy holds against the back of his head (L25–L27).

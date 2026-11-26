# LOOK BIBLE: He Waited 13 Years For A Haircut (Stage 2, v1)

Owned by the lead (`templates/LOOK_BIBLE_template.md`, `CB_RULES.md` sec 11c, `SKILL.md` "Rick finish").
Script: `episodes/waited-13-years-haircut/SCRIPT.md`. Voice: `words.json` (66.05 s, 236 words, director's own voiceover with baked music bed — `SI-A1`, `SI-A2` NO CAPTIONS). Plan: `PICTURE_PLAN.md`.

## 1. Story World: ONE Connected Neighborhood Block
Built as ONE continuous 3D city block (`SKILL.md` "Rick camera and set build") so every camera take stays inside one shared geography:
- **LEFT (`x = -6.0 to -1.5 m`, `P1`):** Classic neighborhood **Barbershop** — warm cream-brick facade, mint-painted wood trim, large arched front glass window, spinning red-white barber pole (`1.4 m` outside door), checkered warm-cream/slate-blue tile floor, leather barber chair centered under a brass pendant lamp, wooden counter with mirror and whetstone.
- **CENTER (`x = -1.5 to +1.8 m`, `P3`):** Sunlit **Sidewalk & Game-Shop Corner** — warm terracotta sidewalk pavers, dark iron streetlamps and striped green-cream awning poles (used as natural foreground wipes for the hair-growth year steps `Y2`, `Y5`, `Y6`, `Y7`), glass **Game-Shop Display Window** carrying hand-painted release cards (`"GTA V"`, `"2025"`, `"DELAYED -> MAY 2026"`, `"NOV 19"`, `"OUT NOW"`).
- **RIGHT (`x = +0.4 to +5.4 m`, `P2`):** **Guy's Ground-Floor Apartment Bedroom + Adjacent Open Shop Counter Bay** — bedroom (`x = +0.4 to +3.6 m`) has bed & white pillow on the left (`x = +0.8 m`) and gaming desk + controller + TV right against the right interior wall (`x = +2.8 m`), sharing that wall directly with the **Open Shop Counter Bay** (`x = +4.6 m`) where his Boss hands over the hairnet. Large open front bedroom window looks straight across the sidewalk to the Barbershop (`P1`) so the ending loops cleanly.
- **CORNER ACROSS LANE (`x = +6.5 to +10.5 m`, `P4`):** **Wig Maker's Warm Artisan Workshop** — honey-oak workbench, shelves of blank wooden wig-display heads, brass magnifying desk lamp, glass jars of hair ribbons, coiled yellow tailor's tape measure.
- **Zero copyrighted branding (`NOTES.md`):** Plain hand-painted block lettering on posters and boxes (`GTA V`, `GTA VI`, `2013`, `2025`, `DELAYED`, `MAY 2026`, `NOV 19`, `PAID`). No Rockstar logos, no GTA typography, no Vice-style magenta/cyan neon.

## 2. Palette Per Light Kind & `CB_RULES.md` 11c Numeric Targets
Strong, joyful colour from day one — never beige, never grey wash (`CB_RULES.md` 11c):
- **Ungraded picture targets (`CB_RULES.md` 11c):**
  - Whole-film mean saturation: **`>= 0.36`**
  - Day-scene mean saturation: **`>= 0.30`**
  - Perceptual colour distance between the 3 light kinds (`day_warm`, `golden_warm`, `night_blue`): **`>= 18`**
  - Night-scene mean brightness: **`>= 0.31`** (always clearly readable, never pitch black)
  - Darkest 1% lifted to **`0.08–0.15`** (no crushed pure blacks; ink is `#2a1a1f`)
  - **Faces:** Clean pure white **`#ffffff`** by day (`card_shade.rim_amount = 0`, no `far` light rim on any character face). Warm or cool world light reads on costumes, props, and walls — never muddying the faces.
- **The ONE RED in the film (`CB_RULES.md` 11c):**
  - **Barber-Pole Crimson (`#cf2e2e`)** appears ONLY on story-clock conflict markers: (1) the spinning barber pole stripes, (2) the `"DELAYED"` stamp cards in S3, and (3) the elastic tie band binding the intact virgin ponytail at the `"Snip."` climax.
  - **Nobody wears red clothing.** Every character wears a distinct non-red hue so the eye snaps straight to the barber rivalry, the delays, and the hair tie.
- **Hero colour anchor:** The Guy's **deep saturated teal zip hoodie (`#257c7a`)** and **glossy espresso-black hair (`#2a222b`)**. Nobody else wears teal.

| Light Kind | Stretches | Sky / Ambient Fill | Key Light Colour & Intensity | Wall / Floor Base Palette | Story Role |
|---|---|---|---|---|---|
| **`day_warm`** | S1 (`f0–f634`), S2 (`f635–f778`), S7 (`f1790–f1982`) | Clear cerulean sky `#4b9be0`, sky fill `#c9e3ff` (0.55) | Warm white-gold sun `#fff2d6` (1.35) | Warm cream brick `#f3d9a8`, mint barbershop trim `#5eb39c`, terracotta pavers `#d9824f`, cerulean-slate bedroom walls `#6a99c7`, oak desk `#c48948` | Everyday optimism of 2013–2025, and the bright victorious loop-back ending when the new console & TV arrive. |
| **`golden_warm`** | S3 (`f786–f1178`), S6 (`f1479–f1786`) | Deep apricot-amber sky `#f2a854`, warm peach bounce `#ffd79e` (0.50) | Low rich amber sun / brass bench lamp `#ffb85c` (1.45) | Deepened honey brick `#e09b52`, burnt-orange pavers `#c86a38`, warm honey-oak workshop `#c9883b`, glowing brass `#e8b83a`, emerald green cash `#2e9c58` | Stretches time through the 2026 delays as the hair grows mythic, then turns literally into gold inside the Wig Maker's payoff workshop. |
| **`night_blue`** | S4 (`f1183–f1275`), S5 (`f1276–f1474`) | Deep Rick moonlight blue `#28457a` (saturation ~0.47, mean brightness **`>= 0.34`**), cool steel-blue sky fill `#567dc2` (0.65) | Cool moonlight `#8fb8ff` (0.85) + **ONE warm interior lamp pool** `#ffcf7a` (1.50) inside barbershop & game-shop window (`SKILL.md` "Rick finish": white-hot bulb cores, NEVER purple/orange ground!) | Moonlit slate-blue brick `#48689c`, cool blue pavers `#3b5788`, warm amber interior wood `#c88a42` only inside lamp cones | Midnight launch tension on November 19th — deep readable blue outside makes the warm lamp pool over the barber chair and the steel scissors glint pop like a stage spotlight. |

## 3. Key Light & Direction Per Stretch
| Stretch | Frames | Place | Light Kind | Key Direction (world) | Fill & Practical Accent |
|---|---|---|---|---|---|
| **S1** | `f0–f634` | Barbershop -> Street -> Bedroom/Counter | `day_warm` | High 3/4 sun from **screen-left front** (`az -38 deg, el 48 deg`) — keeps the lit left side of `char2d` outfits aligned with sun! | Bright sky hemisphere `#4b9be0 / #d99b66`; soft white bounce off bedroom sheets. |
| **S2** | `f635–f778` | Barbershop Counter (sharpening) | `day_warm` | Through front shop window from **screen-left** (`az -45 deg, el 35 deg`) | Cool interior bounce `#b8d2ee`; crisp white specular glint on steel scissors blade. |
| **S3** | `f786–f1178` | Game-Shop Window -> Street Walk | `golden_warm` | Low late-afternoon sun from **screen-left side** (`az -68 deg, el 22 deg`) — rakes long warm shadows across pavers and catches sheen on growing hair! | Warm terracotta street bounce `#e8a86b`. |
| **S4** | `f1183–f1275` | Midnight Street -> Barbershop Door | `night_blue` | Cool moonlight from **upper-left back** (`az -130 deg, el 42 deg`) | Warm golden lamp spill (`#ffcf7a`) pouring out of game-shop `"OUT NOW"` window and open barbershop door; small white-hot streetlamp bulb cores. |
| **S5** | `f1276–f1474` | Barbershop Interior (Snip, Broom, Box) | `night_blue` + warm overhead cone | **Single warm pendant lamp** straight above barber chair (`el 76 deg`, slight screen-left bias) | Deep blue `night_blue` moonlight through shop front window behind characters — crisp blue/gold contrast on silver scissors (`f1282`) and intact dark braid! |
| **S6** | `f1479–f1786` | Wig Maker's Workshop (Twist & Payoff) | `golden_warm` | Warm brass desk lamp from **screen-left front** (`az -32 deg, el 42 deg`) onto workbench | Warm amber wood bounce `#e0a862`; gentle glint on yellow tape measure and glossy virgin braid. |
| **S7** | `f1790–f1982` | Guy's Bedroom -> Window to Barber | `day_warm` | Same high 3/4 sun from **screen-left front** (`az -38 deg, el 48 deg`) as S1 — seamless visual loop! | Bright sky fill `#c9e3ff`; clean white glow from new TV screen onto Guy's controller hands (never washing out his white face). |

## 4. Contact Shadows, Card Shading & Costume Numbers
- **Floor contact shadows (under every standing character & chair):** Soft dark plum-ink ellipse (`#2a1a1f`), **opacity `0.26`** in `day_warm`, **`0.32`** in `golden_warm` (stretched `1.35x` toward screen-right along the low sun), **`0.22`** in `night_blue`; soft edge blur `0.18 m`; seated characters anchor their shadow directly under the chair pedestal and feet (`feet on a visible surface`, `CB_RULES.md` sec 9).
- **Puppet card shader settings (`LOOK_BIBLE` convention):**
  - `card_shade.rim_amount: 0`, no `far` light rim on any face (faces stay clean `#ffffff` by day, readable light-cool `#e6eeff` in `night_blue` never muddied).
  - `"costume_shade": { "amount": 0.45, "start": 0.35, "cool": 0.15, "smooth": 40 }` (matching `examples/lightning-spear/LOOK_BIBLE.md` — `smooth: 40` prevents horizontal banding across the long glossy hair!).
- **Wall clearance (`SI-A9`):** Every character card stands `>= 0.6 m` from any wall; every baked camera station checked inside room bounds (`SI-A10`).

## 5. Lens, Framing & Motion Craft
- **Format & Lens:** `1080 x 1920` (9:16), `30 fps`, **`24 mm`** lens (`45.7 deg` horizontal FOV, `SI-A8`).
- **Camera height:** Character eye height (`~1.45 m`), at most `10 deg` downward tilt on characters; low angle (`0.55 m`) only on L22 (`"floor was covered"`).
- **Foreground depth:** Every wide/medium shot places one big dark-inked framing anchor `1.0–2.0 m` from the lens (spinning barber pole, awning post, window frame, workbench brass lamp shade, bedroom window sill).
- **Hair motion discipline (`CB_RULES.md` sec 5):** Characters are **DEAD STILL IN HOLDS** once a move settles (no breathing, no sway; blinks allowed). Hair sway happens ONLY during active walking/turning/brushing moves and their `8–12 f` settle.

## 6. Grade Starting Point (Last Picture Step, Stage 8)
Because ungraded colours already hit `CB_RULES.md` 11c saturation (`>= 0.36`), the finishing grade is light polish, never a rescue:
- **Lift / Shadow floor:** `+0.02` (keeps darkest 1% in `0.09–0.13`, soft cool slate `#1b2236` shadow bias, never crushed black).
- **Gamma / Midtone:** `0.98` (rich midtone density so the glossy `#2a222b` hair and `#257c7a` teal hoodie stay punchy on mobile OLED screens).
- **Gain / Highlight:** `1.04` with warm `#fff7ea` roll-off (protects white faces from clipping past `0.97`).
- **Saturation:** `1.05` overall (`night_blue` held at `~0.47` saturation per `SKILL.md` "Rick finish").
- **Vignette:** None (or `<= 0.06` soft corner feather — never darkens heads near frame edges).

## 7. Air & Story-Specific VFX
- **`day_warm`:** Slow sunlit dust motes drifting inside the barbershop and bedroom window beam; faint crisp white glint star on sharpened scissors (`f707`, `f1282`).
- **`golden_warm`:** Warm floating pollen/golden dust motes along the late-afternoon sidewalk and inside the wig workshop's brass lamp cone; crisp `2-frame` sparkle pop on the freshly hung `$` price tags (`f1690`) and spilling piggy-bank bills (`f1757`).
- **`night_blue`:** Soft warm glow halo around the barbershop pendant bulb and game-shop `"OUT NOW"` window (white-hot bulb core, soft falloff, zero neon stripes).

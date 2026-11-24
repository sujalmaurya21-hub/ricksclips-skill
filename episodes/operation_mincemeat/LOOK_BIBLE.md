# LOOK BIBLE — Operation Mincemeat (Hinglish) — v2

> Locked visual constitution for `episodes/operation_mincemeat/`. Audited and updated against `DENSITY_RULES.md`, `agents/character-artist.md`, `templates/vector2d_characters/VIEW_RULES.md`, and `film.json` (6 takes, 6 places, 23 stations, 60.79 s).

---

## 1. Story World

- **One Connected 1943 Maritime Theatre:** Every location belongs to the same stylized 1943 wartime Atlantic–Mediterranean world — riveted dark-steel naval decks, sunlit whitewashed harbors and stone coastal cliffs, warm brass-lit British planning rooms, rose-gold Andalusian fishing waters, stark cold-slate German concrete bunkers, and a blindingly clear turquoise Mediterranean beach.
- **Period & Tone:** Tactile 1943 wartime espionage caper — serious, cinematic 3D scale (towering submarine hull, battleships, coastal artillery, concrete command hall) paired with expressive, clean 2D vector characters and crisp physical comedy.
- **No Real Names, Logos, or Gore:** Zero real historical names, national flags, swastikas, or graphic depictions on screen. The decoy officer ("Major Martin") is presented respectfully and cleanly as a motionless, eyes-closed naval officer in a sharp uniform.
- **World Text Cap (3 Stamps Total):** Only **3** iconic 1–2 word stamps ever appear in the world — **`TOP SECRET`**, **`UNPAID`**, and **`SOS`**. Every other story beat reads purely through silhouettes, color-coded props, icons, and physical acting.
- **Repeating Visual Anchor:** The **chained dark-leather `TOP SECRET` briefcase** with gleaming brass clasps and steel wrist chain travels across the entire film (T1 deck -> T3 Room 13 macro lock -> T4 submarine waterline & Spanish skiff -> T5 copied papers & `SOS` pulse -> T6 empty trap payoff).

---

## 2. Palette & Color Discipline

- **Cool Base + ONE Loud Story Accent:**
  - **Cool World Base (60–70% of frame):** Deep Atlantic midnight navy (`#14243b`), weathered battleship steel (`#3b536b`), bunker field-olive/slate (`#3d4a42`), limestone cliff grey (`#8c928e`), and coastal sea teal (`#246a7d`).
  - **ONE Loud Story Accent — Warm Brass / Amber Gold (`#f0ad3a` / `#ffbe55`):** Reserved exclusively for the trap and British cleverness — the briefcase brass clasps and seal, submarine hatch rim, Room 13 brass gooseneck desk lamp, Spanish dawn glint on the wet latch, and the glowing amber `SOS` radio wave. Kept tight at `<= 14%` of frame area so it always pops.
  - **Secondary Comedic / Danger Accent — Crimson Stamp Red (`#c93832`):** Strictly punctuated on comedy/bait props — `UNPAID` rubber stamp, crimson love-letter ribbon & wax seal, the red `X` on the fake map, and the giant red war-room map pin (plus subtle Whitehall claret `#5e1f38` on the Planner's tie/hankie).
  - **Signals Sub-Accent — Vacuum-Tube Radio Green (`#4de07a`):** Appears ONLY during the T5 cracked-padlock & German listening bunker beat (`radio_tube_green`) to mark the intercepted code.
- **Target Measurements (`DENSITY_RULES.md`):**
  - **Overall Saturation:** `0.40–0.50` graded (`>= 0.36` ungraded overall; `>= 0.30` on bright coastal day sets — never pale washed-out pastels).
  - **Overall Brightness:** `0.42–0.50` (`>= 0.31` mean luminance on night sets — never pitch black).
  - **Black Point:** Dark cool-purple shadow floor at RGB `(7, 4, 15) ± 8`.
  - **Shadow Tint (CIELAB):** `a*` in `-2..14`, `b* < 0` on every set (`b* <= -5` on night sets `sub_deck` and `ocean_dawn` night opening).
  - **Vignette:** Soft edge darkening `0.55–0.80` (aim `0.67`), fitted once per shot with `grade.py --fit-vig`.
  - **Amber Share:** `<= 0.14` of frame pixels (Rick reference `0.07`).
  - **Small Glints:** `>= 0.007` specular highlights (wet rivets, brass clasps, water ripples, monocle/spectacle lens).
  - **Clipped Highlights:** `<= 2.5%` (except the intentional 2-frame camera-bulb flash hiding Cut 4).

### Character Outfit Palette Lock (Zero Clones, Native Library Color Harmony, Distinct Silhouettes)

| Cast Role | Body Size / Stature (`VIEW_RULES` R32) | Outfit Key (`outfit_lib`) | Scene-Palette Colors (2) + Owned Accent (1) | Distinct Black-Fill Silhouette Signature |
|---|---|---|---|---|
| **`planner`** (British Mastermind) | `standard` (`1.72 m`, `2.93 heads`) | `threePiece` (1943 three-piece suit) | Savile Row slate wool `#6e7b86` + cream shirt `#f1ead8` + **Whitehall claret `#5e1f38` tie/hankie & brass watch chain `#e8b830`** | Bare head (`sidePart`) + protruding yellow **`earPencil`** + `roundGlasses` |
| **`decoy`** (Fake Courier Officer) | `thin` (`1.74 m`, `3.1 heads`) | `navyOfficer` (Royal Marines tunic) | Royal Navy midnight `#1e314a` + crisp white mandarin collar `#f4f2ec` + **antique brass `#e0b03e` epaulettes/buttons/anchor** | Flat-topped cylindrical **`kepi`** (`#1e314a` + gold piping) + `chevron` stache + chained `TOP SECRET` briefcase |
| **`fisherman`** (Spanish Fisherman) | `fat` (`1.68 m`, `2.8 heads`) | `fisherman` (coastal oilskin + knit) | Weathered terracotta knit `#b8542e` + salt-blue hat band `#385c7a` + **golden oilskin bib `#e2b242`** | Wide drooping-side coastal **`slouch`** hat (`#9c4e2c`, arched clear above brows) + thick `short` dark beard |
| **`commander`** (German Commander) | `standard` (`1.84 m`, `3.05 heads`) | `armyOfficer` (WWII officer tunic) | Olive field-grey `#4d553f` + khaki/leather trim (`#c9a36a`/`#7a4a2a`) + **brass `#d8aa3e` monocle & epaulettes** (crimson via props `red_pin`) | Tall wide-flared **`police`** peaked officer cap (`#3c4640`) + gleaming brass **`monocle`** + chain |
| *`radio_op`* (Background Extra, T5) | `thin` (`1.66 m`, `3.1 heads`) | `ww2Soldier` | Bunker olive `#505734` + khaki straps `#7e765c` + green vacuum-tube reflection | Oversized **`headphones`** + `squareGlasses` |
| *`german_soldier`* (Background Extra, T2/T6) | `standard` (`1.72 m`, `2.93 heads`) | `ww2Soldier` | Field olive `#585f38` + khaki webbing `#8b8062` + brown leather `#6b4c30` | Rounded WWII steel **`soldier`** helmet (`#465148`) |

---

## 3. Signature Constant Light

- **Warm Brass / Amber Glint (`#ffbe55`, soft bloom, never clipped):** One recurring warm light thread ties all 6 takes together against cool blue/slate worlds:
  - **T1 (`sub_deck`):** Warm amber conning-tower hatch light raking across wet steel rivets and glinting off the brass handcuff chain.
  - **T2 (`harbor_cliffs`):** Warm sunlit brass signal lantern & harbor sun glint on warship bows before the storm-slate shift.
  - **T3 (`room13`):** Focused brass gooseneck desk lamp pool illuminating the decoy's jacket pockets, brass embossing stamp, and briefcase lock.
  - **T4 (`ocean_dawn`):** Low golden-rose Spanish sunrise grazing calm Andalusian swells and catching the wet brass clasps popping open on the boat rail.
  - **T5 (`hq_signals`):** Warm tungsten telegraph lamp launching the glowing amber `SOS` radio wave across the dark sea, plus golden trophy sparkles radiating off the stolen letter in the cold German HQ.
  - **T6 (`wrong_beach`):** Crisp warm midday sun glinting off the Commander's empty brass-rimmed binoculars on the silent beach.

---

## 4. Light, Ground, Sky & Period Details per Location (Synced to `film.json`)

Every location enforces `DENSITY_RULES.md`: painted gradient sky with cel clouds/haze, textured ground with clustered scatter (`scatter.cluster3` / `scatter.field`, never grids; grass/fine scatter starting `>= 1.2 m` from lens), **3 period/place details + 1–2 humor touches**, and `>= 2` practical lights on night/interiors.

| Take & Place (`film.json`) | Lighting & Mood Shifts | Sky & Ground Material / Scatter | 3 Period/Place Details + 1–2 Humor Touches |
|---|---|---|---|
| **T1 — `sub_deck`** (`night`, `0.0–3.2 s`) | Moonlit upper-left key (`#5b84c4`, elev 42 deg), indigo sea bounce (`#182a48`, `b* <= -6`). **Practicals (2):** open warm amber conning-tower hatch (`#f2a53c`) + bulkhead cage nav lamp (`#ffba52`). Mood: `moon_splash_rim`. | **Sky:** Deep navy-violet painted night gradient, soft silver cel clouds, crisp full moon disc, marine mist starting ~9 m.<br>**Ground:** Wet riveted diamond-tread steel deck plates, rust streaks, puddle reflections, coiled wet hawser ropes, iron cleats. | **Period:** (1) Brass deck pressure gauge & conning-tower voice tube, (2) stenciled metal buoyancy canister, (3) slatted timber deck-grate seams.<br>**Humor:** (1) A tiny rubber bath-duck bobbing briefly in the dark wake, (2) a clipped metal "KEEP DRY" tag dangling off the waterproof canister. |
| **T2 — `harbor_cliffs`** (`day_coastal`, `3.3–10.8 s`) | Crisp maritime sun (`#fff1d6`, elev 48 deg) -> sharp `storm_cliff_slate` shift (`#46586e`) on `dushman`. **Practicals (2):** pier brass signal lamp + tugboat mast/funnel lamps. | **Sky:** Coastal azure-to-cream gradient with sunlit cel clouds -> dark bruised slate storm wall over the enemy cliffs.<br>**Ground:** Sun-bleached cobble pier with bollards, timber crates, wet tide lines; cliff side has jagged limestone rock, dark concrete casemates, barbed-wire coils (`>= 1.2 m` from lens). | **Period:** (1) Riveted dockside gantry cranes & cargo nets, (2) striped signal-flag halyards on warship masts, (3) concrete rangefinder slit & coiled concertina wire on the ridge.<br>**Humor:** (1) Seagull perched calmly on the tip of a rotating coastal cannon barrel, (2) tiny coffee mug rattling on the bunker sill as turrets turn. |
| **T3 — `room13`** (`warm_interior`, `10.9–26.2 s`) | Warm overhead & desk key (`#ffd18a`), dark purple-slate corners. **Practicals (3):** brass gooseneck desk lamp (`#ffb84d`), green-shaded wall map sconce (`#9cd88a`), frosted corridor transom light. Moods: `warm_lamp_room13` -> `cold_inspect_beam` (`nakli`) -> `red_stamp_pop` (`baaki`). | **Sky/Ceiling:** Coffered timber Whitehall basement beams with exposed pipes.<br>**Ground:** Worn herringbone oak floorboards with rugs, chalk marks, fallen paper scraps, stacked file boxes, tailoring stool. | **Period:** (1) Bakelite rotary phone & brass pneumatic message tube, (2) pin-covered corkboard with red twine & vintage typewriter, (3) mahogany wooden uniform mannequin stand & inkwell.<br>**Humor:** (1) Stack of rejected fake-identity hats & spectacles overflowing a wastebasket, (2) half-eaten biscuit balanced right beside a ticking brass pocket watch. |
| **T4 — `ocean_dawn`** (`dawn`, starts `night`, `26.3–34.7 s`) | Moonlit low key (`#5d87c9`) -> smooth `time_pass` arc into low golden-rose Andalusian sunrise (`#ffae66`, elev 14 deg) on `machhuaare`. **Practicals (3):** sub conning-tower running light, plane wingtip lights + exhaust glow, fisherman's brass bow lantern (`#ffbd4f`). 2-frame white camera-bulb flash on `khula`. | **Sky:** Deep moonlit night cloudbank -> warm apricot-rose painted dawn gradient with soft glowing horizon haze (10–14 m).<br>**Ground/Water:** Sculpted 3D Atlantic wave mesh with foam crests -> glassy golden-rose morning swells; weathered plank wooden skiff deck with coiled hemp nets, cork floats, wooden bait bucket. | **Period:** (1) Twin-engine radial courier silhouette with sputtering exhaust rings, (2) hand-woven Spanish cork-bobber fishing nets & terracotta water jug in the skiff, (3) distant whitewashed Andalusian coastal lighthouse.<br>**Humor:** (1) A single bewildered sardine flopping inside the bait bucket as the fisherman gasps, (2) a stray striped theatre stub floating peacefully on a cork bobber. |
| **T5 — `hq_signals`** (`cold_hq`, `34.8–56.2 s`) | Cold steel-blue skylight shafts (`#7aa4cc`) in German HQ vs warm tungsten pool (`#ffbe63`) in British Signals (`x=7.5`). **Practicals (4):** steel banker's lamp (`#9fd0ff`), glowing green vacuum-tube radio console (`#4de07a`), British brass Morse spark + cage lamp (`#ffb742`), rooftop mast beacon + amber `SOS` wave. Moods: `cold_steel_hq` -> `warm_signals_amber` -> `radio_tube_green` -> `warm_turn_reveal` -> `cold_steel_hq`. | **Sky (channel crossing):** Night storm sky with glowing amber wave trail & cracked iron padlock portal.<br>**Ground:** Cold poured-concrete bunker slabs with floor cable conduits & dark-room photo trays (German HQ); worn timber & woven rug under mahogany telegraph desk (British Signals). | **Period:** (1) Glowing glass radio valves & brass frequency dials on the listening console, (2) darkroom photo-copy drying clips hanging behind the German desk, (3) towering wooden Mediterranean war-room map with carved wooden fleet markers.<br>**Humor:** (1) British Planner's neat porcelain teapot & cozy sitting inches from his "frantic" Morse key, (2) Commander's oversized trophy spotlight & velvet pillow waiting for the stolen letter. |
| **T6 — `wrong_beach`** (`midday_sun`, `56.3–61.3 s`) | High bright Mediterranean midday sun (`#fff6df`, elev 62 deg), crisp dark grounded shadows, bright sand (`#e8d5a8`) & turquoise sea (`#2d9ab0`) bounce. Crisp clarity near camera, coastal haze starting ~11 m. | **Sky:** Vivid sunlit Mediterranean cerulean-to-ivory gradient with sparse puffy cel clouds.<br>**Ground:** Sun-baked rocky coastal track with wheel ruts & scrub tufts (`>= 1.2 m` from lens) -> bright golden beach sand with footprints, canvas sandbag emplacements, wooden ammo crates, barbed-wire stakes, lapping clear turquoise surf. | **Period:** (1) Canvas-topped 1943 military supply trucks & squat riveted armored tanks, (2) stacked burlap sandbag gun pits & tripod spotting scope, (3) coastal wooden range-marker posts along the surf.<br>**Humor:** (1) One tiny lone seagull drifting slowly across the totally empty horizon during the final hold, (2) an unused beach-side folding camp chair & thermos tucked behind a massive coastal cannon. |

---

## 5. Shadows, Surfaces, Density & Production Process (`DENSITY_RULES.md`)

- **3D World vs 2D Characters (Strict Separation):**
  - **3D Sets & 3D Props:** Procedural Blender materials (or painted image textures for large backdrops) with visible grain, rust, rivets, plaster cracks, wood planks, chipped paint, and edge wear. **ZERO ink outlines or Freestyle on the 3D world.** Keep fabric weave scale fine and strength low so weaves never alias at distance.
  - **2D Characters (`templates/vector2d_characters/`):** Clean dark ink line (`#2a1a1f`), flat/soft-shaded vector fills, clean white faces, **ZERO weave/stitch/noise texture filter on character cards.**
- **Shadows:** Hard directional cast shadows from the key light + grounded dark contact shadows directly under every character's feet, desk prop, boat hull, and vehicle tire.
- **Measured Density Gates (`tools/measure/density_check.py --style 3d` & `tools/check_episode.py`):**
  - **Night (`sub_deck`, `ocean_dawn` night, `hq_signals` channel):** `G1 edge >= 0.141`, `G2 shapes >= 783`, `G3 empty <= 18.8%`, `G4 lit chroma 26.3–61.7`, `G5 = 3/3`, `G6 hf <= 0.569 / lc >= 1.508`, `G7 haze >= 6.22`.
  - **Other Light (day / dawn / interior):** `G1 edge >= 0.14`, `G2 shapes >= 702`, `G3 empty <= 14.6%`, `G4 lit chroma 24.7–72.1`, `G5 = 3/3`, `G6 hf <= 0.614 / lc >= 1.364`, `G7 haze >= 12.08`.
  - **Texture Share:** `>= 0.30` (target `0.39`). Fill the near band with large, smoothly lit shapes and props so G3 (empty cells) and G6 (surface noise) both pass cleanly.
- **Prop Density & Optimization:**
  - **30+ prop kinds** and **600+ objects** per location, clustered in big/medium/small groups via `scatter.cluster3`, `scatter.field`, and verified with `scatter.TALLY.report()`.
  - Instance repeated props (shared mesh data) and merge static meshes per material; load only the active location per take; verify `render.slowest_frame_test <= 15 s/frame` before full animation.
- **Two-Stage Build Lock (`DENSITY_RULES.md` Process):**
  0. **Hero Object First:** Model `hero_briefcase` alone at full model detail (rivets, stitched leather welt, brass clasps, articulated wrist-chain links, inner folder) before building sets.
  1. **Stage A (Composition & Density Pass -> Fine Gate Pass):** Build each location in Python, check 9:16 framing, prop clustering, and gate numbers.
  2. **Stage B (Main Look Conversion):** Convert the same Stage A scene to final procedural materials, engine lighting, grade, and zero world ink — verify every location passes `density_check.py` and `check_episode.py` before animation.

---

## 6. Faces & Character Lock (CB 2026-11-15 & `VIEW_RULES.md`)

- **Clean White Faces — ZERO Generated Face Band:**
  - `"face_shadow": true` — keeps the template's own subtle drawn side crescent shadow.
  - `"card_shade": { "style": "rick", "amount": 0, "rim_amount": 0, "rim_width": 0.9, "hat_shadow": 0, "lights": [] }` — NO generated shadow band on faces, NO colored rim on faces, NO hat-brim shadow over eyes.
  - `"costume_shade": { "amount": 0.45, "start": 0.35, "cool": 0.15, "smooth": 40, "keep_drawn_light": true }` — darker shadow side on cloth/hats/hair only; `smooth: 40` eliminates horizontal hair streaks.
- **Three Locked Body Sizes (`VIEW_RULES.md` Rule 32):** `thin` (`1.0x`, `decoy`, `radio_op`), `standard` (`1.56x`, `planner`, `commander`, `german_soldier`), `fat` (`2.05x`, `fisherman`) on `form: "standard"`. Same limb line width (`19 px`) across all sizes.
- **Short Outfits First & Designed Backs (`VIEW_RULES.md` Rule 20):** Every role uses a verified short outfit from `outfit_lib.mjs` / `outfits_100..500.mjs` with its own clean back design (`S.backDetails` — zero front buttons or buckles copied onto the back).
- **Disjoint Acting Face Sets:** Zero overlap across the 4 main characters (`planner`, `decoy`, `fisherman`, `commander`). Acting-habit presets from `char2d.mjs` (`think`, `concentrate`, `slyWink`, `nervousSmile`, `browUp`, `proud`) use `k:<name>` when referenced directly in `film.json`.
- **Feet & Hands:** No shoes (`VIEW_RULES.md` Rule 3). Round black fists (`#2a1a1f`) close around every held prop via `grips.mjs` (`pole`, `edge`, `hang`, `real` for close-up macro hands); in side view, the far arm shows slightly behind the body and the same hand holds a prop across views.
- **Four Locked Views & Phone Check:** `front`, `34`, `side`, `back` (`VIEW_RULES.md`), checked with `node tools/check_views.mjs` and verified at `360 px` phone width (with caption band masked) plus black-fill silhouette test.

---

## 7. Hero Object & Props Bible

### Hero Object (Built First in Full 3D Detail — `hero_briefcase`)
- **Form:** Structured 1943 British diplomatic/intelligence leather satchel (`0.46 m x 0.32 m x 0.12 m`), slightly puffed with documents inside.
- **Model-Detail Geometry:** Separate beveled panels, stitched edge piping, riveted brass corner guards (`#d9a538`), twin articulated spring-loaded brass clasp latches, rolled dark-leather top handle with D-rings, articulated steel-and-brass handcuff chain (`0.55 m`, individual links + hinged wrist cuff), and inner cream manila invasion folder.
- **Materials:** Deep saddle-brown worn leather (`#4a2819`) with edge-wear scuffs and water-droplet roughness mask for T1/T4.
- **World Stamp 1:** Crisp stenciled cream/gold **`TOP SECRET`** across the front leather flap and inner folder.

### Named Story Props (Synced to `film.json` `props` & `shows`)

| Prop Key (`film.json`) | Kind | Visual Spec & Material | Holder / Grip (`grips.mjs`) |
|---|---|---|---|
| `briefcase` | `hero_briefcase` | Dark saddle leather + brass clasps + steel wrist chain + **`TOP SECRET`** stamp | `decoy` (`hang`, cuffed) / `planner` (`hang`, T1) / boat rail (T4) |
| `uniform` | `officer_uniform` | Midnight-navy Royal Marines tunic with brass buttons & anchor badge on wooden tailoring stand | Dressing stand (`sub_deck` T1, `room13` T3) |
| `id_card` | `military_id` | Folded olive-buff military booklet with small grayscale portrait photo & crimson wax seal | `planner` (`edge`, L hand, T3) |
| `stamp` | `brass_stamp` | Turned walnut handle + heavy cylindrical brass embossing head | `planner` (`pole`, R hand, T3) |
| `magnifier` | `giant_magnifier` | Oversized brass-rimmed magnifying glass (`0.42 m` dia) with refractive lens & subtle rim glint | Rigged inspection sweep (`room13` T3) |
| `love_letters` | `crimson_letters` | Cream linen envelope bundle tied in crimson satin ribbon (`#c93832`) + wax heart seal & lipstick kiss icon | `planner` (`edge`, L hand -> pocket, T3) |
| `tickets` | `theatre_tickets` | Vivid vintage gold-and-crimson striped theatre stub with perforated tear edge | `planner` (`edge`, R hand -> rips mid-frame, T3) |
| `tailor_bill` | `accordion_bill` | Absurdly long accordion-folded butter-yellow invoice paper (`#f2d56b`) with inked lines | `planner` (`edge`, L hand, T3) |
| `unpaid_stamp` | `red_unpaid_stamp` | Chunky wooden stamp with red rubber pad slamming **World Stamp 2: `UNPAID`** (`#c93832`) | `planner` (`pole`, R hand, T3) |
| `papers` | `top_secret_letter` | Glossy B&W photographic copies & cream invasion letter bearing **`TOP SECRET`** header + tiny red-circled false island diagram | `commander` (`edge`, R hand, T5) |
| `teacup` | `british_teacup` | White bone-china teacup with thin gold rim + saucer + gentle steam curl | `planner` (`hang`, R hand, T5) |
| `binoculars` | `field_binoculars` | Heavy matte-black crinkle-paint military binoculars with teal-tinted lenses & brass focus wheel | `commander` (`edge`, R hand, T2 & T6) |
| `red_pin` | `map_pin` | Oversized glossy crimson wooden war-room marker pin (`#c93832`) with steel spike | `commander` (`pole`, R hand, T5) |
| *Set / Rig Props* | `morse_key`, `cracked_padlock`, `wall_map`, `red_x`, `oar`, `scissors` | Brass Morse telegraph key launching **World Stamp 3: `SOS`** amber pulses; giant iron padlock cracking cleanly in mid-air (T5 `Piece 11` portal); towering Mediterranean tactical wall map with carved wooden ships & bold red **`X`**; weathered pine fishing oar (`fisherman`, `pole`); brass tailor's scissors (`planner`, T3). | Embedded in `room13`, `ocean_dawn`, `hq_signals` sets |

---

## 8. Camera, Air & Motion per Place

- **Camera & Depth of Field (`DENSITY_RULES.md`):**
  - Use **`f/5.6`** across all regular Wide/Medium/Close/Place shots (`20–24 mm` lens) so foreground and background detail never blurs away (`G1`/`G3`).
  - Macro `O` insert stations (`love_letters`, `briefcase`, `papers`, angled 3/4 at `54 mm`) use **`f/4.5–f/5.6`** (never `f/2.8`) so the prop edges stay razor-sharp while framing tightly.
  - Vertical `1080 x 1920` (9:16) framing keeps every character head cleanly above the bottom 30% caption band (`0.0%` overlap).
- **Depth Haze:** Volumetric/mist haze starts at `~9 m` on night/interiors and `~11 m` on coastal exteriors in the sky's horizon tint, lifting far darks cleanly (`G7 >= 6.22` night / `>= 12.08` day).
- **Live Motion (Minimum 2 Moving Elements per Shot):**
  - **T1 (`sub_deck`):** Rolling ocean swells + mist spray particles + swaying bulkhead lamp + splash ring bloom.
  - **T2 (`harbor_cliffs`):** Steaming warships with wakes + billowing funnel smoke + fluttering pier flags + rotating coastal artillery turrets + rolling storm clouds.
  - **T3 (`room13`):** Floating warm dust motes + swinging chain lamp + dangling loose thread + fluttering accordion bill + red stamp dust puff.
  - **T4 (`ocean_dawn`):** Sculpted ocean swell motion + spinning propellers & smoke trail on courier plane + drifting moonlit clouds + rocking wooden skiff + dawn wave sparkles.
  - **T5 (`hq_signals`):** Morse key sparks & pulsing amber `SOS` waves + rooftop antenna beacon + cracking iron padlock shards + glowing green vacuum-tube meter needles + gold trophy sparkles.
  - **T6 (`wrong_beach`):** Thundering convoy wheels & road dust clouds + fluttering beach banners + Mediterranean wave shimmer + **final hold (`59.80–60.79 s`):** only Commander's blink, gentle sea sparkles, and one lone drifting seagull move.

---

## 9. Never List

1. **NEVER** paint generated shadows or colored rims onto character faces (`card_shade.amount: 0`, `rim_amount: 0`, `hat_shadow: 0`, `lights: []`).
2. **NEVER** put ink outlines on 3D sets/props or weave/grain/thick-line filters on 2D character cards.
3. **NEVER** exceed the 3-stamp world-text cap (`TOP SECRET`, `UNPAID`, `SOS`) — no baked subtitles, no real WWII names, flags, or hate symbols.
4. **NEVER** portray the decoy graphically — he stays clean, dignified, fully uniformed, and peacefully eyes-closed (no cartoon `zzz` snores, no macabre `X` eyes, no injury marks).
5. **NEVER** place grass blades or fine scatter closer than `1.2 m` to the lens, or shoot regular scenes at `f/2.8`.
6. **NEVER** stack colliding face accessories or give two main characters the same hat silhouette or overlapping face sets.

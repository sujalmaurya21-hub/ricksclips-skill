# Camera Note — Operation Mincemeat (Hinglish) (v2 — Audited vs CINEMATOGRAPHY.md)

> Verified by `python3 tools/film_plan.py check episodes/operation_mincemeat/film.json`: **41 / 41 PASS, 0 WARN, 0 FAIL** (`1838 frames`, `61.3 s`, `6 takes`, `5 hidden cuts`, `23 stations`).

---

## 1. Camera-Idea Candidates (Scored 1–5)

| # | Candidate | Mechanism | Story fit | 3D earn | Flow | Contrast | Simplicity | Total |
|---|---|---|---:|---:|---:|---:|---:|---:|
| **1** | **The Bait Line (WINNER)** | Camera stays tethered to the chained `TOP SECRET` briefcase & false secret like a fishing line — midnight cast, soaring sea crane, slow dawn drift, violent radio-wave hook-set, and sunlit empty beach. | 5 | 5 | 5 | 4 | 3 | **22 / 25** |
| **2** | **The Mirror Coast (Runner-up)** | Bookend the dark moonlit drop (`t1`) with the blazing empty beach (`t6`), alternating tight British craft with towering German overconfidence on a horizontal sea-axis. | 4 | 4 | 4 | 5 | 3 | **20 / 25** |
| **3** | **Through the Clasp** | Every scene transition passes through a tight macro fastener (coat button, brass stamp, handcuff lock, briefcase clasp, cracked padlock, red map pin). | 4 | 4 | 4 | 3 | 3 | **18 / 25** |
| **4** | **Who Holds the Secret** | Lock the camera strictly to whoever believes they hold the upper hand (Planner -> Commander -> Planner), whipping back and forth on every twist. | 4 | 3 | 3 | 4 | 3 | **17 / 25** |
| **5** | **The Scale Ladder** | Climb continuously from macro desk props in Room 13 up to ships, planes, coastlines, and armored convoys, then crash back to one tiny soldier on an empty shore. | 3 | 4 | 3 | 3 | 2 | **15 / 25** |

---

## 2. Director's Note

**The Bait Line:** The British cast a fake officer and his chained briefcase into the sea like a fishing line, let the enemy nibble, yank the hook with a cracked-code SOS, and leave them guarding an empty beach — so the camera stays tethered to that bait from midnight cast to sunlit empty hook.

**Three hero moments:**
1. **`dekho` -> `dushman` (`3.77–8.10 s` — 4.33 s crane flight):** One uninterrupted `6°` banked crane over Allied warships and the target island, swooping onto the German cliff Commander without a mid-strait stop.
2. **`message` -> `dushman` (`41.50–46.37 s` — 4.87 s signature chase):** After pushing smoothly into the Planner's sly teacup smirk on `turant`, the camera rides the glowing amber `SOS` wave straight through a giant cracked padlock into the German bunker.
3. **`jagahon` -> `hamla` (`58.03–61.27 s` — M to Big-Wide payoff):** Tight Medium on the Commander's proud binoculars pulls dramatically wide (`1.15 s`) onto an empty sunlit sea and single drifting seagull for a `1.57 s` punchline hold.

**Runner-up:** *The Mirror Coast* (20/25) — kept its dark-to-bright coast contrast inside `t1` and `t6`.

**Proven pieces adapted (`templates/pieces/INDEX.md`):**
- `09_push_in_on_named_thing` — adapted for the `t3` angled `54 mm` pocket drift (`letters`/`tickets`/`tailor_bill`) and `briefcase` handcuff lock.
- `11_fly_through_an_object_to_change_place` — adapted for the `t4->t5` camera-bulb flash match-cut and the `4.87 s` `t5` cracked-padlock fly-through.
- `12_fly_land_rest` — governs every station arrival (4 frames before its word) across all 6 takes.
- `17` (`fx/time_pass.py`) — adapted inside `t4_ocean_dawn` to shift seamlessly from stormy midnight plane fly-by to golden Spanish dawn without a cut.

**Hidden cuts (CINEMATOGRAPHY.md §3.1):**
- Cut 1 (`3.27 s`): Heavy sea-splash spray fills foreground on `chhod` -> sunlit harbor wake.
- Cut 2 (`10.87 s`): Commander's dark binocular/bunker barrel wipes lens -> warm Room 13 desk.
- Cut 3 (`26.37 s`): Dark leather `54 mm` briefcase clasp fills frame on `baandha` -> dark wet submarine hull.
- Cut 4 (`35.27 s`): 2-frame white camera-bulb flash on `khula` -> German HQ photo copies.
- Cut 5 (`57.07 s`): Red map-pin slam dust burst on `maana` -> sunlit coastal tank convoy dust.

**Kept WARNs:** None (`0 WARN, 0 FAIL`).

---

## 3. Verified Plan Metrics (`out/plan/plan_report.md`)

| Group | Gate | v1 (26 stns) | v2 (23 stns) | Target | Status |
|---|---|---:|---:|---|---|
| Camera | At rest (`< 2 px/f`), % of frames | 49.3% | **47.9%** | `>= 30%` | PASS |
| Camera | Rests per 10 s | 4.24 | **3.59** | `2.2–4.5` (aim 3) | PASS |
| Camera | Rest length median | 1.05 s | **1.17 s** | `>= 0.6 s` | PASS |
| Camera | Longest travel | 4.03 s | **4.40 s** | `3–7 s` | PASS |
| Camera | Speed median / p90 / peak | 2.03 / 15.9 / 47.5 | **2.28 / 16.2 / 54.3 px/f** | `2.0–6.1 / 15–27.4 / <= 60` | PASS |
| Camera | Dead still (`< 0.7 px/f`), % | 5.4% | **8.3%** | `<= 21%` (aim 9) | PASS |
| Camera | Cuts per 10 s | 0.82 | **0.82** (`5 hidden cuts`) | `<= 0.9` | PASS |
| Camera | Tilt at rest / roll rate peak | 0.0 / 0.46 | **0.0 deg / 0.38 deg/f** | `<= 0.5 / <= 1.1` | PASS |
| Camera | Non-insert lens outside 16–55 mm | 0.0% | **0.0%** | `0%` | PASS |
| Camera | Word stations not at rest on word | 0 | **0** | `0` | PASS |
| Framing | First face / first 5 s / first 15 s | 0.0 s / 67% / 69% | **0.0 s / 65% / 69%** | `<= 1.5 s / >= 50%` | PASS |
| Framing | Frames with face / longest gap | 56% / 5.0 s | **54.0% / 4.9 s** | `45–68% / <= 6 s` | PASS |
| Framing | Head width median / p90 | 0.27 / 0.38 | **0.27 / 0.42** | `~0.25 / <= 0.55` | PASS |
| Framing | Whole-body height / feet Y / head Y | 0.48 / 0.85 / 0.45 | **0.48 / 0.85 / 0.45** | `~0.45 / 0.80–0.95 / ~0.45` | PASS |
| Framing | Head centres in caption band | 0.0% | **0.0%** | `<= 3%` | PASS |
| Framing | Face frames whole body fits / head cut | 80% / 7.0% | **78.0% / 5.0%** | `>= 65% / <= 13%` | PASS |
| Framing | Shot mix W / M / C / P / O | 50/12/4/22/13 | **46 / 15 / 4 / 22 / 13%** | Rick mix | PASS |
| Framing | World-led frames (`P + O`) | 35% | **35%** | `25–40%` | PASS |
| World | Places / most-used light share | 6 / 36% | **6 places / 36%** | `>= 4 / <= 75%` | PASS |
| Story | Sentences on screen / missed nouns | 100% / 0 | **100.0% / 0** | `>= 90% / 0` | PASS |
| Acting | Pose-face changes/10s / max frozen | 7.3 / 2.2 s | **7.5 / 2.2 s** | `>= 4 / <= 3 s` | PASS |
| Acting | Held props without hand / FX/10s / moods/min | 0 / 2.0 / 12.7 | **0 / 2.0 / 12.7** | `0 / 1–2 / >= 12` | PASS |

---

## 4. Complete Shot / Station List (6 Takes, 5 Hidden Cuts, 23 Stations)

| # | Take & Place (Light) | Stn | Anchor Word & Time | Arrive–Depart | Size & Lens | Subject | Action, Rig & Camera Move |
|---:|---|---|---|---|---|---|---|
| 1 | **T1 `t1_hook`** `sub_deck` (`night`) `0.00–3.23 s` | S0 | `OPEN` (`0.00 s`) | `0.00–0.90 s` | W `24 mm` | `planner` | Planner buttons uniform on Decoy + chained `TOP SECRET` briefcase; slow deck drift (`-0.38 m/s`) |
| 2 | | S1 | `samandar` (`2.17 s`) | `2.03–3.27 s` | P `24 mm` | `briefcase` | 1.13 s arc over wet rail as Decoy + briefcase splash into moonlit sea (`chhod` kick + **spray wipe Cut 1**) |
| 3 | **T2 `t2_stakes`** `harbor_cliffs` (`day_coastal`) `3.27–10.83 s` | S0 | `dekho` (`3.37 s`) | `3.27–3.77 s` | P `20 mm` | `harbor` | Low over Allied warships steaming along `+Y` depth axis out of sunlit harbor |
| 4 | | S1 | `dushman` (`8.23 s`) | `8.10–10.87 s` | W `24 mm` | `commander` | **4.33 s uninterrupted crane flight (`6°` roll):** soars over strait & target `island` directly onto cliff bunkers + Commander (**binocular wipe Cut 2**) |
| 5 | **T3 `t3_room13`** `room13` (`warm_interior`) `10.87–26.33 s` | S0 | `isliye` (`10.93 s`) | `10.87–11.67 s` | W `24 mm` | `planner` | Warm lamp-lit Room 13; Planner measures uniform, drafts name, stamps military `id` (`wax_seal_pop`) |
| 6 | | S1 | `nakli` (`15.20 s`) | `15.07–15.97 s` | W `24 mm` | `planner` | **3.40 s single curving orbit** around desk into giant brass magnifier (no W->M->W ping-pong); Planner sweats, snips thread on `paani` |
| 7 | | S2 | `letters` (`18.70 s`) | `18.57–20.80 s` | O `54 mm` | `love_letters` | **Angled 3/4 `54 mm` macro** diving to table; smooth `+0.20 m/s` truck drift across love letters -> theatre tickets -> tailor bill |
| 8 | | S3 | `baaki` (`23.03 s`) | `22.90–23.43 s` | W `24 mm` | `planner` | 2.10 s snap-out wide; Planner unfolds accordion bill & slams red `UNPAID` (`red_stamp_dust`) |
| 9 | | S4 | `briefcase` (`25.23 s`) | `25.10–26.37 s` | O `54 mm` | `briefcase` | **Angled 3/4 `54 mm` macro** on brass handcuff chain locking shut (`baandha` kick + **dark leather wipe Cut 3**) |
| 10 | **T4 `t4_ocean_dawn`** `ocean_dawn` (`dawn`) `26.37–35.23 s` | S0 | `laash` (`26.47 s`) | `26.37–27.10 s` | P `22 mm` | `sub_hull` | Low waterline shot of dark submarine hull releasing Decoy & briefcase into night swell |
| 11 | | S1 | `officer` (`29.93 s`) | `29.80–30.47 s` | P `20 mm` | `plane` | **9:16 depth-axis overhead fly-by (`-6°` roll):** smoking WWII plane dives `+Y -> -Y` straight over lens across moon disc (`cine.catch`) |
| 12 | | S2 | `machhuaare` (`32.70 s`) | `32.57–33.07 s` | W `24 mm` | `fisherman` | 2.10 s ocean glide via `fx/time_pass.py` into golden Spanish dawn; Fisherman gasps with oar |
| 13 | | S3 | `briefcase` (`33.90 s`) | `33.77–35.27 s` | O `54 mm` | `briefcase` | **Angled 3/4 `54 mm` macro** on wet briefcase opening on boat rail -> **2-frame camera-bulb flash Cut 4** on `khula` |
| 14 | **T5 `t5_hq_signals`** `hq_signals` (`cold_hq`) `35.27–57.03 s` | S0 | `copies` (`35.40 s`) | `35.27–35.97 s` | W `24 mm` | `commander` | Flash reveals cold steel German HQ desk (`x=0`); Commander grabs wet photo copies |
| 15 | | S1 | `message` (`39.00 s`) | `38.87–41.50 s` | M `24 mm` | `planner` | 2.90 s sweep to warm British signals (`x=7.5`); Planner pounds Morse (`terrified`), camera pushes gently forward as he flips to sly teacup smirk on `turant` |
| 16 | | S2 | `dushman` (`46.50 s`) | `46.37–47.30 s` | W `24 mm` | `commander` | **4.87 s signature banked chase (`6°` roll):** rides glowing `SOS` wave straight through giant cracked padlock (`samajh`) landing on strutting Commander (`x=26.5`) |
| 17 | | S3 | `secret` (`49.53 s`) | `49.40–50.07 s` | C `24 mm` | `commander` | 2.10 s curving push to tight Close-up of Commander hugging glowing `TOP SECRET` papers |
| 18 | | S4 | `hamle` (`51.80 s`) | `51.67–52.07 s` | O `54 mm` | `papers` | **Angled 3/4 `54 mm` macro** (`x=30.0`) on fake invasion target inked on glowing map sheet |
| 19 | | S5 | `jaanboojhkar` (`52.83 s`) | `52.70–53.43 s` | W `24 mm` | `planner` | 0.63 s paper-peel reveal (`x=31.0`) onto smug Planner slashing bold red `X` over fake target |
| 20 | | S6 | `sach` (`55.57 s`) | `55.43–57.07 s` | W `24 mm` | `commander` | 2.00 s **forward `+X` sweep** (`x=38.0`, zero direction reversal!) onto Commander slamming red pin (`maana` kick + **dust wipe Cut 5**) |
| 21 | **T6 `t6_wrong_beach`** `wrong_beach` (`midday_sun`) `57.07–61.23 s` | S0 | `fauj` (`57.20 s`) | `57.07–57.53 s` | P `20 mm` | `convoy` | **9:16 depth-axis convoy rig:** German tanks & trucks thunder toward lens (`+Y -> -Y`) in midday dust |
| 22 | | S1 | `jagahon` (`58.17 s`) | `58.03–58.57 s` | M `24 mm` | `commander` | 0.50 s fast whip into **tight Medium** on Commander's proud binocular face behind sandbags |
| 23 | | S2 | `hamla` (`59.83 s`) | `59.70–61.27 s` | W `24 mm` | `commander` | **1.13 s comedic M -> Big-Wide pull-back** landing `59.70 s` + widening `1.57 s` hold: lowered binoculars (`deadInside`), lone seagull, dead-empty sea |

---

## 5. What the Storyboard Will Still Need Checked by Eye

1. **Phone-size readability (`9:16` at arm's length):** Verify `TOP SECRET` (briefcase), `UNPAID` (tailor bill), and `SOS` (radio wave) read cleanly in under 1 s, and zero extra readable text appears on background props/maps.
2. **Dark-on-dark silhouette contrast:** Check moonlight rim separation in `t1` (`sub_deck`) and `t4` (`sub_hull` + overhead plane silhouetted cleanly against the bright moon disc).
3. **Caption band clearance (bottom 35%):** Confirm all four angled `54 mm` `O` inserts (`love_letters`, `briefcase` x2, `papers`) sit cleanly in the upper-middle 55% of frame above subtitles.
4. **Hidden cut continuity (Cuts 1–5):** Verify foreground spray wipe (`t1->t2`), binocular/barrel wipe (`t2->t3`), dark leather clasp wipe (`t3->t4`), 2-frame camera-bulb flash (`t4->t5`), and red-pin dust wipe (`t5->t6`) bridge cleanly without jarring exposure pops.
5. **Padlock fly-through clearance (`t5 S1 -> S2`):** Confirm the cracked padlock's inner opening frames dead-center around `44.0 s` (`samajh`) with clean parallax and zero near-plane clipping.
6. **Final comedic scale jump (`t6 S1 -> S2`):** Verify the `M -> W` pull-back on `hamla` (`59.70 s`) visibly shrinks Commander against the vast empty sunlit sea and lone drifting seagull over the `1.57 s` hold.

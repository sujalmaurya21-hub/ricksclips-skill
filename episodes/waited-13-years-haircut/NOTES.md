# NOTES — `waited-13-years-haircut`

## BINDING INSTRUCTIONS (DIRECTOR — SI-A2; OVERRIDE CONFLICTING CB RULES FOR THIS FILM)
- **Episode folder:** `episodes/waited-13-years-haircut/` (`CB_RULES.md` 11a `ONE FOLDER PER FILM`).
- **Voiceover is the director's own recording (`SI-A1`):**
  - The voiceover **IS** the script. No story pitch, no script gate, no rewriting of words, no new voice take, no Fish Audio, and no tempo stretching (`tempo = 1.0`).
  - Voice gates below are **reported only**, never "fixed."
- **Captions (`SI-A2`):** **NO CAPTIONS.** Do not render or burn captions into any storyboard, animatic, or final video frame. (Overrides `CB_RULES.md` sec 1, sec 9, and `library/pitfall/captions-required.md` for this film.)
- **Background music bed (`SI-A2`):** The director's voiceover already has a **music bed under the whole track** (measured: RMS `-18` to `-21 dB` in four pauses).
  - Keep the voiceover track **exactly as it is**: no stem separation, no new take, and no added background music.
  - Mix gates that assume a clean voice (voice-over-background gap, music ducking) are **WAIVED** by the director.
  - Later sound stages add **only director-approved SFX**, placed under the existing mix.
- **Audio storage rule:** Audio files (`voiceover.wav`, `voice.wav`) stay on Google Drive and **NEVER** go into the GitHub repository. Only text/JSON files (`NOTES.md`, `SCRIPT.md`, `words.json`, `voice_gates.json`, etc.) are committed under `episodes/waited-13-years-haircut/`.

---

## VOICE PREP AUDIT & GATES (REPORTED ONLY — SI-A1)
- **Reviewer audit result:** **PASS**
- **Run log (Google Drive):** `/content/drive/MyDrive/RicksClips_Cloud/logs/stage1_voice_waited-13-years-haircut_20261126_201104.log`
- **Tool & settings:** `python3 tools/voice_prep.py <raw> 1.0 episodes/waited-13-years-haircut/voice` (Whisper `small.en`, CPU `int8`; elapsed `51.85 s`, exit code `0`, run on Colab T4 host).

| Metric | Value | Reference / Note |
|---|---|---|
| `duration_s` | `66.05 s` | Raw `ffprobe`: `66.048 s` (`12.09 MB`); `voice.wav` `ffprobe`: `66.045 s` (`6.05 MB`) |
| Pause trimming removed | `0.003 s` | Music bed kept RMS above `-42 dB` threshold across pauses |
| `words` | `236` | Indices `0`–`235` in `words.json` |
| `words_per_s_overall` | `3.57` | Skill target `3.5–4.5` (IN BAND) |
| `words_per_s_talking` | `4.61` | Reported only (`SI-A1`) |
| `sentence_gap_median` | `0.28 s` | Reported only (`SI-A1`) |
| `longest_gap` | `1.02 s` | Word `106` `"harder."` (`32.380 s`) -> Word `107` `"Each"` (`33.400 s`) |
| `gaps_over_0_5` | `4` | `8->9` (`0.580 s`), `41->42` (`0.620 s`), `86->87` (`0.780 s`), `106->107` (`1.020 s`); plus borderline exact `0.500 s` at `163->164` (`"box." -> "You"`) |
| `pause_share_pct` | `22.0 %` | Reported only (`SI-A1`) |
| `tempo` | `1.0` | Unstretched (`SI-A1`) |

---

## AUDIO & VOICE FILE PATHS (GOOGLE DRIVE — NEVER COMMIT AUDIO)
- **Raw voiceover (untouched):** `/content/drive/MyDrive/RicksClips_Cloud/episodes/waited-13-years-haircut/voice/raw/voiceover.wav`
- **Processed voiceover (48 kHz mono WAV):** `/content/drive/MyDrive/RicksClips_Cloud/episodes/waited-13-years-haircut/voice/voice.wav`
- **Drive JSON copies:**
  - `/content/drive/MyDrive/RicksClips_Cloud/episodes/waited-13-years-haircut/voice/words.json`
  - `/content/drive/MyDrive/RicksClips_Cloud/episodes/waited-13-years-haircut/voice/voice_gates.json`

---

## STAGE 1 STATUS & OPEN GATES
- **Completed:** Stage 1 Part 1 (Colab `voice_prep.py` run + audit PASS), `NOTES.md`, `SCRIPT.md`, Staging Question List, Misheard-Word List.
- **Pending director replies before Stage 2 (`PICTURE_PLAN.md`, `LOOK_BIBLE.md`, `film.json`, sets):**
  1. Answers to the Staging Question List (especially the `42.72–48.80 s` midnight-cut / empty-chair staging).
  2. Confirmation of any `"w"` text-only fixes from the Misheard-Word List (times never change) before committing `voice/words.json` and `voice/voice_gates.json` to the repo.

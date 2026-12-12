<p align="center"><img src=".github/logo/banner.svg" alt="Unparalleled Motion" width="100%"></p>

<p align="center"><b>A skill that makes coding agents direct motion-graphics video, not slideshows.</b></p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-e8452c?style=flat-square"></a>
  <img alt="Node 20 or newer" src="https://img.shields.io/badge/node-%E2%89%A520-4a4a55?style=flat-square">
  <img alt="Status: alpha" src="https://img.shields.io/badge/status-alpha-4a4a55?style=flat-square">
</p>

<p align="center">
  <a href="#what-it-can-make">What it can make</a> ·
  <a href="#before-and-after">Before and after</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#limits">Limits</a> ·
  <a href="https://unparalleled-motion.pages.dev">Website</a>
</p>

---

Ask an agent for a video and you often get the same one: a dark ground, one card layout repeated, text that fades in. This skill changes how the agent works. It researches the product, plans every shot and every join, builds from tested moves, and checks the finished file before handing it over.

It runs in Claude Code and any agent that reads skills. Videos are built with [Remotion](https://www.remotion.dev) by default; the craft rules work with other tools.

## What it can make

**Sett**, a 15 s film for an invented lamp that dims by setting like a sun. The light, textures, camera and sound are all made in code: no stock, no 3D software, no samples. The words are painted on the wall, so the lamp lights them and takes them away.

<p align="center"><img src="https://github.com/Phantom-Con-Artist/unparalleled-motion-design/raw/media/sett-stills.jpg" alt="Six stills: an orange disc rising behind a green block, revealed as a lamp in a red room, then in stone and brass, then setting into the dark" width="100%"></p>

<details>
<summary><b>Watch the film</b> (silent preview)</summary>
<p align="center"><img src="https://github.com/Phantom-Con-Artist/unparalleled-motion-design/raw/media/sett-film.gif" alt="The whole film, looping" width="520"></p>
</details>

## Before and after

### `/polish`: the same film, directed

**Top:** a 15 s vertical promo an agent made from a plain prompt. **Bottom:** the same film after `/polish`. The claims, their order, the music, length, logo, mascot and typeface are unchanged. One end-card paragraph that repeated the claims was removed.

<p align="center"><img src="https://github.com/Phantom-Con-Artist/unparalleled-motion-design/raw/media/polish-stills.png" alt="Six matching moments. Before: black ground and one layout throughout. After: three brand grounds and a different layout for each claim." width="100%"></p>

<details>
<summary><b>Watch both side by side</b> (15 s, silent, 1.5 MB)</summary>
<p align="center"><img src="https://github.com/Phantom-Con-Artist/unparalleled-motion-design/raw/media/polish-before-after.gif" alt="Before on the left, after on the right" width="520"></p>
</details>

| Checked on both files and their source | Before | After |
| --- | --- | --- |
| Scene changes found by `join-profile.mjs` | 0 | 9 (6 cuts, 3 carried joins) |
| Background colours | 1 | 3, all from the brand |
| Layouts for the four claims | 1, repeated | 4 |
| Smallest terminal text | 30 px | 43 px |
| Text cut off by the frame edge | yes | none found |
| Install command complete on screen | about 0.5 s | about 1.6 s |

### `/reanimate`: two slides to a film

A two-slide deck with placeholder text and no images. The one fact in it is that the five bullets are the title, split into words. So the bullet becomes the whole idea: it ends the sentence, opens the next scene, turns into five objects in depth, and comes back as the full stop.

<table>
<tr><th width="42%">Source deck</th><th>Result (15 s, loops)</th></tr>
<tr>
<td><img src="https://github.com/Phantom-Con-Artist/unparalleled-motion-design/raw/media/reanimate-source.png" alt="Two plain slides with placeholder text"></td>
<td><img src="https://github.com/Phantom-Con-Artist/unparalleled-motion-design/raw/media/reanimate-film.gif" alt="A full stop opens into black, becomes five spheres with words, then returns to one sentence"></td>
</tr>
</table>

### Recipes: ten tested moves

Ready-made Remotion components, so the agent starts from something that works.

<p align="center"><img src="https://github.com/Phantom-Con-Artist/unparalleled-motion-design/raw/media/recipes.gif" alt="Ten looping tiles: push through type, numeral carry, caret to ground, object wipe, masked lines, hinged panels, camera into card and its reverse, iris flip, surface to ground" width="100%"></p>

See [library/recipes](library/recipes/README.md) for when to use each one.

> **What this does and does not show.** These are real outputs made while building the skill, by its author with an agent. They are examples, not a benchmark. A strong model with a detailed prompt can also make a good film, so try the skill on your own brief and judge the result.

## Quick start

In your project folder, run:

```bash
npx github:Phantom-Con-Artist/unparalleled-motion-design
```

Then ask your agent:

```text
/create a 20 second vertical launch video for our folding bike
```

That copies about 90 small text files (under 1 MB) into `.claude/skills/umd`, or `.agents/skills/umd` if your project uses that. No pictures, no dependencies, nothing running in the background. **Run the same command again to update:** files you changed yourself are kept as a backup. To remove it, delete the `umd` folder.

| Option | What it does |
| --- | --- |
| `--global` | Installs for your whole user account instead of one project |
| `--agent claude`, `agents` or `both` | Chooses where it goes |
| `--target <folder>` | Installs into another project |
| `--dry-run` | Shows what would happen and writes nothing |

**You need** Node 20 or newer and `ffmpeg`. Slide decks also need LibreOffice, `pdftoppm` and `unzip`.

**Optional extras.** The skill works without them and never installs them for you:

| Tool | Adds | Licence |
| --- | --- | --- |
| [librosa](https://librosa.org) | Music cues and tempo | ISC |
| [OpenColorIO](https://opencolorio.org) command-line tools | Camera and ACES colour conversions | BSD-3-Clause |
| [G'MIC](https://gmic.eu) | Textures and film looks for stills (untested with this skill) | CeCILL |
| [rembg](https://github.com/danielgatis/rembg) | Background removal for `/showreel` | MIT |

For librosa: `python3 -m venv .venv && .venv/bin/pip install librosa matplotlib soundfile`

## Commands

| Command | What it does |
| --- | --- |
| `/create <brief>` | Researches, directs, storyboards, builds, checks and delivers a new video |
| `/polish <project, video or deck>` | Lists what is wrong, then fixes it without changing the identity |
| `/report-slop <project or video>` | Diagnoses only, with evidence. Changes nothing |
| `/reanimate <seconds> [brief]` | Turns images, a PPTX or PDF deck, or a document into a video of an exact length |
| `/showreel [seconds]` | Cuts a reel from your own work. Needs an `assets/` folder in your project; without one it stops |

## How it works

```mermaid
flowchart LR
  A[Brief] --> B[Product research<br/>and brand kit]
  B --> C[Direction<br/>one idea, one risk]
  C --> D[Storyboard<br/>every shot and join]
  D --> E[Prototype<br/>and low-fi render]
  E --> F{Evidence}
  F -- problems --> E
  F -- clear --> G[Delivery gate<br/>and human review]
```

1. **Directions are dealt, not guessed.** A script offers three researched directions from a library of 20, so the agent does not fall back on the usual one.
2. **The product drives the motion.** Every move and join comes from what the product does, and has to be better than a plain cut.
3. **The brand is authentic.** Logos and mascots are used as supplied and never redrawn. Every brand value needs a source.
4. **Each shot is 2D, 3D or a blend for a stated reason.**
5. **Nothing ships without evidence.** The gate blocks delivery if records are missing, or the report is out of date or shows a serious fault.

## What is inside

| Path | Contents |
| --- | --- |
| [`SKILL.md`](SKILL.md) | The entry point: rules, flow and routing |
| [`commands/`](commands) | The five commands |
| [`references/`](references) | Short craft guides: direction, storyboard, joins, type, colour, sound and more |
| [`library/`](library) | 20 directions, 29 joins, sound and physics presets, and the [recipes](library/recipes/README.md) |
| [`routes/`](routes) | How to build with Remotion, HyperFrames, ffmpeg, Lottie, Blender or another tool |
| [`tools/`](tools) | Scripts that plan, measure and check |
| [`scripts/`](scripts) | Install the skill, validate its structure |

<details>
<summary><b>All tools</b></summary>

| Tool | Checks |
| --- | --- |
| `report.mjs` | Runs everything it can; ranks findings; lists the rest as unverified |
| `contact-sheet.mjs` | Frames at chosen times, safe-area overlay, `--range` strips for reading one join, `--squint` view for focal point and negative space |
| `motion-energy.mjs` | Dead air, pile-ups, flat pace |
| `deliver-check.mjs` | Size, fps, codec, audio, loudness, truncated files |
| `slideshow-check.mjs` | Single-mode pieces, same-grammar runs, stock-only joins, missing product link or payoff |
| `analyze-boxes.mjs`, `collect-boxes.mjs` | Per-frame text collisions, clipping, safe area, focus-blocking of the hero |
| `curve-audit.mjs`, `lint-determinism.mjs` | Easing and spring discipline; frame-determinism bans |
| `brand.mjs`, `palette-library.mjs`, `contrast.mjs` | Brand kit validation and palette adherence; Wada combinations; contrast |
| `flash-check.mjs` | Screens for flashing that could trigger a seizure; a serious result blocks delivery |
| `grade.mjs` | Reads tone and colour; writes and applies looks as standard `.cube` files |
| `sound-kit.mjs` | Makes whooshes, hits, clicks and swells from a short score, and mixes them |
| `cue-check.mjs` | How far each hard cut is from a beat, in frames |
| `cue_map.py`, `voice-check.mjs` | Beat and section candidates with a cue image; voice pace and timing |
| `probe.mjs`, `storyboard.mjs` | What is installed; reads and validates the shot list |
| `assets-check.mjs`, `cutout.mjs` | Reads the `assets/` folder for a reel; cuts subjects out, or says who has to |
| `ingest.mjs`, `plan-time.mjs` | Images, video, PDF, PPTX, DOCX to numbered items; exact time budget |
| `draw.mjs` | Deals researched motion directions (then joins, sound, physics) so agents choose among options instead of defaulting |
| `shot-lengths.mjs`, `reference-profile.mjs` | Cut detection and shot-length median and spread; a numbers-only technique card for any reference clip |
| `done-gate.mjs` | Blocks delivery when records are missing or the report is absent, stale, a draft, or shows a broken floor |
| `join-profile.mjs` | Finds soft joins that cut detection misses and measures how long each lasts |

</details>

## Limits

- **Alpha.** Results depend on your model and your request. No claim is made that it beats a plain prompt.
- **Scripts cannot judge taste, hierarchy or sync with sound.** Someone has to watch the result.
- **The Remotion and footage routes have been run from start to finish.** HyperFrames, Lottie, Blender, and `/polish` on a deck have not.
- **Many numbers are starting points.** Join lengths were measured on ten films. Others, including loudness targets and platform safe areas, are marked unverified.
- **`/showreel` edits; it does not create the work.** Background removal needs an installed tool such as `rembg`, a plain background with ImageMagick, or you.
- **The flash check is a screen, not a certificate.** It can miss fine stripes and patterns. Have anything for broadcast or a large audience tested properly.

## Contributing and support

Read [CONTRIBUTING.md](.github/CONTRIBUTING.md) before opening a pull request, and the [Code of Conduct](.github/CODE_OF_CONDUCT.md) before joining in. Report security problems privately, as described in [SECURITY.md](.github/SECURITY.md).

For websites and app interfaces, see the sibling project, [unparalleled-skillset](https://github.com/Phantom-Con-Artist/unparalleled-skillset).

## Licence and credits

Released under the [MIT License](LICENSE).

- Colour data: Sanzo Wada's *A Dictionary of Color Combinations*, from the MIT-licensed dataset by Matt DesLauriers, and the xkcd colour survey (CC0). See [`tools/palettes/SOURCES.md`](tools/palettes/SOURCES.md).
- The sample deck is Apache POI test data (Apache-2.0). The logo lettering is drawn from Archivo (OFL).
- The `/polish` example is an unofficial test. Claude, Claude Code, their logo and mascot belong to Anthropic, which does not sponsor or endorse this project. The MIT licence does not cover them.
- Remotion has its own licence; check whether your company needs one.

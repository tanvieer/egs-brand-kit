# EGS brand kit

An [Agent Skill](https://agentskills.io) that makes everything **Eso German Shikhi** publishes on one fixed brand theme: announcements, daily quizzes, quiz answers and posters for Facebook, Instagram, Telegram and WhatsApp, and study material as A4 PDF. Every image and every PDF page carries the EGS logo, the website, the social links and the Linktree QR code.

You tell your AI agent what to post. The agent writes a small JSON file with the text, and the kit draws the image from a single template. Because no agent designs from scratch, every post looks the same.

[![CI](https://github.com/tanvieer/egs-brand-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/tanvieer/egs-brand-kit/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/tanvieer/egs-brand-kit)](https://github.com/tanvieer/egs-brand-kit/releases/latest)

## Samples

Every image below was made by this kit from the JSON files in [`skills/egs-brand-kit/examples/`](skills/egs-brand-kit/examples/).

| Announcement (square, Bangla) | Quiz (square, Bangla) | Quiz answer (square, Bangla) |
|---|---|---|
| ![Announcement](docs/samples/announcement.png) | ![Quiz](docs/samples/quiz.png) | ![Quiz answer](docs/samples/quiz-answer.png) |

| Poster (portrait, Bangla) | Quiz (portrait, German) | Poster (story, English) |
|---|---|---|
| ![Poster](docs/samples/poster.png) | ![German quiz](docs/samples/quiz-de-portrait.png) | ![Story poster](docs/samples/poster-en-story.png) |

**Announcement (landscape, English), for link previews and Telegram**

![Landscape announcement](docs/samples/announcement-en-landscape.png)

### What the kit offers

| | Options |
|---|---|
| Types | `announcement`, `quiz` (with an answer post), `poster` |
| PDF | New study material, or an old PDF converted to the EGS design, A4 |
| Sizes | `square` 1080x1080, `portrait` 1080x1350, `story` 1080x1920, `landscape` 1200x630 |
| Languages | Bangla (`bn`), English (`en`), German (`de`) |
| Always on it | Logo, "Eso German Shikhi", "এসো জার্মান শিখি", faint logo background, egsbd.org, Facebook, Instagram, Telegram group, Linktree QR code, the tagline and the three-colour strip |

## Install

Pick the AI you use. The skill folder is the same everywhere: [`skills/egs-brand-kit/`](skills/egs-brand-kit/).

To draw images, the agent needs Node.js 18+ and Google Chrome or Microsoft Edge. Claude Code, Codex and other agents on your computer usually have these. If a web chat's sandbox cannot start a browser, the agent will tell you. In that case, render on your computer or use an agent that runs there.

### Antigravity on Windows (EGS staff)

You need [Antigravity](https://antigravity.google/) and Google Chrome or Microsoft Edge.

**The easy way: let Antigravity install it.** Open a chat in Antigravity, copy this whole prompt, paste it and send it. Allow the commands when Antigravity asks.

```text
Install the EGS poster skill "egs-brand-kit" on this Windows computer from the public repository https://github.com/tanvieer/egs-brand-kit. Do every step yourself in the PowerShell terminal and answer me in simple Bangla.

1. Run "node --version". If Node.js is missing or older than 18, install it with "winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements", then run $env:Path += ";$env:ProgramFiles\nodejs" so this terminal finds it. If winget does not work, ask me to install the LTS version from https://nodejs.org and wait.
2. Run these commands exactly as they are. They download the latest release into Antigravity's global skills folder:
   $skills = "$HOME\.gemini\config\skills"
   $zip = "$env:TEMP\egs-brand-kit.zip"
   $repo = "https://github.com/tanvieer/egs-brand-kit"
   $tag = [System.Net.WebRequest]::Create("$repo/releases/latest").GetResponse().ResponseUri.Segments[-1]
   New-Item -ItemType Directory -Force $skills | Out-Null
   Invoke-WebRequest "$repo/releases/download/$tag/egs-brand-kit-$tag.zip" -OutFile $zip -UseBasicParsing
   Expand-Archive $zip $skills -Force
   cd "$skills\egs-brand-kit"
   npm.cmd install
3. Test it with one picture:
   node "$HOME\.gemini\config\skills\egs-brand-kit\scripts\render.mjs" "$HOME\.gemini\config\skills\egs-brand-kit\examples\poster.json" "$env:TEMP\egs-test.png"
   Open the picture and check that the Bangla text, the EGS logo and the QR code are there.
4. If a step fails, show me the error and fix the cause. Do not change any file of the skill, do not write a replacement for it, and never say it works when the test failed.
5. At the end tell me the installed version (the file VERSION in the skill folder) and that I must restart Antigravity once before I ask for my first poster.
```

Then restart Antigravity and ask: "EGS-এর জন্য একটা poster বানাও: A1 batch-এর ভর্তি চলছে". The picture is saved in `Downloads\EGSBD\posters`.

The skill updates itself: once a day, before the first job, it looks for a new version here.

**By hand:** install [Node.js](https://nodejs.org/) (the LTS version, all default options), close Antigravity, open **PowerShell** from the Start menu, paste this and press Enter:

```powershell
$skills = "$HOME\.gemini\config\skills"
$zip = "$env:TEMP\egs-brand-kit.zip"
$repo = "https://github.com/tanvieer/egs-brand-kit"
$tag = [System.Net.WebRequest]::Create("$repo/releases/latest").GetResponse().ResponseUri.Segments[-1]
New-Item -ItemType Directory -Force $skills | Out-Null
Invoke-WebRequest "$repo/releases/download/$tag/egs-brand-kit-$tag.zip" -OutFile $zip -UseBasicParsing
Expand-Archive $zip $skills -Force
cd "$skills\egs-brand-kit"
npm.cmd install
```

If PowerShell says `npm.cmd` is not recognized, install Node.js, then open a new PowerShell window.

### Antigravity on Mac

Unzip the [latest release](https://github.com/tanvieer/egs-brand-kit/releases/latest) into `~/.gemini/config/skills/`, then run `npm install` in `~/.gemini/config/skills/egs-brand-kit`.

### ChatGPT (web)

1. Download `egs-brand-kit-vX.Y.Z.zip` from the [latest release](https://github.com/tanvieer/egs-brand-kit/releases/latest). Do not unzip it.
2. In ChatGPT, open **Skills**, then **Create** (or **Add**), then **Upload from your computer**.
3. Choose the zip. ChatGPT scans it first; it is ready after the scan.
4. Ask: "EGS-এর জন্য একটা quiz post বানাও: ___ Tisch ist neu."

On Enterprise and Edu plans, uploading may be turned off. An admin has to allow members to upload skill files.

### Claude (claude.ai web and desktop app)

1. Download `egs-brand-kit-vX.Y.Z.zip` from the [latest release](https://github.com/tanvieer/egs-brand-kit/releases/latest).
2. Open **Settings**, then **Capabilities**, then **Skills**, and choose **Upload skill**. Select the zip.
3. Turn the skill on, then ask for an EGS post in any chat.

### Claude Code (plugin, recommended, can update itself)

```text
/plugin marketplace add tanvieer/egs-brand-kit
/plugin install egs-brand-kit@egs-brand-kit
```

To get updates without asking, open `/plugin`, go to **Marketplaces**, pick `egs-brand-kit` and turn on auto-update. To update by hand, run `/plugin marketplace update egs-brand-kit`.

### Codex, Cursor, Gemini CLI, GitHub Copilot and other agents

The [`skills`](https://github.com/vercel-labs/skills) installer puts the skill in the right folder for your agent:

```bash
npx skills add tanvieer/egs-brand-kit
```

### By hand (any agent that reads SKILL.md folders)

```bash
git clone https://github.com/tanvieer/egs-brand-kit.git
# Then link or copy the skill folder into your agent's skills folder, for example:
ln -s "$PWD/egs-brand-kit/skills/egs-brand-kit" ~/.claude/skills/egs-brand-kit   # Claude Code
ln -s "$PWD/egs-brand-kit/skills/egs-brand-kit" ~/.codex/skills/egs-brand-kit    # Codex
```

A linked git clone updates with `git pull`.

### First-time setup for drawing (once per computer)

Run this in the skill folder, the one with `SKILL.md` (Windows PowerShell: `npm.cmd install`):

```bash
npm install
```

The kit draws with the installed Google Chrome or Microsoft Edge. Without either, also run `npx playwright-core install chromium`.

Only for converting old PDFs, add Python and its packages, in the same folder:

```bash
python3 -m venv .venv && .venv/bin/pip install pymupdf fonttools uharfbuzz   # Mac, Linux
```

```powershell
py -m venv .venv; .venv\Scripts\pip install pymupdf fonttools uharfbuzz     # Windows
```

## Updates

New versions are published as [GitHub releases](https://github.com/tanvieer/egs-brand-kit/releases). Each one has a zip and its notes from the [CHANGELOG](CHANGELOG.md).

| Where it is installed | How it gets updates |
|---|---|
| Claude Code plugin | Automatic once auto-update is on, or `/plugin marketplace update egs-brand-kit` |
| git clone (linked) | `git pull` |
| Antigravity, `npx skills add`, or an unzipped release | By itself, once a day before the first job. At once: ask the agent to update the EGS skill |
| ChatGPT or claude.ai upload | Upload the new zip. Web apps cannot pull updates by themselves |

## Use it

Just ask, in Bangla, English or German:

- "B2 DAF batch-এর ভর্তির ঘোষণা বানাও, class শুরু ১৩ জানুয়ারি, সোম ও বুধ রাত ৯:৩০"
- "Make today's A1 quiz: ___ Tisch ist neu. Options der, die, das, den. Then the answer post."
- "Admission poster for January, story size"
- "এই PDF-টা EGS theme-এ convert করো"

Everything is saved in your Downloads folder:

```text
Downloads/EGSBD/posters/2027-01/        posters, announcements and quizzes, by month
Downloads/EGSBD/materials/pdf/A1/       study material as PDF, by level
Downloads/EGSBD/materials/ppt/A1/       PowerPoint files, by level (the kit does not make these yet)
```

The agent can also run the renderer directly:

```bash
node skills/egs-brand-kit/scripts/render.mjs my-post.json my-post.png
node skills/egs-brand-kit/pdf/scripts/render.mjs material.html material.pdf
```

All data fields are described in [`SKILL.md`](skills/egs-brand-kit/SKILL.md#a-images-poster-announcement-quiz).

## Develop

```bash
npm install
npx playwright install chromium
npm run samples   # re-render docs/samples after a design change
npm test          # version check, SKILL.md check, every example must fit
npm run package   # dist/egs-brand-kit-vX.Y.Z.zip
```

How to change the design and publish a release: [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The code and template are under the [MIT License](LICENSE). The EGS name and logo are **not** covered by it and belong to Eso German Shikhi. The fonts are under the SIL Open Font License. See [NOTICE.md](NOTICE.md).

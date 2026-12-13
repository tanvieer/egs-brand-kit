# EGS brand kit

An [Agent Skill](https://agentskills.io) that makes **Eso German Shikhi** social media graphics on one fixed brand theme: announcements, daily quizzes, quiz answers and posters for Facebook, Instagram, Telegram and WhatsApp. Every image carries the EGS logo, **www.egsbd.org** and **facebook.com/esogermanshikhi**.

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
| Sizes | `square` 1080x1080, `portrait` 1080x1350, `story` 1080x1920, `landscape` 1200x630 |
| Languages | Bangla (`bn`), English (`en`), German (`de`) |
| Always on the image | Logo, "Eso German Shikhi", "এসো জার্মান শিখি", www.egsbd.org, facebook.com/esogermanshikhi, the tagline and the three-colour strip |

## Install

Pick the AI you use. The skill folder is the same everywhere: [`skills/egs-brand-kit/`](skills/egs-brand-kit/).

To draw images, the agent needs to run Node.js 18+ together with Playwright or Google Chrome. Claude Code, Codex and other agents on your computer usually have these. If a web chat's sandbox cannot start a browser, the agent will tell you. In that case, render on your computer or use an agent that runs there.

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

```bash
npm install -g playwright
npx playwright install chromium
```

If Google Chrome is already installed, the kit uses it, and this step is optional.

## Updates

New versions are published as [GitHub releases](https://github.com/tanvieer/egs-brand-kit/releases). Each one has a zip and its notes from the [CHANGELOG](CHANGELOG.md).

| Where it is installed | How it gets updates |
|---|---|
| Claude Code plugin | Automatic once auto-update is on, or `/plugin marketplace update egs-brand-kit` |
| git clone (linked) | `git pull` |
| `npx skills add` | Run `npx skills add tanvieer/egs-brand-kit` again |
| ChatGPT or claude.ai upload | Upload the new zip. Web apps cannot pull updates by themselves |

Every install also checks for itself. At the start of a session the skill runs `scripts/check-update.mjs`. When a newer release exists, the agent says so and shows the exact update command for that install. The check never blocks a post, and without internet it is skipped.

## Use it

Just ask, in Bangla, English or German:

- "B2 DAF batch-এর ভর্তির ঘোষণা বানাও, class শুরু ১৩ জানুয়ারি, সোম ও বুধ রাত ৯:৩০"
- "Make today's A1 quiz: ___ Tisch ist neu. Options der, die, das, den. Then the answer post."
- "Admission poster for January, story size"

The agent can also run the renderer directly:

```bash
node skills/egs-brand-kit/scripts/render.mjs my-post.json my-post.png
```

All data fields are described in [`SKILL.md`](skills/egs-brand-kit/SKILL.md#2-write-the-data-json).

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

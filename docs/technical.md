# Technical notes

For people who install the kit in another AI agent or change the kit itself. EGS staff only need the [README](../README.md).

An [Agent Skill](https://agentskills.io): the agent writes a JSON or HTML file with the text, and the scripts draw the PNG, PDF or PowerPoint file from one template. It needs Node.js 18+ and Google Chrome or Microsoft Edge.

## Install

### Antigravity on Windows or Mac

Follow [Instructions for AI agents](../README.md#instructions-for-ai-agents) in the README. The commands there also work when you paste them yourself, in PowerShell or in the Mac terminal.

### Claude Code

```text
/plugin marketplace add tanvieer/egs-brand-kit
/plugin install egs-brand-kit@egs-brand-kit
```

The agent runs `npm install` in the skill folder at the first use.

### Codex, Cursor, Gemini CLI, GitHub Copilot and others

The [`skills`](https://github.com/vercel-labs/skills) installer puts the skill in the right folder:

```bash
npx skills add tanvieer/egs-brand-kit
```

Or clone this repository and link [`skills/egs-brand-kit/`](../skills/egs-brand-kit/) into the skills folder of your agent.

### Claude and ChatGPT in the browser

Download `egs-brand-kit-vX.Y.Z.zip` from the [latest release](https://github.com/tanvieer/egs-brand-kit/releases/latest) and do not unzip it.

- **Claude:** **Customize**, then **Skills**, **+**, **Create skill**, **Upload a skill**. If your sidebar has **Plugins** instead: **Plugins**, **Add**, then upload the zip.
- **ChatGPT:** **Skills**, **Add**, **Upload from your computer**.

The menus change from time to time, and your plan or workspace admin may not allow uploads. The kit needs a browser to draw, and not every web chat has one. If it does not work there, use an agent on your computer.

## Extra setup for converting old PDFs

Posters and new PDFs do not need this. Converting an old PDF also needs [Python](https://www.python.org/downloads/). The agent sets up the rest by itself, as described in [`SKILL.md`](../skills/egs-brand-kit/SKILL.md#d-convert-an-old-pdf-to-the-egs-design).

## Updates

New versions are [GitHub releases](https://github.com/tanvieer/egs-brand-kit/releases); the [changelog](../CHANGELOG.md) says what is new.

| Installed in | How it updates |
|---|---|
| Antigravity, or with `npx skills add` | By itself: once a day, before the first job. To do it now, ask: "EGS skill update করো" |
| Claude Code | `/plugin marketplace update egs-brand-kit`, or turn on auto-update under `/plugin`, **Marketplaces** |
| Git clone | `git pull` |
| Claude or ChatGPT in the browser | Upload the new zip |

Without internet, the installed version keeps working.

## Develop

```bash
npm install && (cd skills/egs-brand-kit && npm install)
npx playwright install chromium
npm run samples   # draw docs/samples again after a design change
npm test          # versions, SKILL.md, the daily update, every example must fit
npm run package   # dist/egs-brand-kit-vX.Y.Z.zip
```

[`SKILL.md`](../skills/egs-brand-kit/SKILL.md) is what the agent reads: all fields, text rules and folders. To draw without an agent, run these in `skills/egs-brand-kit`:

```bash
node scripts/render.mjs post.json post.png
node pdf/scripts/render.mjs material.html material.pdf
node pdf/scripts/slides.mjs slides.html slides.pdf   # also slides.pptx
```

How to change the design and publish a release: [CONTRIBUTING.md](../CONTRIBUTING.md).

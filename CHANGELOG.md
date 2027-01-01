# Changelog

All notable changes to the EGS brand kit. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the kit uses [Semantic Versioning](https://semver.org/):

- **MAJOR**: the look changes on purpose (new layout, colours or header/footer), or a data field is renamed or removed.
- **MINOR**: something new that keeps old JSON working (a new type, size, field or language).
- **PATCH**: fixes that do not change the look on purpose (spacing, a font glitch, docs).

## [Unreleased]

## [2.4.2] - 2027-01-01

### Fixed
- The founding year is 2020, not 2019: the footer of every image, PDF and slide says ESTD 2020. The exact date, 23 January 2020, is in the skill.

## [2.4.1] - 2026-12-26

### Fixed
- Class slides are easier to read: the logo behind the text is much fainter, and the boxes and tables are almost white. Both designs.

## [2.4.0] - 2026-12-26

### Added
- Class slides keep an empty place for the teacher's name on the first and the last slide. The EGS staff panel shows the name of the signed-in staff member there. A fixed name is still possible with `author`, and `"author": false` leaves the place out.
- The last slide shows the Linktree QR code big, with the words to scan it, in place of the big logo.

## [2.3.2] - 2026-12-26

### Fixed
- Soft shadows can no longer get into a PDF: the renderer leaves them out, and the repository check refuses them in the themes. They were the grey square around the logo in Preview on the Mac.
- The agent renders an old PDF again when it still has a fault that an update fixed, and hands over only the PDF when the user wants no PowerPoint file.

## [2.3.1] - 2026-12-26

### Fixed
- Class slides: a grey square around the logo on the first and the last slide in Preview on the Mac. It was the soft shadow.
- Slides with long sentences use bigger text, and headings inside a box keep a distance from the text above.

## [2.3.0] - 2026-12-26

### Added
- Class slides: the agent first asks for the length of the class, whether the author's information should be shown, and the design. The number of slides follows the minutes.
- `author` and `authorInfo` on the first and the last slide.

### Fixed
- Compact slides: a long title ran into the logo. Very long titles now get smaller.

## [2.2.0] - 2026-12-26

### Added
- Class slides (16:9): one HTML file gives a PDF and the same slides as PowerPoint, with transitions and click animations. Answers are hidden first: on the next page in the PDF, with a click in PowerPoint. Saved in `materials/slide` by level.
- Two slide designs: `default` with big text and `compact` with about twice as much on a slide. The agent asks which one, and recommends `compact` only for much content.
- Slides fill themselves: text size and spacing grow with the free space, and the renderer names slides that stay empty.

### Removed
- The `materials/ppt` folder: PowerPoint files are in `materials/slide`, next to their PDF.

### Changed
- The original EGS logo (`logo.webp`) replaces the redrawn vector logo, in the header and behind the text. It is a little stronger in the background, so that "এসো জার্মান শিখি" can be read.
- README in simple English for EGS staff, with instructions that let an AI agent install the skill from the repository link. Everything technical is in `docs/technical.md`.
- Fuller study material example.

## [2.1.0] - 2026-12-26

### Added
- One place for everything the kit makes: `Downloads/EGSBD`, with `posters` by month and `materials/pdf` and `materials/ppt` by level.
- Daily update: before the first job of a day the skill looks for a new release and installs it. Without internet the installed version keeps working.
- Both renderers create the folder of the result when it is missing.

## [2.0.0] - 2026-12-26

### Changed
- New look for every image: faint EGS logo behind the text, and a footer with the website, Facebook, Instagram, the Telegram group and the Linktree QR code.
- `SKILL.md` rewritten: images, study material PDFs and PDF conversion in one skill.
- Amounts are always in English digits (৳ 18,000), also in Bangla posts.
- The renderer also finds Playwright under nvm and no longer waits for a Chrome that hangs on closing.

### Added
- Study material as A4 PDF in the EGS design (`pdf/scripts/render.mjs`).
- Conversion of old PDFs, also Bangla ones with a broken text layer (`pdf/scripts/extract/`).
- Windows support: Microsoft Edge as well as Chrome, UTF-8 files with a BOM, and install steps for Antigravity.
- One setup command, `npm install` in the skill folder.

### Removed
- `check-update.mjs`: the skill no longer looks for new versions by itself.

## [1.0.1] - 2026-12-13

### Fixed
- `render.mjs` finds Chrome or Chromium anywhere on `PATH` (cloud sandboxes such as ChatGPT), not only in the usual install folders.
- Chrome starts when the renderer runs as root (containers and cloud sandboxes) by adding `--no-sandbox` there only.

## [1.0.0] - 2026-12-13

### Added
- One template for every EGS graphic: header with the logo and both names, footer with www.egsbd.org, facebook.com/esogermanshikhi and the three-colour strip.
- Three types: `announcement`, `quiz` (question, answer post with explanation) and `poster`.
- Four sizes: `square` 1080x1080, `portrait` 1080x1350, `story` 1080x1920, `landscape` 1200x630.
- Bangla, English and German defaults, with Inter and Hind Siliguri bundled.
- `render.mjs`: data JSON to PNG with Playwright or Chrome; shrinks long text and fails when it still does not fit.
- `check-update.mjs`: tells the agent when a newer release exists and how to update.
- Install as an Agent Skill (any agent), a Claude Code plugin, or a zip for claude.ai.

[Unreleased]: https://github.com/tanvieer/egs-brand-kit/compare/v2.4.2...HEAD
[2.4.2]: https://github.com/tanvieer/egs-brand-kit/compare/v2.4.1...v2.4.2
[2.4.1]: https://github.com/tanvieer/egs-brand-kit/compare/v2.4.0...v2.4.1
[2.4.0]: https://github.com/tanvieer/egs-brand-kit/compare/v2.3.2...v2.4.0
[2.3.2]: https://github.com/tanvieer/egs-brand-kit/compare/v2.3.1...v2.3.2
[2.3.1]: https://github.com/tanvieer/egs-brand-kit/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/tanvieer/egs-brand-kit/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/tanvieer/egs-brand-kit/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/tanvieer/egs-brand-kit/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/tanvieer/egs-brand-kit/compare/v1.0.1...v2.0.0
[1.0.1]: https://github.com/tanvieer/egs-brand-kit/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/tanvieer/egs-brand-kit/releases/tag/v1.0.0

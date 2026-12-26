# EGS brand kit

Make posters, announcements, quizzes, class slides and study material for **Eso German Shikhi** with AI. You write what you need in a chat, and you get a finished picture, PDF or PowerPoint file. The design, the logo and the QR code are always the same, so you do not need any design skills.

- [Install it](#install-it) (only once)
- [Make a poster](#make-a-poster)
- [Find your files](#find-your-files)
- [Fix a problem](#fix-a-problem)

| Poster | Announcement | Quiz |
|---|---|---|
| ![Poster](docs/samples/poster.png) | ![Announcement](docs/samples/announcement.png) | ![Quiz](docs/samples/quiz.png) |

| Quiz answer | Story | Study material (PDF) |
|---|---|---|
| ![Quiz answer](docs/samples/quiz-answer.png) | ![Story](docs/samples/poster-en-story.png) | ![Study material PDF](docs/samples/material.png) |

| Class slides (PDF and PowerPoint) | Question | Answer |
|---|---|---|
| ![Class slides](docs/samples/slides-1.png) | ![Question slide](docs/samples/slides-7.png) | ![Answer slide](docs/samples/slides-8.png) |

| Compact design | Grammar | Exercise |
|---|---|---|
| ![Compact word list](docs/samples/slides-compact-2.png) | ![Compact grammar](docs/samples/slides-compact-3.png) | ![Compact exercise](docs/samples/slides-compact-5.png) |

The texts in these pictures are only examples.

<a name="antigravity-on-windows-egs-staff"></a>

## Install it

You need a Windows computer with [Antigravity](https://antigravity.google/) and Google Chrome or Microsoft Edge.

1. Open Antigravity and start a new chat.
2. Copy this text, paste it in the chat and send it:

```text
Install this skill on my computer: https://github.com/tanvieer/egs-brand-kit
Read the README there and follow the part "Instructions for AI agents".
```

3. When Antigravity asks for permission, click **Allow**. It can take a few minutes.
4. When it is done, close Antigravity and open it again.

## Make a poster

Write in the Antigravity chat what you need. Bangla, English and German all work. For example:

- "EGS-এর poster বানাও: A1 batch-এর ভর্তি চলছে, class শুরু ১৩ জানুয়ারি"
- "EGS-এর announcement বানাও: আগামীকাল A2 batch-এর class হবে না"
- "Make today's EGS quiz for A1: ___ Tisch ist neu. Options: der, die, das, den"
- "Now make the answer post for this quiz"
- "Make an EGS vocabulary PDF for A2 with these words: ..."
- "Change this PDF to the EGS design"
- "A2 class-এর জন্য EGS slide বানাও: Perfekt mit sein, সাথে ৫টা quiz"

**Always write the date, time, batch and fee yourself.** To change something, just say it in the chat: "Change the time to 9 pm".

You can also say where you want to post it:

| Where | Write |
|---|---|
| Facebook or Instagram post | Nothing, this is the normal size |
| A post with more text | "portrait size" |
| Story or WhatsApp status | "story size" |
| Telegram or Facebook event | "landscape size" |

**Before you post, read the picture once.** Check the names, dates, times and fees.

### Class slides

Give the AI your topic or your content. Before it starts, it asks you three things: how many minutes the class is, whether your name should be on the slides, and which design you want:

- **Default:** big text, easy to read on a phone. Best for most classes.
- **Compact:** smaller text, more on one slide. Only when you have a lot of content, for example long word lists.

You always get two files with the same slides:

- **PowerPoint:** with animations. Click once for the next line, the next word or the answer.
- **PDF:** opens everywhere, also on a phone. The answer is on the page after the question.

You cannot type in the PowerPoint file. To change a slide, tell the AI: "Change the second quiz on the slides".

## Find your files

Open your **Downloads** folder. Inside is a folder named **EGSBD**:

| What | Where |
|---|---|
| Posters, announcements, quizzes | `Downloads > EGSBD > posters`, sorted by month |
| Study material (PDF) | `Downloads > EGSBD > materials > pdf`, sorted by level |
| Class slides (PDF and PowerPoint) | `Downloads > EGSBD > materials > slide`, sorted by level |

Do not delete the `source` folders inside. The AI needs them to change something later.

## Fix a problem

| Problem | What to do |
|---|---|
| The design looks different | Close Antigravity and open it again. Then write: "Make it with the egs-brand-kit skill" |
| The picture shows "TEXT DOES NOT FIT" in red | Do not post it. Write: "Make the text shorter" |
| The install did not work | Send the install text again |
| Something else | Take a screenshot and send it to the EGS IT admin |

Updates come by themselves. You do not have to do anything.

---

## Instructions for AI agents

This part is for the AI that installs the skill. People can skip it.

The skill is the folder `skills/egs-brand-kit` of this repository. Install the **latest release**, not the `main` branch and not a git clone, because only a release copy updates itself. Run every step yourself in the terminal, and answer the user in the language they write in, in simple words.

**1. Check Node.js.** Run `node --version`. The skill needs version 18 or newer. If it is missing or older:

- Windows: run `winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements`, then `$env:Path += ";$env:ProgramFiles\nodejs"` so that this terminal finds it.
- Mac, or when winget does not work: ask the user to install the LTS version from https://nodejs.org, and wait.

**2. Install the skill.** For Antigravity on Windows, run this in PowerShell exactly as it is:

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

For Antigravity on a Mac, run:

```bash
skills="$HOME/.gemini/config/skills"
repo="https://github.com/tanvieer/egs-brand-kit"
tag=$(basename "$(curl -fsSL -o /dev/null -w '%{url_effective}' "$repo/releases/latest")")
mkdir -p "$skills"
curl -fsSL "$repo/releases/download/$tag/egs-brand-kit-$tag.zip" -o /tmp/egs-brand-kit.zip
unzip -oq /tmp/egs-brand-kit.zip -d "$skills"
cd "$skills/egs-brand-kit" && npm install
```

For another agent, use its own skills folder instead of `.gemini/config/skills`; see the [technical notes](docs/technical.md).

**3. Test it.** In the installed `egs-brand-kit` folder, draw one example into the temporary folder:

- Windows: `node scripts/render.mjs examples/poster.json "$env:TEMP\egs-test.png"`
- Mac: `node scripts/render.mjs examples/poster.json /tmp/egs-test.png`

Open the picture. The Bangla text, the EGS logo and the QR code must be there. "No browser found" means that Google Chrome or Microsoft Edge is missing.

**4. Finish.** Tell the user the installed version (the file `VERSION` in the skill folder), and that they must close and open Antigravity once. If a step failed, show the error and fix the cause; never say that it works when the test failed.

Never change a file of the skill and never write a replacement for it. To make posters, slides or PDFs, read and follow `SKILL.md` in the installed folder.

---

**For developers:** [technical notes](docs/technical.md), [contributing](CONTRIBUTING.md), [changelog](CHANGELOG.md).

**License:** the code and templates are under the [MIT License](LICENSE). The EGS name and logo are not covered by it and belong to Eso German Shikhi. See [NOTICE](NOTICE.md).

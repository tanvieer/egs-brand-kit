---
name: egs-brand-kit
description: Make Eso German Shikhi (EGS) social media graphics that always look the same - announcements, daily quizzes, quiz answers and posters for Facebook, Instagram, Telegram and WhatsApp - with the EGS logo, www.egsbd.org and facebook.com/esogermanshikhi on every image. Use whenever someone asks for an EGS post, banner, poster, notice, quiz card, admission or class announcement, in Bangla, English or German ("poster banao", "announcement dao", "quiz post", "ghoshona").
license: MIT (code). The EGS name and logo are not licensed; see NOTICE.md in the repository.
metadata:
  version: "1.0.1"
  repository: https://github.com/tanvieer/egs-brand-kit
---

# EGS brand kit

Every EGS graphic comes from ONE template (`templates/post.html` + `templates/brand.css`). You only write a small JSON file with the text; the script draws the image. This is what keeps every post on the same theme, so:

- **Never** write your own HTML, CSS, colours, fonts or layout for an EGS post, and never edit the template for a single post.
- **Never** remove or change the header (logo, "Eso German Shikhi", "এসো জার্মান শিখি") or the footer (www.egsbd.org, facebook.com/esogermanshikhi, the three-colour strip).
- If the template really cannot show something, say so and suggest a change to the kit itself (a new version), do not work around it.

## 0. Check for updates (once per session, never blocks)

```bash
node <skill-dir>/scripts/check-update.mjs
```

It prints the installed and the newest version. If `updateAvailable` is true, tell the user in one line and show the `howToUpdate` command; then carry on with the installed version. No network: it says so and you carry on.

## 1. Ask only what is missing

You need: **type**, **size**, **language** and the **text**. Take what the request already says; ask for the rest in one short question.

| Type | Use for |
|---|---|
| `announcement` | Admission open, class change, holiday, exam date, any notice |
| `quiz` | Daily quiz (question + 2-4 options). Add `answer` to make the answer post |
| `poster` | Course or batch promotion, events, big headline posts |

| Size | Pixels | Where |
|---|---|---|
| `square` (default) | 1080 x 1080 | Facebook / Instagram feed |
| `portrait` | 1080 x 1350 | Feed, more room for text |
| `story` | 1080 x 1920 | Story, Reels cover, WhatsApp status |
| `landscape` | 1200 x 630 | Link preview, Telegram, Facebook event cover |

Language `lang`: `bn` (default), `en` or `de`. Default kicker and quiz call-to-action come in that language.

## 2. Write the data JSON

Save it anywhere (for example `post.json`). Fields, all optional unless marked:

```json
{
  "type": "announcement | quiz | poster",
  "size": "square | portrait | story | landscape",
  "lang": "bn | en | de",
  "badge": "Short tag top right, e.g. A1 or B2 DAF",
  "kicker": "Small line above the title (default per type)",
  "title": "Main headline (required except for a pure quiz)",
  "titleAccent": "Second headline line in EGS blue",
  "body": "One or two sentences",
  "chips": ["A1", "A2", "B1", "B2"],
  "details": [{ "label": "Class শুরু", "value": "১৩ জানুয়ারি ২০২৭" }],
  "ctaLabel": "Small line above the call to action, e.g. আবেদন করুন",
  "cta": "The call to action, e.g. www.egsbd.org/courses",
  "note": "Small print at the end",

  "level": "Quiz level shown next to the question when there is no badge",
  "question": "Quiz sentence, e.g. ___ Tisch ist neu.",
  "options": ["Der", "Die", "Das", "Den"],
  "answer": 0,
  "explanation": "Shown only with answer: why it is right"
}
```

Ready examples for every type are in `examples/` (copy one and change the text).

## 3. Render and look

```bash
node <skill-dir>/scripts/render.mjs post.json post.png
```

- Needs Node 18+ and Playwright **or** Google Chrome. If neither is found, the error says how to install.
- The script shrinks long text to fit. Exit code 3 (or a red "TEXT DOES NOT FIT" bar on the image) means it still does not fit: shorten the text or use a taller size. Never ship an image with that bar.
- **Always open the PNG and look at it** before you hand it over: no cut words, no overlap, Bangla letters complete.

## 4. Copy rules (EGS house style)

- Address students formally: Bangla **আপনি** (never তুমি), German **Sie** (never du).
- Bangla in Bangla script, never Banglish in Latin letters. Keep English UI and course words in English: batch, class, Quiz, online, model test, Course fee.
- Use Bangla digits in Bangla posts (১৩ জানুয়ারি ২০২৭, রাত ৯:৩০, ৳১৮,০০০). Times are Bangladesh time; add "(GMT+6)" in English or German posts.
- Links on the image: only `www.egsbd.org` paths and `facebook.com/esogermanshikhi`. Never other domains.
- **No emoji** anywhere on the image. No exclamation-mark chains, no ALL CAPS sentences.
- Short: title up to about 8 words, body up to 2 sentences, at most 4 details.
- Facts (dates, fees, batch codes, times) only from the user or from www.egsbd.org; never invent them. If unsure, ask.

## 5. Deliver

Give the PNG path(s). For a quiz, offer the answer post too (same JSON plus `answer` and `explanation`, kicker "Quiz-এর উত্তর" / "Quiz answer" / "Auflösung"). For a post that needs several sizes, render each size from the same JSON by changing `size` only.

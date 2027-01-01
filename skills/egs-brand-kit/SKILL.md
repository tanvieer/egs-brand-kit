---
name: egs-brand-kit
description: Make everything Eso German Shikhi (EGS) publishes in the one EGS design - posters, announcements, daily quizzes and quiz answers as PNG images, class slides as PDF and PowerPoint, and study material as A4 PDF (new, or an old PDF converted to the EGS theme) - with the EGS logo, faint logo background, website, Facebook, Instagram, Telegram group and Linktree QR code. Use for any EGS post, banner, poster, notice, quiz card, admission or class announcement, worksheet, vocabulary or grammar PDF, lesson slides or presentation, in Bangla, English or German ("poster banao", "announcement dao", "quiz post", "ghoshona", "material banao", "class er slide banao", "ppt banao", "PDF ta EGS theme a koro", "PDF convert koro").
metadata:
  version: "2.4.2"
---

# EGS brand kit

`<skill>` is the folder of this file. Run all commands in the terminal. Everything you make goes into the folders under "Where to save", never inside the skill.

- **Never** write your own design, CSS, colours, fonts or layout, and **never** use an image generator for EGS material: it breaks Bangla letters and the QR code. The scripts draw everything.
- **Never** change or leave out the header, the background logo, the footer or the QR code, and never edit the templates for one document.
- Render one file at a time.
- **Always open and look at the finished file** before you hand it over. If a command fails, show the error; never report a check you did not do.

**Always first, before any other work with this skill:** run `node <skill>/scripts/update.mjs`. It looks for a new version in the EGS repository at most once a day and installs it; the rest of the day it does nothing.
- `updated`: read this SKILL.md again, then start the work.
- `current` or `skipped`: start the work.
- `failed`: say so in one short sentence and go on with the installed version.

Use `--force` only when the user asks for an update check.

**First use on a computer:** when `<skill>/node_modules` is missing, run `npm install` in `<skill>` once (Windows PowerShell: `npm.cmd install`). It needs Node.js 18 or newer; the browser is the installed Chrome or Edge. Save JSON and HTML files as UTF-8.

Fonts (fixed): Inter for Latin text, Hind Siliguri for all Bangla, Newsreader for the title and section headings of PDFs only.
Footer (fixed): egsbd.org, fb/esogermanshikhi, ig/esogermanshikhi, Telegram group t.me/+MMwH5QZbOEU5ZTVl, "নিজে শিখি, অন্যকে শেখাই" ESTD 2020, QR code to https://linktr.ee/egsbd.
EGS was founded on **23 January 2020**. Never write 2019, also when an old text or PDF says so; tell the user what you corrected.

## Where to save

Always save in the folder `EGSBD` in the user's Downloads folder (Mac: `~/Downloads/EGSBD`, Windows: `$HOME\Downloads\EGSBD`), whatever folder is open. Only another place that the user names comes first.

```text
Downloads/EGSBD/
  posters/                 every image: poster, announcement, quiz, quiz answer
    2027-01/               year and month of today
      2027-01-05-a1-admission-square.png
      source/              the JSON files, same names
  materials/
    pdf/                   study material, new or converted
      A1/                  level: A1, A2, B1, B2, or General
        a1-kapitel-3-wortschatz.pdf
        source/            the HTML files, same names
    slide/                 class slides
      A1/
        a1-kapitel-3-perfekt.pdf
        a1-kapitel-3-perfekt.pptx
        source/            the HTML files and their pictures, same names
```

- Missing folders: create them. The render scripts create the folder of the result by themselves.
- Names: small Latin letters, digits and hyphens, no spaces and no Bangla. Images: `date-topic-size.png`, a quiz answer `date-topic-answer-size.png`.
- Never overwrite a finished file of another post: add `-2`, `-3`. A correction of the same file replaces it.
- Only finished files stay there. Put test pictures and page pictures in a temporary folder.
- Never move or delete other files in Downloads.
- At the end tell the user the full path of every file.

## Text rules

- Bangla **আপনি** (never তুমি), German **Sie** (never du) when you address students.
- Bangla in Bangla script, never in Latin letters. Course words stay English: batch, class, quiz, online, model test, Course fee.
- Bangla posts use Bangla digits for dates and times (১৩ জানুয়ারি ২০২৭, রাত ৯:৩০), but **amounts always in English digits**: ৳ 18,000, never ৳১৮,০০০. Times are Bangladesh time; add "(GMT+6)" in English and German posts.
- No emoji. No rows of exclamation marks.
- Dates, fees, batch codes and times only from the user. Never invent them; ask.
- Links in the content: only www.egsbd.org pages.

# A. Images: poster, announcement, quiz

Ask only for what is missing: type, size, language, text.

| Type | Use for |
| --- | --- |
| `announcement` | Admission open, class change, holiday, exam date, any notice |
| `quiz` | Question with 2 to 4 options. With `answer` it becomes the answer post |
| `poster` | Course or batch promotion, events |

| Size | Pixels | Where |
| --- | --- | --- |
| `square` (default) | 1080 x 1080 | Feed |
| `portrait` | 1080 x 1350 | Feed, more room |
| `story` | 1080 x 1920 | Story, WhatsApp status |
| `landscape` | 1200 x 630 | Link preview, Telegram, event cover. Little room: title, one short sentence, at most 2 details or a call to action |

1. Write a JSON file. All fields are optional except the title (a quiz needs the question and options). Examples: `<skill>/examples/`.

```json
{
  "type": "announcement | quiz | poster",
  "size": "square | portrait | story | landscape",
  "lang": "bn | en | de",
  "badge": "Tag at the top right, e.g. A1",
  "kicker": "Small line above the title (has a default)",
  "title": "Headline, up to about 8 words",
  "titleAccent": "Second headline line in blue",
  "body": "One or two sentences",
  "chips": ["A1", "A2"],
  "details": [{ "label": "সময়", "value": "রাত ৯:৩০" }],
  "ctaLabel": "Small line above the call to action",
  "cta": "www.egsbd.org/courses",
  "note": "Small print",
  "level": "Quiz level, when there is no badge",
  "question": "___ Tisch ist neu.",
  "options": ["Der", "Die", "Das", "Den"],
  "answer": 0,
  "explanation": "Why it is right; shown only with answer"
}
```

2. `node <skill>/scripts/render.mjs <JSON file> <PNG file>`, with the paths from "Where to save".
3. Long text is made smaller by itself. Exit code 3 or a red "TEXT DOES NOT FIT" bar: shorten the text or take a taller size. Never hand over an image with that bar.

For several sizes change only `size`. After a quiz, offer the answer post.

# B. PDF: study material

1. Write one HTML file. First a JSON comment, then plain HTML: no `<html>`, `<head>`, `<body>`, styles, title or header, the script adds them.

```html
<!-- {"title":"Gute Reise!","eyebrow":"Wortschatz · Kapitel 1","level":"B1","sub":"Redemittel und Übungen","header":"Wortschatz B1 · Kapitel 1"} -->
<h2><b>1.</b> Wortschatz</h2>
<table>
<tr><th>Deutsch</th><th>English</th><th>বাংলা</th><th>Beispiel</th></tr>
<tr><td>der Himmel</td><td>sky</td><td>আকাশ</td><td>Der Himmel ist heute blau.</td></tr>
</table>
<h2><b>2.</b> Übungen</h2>
<h4><b>1.</b> Was bedeutet „der Himmel“?</h4>
<ul class="opt"><li><b class="no">A)</b> Erde</li><li class="right"><b class="no">B)</b> আকাশ</li></ul>
```

`title` is required. `header` is the short name next to the page number (default: the title). Leave `level` out when there is none.

2. `node <skill>/pdf/scripts/render.mjs <HTML file> <PDF file>`, with the paths from "Where to save".
3. Look at every page as a picture (`pdftoppm -r 80 -png out.pdf page`; without pdftoppm open the PDF itself).

| For | Write |
| --- | --- |
| Section, part, question | `h2`, `h3`, `h4`; a number in it goes in `<b>1.</b>` |
| Lists | `ul` (gold dots), `ul.num` with `<b class="no">1.</b>`, `ul.check` (empty tick boxes) |
| Answer options | `ul.opt` (2 columns), `ul.opt.x3`, `ul.opt.x4` for short ones, `ul.num` for long ones; `li.right` marks the correct one |
| Table | `table`; a first row of only `th` repeats on every page. `table.plain`: first column not bold |
| Framed text, hint | `div.box` (`box long` may break over pages), `div.tip` |
| Cards | `div.cards` (2 across, `x3`, `x4`, `x5`) with one `div` per card; word cards: `<div class="word"><small>001</small><b>Wort</b>অর্থ</div>` |
| Two columns, new page, block that stays together | `div.cols`, `div.break`, `div.keep` |
| Blank to fill in | `______` |

"TOO WIDE" means a table does not fit: shorten a column or split the table. Real German quotation marks „…“.

# C. Class slides: PDF and PowerPoint

For teaching on a shared screen, 16:9. One HTML file gives both files: the PDF, and the same slides as PowerPoint with transitions and animations. Hand over both, unless the user wants only one: then delete the other file.

**Ask before you make anything, also when the user already gave the content.** One short message, in the user's language, with only the questions that are still open:

1. **How many minutes is the class?** It decides the number of slides, see below.
2. **Whose name should be on the slides?** Recommend leaving the place empty: when a staff member opens the PDF in the EGS staff panel (a material for staff), their own name appears there. Or a fixed name: then which name, and what else (for example role, batch or contact). Show only what the user gives; never take a name from the computer, an account or a file.
3. **Which design, Default or Compact?** Say which one you recommend. Recommend Default. Recommend Compact only when there is really much content: long word lists (more than about 8 words that belong together), big grammar tables, or long exercises.

Wait for the answers; the user decides. "You decide" means 60 minutes, an empty place for the name, the design you recommend.

| Design | `theme` | For |
| --- | --- | --- |
| Default | `"default"` | Big text, one idea on a slide. Good for phones, new words, quiz |
| Compact | `"compact"` | Smaller text, about twice as much on a slide. Good for grammar tables, long word lists, exercises |

| Class | Sections (`<section>`) |
| --- | --- |
| 30 minutes | about 8 |
| 45 minutes | about 12 |
| 60 minutes | about 15 |
| 90 minutes | about 22 |

Count about 4 minutes for a slide, a quiz or an exercise; with Compact a slide takes longer, so make about a third fewer. When the content is too much for the time, say so and ask what to leave out or whether to make two lessons. When it is too little, offer more examples and exercises on the same topic. Never leave out given content without saying it.

Also ask for the topic or the level when they are missing. With a material PDF as the source, use its words and examples.

1. Write one HTML file: a JSON comment, then one `<section>` for each slide, each with one `<h2>`. The first slide (title) and the last one ("Vielen Dank!") are made from the JSON.

```html
<!-- {"theme":"default","title":"Perfekt mit „sein“","eyebrow":"Grammatik","level":"A2","sub":"Wann benutzt man sein, wann haben?","info":["60 Minuten"],"next":"Hausaufgabe: ..."} -->
<section class="part"><h2><b>1</b>Grammatik</h2></section>
<section>
<h2>Was passt?</h2>
<h4>Wir ______ nach Hamburg gefahren.</h4>
<ul class="opt"><li><b class="no">A</b> haben</li><li class="right"><b class="no">B</b> sind</li></ul>
<div class="answer">Bewegung von A nach B: sein.</div>
</section>
<section>
<h2>Ergänzen Sie</h2>
<ul class="num"><li><b class="no">1.</b> Der Zug <span class="answer">ist</span> angekommen.</li></ul>
</section>
```

Only `title` is required; without `theme` the design is the default one. `info`: small boxes on the first slide, for example the minutes. Leave `author` out for the empty place on the first and the last slide. `author` and `authorInfo`: a fixed name and one short line there. `"author": false`: no place at all. `next`: line on the last slide. `end`: other words than "Vielen Dank!", or `false` for no last slide. The last slide always shows the Linktree QR code big with "QR কোডটি স্ক্যান করুন"; the script draws it, so do not add your own. `header`: short name next to the slide number. Full examples: `<skill>/examples/slides.html` and `slides-compact.html`.

2. `node <skill>/pdf/scripts/slides.mjs <HTML file> <PDF file>`, with the paths from "Where to save". It writes the PDF and, next to it, the PowerPoint file with the same name.
3. Look at every page of the PDF. The PowerPoint slides are made from the same pages.

Inside a slide use the elements of part B (`h4`, lists, `ul.opt`, `table`, `div.box`, `div.tip`, `div.cards`), and also:

| For | Write |
| --- | --- |
| Start of a new part of the lesson | `<section class="part"><h2><b>1</b>Wortschatz</h2><p>what comes, one short line</p></section>` |
| Two things side by side | `<div class="two"><div class="box">…</div><div class="box">…</div></div>` |
| List in two columns (many short sentences) | `<ul class="num cols">` |
| Picture from the user | `<img src="bild.jpg">`, next to the HTML file. Never a generated one with text in it |
| Right option | `li.right` |
| Word in a gap | `<span class="answer">ist</span>`: the line is drawn by itself |
| Explanation that belongs to the answer | `<div class="answer">…</div>` |

- **Answers stay hidden first.** In the PDF such a slide becomes two pages, the question and then the solution. In PowerPoint it is one slide and a click shows the solution. Write the slide only once.
- In PowerPoint, list items, table rows and boxes come one by one with a click. `<section class="still">` shows everything at once.
- Default: one idea on a slide, about 6 lines or a table with 6 rows. Compact: about 12 lines or 12 rows, side by side in `div.two` where it helps; do not leave its slides half empty. When the user wants the other design of a finished lesson, change `theme`, split or join the slides, and save it with `-compact` or `-default` at the end of the name. "TOO MUCH FOR ONE SLIDE" means nothing was saved: split the slide.
- No half empty slides. Text and spacing grow by themselves to fill a slide, but one or two short lines stay thin. When the renderer says "MUCH EMPTY SPACE", or a page looks empty, add examples, a tip, a picture from the user or a second column, or join two slides, and render again. When several Compact slides are not full, use Default.
- No soft shadows, blur or `filter` in a lesson or a theme file: Preview on the Mac shows them as a grey square, for example around the logo. The renderer leaves them out by itself.
- An update of this skill does not change files that are already made. When the user reports a fault in an old PDF (grey square around the logo, title in the logo), render it again from its HTML file in `source/`, under the same name, and check the other lessons in `materials/slide` for the same fault.
- A good lesson: goals, new words, rule with examples, quiz, exercise, homework.
- The elements in PowerPoint are pictures, so that Bangla looks right on every computer. The text cannot be typed over there: change the HTML file and render again. Say this when the user wants to edit it.

# D. Convert an old PDF to the EGS design

Once per computer, in `<skill>`: `python3 -m venv .venv`, then `.venv/bin/pip install pymupdf fonttools uharfbuzz`. On Windows: `py -m venv .venv`, then `.venv\Scripts\pip install pymupdf fonttools uharfbuzz`, and use `<skill>\.venv\Scripts\python` in the commands below.

1. `<skill>/.venv/bin/python <skill>/pdf/scripts/extract/extract.py old.pdf material.html` takes the text exactly, also Bangla with a broken text layer. Words it cannot prove are marked with ⟦ ⟧ or ⟨ ⟩: read those from the picture of the page. A scanned PDF gives an empty file: type the text from the page pictures and read it back line by line.
2. Fill in the JSON line. Remove the old cover, logo, header and footer. Compare every page with the old one and repair the structure: rows or questions cut by a page break, mixed columns, headings, header rows as `th`.
3. `<skill>/.venv/bin/python <skill>/pdf/scripts/extract/check.py old.pdf material.html` must say 0 missing and 0 extra. Do not shorten, translate or correct anything; tell the user about mistakes in the old text. Tell the user every word you could not read, never guess.
4. Render as in B and look at every page. Leave the old PDF where it is. Delete the `.dropped.txt` file that step 1 made.

# ጥንታዊ ምሳሌ · Old Tigrinya Proverbs

A small, dependency-free web app for browsing **2,877 old Tigrinya proverbs** from the book
*ጥንታዊ ምሳሌ (ብትግርኛ)*, compiled by **ሊቀ መዘምራን ሞገስ ዕቁበጊዮርጊስ** (Liqe Mezemran Moges Equbegiorgis).

## Features

- **Proverb of the day**, which changes daily, plus an "Another" button (or press <kbd>Space</kbd>)
- **Browse by letter**: ሀ, ለ, ሐ, መ … following the book's alphabetical order
- **Longer sayings** (ነዊሕ ምሳሌታት) in their own section
- **Search** across all proverbs (press <kbd>/</kbd>), with matches highlighted
- **Favourites** saved in your browser, plus copy
- **Share as a picture**: makes a 1080×1350 Instagram-ready image (dark navy, gold ornament, bold cream text) of the proverb, or a two-picture carousel for a riddle (riddle first, answer on the next picture), tagged `@tigrinyaproverbs`. On phones it opens the share sheet, so you can pick Instagram; on computers it downloads the image. The caption with the tag and hashtags is copied to the clipboard, ready to paste.
- **Riddles page** (`riddles.html`): all 154 riddles (ሕንቅሕንቅሊተይ) with the book's answers, a guess-the-answer game with a score, tap-to-reveal answers and search
- **Months** (`riddles.html#months`): the two sets of sayings for the 13 Ge'ez months, with the current month highlighted
- Ge'ez fonts from [legally-free-geez-fonts](https://github.com/geezorg/legally-free-geez-fonts): **Brana** for proverbs by default, **Agbalumo** for headings and **Menbere** for the interface. A font picker lets readers switch the proverb font to Abyssinica SIL, Waldba Yebse, Ethiopic LeTewahedo, Menbere or Agbalumo.
- Works on phones, has a dark mode, and needs nothing from outside the repo: all fonts are self-hosted

## Run it

Open `index.html` in a browser. No build step is needed.

To publish it online, go to **Settings → Pages**, choose *Deploy from a branch*, then pick `main` and `/ (root)`.
The site will then be at `https://appgamedev.github.io/quotes/`.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Proverbs page |
| `riddles.html` | Riddles and month sayings page |
| `style.css` | Styles shared by both pages |
| `extras.js` | Riddles with answers, and month sayings |
| `fonts.js` | Font picker |
| `share.js` | Builds the share picture and handles sharing |
| `favicon.png`, `apple-touch-icon.png`, `icon-512.png` | Site logo: ም inside a ring of diamonds, echoing the woven border |
| `fonts/` | Font files and their SIL Open Font License texts. Fonts with Reserved Font Names are included unmodified; Menbere and Agbalumo are subset to the characters the site uses. |
| `proverbs.js` | Proverb data loaded by the app |
| `data/proverbs.json` | The same data as plain JSON: `id`, `lines`, `letter`, `long`, `scan` (the scan page it came from) |
| `tools/` | The Python scripts used to extract the text from the scanned PDF |

## About the text

The proverbs were extracted from a scanned copy of the book using Tesseract OCR with the Tigrinya model (`tir`),
and then cleaned up automatically. Expect some OCR errors, such as a confused character (ሀ/ህ), a stray mark or
a word split across a line break, especially in the longer sayings. Corrections are welcome: edit `data/proverbs.json`
and regenerate `proverbs.js` with

```sh
python3 -c "import json;d=json.load(open('data/proverbs.json'));open('proverbs.js','w').write('window.PROVERBS='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n')"
```

The riddles and month sayings were transcribed by reading the scanned pages directly, not by OCR, and each answer was matched to its riddle using the book's own numbered answer key.

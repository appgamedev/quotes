# ጥንታዊ ምሳሌ · Old Tigrinya Proverbs

A small, dependency-free web app for browsing **2,877 old Tigrinya proverbs** from the book
*ጥንታዊ ምሳሌ (ብትግርኛ)*, compiled by **ሊቀ መዘምራን ሞገስ ዕቁበጊዮርጊስ** (Liqe Mezemran Moges Equbegiorgis).

## Features

- **Proverb of the day**, which changes daily, plus an "Another" button (or press <kbd>Space</kbd>)
- **Browse by letter**: ሀ, ለ, ሐ, መ … following the book's alphabetical order
- **Longer sayings** (ነዊሕ ምሳሌታት) in their own section
- **Search** across all proverbs (press <kbd>/</kbd>), with matches highlighted
- **Favourites** saved in your browser, plus copy and share
- Works on phones, has a dark mode, and runs offline once loaded (the only outside request is the Noto Ethiopic web font)

## Run it

Open `index.html` in a browser. No build step is needed.

To publish it online, go to **Settings → Pages**, choose *Deploy from a branch*, then pick `main` and `/ (root)`.
The site will then be at `https://appgamedev.github.io/quotes/`.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The app (HTML, CSS and JS in one file) |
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

The riddles (ሕንቅሕንቅሊተይ) and month sayings at the end of the book are not included yet.

# ጥንታዊ ምሳሌ · Old Tigrinya Proverbs

A small, dependency-free web app for browsing **2,877 old Tigrinya proverbs** from the book
*ጥንታዊ ምሳሌ (ብትግርኛ)*, compiled by **ሊቀ መዘምራን ሞገስ ዕቁበጊዮርጊስ** (Liqe Mezemran Moges Equbegiorgis).

## Features

- **English translations** in small type under every proverb, riddle, answer and month saying, with an **English** switch to hide them. Search works in English too
- **Proverb of the day**, which changes daily, plus an "Another" button (or press <kbd>Space</kbd>)
- **Browse by letter**: ሀ, ለ, ሐ, መ … following the book's alphabetical order
- **Longer sayings** (ነዊሕ ምሳሌታት) in their own section
- **Search** across all proverbs (press <kbd>/</kbd>), with matches highlighted
- **Favourites** saved in your browser, plus copy
- **Share as a picture**: makes a 1080×1350 Instagram-ready image (dark navy, gold ornament, bold cream text) of the proverb, or a two-picture carousel for a riddle (riddle first, answer on the next picture), tagged `@tigrinyaproverbs`. On phones it opens the share sheet, so you can pick Instagram; on computers it downloads the image. The caption with the tag and hashtags is copied to the clipboard, ready to paste.
- **Riddles page** (`riddles.html`): all 154 riddles (ሕንቅሕንቅሊተይ) with the book's answers and a short explanation of why each answer fits, a guess-the-answer game with a score, tap-to-reveal answers and search
- **Months** (`riddles.html#months`): the two sets of sayings for the 13 Ge'ez months, with the current month highlighted
- Ge'ez fonts from [legally-free-geez-fonts](https://github.com/geezorg/legally-free-geez-fonts): **Brana** for proverbs by default, **Agbalumo** for headings and **Menbere** for the interface. A font picker lets readers switch the proverb font to Abyssinica SIL, Waldba Yebse, Ethiopic LeTewahedo, Menbere or Agbalumo.
- Works on phones, has a dark mode, and needs nothing from outside the repo: all fonts are self-hosted

## Quiz game (Kahoot-style)

`play.html` is a live quiz for groups. The host opens **🎮 ጸወታ · Play** on a laptop or TV and taps **Host a game**.
Players join on their phones by scanning the QR code or typing the 6-digit PIN, then enter a name.

- Questions are riddles (pick the answer) and "finish the proverb" (pick the second half), or a mix
- 5–20 questions, 15/20/30 seconds each; faster correct answers score more, with a bonus for streaks
- After each question: the right answer, the explanation, how many picked each option, then the leaderboard
- Podium for the top three at the end, and **Play again** keeps the same players

Phones connect straight to the host's browser over WebRTC using [PeerJS](https://peerjs.com) (its free public
connection server), so no account or backend is needed. Everyone needs internet. On some strict networks (some
office or mobile networks) a phone may fail to connect; switching that phone to Wi-Fi usually fixes it.
To try it alone, open `play.html?local=1` in several tabs of one browser.

## Fixing spelling

Open the site with `?edit` at the end of the address (for example `https://appgamedev.github.io/quotes/?edit`).
That turns on edit mode in your browser only. Visitors never see it.

1. Tap **✎** next to any proverb or riddle (or **✎ Fix** on the big card), correct the text, the English translation or a riddle's explanation and tap **Save**. The fix shows straight away and is kept in your browser.
2. When you're ready, tap **⇪ Publish to GitHub**. The first time, it asks for a GitHub token: create a
   [fine-grained token](https://github.com/settings/personal-access-tokens/new) with access to only the `quotes`
   repository and **Contents: Read and write** permission. The token is stored only in that browser (🔑 to change or remove it).
3. All your fixes are saved to `corrections.js` in one commit, and the live site updates in about a minute.

Fixed items show a ✓ by their number. Opening a fixed item shows the original OCR text and an **Undo fix** button.
**Export** downloads `corrections.js` if you'd rather commit it yourself. Tap **Exit** to leave edit mode.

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
| `play.html` | Kahoot-style quiz game |
| `lib/` | PeerJS and qrcode-generator (MIT), used by the game |
| `fonts.js` | Font picker |
| `share.js` | Builds the share picture and handles sharing |
| `edit.js` | Edit mode for fixing spelling and publishing fixes |
| `corrections.js` | Published spelling fixes, applied over the OCR text |
| `logo.svg`, `favicon.svg`, `favicon.png`, `apple-touch-icon.png`, `icon-512.png` | Site logo (vector): a ዳዕሮ shade tree, where elders gather to share proverbs, inside a ring of diamonds echoing the woven border. Generated by `tools/make_logo.py`. |
| `fonts/` | Font files and their SIL Open Font License texts. Fonts with Reserved Font Names are included unmodified; Menbere and Agbalumo are subset to the characters the site uses. |
| `proverbs.js` | Proverb data loaded by the app |
| `data/proverbs.json` | The same data as plain JSON: `id`, `lines`, `letter`, `long`, `scan` (the scan page it came from) |
| `tools/` | The Python scripts used to extract the text from the scanned PDF |

## Updating the site

After changing any `.js` or `.css` file, run `python3 tools/bump_version.py`. It adds a version number to the file links in the pages, so visitors' browsers load the new files instead of old cached ones.

## About the translations

The book has no translations. The English lines were written for this site, and they are fairly literal so the imagery comes through. Proverbs are idiomatic and some of the scanned text has OCR errors, so a few translations are rough guesses, marked *(text unclear in the scan)* where the Tigrinya couldn't be read. Fix them in edit mode. The source files are in `tools/translations/`.

## About the text

The proverbs were extracted from a scanned copy of the book using Tesseract OCR with the Tigrinya model (`tir`),
and then cleaned up automatically. Expect some OCR errors, such as a confused character (ሀ/ህ), a stray mark or
a word split across a line break, especially in the longer sayings. Corrections are welcome: edit `data/proverbs.json`
and regenerate `proverbs.js` with

```sh
python3 -c "import json;d=json.load(open('data/proverbs.json'));open('proverbs.js','w').write('window.PROVERBS='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n')"
```

The riddles and month sayings were transcribed by reading the scanned pages directly, not by OCR, and each answer was matched to its riddle using the book's own numbered answer key.

# Text tool (editor v865)
`python3 build.py IN.html OUT.html vNNN` puts `ui.css`, the data and `engine.js` + `ui.js` into index.html (blocks `ptx-style`, `ptx-src`); running it on a page that already has them replaces them.
- `engine.js`: text to stitches (`PTX.make(S)`), fonts, shapes, effects. `ui.js`: panel, text on the pattern, stamping, opening a placed text again. `i18n.py`: all texts, 8 languages (writes i18n.json).
- `data.json`: 11 small alphabets and 9 backstitch alphabets, from SIL Open Font License pixel fonts and the Hershey fonts (`data.py`). `tf.json`: 76 typefaces; the website loads them from Google Fonts, the apps from `vendor/tfonts/` in patternly-app (`tf.py`).
- Placed texts become ordinary stitches (sync and files unchanged). Their settings are kept only on the device (`ptly_texts`), own fonts in IndexedDB `ptly_fonts`.

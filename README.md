# Italian walking flashcards (B1)

Spoken English-to-Italian flashcards for about 2,000 B1 words. Open in Safari on iPhone, tap Start, allow the microphone, answer in Italian.

`lessons.html` is a separate page with lessons of about 15 questions that repeat missed words and bring words back on later days. The repetition rules are in `srs.js`; test them with `node --test tests/*.test.js`.

Lessons come in two kinds: on-screen exercises (built by `exercises.js`) and a hands-free walking lesson. Example sentences are in `content/`; after editing them run `python3 tools/build_content.py` to rebuild `sentences.js` and `basics.js`. Words without a sentence are practised on their own.

New words are a blend of A1, A2 and B1 that follows the learner's answers (`levels.js`). Each on-screen lesson starts with a quick check, and words already known are put away for a week.

Stories are in `content/stories.txt` and are built into `stories.js`.

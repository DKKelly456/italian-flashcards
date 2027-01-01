# Italian walking flashcards (B1)

Spoken English-to-Italian flashcards for about 2,000 B1 words. Open in Safari on iPhone, tap Start, allow the microphone, answer in Italian.

`lessons.html` is a separate page with lessons of about 15 questions that repeat missed words and bring words back on later days. The repetition rules are in `srs.js`; test them with `node --test tests/*.test.js`.

Lessons come in two kinds: on-screen exercises (built by `exercises.js`) and a hands-free walking lesson. Example sentences are in `content/`; after editing them run `python3 tools/build_sentences.py` to rebuild `sentences.js`. Words without a sentence are practised on their own.

"""Check the files in content/ and write sentences.js and basics.js.

sentences-*.txt  card id | Italian sentence, practised word between *stars* | English sentence
words-*.txt      card id | English | Italian | also accepted (split by ;) | Italian sentence | English sentence
easier-b1.txt    ids of B1 cards that are taught with the A2+ words

Ids must never change, because saved progress refers to them. Add new words at the end of a file.
Run from the repository root: python3 tools/build_content.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
LEVEL_FILES = {"words-a1.txt": 0, "words-a2.txt": 1, "words-a2-plus.txt": 2}


def rows(name: str, columns: int) -> list[list[str]]:
    result = []
    for number, line in enumerate((CONTENT / name).read_text(encoding="utf-8").splitlines(), 1):
        if line.strip():
            parts = line.split("|")
            if len(parts) != columns:
                raise ValueError(f"{name} line {number}: expected {columns} columns: {line}")
            result.append(parts)
    return result


def add_sentence(sentences: dict[int, list[str]], card: int, italian: str, english: str) -> None:
    if italian.count("*") < 2 or italian.count("*") % 2 or not english:
        raise ValueError(f"card {card}: mark the practised word with *stars* and give the English")
    if card in sentences:
        raise ValueError(f"card {card}: more than one sentence")
    sentences[card] = [italian, english]


def write_js(name: str, **values: object) -> None:
    lines = [
        f"const {key}={json.dumps(value, ensure_ascii=False, separators=(',', ':'))};\n"
        for key, value in values.items()
    ]
    (ROOT / name).write_text("".join(lines), encoding="utf-8")


def main() -> None:
    sentences: dict[int, list[str]] = {}
    for path in sorted(CONTENT.glob("sentences-*.txt")):
        for card, italian, english in rows(path.name, 3):
            add_sentence(sentences, int(card), italian, english)
    basics = []
    for name, level in LEVEL_FILES.items():
        for card, en, it, alt, italian, english in rows(name, 6):
            basics.append({"id": int(card), "en": en, "it": it, "alt": [a for a in alt.split(";") if a], "lv": level})
            add_sentence(sentences, int(card), italian, english)
    easier = [int(i) for i in (CONTENT / "easier-b1.txt").read_text(encoding="utf-8").split()]
    write_js("sentences.js", SENTENCES=sentences)
    write_js("basics.js", BASICS=basics, EASIER=easier)
    print(f"{len(sentences)} sentences, {len(basics)} A1 and A2 words, {len(easier)} easier B1 words")


if __name__ == "__main__":
    main()

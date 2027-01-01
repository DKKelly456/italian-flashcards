"""Check the files in content/ and write sentences.js, basics.js and stories.js.

sentences-*.txt  card id | Italian sentence, practised word between *stars* | English sentence
words-*.txt      card id | English | Italian | also accepted (split by ;) | Italian sentence | English sentence
stories.txt      "= id | title | English title | picture | practised words", then one step per line:
                 speaker (or - for the narrator) | Italian | English
                 W | word to find | its meaning, then a line with [tappable] words
                 C | right ending; wrong; wrong, then a line with _ for the gap
                 V | statement | vero or falso
easier-b1.txt    ids of B1 cards that are taught with the A2+ words

Ids must never change, because saved progress refers to them. Add new words at the end of a file.
Run from the repository root: python3 tools/build_content.py
"""
import json
import re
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


def parse_stories(text: str, ids: dict[str, int]) -> list[dict]:
    stories: list[dict] = []
    question: dict | None = None
    for line in filter(str.strip, text.splitlines()):
        if line.startswith("="):
            key, title, english, picture, words = (p.strip() for p in line[1:].split("|"))
            stories.append({"id": key, "it": title, "en": english, "pic": picture,
                            "words": [ids[w.strip()] for w in words.split(";")], "steps": []})
            continue
        kind, first, second = (p.strip() for p in (line + ("|" if line.startswith("C |") else "")).split("|"))
        if kind == "W":
            question = {"ask": "word", "answer": first, "means": second}
        elif kind == "C":
            question = {"ask": "next", "options": [o.strip() for o in first.split(";")]}
        elif kind == "V":
            if second not in ("vero", "falso"):
                raise ValueError(f"vero or falso expected: {line}")
            stories[-1]["steps"].append({"ask": "true", "it": first, "answer": second})
        else:
            step = {"who": "" if kind == "-" else kind, "it": first, "en": second, **(question or {})}
            if step.get("ask") == "word" and f"[{step['answer']}]" not in first:
                raise ValueError(f"the word to find is not tappable: {line}")
            if step.get("ask") == "next" and first.count("_") != 1:
                raise ValueError(f"one gap expected: {line}")
            stories[-1]["steps"].append(step)
            question = None
    return stories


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
    page = (ROOT / "lessons.html").read_text(encoding="utf-8")
    b1 = json.loads(re.search(r"const CARDS=(\[.*?\]);?</script>", page, re.S).group(1))
    ids = {c["it"]: c["id"] for c in b1 + basics}
    stories = parse_stories((CONTENT / "stories.txt").read_text(encoding="utf-8"), ids)
    write_js("stories.js", STORIES=stories)
    print(f"{len(sentences)} sentences, {len(basics)} A1 and A2 words, {len(easier)} easier B1 words, {len(stories)} stories")


if __name__ == "__main__":
    main()

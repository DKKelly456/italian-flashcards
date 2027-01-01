"""Check content/sentences-*.txt and write sentences.js.

Each line is: card id | Italian sentence with the practised word between *stars* | English sentence.
Run from the repository root: python3 tools/build_sentences.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def parse(text: str) -> dict[int, list[str]]:
    sentences: dict[int, list[str]] = {}
    for number, line in enumerate(text.splitlines(), 1):
        if not line.strip():
            continue
        parts = line.split("|")
        if len(parts) != 3 or not all(parts):
            raise ValueError(f"line {number}: expected id|Italian|English: {line}")
        card, italian, english = int(parts[0]), parts[1], parts[2]
        if italian.count("*") < 2 or italian.count("*") % 2:
            raise ValueError(f"card {card}: mark the practised word with *stars*")
        if card in sentences:
            raise ValueError(f"card {card}: more than one sentence")
        sentences[card] = [italian, english]
    return sentences


def main() -> None:
    files = sorted((ROOT / "content").glob("sentences-*.txt"))
    sentences = parse("\n".join(f.read_text(encoding="utf-8") for f in files))
    body = json.dumps(sentences, ensure_ascii=False, separators=(",", ":"))
    (ROOT / "sentences.js").write_text(f"const SENTENCES={body};\n", encoding="utf-8")
    print(f"{len(sentences)} sentences")


if __name__ == "__main__":
    main()

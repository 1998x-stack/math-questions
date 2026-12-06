#!/usr/bin/env python3
"""Validate a quiz input and render an offline HTML. Python standard library only."""
import argparse
import base64
import html
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*\Z")
FIELDS = ("id", "title", "description", "stage", "grade", "curriculum",
          "difficulty", "topic", "minutes", "version", "source_type",
          "source", "questions")
QFIELDS = ("id", "tag", "prompt", "options", "answer", "explanation", "source_ref")

def require(ok, message):
    if not ok:
        raise ValueError(message)

def plain(value, label):
    require(isinstance(value, str) and bool(value.strip()), f"{label}: nonempty string required")
    return value

def identifier(value, label):
    require(isinstance(value, str) and ID.fullmatch(value), f"{label}: invalid kebab-case id")

def normalized(value):
    return " ".join(unicodedata.normalize("NFKC", value).split()).casefold()

def validate(data):
    require(isinstance(data, dict) and set(data) == set(FIELDS), "invalid set fields")
    for field in FIELDS:
        if field not in ("minutes", "version", "questions"):
            plain(data[field], field)
    identifier(data["id"], "set id")
    require(type(data["minutes"]) is int and 1 <= data["minutes"] <= 180, "minutes out of range")
    require(type(data["version"]) is int and data["version"] >= 1, "invalid version")
    require(data["source_type"] in ("original", "adapted", "licensed"), "invalid source_type")
    qs = data["questions"]
    require(isinstance(qs, list) and 1 <= len(qs) <= 200, "invalid question count")
    seen = set()
    prompts = set()
    for i, q in enumerate(qs, 1):
        require(isinstance(q, dict) and set(QFIELDS) <= set(q) <= set(QFIELDS) | {"diagram", "tags", "difficulty"}, f"Q{i}: fields")
        for field in QFIELDS:
            if field not in ("options", "answer"):
                plain(q[field], f"Q{i} {field}")
        identifier(q["id"], f"Q{i} id")
        require(q["id"] not in seen, f"Q{i}: duplicate id")
        seen.add(q["id"])
        key = normalized(q["prompt"])
        require(key not in prompts, f"Q{i}: duplicate prompt")
        prompts.add(key)
        opts = q["options"]
        require(isinstance(opts, list) and len(opts) == 4, f"Q{i}: four options required")
        for opt in opts:
            plain(opt, f"Q{i} option")
        require(len(set(map(normalized, opts))) == 4, f"Q{i}: duplicate options")
        require(type(q["answer"]) is int and 0 <= q["answer"] <= 3, f"Q{i}: answer index")
        if "difficulty" in q:
            require(q["difficulty"] in ("基础", "进阶", "挑战", "待标注"), f"Q{i}: invalid difficulty")
        if "tags" in q:
            tags = q["tags"]
            require(isinstance(tags, list) and 1 <= len(tags) <= 12 and all(isinstance(t, str) and t.strip() == t and 0 < len(t) <= 80 and not any(ch in t for ch in "<>&\r\n") for t in tags) and len(set(tags)) == len(tags), f"Q{i}: invalid tags")
        if "diagram" in q:
            d = q["diagram"]
            require(isinstance(d, dict) and set(d) == {"alt", "data_uri"}, f"Q{i}: diagram fields")
            plain(d["alt"], f"Q{i} diagram alt")
            uri = plain(d["data_uri"], f"Q{i} diagram URI")
            prefix = "data:image/png;base64,"
            require(uri.startswith(prefix) and len(uri) <= 4_000_000, f"Q{i}: PNG data URI required")
            b = base64.b64decode(uri[len(prefix):], validate=True)
            require(b.startswith(b"\x89PNG\r\n\x1a\n"), f"Q{i}: PNG signature invalid")
    return data

def escaped(value):
    return html.escape(value, quote=True).replace("\n", "<br>")

def script_json(value):
    return json.dumps(value, ensure_ascii=False).replace("<", r"\u003c").replace(">", r"\u003e").replace("&", r"\u0026").replace("\u2028", r"\u2028").replace("\u2029", r"\u2029")

def render(data):
    qs = []
    for q in data["questions"]:
        prompt = escaped(q["prompt"])
        if "diagram" in q:
            d = q["diagram"]
            prompt += '<br><img style="max-width:100%;height:auto" alt="' + html.escape(d["alt"], quote=True) + '" src="' + html.escape(d["data_uri"], quote=True) + '">'
        qs.append([escaped(q["tag"] + " · " + q["source_ref"]), prompt,
                   list(map(escaped, q["options"])), q["answer"], escaped(q["explanation"])])
    replacements = {
        "TITLE": html.escape(data["title"], quote=True),
        "CONTEXT": html.escape(data["stage"] + " · " + data["grade"] + " · " + data["curriculum"], quote=True),
        "DESCRIPTION": escaped(data["description"] + "\n来源：" + data["source"]),
        "QUESTIONS_JSON": script_json(qs),
        "MINUTES": str(data["minutes"]),
        "COUNT": str(len(qs)),
        "KEY_JSON": script_json("math-questions:" + data["id"] + ":v" + str(data["version"])),
    }
    template = (ROOT / "assets/quiz-template.html").read_text(encoding="utf-8")
    require(set(re.findall(r"@@([A-Z_]+)@@", template)) == set(replacements), "template token mismatch")
    return re.sub(r"@@([A-Z_]+)@@", lambda m: replacements[m.group(1)], template)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--overwrite", action="store_true")
    args = parser.parse_args()
    try:
        data = validate(json.loads(args.input.read_text(encoding="utf-8")))
        require(args.output.suffix.lower() == ".html", "output must be .html")
        result = render(data)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with args.output.open("w" if args.overwrite else "x", encoding="utf-8") as out:
            out.write(result)
        print(f"STRUCTURE PASS: {len(data['questions'])} questions -> {args.output}")
        print("Mathematics, rights, browser and deployment checks are separate.")
    except (ValueError, OSError) as exc:
        parser.exit(1, f"BLOCKED: {exc}\n")

if __name__ == "__main__":
    main()

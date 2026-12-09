import json, re, sys

src = sys.argv[1] if len(sys.argv) > 1 else "/tmp/catalog.jsonl"
out = sys.argv[2] if len(sys.argv) > 2 else "catalog.js"

def num(s):
    m = re.match(r"(\d+)", s.strip())
    return m.group(1) if m else ""

def name(s):
    return re.sub(r"^[\d.]+\s*", "", s.strip())

rows, seen = [], set()
for line in open(src, encoding="utf-8"):
    r = json.loads(line)
    s1, s2, s3 = num(r["sub"]), num(r["l1"]), num(r["l2"])
    if not (s1 and s2 and s3):
        continue
    code, n = f"{s1}-{s2}-{s3}", name(r["l2"])
    if (code, n) in seen:
        continue
    seen.add((code, n))
    rows.append({"c": code, "n": n, "t": r["cls"], "d": r["desc"][:240], "u": r["use"][:200], "e": r["ex"][:150]})

open(out, "w", encoding="utf-8").write(
    "window.REGPATH_CATALOG=" + json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + ";\n"
)
print(len(rows), "codes written to", out)

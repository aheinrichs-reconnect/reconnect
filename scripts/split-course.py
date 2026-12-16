"""One-off: split the adapted course markdown into lesson files for the platform."""
import json
import re
import sys
import unicodedata

src, out_dir = sys.argv[1], sys.argv[2]
text = open(src, encoding="utf-8").read()

BANNER = re.compile(r"!\[\]\(\.\./source/images/[0-9a-f]{9}-\d{1,2}\.png\)\s*")


def slugify(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def convert(body):
    body = BANNER.sub("", body)
    body = body.replace("../source/images/", "/courses/lancez-vous/images/")
    lines = body.split("\n")
    out, i = [], 0
    while i < len(lines):
        line = lines[i]
        if "(texte à gauche, image à droite)" in line:
            out.append(":::split")
            out.append(line.replace(" *(texte à gauche, image à droite)*", ""))
            i += 1
            while i < len(lines) and not lines[i].startswith("!["):
                out.append(lines[i])
                i += 1
            out.append(":::image")
            if i < len(lines):
                out.append(lines[i])
            out.append(":::")
            i += 1
            continue
        if re.match(r"^\*\(\d images côte à côte\)\*$", line.strip()):
            i += 1
            while i < len(lines) and not lines[i].startswith("!["):
                i += 1
            out.append(":::row")
            out.append(lines[i])
            out.append(":::")
            i += 1
            continue
        out.append(line)
        i += 1
    return re.sub(r"\n{3,}", "\n\n", "\n".join(out)).strip() + "\n"


chapters = []
for chap in re.split(r"\n## ", text)[1:]:
    head, *rest = chap.split("\n", 1)
    title = re.sub(r"^Chapitre \d+ — ", "", head).strip()
    if "Certification" in title:
        continue
    chapter = {"title": title, "lessons": []}
    for les in re.split(r"\n### Leçon : ", rest[0] if rest else "")[1:]:
        ltitle, body = les.split("\n", 1)
        body = body.strip().rstrip("-").strip()
        m = re.match(r"(.*) \(PDF\)$", ltitle)
        if m:
            ltitle = m.group(1)
            pdf = re.search(r"fiche-\d\.pdf", body).group(0)
            chapter["lessons"].append({"slug": slugify(ltitle), "title": ltitle, "type": "pdf", "pdf": f"/courses/lancez-vous/pdfs/{pdf}"})
            continue
        slug = slugify(ltitle)
        open(f"{out_dir}/lessons/{slug}.md", "w", encoding="utf-8").write(convert(body))
        chapter["lessons"].append({"slug": slug, "title": ltitle, "type": "text"})
    chapters.append(chapter)

course = {
    "slug": "lancez-vous",
    "title": "Lancez-vous",
    "subtitle": "Les 4 fondations pour lancer votre activité",
    "description": "Clarifier votre vision, définir votre niche, créer une offre irrésistible, générer des rendez-vous qualifiés et les convertir en clients.",
    "cover": "/courses/lancez-vous/images/7462d9f07-LancezVous.png",
    "chapters": chapters,
}
json.dump(course, open(f"{out_dir}/course.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(json.dumps([[c["title"], [l["slug"] for l in c["lessons"]]] for c in chapters], ensure_ascii=False, indent=1))

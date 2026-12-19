"""Crée des aperçus JPEG des fiches PDF et les ajoute aux leçons dans course.json.

Les navigateurs n'affichent pas tous un PDF dans une iframe (Chrome avec la
visionneuse désactivée, mobiles…). L'aperçu en images s'affiche partout.

Usage : python3 scripts/pdf-previews.py   (nécessite pdftoppm, poppler-utils)
"""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
for course_file in sorted((ROOT / "content" / "courses").glob("*/course.json")):
    course = json.loads(course_file.read_text())
    changed = False
    for chapter in course["chapters"]:
        for lesson in chapter["lessons"]:
            if lesson.get("type") != "pdf":
                continue
            pdf = ROOT / "public" / lesson["pdf"].lstrip("/")
            out_dir = pdf.with_suffix("")  # .../pdfs/fiche-1/
            out_dir.mkdir(exist_ok=True)
            for old in out_dir.glob("page-*.jpg"):
                old.unlink()
            subprocess.run(
                ["pdftoppm", "-r", "130", "-jpeg", "-jpegopt", "quality=80", str(pdf), str(out_dir / "page")],
                check=True,
                stderr=subprocess.DEVNULL,
            )
            pages = sorted(out_dir.glob("page-*.jpg"), key=lambda p: int(p.stem.split("-")[1]))
            lesson["preview"] = ["/" + str(p.relative_to(ROOT / "public")) for p in pages]
            changed = True
    if changed:
        course_file.write_text(json.dumps(course, ensure_ascii=False, indent=2) + "\n")
        print(course_file.parent.name, "ok")

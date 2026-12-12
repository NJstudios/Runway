"""Build locally from a legacy Runway HTML file and a compatible PDF."""
import argparse
import json
import re
import subprocess
from pathlib import Path

import pymupdf  # Check availability before writing any private files.


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html", type=Path)
    parser.add_argument("pdf", type=Path)
    args = parser.parse_args()
    html = args.html.read_text(encoding="utf-8-sig")
    pdf = args.pdf.read_bytes()
    if not pdf.startswith(b"%PDF-"):
        parser.error("Choose the original PDF.")
    # Parse only contact fields. Never execute the supplied HTML or import jobs.
    match = re.search(r"^const candidate=(\{[^\r\n]*\})\s*;?\s*$", html, re.M)
    if not match:
        parser.error("No legacy contact profile. Use the manual steps in README.md.")
    data = json.loads(re.sub(r'([,{])([a-z]+):"', r'\1"\2":"', match.group(1)))
    keys = ("name", "email", "phone", "city", "state", "linkedin", "school", "major", "grad")
    contact = {key: data[key] for key in keys if isinstance(data.get(key), str)}
    if not contact.get("name"):
        parser.error("Missing candidate name.")
    folder = Path("private")
    folder.mkdir(exist_ok=True)
    outputs = {folder / "contact.json": json.dumps(contact, indent=2).encode(),
               folder / "resume.pdf": pdf}
    for path, body in outputs.items():
        if path.exists() and path.read_bytes() != body:
            parser.error(f"Existing {path} differs. Back up your profile first.")
    for path, body in outputs.items():
        if not path.exists():
            with path.open("xb") as target:
                target.write(body)
    import runpy
    runpy.run_path("scripts/prepare-template.py", run_name="__main__")
    subprocess.run(["node", "scripts/build.mjs", "--personal"], check=True)


if __name__ == "__main__":
    main()

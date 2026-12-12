"""Compile editable skill lines from a compatible one-page PDF.

The anchors below are for a Carlito layout with four rows. For other
templates, inspect the page stream and update the anchors and metrics.
Refuse to write the template unless the unedited page renders identically.
"""
import base64
import hashlib
import json
import re
from pathlib import Path

import pymupdf as fitz


def require(valid, message):
    if not valid:
        raise ValueError(message)


path = Path("private/resume.pdf")
source = fitz.open(path)
require(len(source) == 1, "The template requires exactly one page.")
doc = fitz.open()
doc.insert_pdf(source, links=True)
page = doc[0]
require(len(page.get_contents()) == 1, "Expected a single content stream.")
ref = next((f[0] for f in page.get_fonts()
            if f[4] == "F2" and f[3].endswith("Carlito-Regular")), None)
require(ref, "Expected a Carlito-Regular F2 font. Use the unchanged PDF for other layouts.")
cmap = doc.xref_stream(int(doc.xref_get_key(ref, "ToUnicode")[1].split()[0]))
code = {int(k, 16): bytes.fromhex(v.decode()).decode("utf-16-be")
        for k, v in re.findall(rb"<([0-9A-F]{2})> <([0-9A-F]{4,})>", cmap)}
glyphs = {v: k for k, v in code.items() if len(v) == 1}
widths = list(map(int, re.findall(r"\d+", doc.xref_get_key(ref, "Widths")[1])))
content = page.read_contents()
slots = []
anchors = [(129.25, 598.95), (143.35, 585.9), (107.7, 572.85), (121.7, 559.8)]
for x, y in anchors:
    anchor = f"{x} {y} Td /F2 10.5 Tf".encode()
    require(content.count(anchor) == 1, f"Missing or ambiguous skill line at {x}, {y}.")
    start = content.index(anchor) + len(anchor)
    stop = content.index(b"]TJ", start) + 3
    original = content[start:stop]
    chars = bytes.fromhex(b"".join(re.findall(b"<([0-9A-F]+)>", original)).decode())
    value = "".join(code[i] for i in chars)
    require(len(original) < 1024 and ", " in value and value in source[0].get_text(),
            "Expected a comma-separated skills row.")
    slots.append(dict(text=value, x=x, limit=568-x, anchor=anchor))
    content = content[:start] + original.ljust(1024) + content[stop:]

doc.update_stream(page.get_contents()[0], content, compress=False)
blob = doc.tobytes(garbage=2, deflate=False, no_new_id=True)
for slot in slots:
    marker = slot.pop("anchor")
    require(blob.count(marker) == 1, "Cannot locate a unique edit slot.")
    slot["offset"] = blob.index(marker) + len(marker)
check = fitz.open(stream=blob, filetype="pdf")
matrix = fitz.Matrix(2, 2)
require(check[0].get_pixmap(matrix=matrix).samples == source[0].get_pixmap(matrix=matrix).samples,
        "Rendering changed outside the editor. Template discarded.")
require([link.get("uri") for link in check[0].get_links()] ==
        [link.get("uri") for link in source[0].get_links()], "PDF links changed.")
template = dict(slots=slots, glyphs=glyphs, widths=widths, bytes=base64.b64encode(blob).decode(),
                sourceHash=hashlib.sha256(path.read_bytes()).hexdigest())
Path("private/template.json").write_text(json.dumps(template), encoding="utf8")
print("Prepared four local skills rows. Run the personal build next.")

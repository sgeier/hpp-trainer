"""Extract chapter V (F00–F99) from the official ICD-10-GM ClaML file (BfArM) without changing the text.
Download: bfarm.de › Kodiersysteme › Downloads › ICD-10-GM 2026 › Systematik ClaML (Downloadbedingungen: amtliches Werk,
Änderungsverbot § 62 UrhG, Quellenangabe § 63 UrhG). Unzip into sources/icd10gm2026/icd10gm2026syst-claml/.
Output: sources/icd10gm2026/kapitel5_F.json (+ .md for reading); the 4th digits of F10–F19 / F70–F79 as codes F1x.0 … / F7x.0 …"""
import json, os, re, glob, collections
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HERE, "sources", "icd10gm2026")
XML = glob.glob(os.path.join(D, "icd10gm2026syst-claml", "Klassifikationsdateien", "*.xml"))[0]
root = ET.parse(XML).getroot()

def text(el):
    parts = []
    def walk(e):
        if e.tag in ("Para", "ListItem"): parts.append("\n")
        if e.text: parts.append(e.text)
        for c in e: walk(c)
        if e.tag in ("Para", "ListItem"): parts.append("\n")
        if e.tail: parts.append(e.tail)
    walk(el)
    s = re.sub(r"[ \t]+", " ", "".join(parts))
    return re.sub(r" *\n+ *", "\n", s).strip()

def rubrics(el):
    r = collections.defaultdict(list)
    for rb in el.findall("Rubric"):
        for lab in rb.findall("Label"): r[rb.get("kind")].append(text(lab))
    return dict(r)

out = []
for cl in root.iter("Class"):
    code = cl.get("code") or ""
    if code == "V" or re.match(r"^F\d", code):
        out.append({"code": code, "kind": cl.get("kind"), "super": [s.get("code") for s in cl.findall("SuperClass")], "rubrics": rubrics(cl)})
for mc in root.iter("ModifierClass"):
    m = mc.get("modifier")
    if m in ("S05F10_4", "S05F70_4"):
        out.append({"code": ("F1x" if m == "S05F10_4" else "F7x") + mc.get("code"), "kind": "modifier", "super": [], "rubrics": rubrics(mc)})
json.dump(out, open(os.path.join(D, "kapitel5_F.json"), "w"), ensure_ascii=False, indent=1)

NAMES = {"preferredLong": "Langtitel", "introduction": "Einleitung", "definition": "Definition", "note": "Hinweis", "text": "Text",
         "inclusion": "Inkl.", "exclusion": "Exkl.", "coding-hint": "Kodierhinweis"}
lines = ["# ICD-10-GM Version 2026 – Kapitel V (F00–F99)", "Quelle: BfArM, ICD-10-GM Version 2026, Systematisches Verzeichnis (amtlicher Text, unverändert aus der ClaML-Datei extrahiert).", ""]
for c in out:
    r = c["rubrics"]
    lines.append(f"{'##' if c['kind'] in ('chapter', 'block') else '###'} {c['code']} {(r.get('preferred') or [''])[0]}")
    for k, n in NAMES.items():
        for v in r.get(k, []): lines.append(f"**{n}** {v}")
    lines.append("")
open(os.path.join(D, "kapitel5_F.md"), "w").write("\n".join(lines))
print(len(out), "Klassen in Kapitel V (inkl. 4. Stellen F1x/F7x)")

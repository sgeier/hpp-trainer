"""Build one source pack per ICD block (F0..F9) for authoring cards:
the official ICD-10-GM 2026 text of that block plus every original exam question about it, with the answer key (keys come from schools, not from the authorities).
Input: sources/icd10gm2026/kapitel5_F.md (from the BfArM ClaML file) and out/data.json. Output: sources/packs/F<n>.md"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "sources")
md = open(os.path.join(SRC, "icd10gm2026", "kapitel5_F.md")).read()
qs = [q for q in json.load(open(os.path.join(HERE, "out", "data.json")))["questions"] if q.get("pool") == "official"]

BLOCKS = {"F0": "F00-F09", "F1": "F10-F19", "F2": "F20-F29", "F3": "F30-F39", "F4": "F40-F48",
          "F5": "F50-F59", "F6": "F60-F69", "F7": "F70-F79", "F8": "F80-F89", "F9": "F90-F98"}
TOPIC = {"F0": "F0 ", "F1": "F1 ", "F2": "F2 ", "F3": "F3 ", "F4": "F4 ", "F5": "F5 ", "F6": "F6 ", "F7": "F7–F9", "F8": "F7–F9", "F9": "F7–F9"}

def gm_block(b):
    lo, hi = BLOCKS[b].split("-")
    out, on = [], False
    for line in md.split("\n"):
        m = re.match(r"^#{2,3} (F\d\d)", line)
        if m: on = lo <= m.group(1) <= hi
        if re.match(r"^### F1x", line): on = b == "F1"
        if re.match(r"^### F7x", line): on = b == "F7"
        if b == "F9" and re.match(r"^#{2,3} F99", line): on = True
        if on: out.append(line)
    return "\n".join(out)

KW = {  # disorder terms per block, to also catch questions filed under other topics (e.g. Psychopharmaka, Notfall)
    "F0": r"demenz|alzheimer|delir|amnestisch|korsakow|organisch|frontotemporal|\bpick|huntington|creutzfeldt|parkinson|vaskul",
    "F1": r"alkohol|abhängigkeit|entzug|intoxikation|rausch|opioid|heroin|cannabis|kokain|benzodiazepin|amphetamin|halluzinogen|\blsd|nikotin|tabak|substitution|methadon|wernicke|korsakow",
    "F2": r"schizophren|wahn|psychose|psychotisch|halluzination|katato|hebephren|schizoaffektiv|schizotyp|neurolepti|antipsychoti",
    "F3": r"depressi|manie|manisch|bipolar|dysthym|zyklothym|affektiv|lithium|antidepressiv",
    "F4": r"angst|phobi|panik|zwang|belastungs|ptbs|posttraumat|anpassungsstörung|dissoziat|konversion|somatoform|somatisierung|hypochond|neurasthen|depersonal|derealis",
    "F5": r"anorexi|bulimi|essstörung|binge|schlafstörung|insomni|hypersomni|schlafwand|pavor|alptraum|albtraum|sexuelle funktion|vaginismus|ejaculatio|wochenbett|postpartal|psychosomat",
    "F6": r"persönlichkeitsstörung|borderline|histrion|narziss|anankast|schizoid|dissozial|pathologisches spielen|glücksspiel|kleptomanie|pyromanie|trichotillomanie|transsex|fetisch|exhibition|pädophil|voyeur|sadomaso|artifiziell|münchhausen",
    "F7": r"intelligenzminderung|\biq\b|intelligenzquotient|intelligenzalter",
    "F8": r"autis|asperger|\brett|entwicklungsstörung|legasthen|lese- und rechtschreib|rechenstörung|dyskalkul|sprachentwicklung|artikulation",
    "F9": r"adhs|hyperkinet|aufmerksamkeitsdefizit|sozialverhalten|trennungsangst|mutismus|bindungsstörung|\btic|tourette|enuresis|enkopresis|einnässen|einkoten|stottern|poltern|\bpica",
}

def qtext(q):
    return " ".join([q["stem"], *(q.get("statements") or []), *(q.get("options") or {}).values()])

def fmt(q):
    lines = [f"### Prüfung {q['exam']}, Frage {q['nr']}" + ("  (Lösung umstritten)" if q.get("disputed") else ""), q["stem"].strip()]
    for i, s in enumerate(q.get("statements") or [], 1): lines.append(f"  Aussage {i}: {s}")
    for k, v in (q.get("options") or {}).items(): lines.append(f"  {k}) {v}")
    keys = "; ".join(f"{k}: {v}" for k, v in (q.get("keys") or {}).items())
    lines.append(f"  Lösung: {', '.join(q.get('answer') or [])}  (Lösungsschlüssel von Schulen, nicht amtlich – {keys})")
    return "\n".join(lines)

for b in BLOCKS:
    gm = gm_block(b); rx = re.compile(KW[b])
    sel = [q for q in qs if (q.get("topic") or "").startswith(TOPIC[b]) or rx.search(qtext(q).lower())]
    with open(os.path.join(SRC, "packs", f"{b}.md"), "w") as f:
        f.write(f"# Quellenpaket {b} ({BLOCKS[b]})\n\n## Teil 1 – ICD-10-GM Version 2026 (BfArM), amtlicher Text\n\n{gm}\n\n")
        f.write(f"## Teil 2 – Originalprüfungsfragen mit Lösung laut Lösungsschlüssel ({len(sel)} Fragen; Fragen original, Lösungen von Schulen)\n\n" + "\n\n".join(fmt(q) for q in sel) + "\n")
    print(b, "GM chars", len(gm), "questions", len(sel))

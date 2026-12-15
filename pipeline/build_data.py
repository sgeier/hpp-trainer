"""Assemble all parsed pools into one dataset for the app and encrypt it.

Steps: topic tagging (keyword heuristic, marked as automatic) · additional answer keys from other schools
· explanations from Likamundi commented PDFs attached to matching official questions (+ answer cross-check)
· vocabulary quiz · AES-GCM encryption with a passphrase (PBKDF2) -> app/data.enc
"""
import json, os, re, glob, difflib, unicodedata, collections, base64, hashlib, secrets, sys
import pymupdf
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
APP = os.path.join(os.path.dirname(HERE), "app")
ROOT = "/Users/sgeier/Projects/Phine-Lernen/HPP 2026/Prüfungsfragen/"

TOPICS = [  # (name, keywords) – first match on highest score; substring matching for German compounds
    ("Recht & Berufskunde", ["heilpraktiker", "heilprg", "schweigepflicht", "unterbringung", "psychkg", "betreuung", "betreuer", "einwilligung", "aufklärungspflicht", "dokumentationspflicht", "gesetz", "stgb", "bgb", "gericht", "richter", "polizei", "meldepflicht", "infektionsschutz", "patientenrecht", "berufsordnung", "werbung", "honorar", "haftung", "garantenstellung", "geschäftsfähig", "fixierung", "zwangseinweisung", "sgb", "krankenkasse", "approbation", "psychotherapeutengesetz", "gesundheitsamt", "erlaubnis", "verordnung", "rezept", "zeugnisverweigerung", "offenbarung", "unterlassene hilfeleistung", "betäubungsmittel"]),
    ("Suizidalität & Notfall", ["suizid", "selbsttötung", "krisenintervention", "notfall", "präsuizidal", "ringel", "pöldinger", "selbstmord", "fremdgefährdung", "eigengefährdung"]),
    ("Psychopharmaka", ["antidepressiv", "neuroleptik", "antipsychotik", "lithium", "ssri", "trizykl", "mao-hemmer", "psychopharmak", "medikament", "nebenwirkung", "serotonin-syndrom", "malignes neuroleptisches", "spätdyskinesie", "parkinsonoid", "methylphenidat", "stimmungsstabilis", "antikonvulsiv", "clozapin", "haloperidol", "tranquilizer", "hypnotika", "anxiolytik", "benzodiazepin", "agranulozytose", "anticholinerg", "frühdyskinesie", "wirkstoff"]),
    ("F0 Organische Störungen", ["demenz", "alzheimer", "delir", "organisch", "amnestisch", "korsakow", "pick-krankheit", "lewy", "vaskulär", "creutzfeld", "chorea", "huntington", "parkinson", "frontotemporal", "hirnorganisch", "durchgangssyndrom", "konfabulation"]),
    ("F1 Sucht & Substanzen", ["alkohol", "abhängigkeit", "sucht", "entzug", "drogen", "cannabis", "opiat", "opioid", "heroin", "kokain", "amphetamin", "rausch", "intoxikation", "craving", "toleranz", "schädlicher gebrauch", "ecstasy", "halluzinogen", "nikotin", "substanz", "methadon", "promille", "trinken", "wernicke"]),
    ("F2 Schizophrenie & Psychosen", ["schizophren", "wahn", "halluzination", "psychose", "psychotisch", "paranoid", "hebephren", "kataton", "schizoaffektiv", "schizotyp", "ich-störung", "gedankeneingebung", "gedankenentzug", "negativsymptom", "positivsymptom", "residuum", "erstrangsymptom", "schneider", "bleuler"]),
    ("F3 Affektive Störungen", ["depress", "manie", "manisch", "bipolar", "zyklothym", "dysthym", "affektive", "hypoman", "melanchol", "somatisches syndrom", "stimmung", "antriebslos", "anhedonie", "morgentief"]),
    ("F4 Angst, Zwang, Belastung, Somatoform", ["angst", "phobie", "panik", "zwang", "ptbs", "posttraumatisch", "belastungsstörung", "belastungsreaktion", "anpassungsstörung", "somatoform", "somatisierung", "hypochondr", "dissoziativ", "konversion", "neurasthenie", "depersonalisation", "derealisation", "agoraphob", "neurotisch", "neurose", "fugue", "trauma", "flashback"]),
    ("F5 Essen, Schlaf, Sexualität", ["anorex", "bulimi", "binge", "essstörung", "schlaf", "insomnie", "narkolepsie", "sexuell", "sexual", "wochenbett", "postpartal", "pavor", "somnambul", "adipositas", "erbrechen", "bmi", "libido", "orgasmus", "vaginismus", "erektion"]),
    ("F6 Persönlichkeit & Impulskontrolle", ["persönlichkeitsstörung", "borderline", "narziss", "histrion", "dissozial", "schizoid", "anankast", "zwanghafte persönlichkeit", "ängstlich", "vermeidend", "abhängige persönlichkeit", "impulskontroll", "pyromanie", "kleptomanie", "pathologisches spielen", "trichotillomanie", "transsexual", "paraphil", "pädophil", "fetisch", "persönlichkeit", "artifizielle", "münchhausen"]),
    ("F7–F9 Kinder, Jugend, Intelligenz", ["intelligenzminderung", "entwicklungsstörung", "autis", "asperger", "adhs", "aufmerksamkeitsdefizit", "hyperkinetisch", "enuresis", "enkopresis", "tic-störung", "tourette", "kindes", "kinder", "jugendliche", "legasthenie", "lese-rechtschreib", "stottern", "mutismus", "bindungsstörung", "sozialverhalten", "pica", "rett", "iq", "schulkind", "säugling"]),
    ("Psychopathologischer Befund", ["psychopathologisch", "befund", "bewusstsein", "orientierung", "formale denkstörung", "inhaltliche denkstörung", "gedankenabreißen", "perseveration", "ideenflucht", "affekt", "antrieb", "psychomotor", "stupor", "wahrnehmungsstörung", "illusion", "amdp", "aufmerksamkeit", "gedächtnis", "zerfahrenheit", "ambivalenz", "parathymie", "denkstörung", "vigilanz", "somnolenz", "sopor", "koma", "gedankendrängen", "grübeln", "neologism", "vorbeireden", "stereotyp", "echolalie", "katalepsie", "raptus", "logorrhö", "mutismus"]),
    ("Diagnostik & Klassifikation", ["icd", "dsm", "diagnos", "anamnese", "exploration", "testverfahren", "fragebogen", "klassifikation", "multiaxial", "komorbid", "mmst", "bdi", "hamilton", "prävalenz", "inzidenz", "epidemiolog", "selbstbeurteilung", "fremdbeurteilung", "reliabilität", "validität", "objektivität", "screening", "projektiv", "rorschach", "intelligenztest", "hawie", "leitlinie", "vulnerabilität", "triadisch"]),
    ("Therapieverfahren", ["psychoanaly", "verhaltenstherap", "kognitiv", "konditionierung", "systemisch", "gesprächspsychotherapie", "rogers", "freud", "adler", "jung", "übertragung", "gegenübertragung", "widerstand", "abwehrmechanism", "exposition", "desensibilisierung", "entspannung", "autogenes", "progressive muskel", "hypnose", "emdr", "dbt", "dialektisch", "schematherapie", "gestalttherapie", "psychodrama", "katathym", "imagination", "therapeut", "therapie", "verstärkung", "modelllernen", "sokratisch", "achtsamkeit", "acceptance", "rational-emotiv", "ellis", "beck", "sorkc", "konfrontation", "flooding", "token", "habituation", "löschung", "psychoedukation", "supervision", "setting", "abstinenz", "empathie", "kongruenz", "wertschätzung"]),
    ("Neurologie & Anatomie", ["nervensystem", "sympathikus", "parasympathikus", "gehirn", "hirn", "hypothalamus", "hypophyse", "limbisch", "neuron", "synapse", "neurotransmitter", "dopamin", "epilep", "anfall", "absence", "schlaganfall", "apoplex", "multiple sklerose", "hemipares", "aphasie", "apraxie", "agnosie", "hirnnerv", "liquor", "eeg", "mrt", "schilddrüse", "hyperthyre", "hypothyre", "cortisol", "hormon", "vegetativ", "pupille", "reflex", "kleinhirn", "großhirn", "thalamus", "hippocampus", "amygdala", "frontallappen", "temporallappen", "acetylcholin", "noradrenalin", "gaba", "glutamat", "migräne", "tremor", "lähmung", "meningitis", "enzephalitis", "phäochromozytom", "tumor"]),
]


# second pass: split "Therapieverfahren" by school of therapy (same keyword method, same caveat)
SUBTOPICS = [
    ("Verhaltenstherapie / KVT", ["verhaltenstherap", "kognitiv", "konditionierung", "exposition", "desensibilisierung", "verstärk", "modelllernen", "sokratisch", "rational-emotiv", "ellis", "beck", "sorkc", "konfrontation", "flooding", "token", "habituation", "löschung", "achtsamkeit", "acceptance", "dialektisch", "dbt", "schematherapie", "selbstinstruktion", "gedankenstopp", "reizüberflutung", "selbstverbalisation", "problemlöse", "kognitive umstrukturierung", "verhaltensanalyse", "lernen am modell", "operant", "klassische konditionierung", "stimulus", "reaktionsverhinderung", "verhaltensexperiment"]),
    ("Psychodynamische Verfahren", ["psychoanaly", "tiefenpsycholog", "freud", "adler", "jung", "übertragung", "gegenübertragung", "widerstand", "abwehrmechanism", "katathym", "über-ich", "ödip", "deutung", "freie assoziation", "traumdeutung", "instanzen", "libido", "psychosexuell", "individualpsycholog", "analytische psychotherapie", "regression", "verdrängung", "projektion", "sublimierung", "reaktionsbildung", "fehlleistung", "neurosenlehre", "objektbeziehung"]),
    ("Humanistisch & Systemisch", ["gesprächspsychotherapie", "rogers", "klientenzentriert", "personzentriert", "empathie", "kongruenz", "wertschätzung", "echtheit", "gestalttherapie", "perls", "psychodrama", "moreno", "logotherapie", "frankl", "existenz", "selbstaktualisierung", "leerer stuhl", "transaktionsanalyse", "berne", "systemisch", "familientherapie", "zirkulär", "genogramm", "skulptur", "reframing", "lösungsorientiert", "wunderfrage", "paradoxe", "mehrgenerationen", "familienaufstellung"]),
]


def sub_topic(q):
    t = fulltext(q)
    scores = [(sum(t.count(k) for k in kws), name) for name, kws in SUBTOPICS]
    best = max(scores)
    return best[1] if best[0] > 0 else "Therapie allgemein & Sonstige"


def norm(s):
    s = unicodedata.normalize("NFKC", s).lower()
    s = re.sub(r"[^a-z0-9äöüß ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def qtext(q):
    return norm(q["stem"] + " " + " ".join(q.get("statements", [])))


def fulltext(q):
    return (q["stem"] + " " + " ".join(q.get("statements", [])) + " " + " ".join(q["options"].values())).lower()


def tag_topic(q):
    t = fulltext(q)
    scores = []
    for name, kws in TOPICS:
        sc = sum(t.count(k) for k in kws)
        scores.append((sc, name))
    best = max(scores)
    return best[1] if best[0] > 0 else "Sonstiges"


def other_keys():
    """Answer keys of other schools, group A. Returns {exam label: {source: {nr: letters}}}."""
    res = collections.defaultdict(dict)

    def frage_fmt(path, label, src, split="GRUPPE B"):
        t = "".join(p.get_text() for p in pymupdf.open(path))
        t = re.sub(r"[-‪-‮]", "", t)
        t = t.split(split)[0]
        d = {}
        for m in re.finditer(r"Frage\s*(\d+)\W+\s*([A-E](?:\s*\+?\s*[A-E]){0,2})\b", t):
            d.setdefault(int(m.group(1)), "".join(sorted(set(re.findall("[A-E]", m.group(2))))))
        res[label][src] = d

    frage_fmt(ROOT + "HPP-Loesungsschluessel-10_2024_neu-10.10.24.pdf", "Oktober 2024", "heilpraktiker-akademie.de", "Gruppe B")
    frage_fmt(ROOT + "HPP-Loesungsschluessel-03_2025_AB.pdf", "März 2025", "heilpraktiker-akademie.de")
    frage_fmt(ROOT + "ON.HPP_Pruefung-2024-03_Loesungsschluessel.pdf", "März 2024", "ON Lösungsschlüssel", "Gruppe B")
    frage_fmt(ROOT + "ON.HPP_Pruefung-2023-03_Loesungsschluessel.pdf", "März 2023", "ON Lösungsschlüssel", "Gruppe B")
    # Margit Allmeroth März 2025: table "N | letters" after "Lösungen (Gruppe A)"
    t = "".join(p.get_text() for p in pymupdf.open(ROOT + "HPP2025-03_v3.pdf")).split("Lösungen (Gruppe A)")[1]
    toks = [x.strip() for x in t.split("\n") if x.strip()]
    d = {}
    for i in range(len(toks) - 1):
        if toks[i].isdigit() and re.fullmatch(r"[A-E](,\s*[A-E])*", toks[i + 1]):
            d.setdefault(int(toks[i]), "".join(sorted(re.findall("[A-E]", toks[i + 1]))))
    res["März 2025"]["Margit Allmeroth"] = d
    return res


ICD_DIR = os.path.join(HERE, "content", "icd10")
ICD_W = {"was", "woran", "dauer", "formen", "dd", "wen", "hilft", "gliederung", "extra"}


SRC_DIR = os.path.join(HERE, "sources")
GM_JSON = os.path.join(SRC_DIR, "icd10gm2026", "kapitel5_F.json")  # from extract_icd_gm.py (official BfArM text)
GM_NOTE = "ICD-10-GM Version 2026, Systematisches Verzeichnis, BfArM (amtlicher Text, unverändert)"
# stems that ask for the wrong statement ("Welche Aussage trifft nicht zu?"); not "nicht zugenommen" / "nicht zu wissen" in vignettes
NEG_STEM = re.compile(r"(trifft|treffen|gehört|gehören|zählt|zählen|passt|passen)\b[^?.:]*\bnicht\s+zu\b|nicht\s+zutreff|\b(ist|sind)\s+falsch\b|\b(ist|sind)\s+nicht\s+richtig\b|gehören\s+nicht\b|gehört\s+nicht\b|typischerweise\s+nicht\b|nicht\s+typisch", re.I)


def _norm(s):
    return re.sub(r"\s+", " ", s or "").strip()


def exam_parts(q):
    """Statements/options of an original exam question with their truth according to the answer key (keys come from schools)."""
    neg = bool(NEG_STEM.search(q["stem"]))
    if q["type"] == "kombination" and q.get("statements"):
        chosen = " ".join(q["options"].get(a, "") for a in q["answer"])
        true = set(range(1, len(q["statements"]) + 1)) if re.search(r"Alle Aussagen", chosen) else {int(d) for d in re.findall(r"\b([1-9])\b", chosen)}
        return [(_norm(t), (i in true) != neg) for i, t in enumerate(q["statements"], 1)]
    return [(_norm(v), (k in q["answer"]) != neg) for k, v in (q.get("options") or {}).items()]


def _pdf_page(p):
    """Page text for quote checks: as extracted and with line-break hyphens joined ("symp-\\ntoms" -> "symptoms")."""
    p = unicodedata.normalize("NFKC", p).replace("­", "")
    return _norm(p) + " ¦ " + _norm(re.sub(r"(?<=[a-zäöüß])-\n(?=[a-zäöüß])", "", p))


def pdf_sources():
    """WHO guidelines and S3 guidelines from fetch_sources.py, cited as "<label>, PDF-S. <n>"."""
    sys.path.insert(0, HERE)  # also under python -I
    from fetch_sources import SOURCES
    idx, texts = {}, {}
    for label, d, fn, *_ in SOURCES:
        tj = os.path.join(SRC_DIR, d, "text.json")
        if not label or not os.path.exists(tj):
            continue
        if d not in texts:
            texts[d] = json.load(open(tj))
        for i, p in enumerate(texts[d].get(fn, []), 1):
            idx[f"{label}, PDF-S. {i}"] = {"text": _pdf_page(p)}
    return idx


def icd_sources(questions=None):
    gm = json.load(open(GM_JSON))
    idx = {"ICD-10-GM " + c["code"]: {"text": _norm(" ".join(v for vs in c["rubrics"].values() for v in vs))} for c in gm}
    idx.update(pdf_sources())
    if questions is None:
        questions = json.load(open(os.path.join(OUT, "data.json")))["questions"]
    for q in questions:
        if q.get("pool") == "official":
            idx[f"Prüfung {q['exam']}, Frage {q['nr']}"] = {"parts": exam_parts(q), "disputed": bool(q.get("disputed"))}
    return gm, idx


def check_src(where, srcs, idx, errs):
    """Every quote must appear word for word in the cited source; quotes from exams must match the answer key."""
    if not srcs:
        errs.append(f"{where}: keine Quelle"); return
    for s in srcs:
        ref, z = s.get("ref", ""), s.get("zitat", "")
        frags = [_norm(f) for f in re.split(r"…|\.\.\.", z) if _norm(f)]
        if ref not in idx: errs.append(f"{where}: unbekannte Quelle '{ref}'"); continue
        if not frags: errs.append(f"{where}: leeres Zitat ({ref})"); continue
        src = idx[ref]
        if "text" in src:
            bad = [f for f in frags if f not in src["text"]]
            if bad: errs.append(f"{where}: Zitat steht nicht in {ref}: „{bad[0][:80]}“")
            continue
        if src["disputed"]: errs.append(f"{where}: {ref} hat eine umstrittene Lösung"); continue
        hit = [t for (txt, t) in src["parts"] if all(f in txt for f in frags)]
        if not hit: errs.append(f"{where}: Zitat ist keine Aussage/Antwort von {ref}: „{frags[0][:80]}“"); continue
        w = s.get("wertung")
        if w not in ("richtig", "falsch"): errs.append(f"{where}: {ref} ohne wertung richtig/falsch")
        elif (w == "richtig") != hit[0]: errs.append(f"{where}: {ref} laut Lösungsschlüssel {'richtig' if hit[0] else 'falsch'}, nicht {w}")


def gm_blocks(kap, gm):
    """Overview straight from the official text: every category of a block with all subcodes, titles and definitions."""
    by = {c["code"]: c for c in gm}
    title = lambda c: (c["rubrics"].get("preferred") or [""])[0]
    desc = lambda c: _norm(" ".join(c["rubrics"].get("definition", [])))
    inkl = lambda c: "; ".join(_norm(x).replace("\n", " ") for x in c["rubrics"].get("inclusion", []))
    out = []
    for b in kap["blocks"]:
        lo, hi = b["range"].replace("–", "-").split("-")
        cats = [c for c in gm if c["kind"] == "category" and re.fullmatch(r"F\d\d", c["code"]) and lo <= c["code"] <= hi]
        codes = []
        for c in cats:
            subs = [x for x in gm if x["kind"] == "category" and x["code"].startswith(c["code"] + ".")]
            codes.append({"c": c["code"], "n": title(c), "d": desc(c), "i": inkl(c),
                          "sub": [[x["code"], title(x), desc(x) + (f" Inkl.: {inkl(x)}" if inkl(x) else "")] for x in subs]})
        nb = {k: b[k] for k in ("id", "range", "short")}
        blk = next((x for x in gm if x["kind"] == "block" and x["code"].split("-")[0] == lo), None)
        nb["title"] = title(blk) if blk else b.get("title", "")
        nb["codes"] = codes
        mod = {"F1": "F1x", "F7": "F7x"}.get(b["id"])
        if mod:
            nb["scheme"] = [["." + x["code"][-1], title(x), desc(x)] for x in gm if x["kind"] == "modifier" and x["code"].startswith(mod)]
            nb["schemeLabel"] = f"4. Stelle bei {mod}"
        out.append(nb)
    return out


def load_icd(report, questions=None):
    """ICD-10 chapter F recall cards. Every point needs a source quote that is checked word for word against
    the official ICD-10-GM text, the WHO diagnostic guidelines or a German S3 guideline (on the cited PDF page),
    or an original exam question (with the schools' answer key; disputed keys are rejected). Fails loudly otherwise."""
    kap = json.load(open(os.path.join(ICD_DIR, "kapitel.json")))
    gm, idx = icd_sources(questions)
    topics = list(kap["topics"])
    only = os.environ.get("ICD_ONLY")  # e.g. ICD_ONLY=F1,F2 builds only finished blocks while others are rebuilt
    for fn in sorted(glob.glob(os.path.join(ICD_DIR, "F[0-9].json"))):
        if only and os.path.basename(fn)[:-5] not in only.split(","):
            continue
        topics += json.load(open(fn))["topics"]
    blocks = gm_blocks(kap, gm)
    bids = {b["id"] for b in blocks} | {"F"}
    codes = {c["c"] for b in blocks for c in b["codes"]}
    errs, tids, cids = [], set(), set()
    for t in topics:
        if t["id"] in tids: errs.append(f"topic id twice: {t['id']}")
        tids.add(t["id"])
        if t["block"] not in bids: errs.append(f"{t['id']}: unknown block {t['block']}")
        for c in t.get("codes", []):
            if c not in codes: errs.append(f"{t['id']}: unknown code {c}")
        for k in ("name", "ask", "short", "cards"):
            if not t.get(k): errs.append(f"{t['id']}: missing {k}")
        check_src(f"{t['id']} short", t.get("short_src"), idx, errs)
        for card in t.get("cards", []):
            cid = card.get("id", "?")
            if cid in cids: errs.append(f"card id twice: {cid}")
            cids.add(cid)
            if card.get("w") not in ICD_W: errs.append(f"{cid}: bad w {card.get('w')}")
            if not card.get("q") or not card.get("points"): errs.append(f"{cid}: missing q/points")
            if not (card.get("mnemo") or {}).get("text"): errs.append(f"{cid}: missing mnemo")
            if card.get("need", 0) > len(card.get("points", [])): errs.append(f"{cid}: need > points")
            for i, p in enumerate(card.get("points", []), 1):
                if not p.get("t"): errs.append(f"{cid}: point without text")
                check_src(f"{cid} Punkt {i}", p.get("src"), idx, errs)
            if card.get("more"): check_src(f"{cid} more", card.get("more_src"), idx, errs)
    if errs:
        raise SystemExit(f"ICD content errors ({len(errs)}):\n  " + "\n  ".join(errs))
    covered = {c for t in topics if not t.get("overview") for c in t.get("codes", [])}
    ncards = sum(len(t["cards"]) for t in topics)
    nsrc = sum(len(p.get("src", [])) for t in topics for c in t["cards"] for p in c["points"])
    report.append(f"icd: {len(topics)} topics, {ncards} cards, {nsrc} geprüfte Quellenzitate; Steckbriefe für {len(covered)}/{len(codes)} Kategorien")
    for b in blocks:
        bc = [c["c"] for c in b["codes"]]
        miss = [c for c in bc if c not in covered]
        report.append(f"   {b['id']}: {len(bc) - len(miss)}/{len(bc)}" + (f"  offen: {' '.join(miss)}" if miss else ""))
    return {"blocks": blocks, "topics": topics, "source": GM_NOTE}


def encrypt(data_bytes, passphrase):
    # fixed salt: the app caches the derived key, so it must stay valid across data rebuilds
    salt = hashlib.sha256(b"hpp-trainer-static-salt-v1").digest()[:16]
    key = hashlib.pbkdf2_hmac("sha256", passphrase.encode(), salt, 200_000, dklen=32)
    iv = secrets.token_bytes(12)
    ct = AESGCM(key).encrypt(iv, data_bytes, None)
    return json.dumps({"v": 1, "kdf": "PBKDF2-SHA256", "iter": 200000,
                       "salt": base64.b64encode(salt).decode(), "iv": base64.b64encode(iv).decode(),
                       "ct": base64.b64encode(ct).decode()})


def main():
    official = json.load(open(os.path.join(OUT, "official.json")))
    husum = json.load(open(os.path.join(OUT, "husum.json")))
    lika = json.load(open(os.path.join(OUT, "likamundi_raw.json")))
    ocr = json.load(open(os.path.join(OUT, "ocr_answers.json")))
    begriffe = json.load(open(os.path.join(OUT, "begriffe.json")))
    cards = json.load(open(os.path.join(OUT, "cards.json")))
    report = []

    # --- other keys & disputes
    ok = other_keys()
    for q in official:
        for src, d in ok.get(q["exam"], {}).items():
            if q["nr"] in d and d[q["nr"]]:
                q["keys"][src] = d[q["nr"]]
        vals = set(q["keys"].values())
        q["disputed"] = len(vals) > 1
    nd = sum(q["disputed"] for q in official)
    report.append(f"official: {len(official)} questions, {nd} with disagreeing school keys")

    # --- explanations from Likamundi commented questions -> official questions
    off_idx = [(norm(fulltext(q)), q) for q in official]
    attached, xagree, xdis = 0, 0, []
    for lq in lika:
        if not lq.get("commented") or not lq.get("answer"):
            continue
        lt = norm(fulltext(lq))
        best = max(((difflib.SequenceMatcher(None, lt[:600], ot[:600]).ratio(), i) for i, (ot, _) in enumerate(off_idx)))
        if best[0] >= 0.9 and not off_idx[best[1]][1].get("expl_source"):
            oq = off_idx[best[1]][1]
            oq["expl"] = lq.get("expl", {}); oq["general"] = lq.get("general", ""); oq["expl_source"] = "Heilpraktikerschule Likamundi (kommentierte Originalfragen)"
            oq["keys"]["Likamundi"] = "".join(lq["answer"])
            lq["_official"] = oq["id"]
            attached += 1
            if sorted(lq["answer"]) == sorted(oq["answer"]):
                xagree += 1
            else:
                xdis.append((oq["id"], oq["answer"], lq["answer"]))
                oq["disputed"] = True
    report.append(f"explanations attached to official questions: {attached} (answers agree {xagree}, disagree {len(xdis)})")
    for x in xdis:
        report.append(f"   disagreement {x}")

    # --- Likamundi pool: only questions with an answer and 5 options, not duplicating an official question
    lika_out = []
    for lq in lika:
        ans = lq.get("answer") or (ocr.get(str(lq["lid"])) or {}).get("answer")
        if not ans or sorted(lq["options"]) != list("ABCDE") or lq.get("_official"):
            continue
        src = "Likamundi (kommentiert)" if lq.get("answer") else "Likamundi Prüfungstrainer (Screenshot/OCR)"
        note = (ocr.get(str(lq["lid"])) or {}).get("note", "")
        lika_out.append({
            "id": f"lika-{lq['lid']}", "pool": "likamundi", "exam": lq.get("title") or "Likamundi", "date": "", "nr": lq["lid"],
            "type": lq["type"], "stem": lq["stem"], "instruction": lq.get("instruction", ""), "statements": lq["statements"],
            "options": lq["options"], "numbered_options": False, "answer": sorted(ans), "keys": {src: "".join(sorted(ans))},
            "disputed": False, "expl": lq.get("expl", {}), "general": lq.get("general", "") or note,
            "expl_source": "Heilpraktikerschule Likamundi" if lq.get("expl") or note else "", "source": lq["source"],
        })
    report.append(f"likamundi: {len(lika_out)} answered questions in pool")

    # --- topics
    allq = official + husum + lika_out
    VIG = re.compile(r"\d+\s*-?\s*jährig|Patient|Klient|stellt sich|in Ihrer Praxis|berichtet|Frau [A-Z]\.|Herr [A-Z]\.", re.I)
    for q in allq:
        q["topic"] = tag_topic(q)
        if q["topic"] == "Therapieverfahren":
            q["topic"] = sub_topic(q)
        q["vignette"] = bool(VIG.search(q["stem"]))
        q.setdefault("disputed", False); q.setdefault("expl", {}); q.setdefault("general", ""); q.setdefault("expl_source", "")
    tc = collections.Counter((q["pool"], q["topic"]) for q in allq)
    report.append("topics (official): " + ", ".join(f"{t}={n}" for (p, t), n in sorted(tc.items()) if p == "official"))

    # --- true/false statements derived from Aussagenkombination questions (truth = official key, nothing authored)
    RE_OPT = re.compile(r"^Nur die Aussagen? (.+?) (?:ist|sind) richtig\.?$", re.I)
    statements, skipped = [], collections.Counter()
    for q in official:
        if q["type"] != "kombination" or len(q["answer"]) != 1 or len(q["statements"]) < 3:
            continue
        if q.get("disputed"):
            skipped["disputed"] += 1; continue
        if re.search(r"\bnicht\b|\bfalsch\b|\bkein", q["stem"].lower()):
            skipped["negated stem"] += 1; continue
        opt = q["options"].get(q["answer"][0], "").strip()
        n = len(q["statements"])
        if re.match(r"^Alle Aussagen (?:ist|sind) richtig\.?$", opt, re.I):
            true = set(range(1, n + 1))
        elif re.match(r"^Keine der Aussagen ist richtig\.?$", opt, re.I):
            true = set()
        else:
            m = RE_OPT.match(opt)
            if not m:
                skipped["option pattern"] += 1; continue
            true = set(int(d) for d in re.findall(r"\b([1-9])\b", m.group(1)))
            if not true or max(true) > n:
                skipped["digits"] += 1; continue
        for i, text in enumerate(q["statements"], 1):
            if len(text) < 8:
                continue
            statements.append({"id": f"{q['id']}-s{i}", "qid": q["id"], "n": i, "stem": q["stem"], "text": text, "truth": i in true,
                               "exam": q["exam"], "topic": q["topic"]})
    report.append(f"statements: {len(statements)} true/false cards ({sum(1 for x in statements if x['truth'])} true), skipped questions {dict(skipped)}")

    # --- vocabulary quiz
    vocab = []
    for b in begriffe:
        a, d = b.get("Quiz: richtige Antwort", ""), b.get("Quiz: Distraktor", "")
        if a and d and b["term"]:
            vocab.append({"term": b["term"].strip(), "explanation": b.get("explanation", ""), "correct": a, "distractor": d,
                          "category": b.get("Kategorie/Bereich", ""), "mnemonic": b.get("Merkhilfe", ""), "seealso": b.get("siehe auch", "")})
    report.append(f"vocab: {len(vocab)} terms, cards: {len(cards)}")

    icd = load_icd(report, allq)
    data = {"meta": {"built": __import__("datetime").date.today().isoformat(), "counts": {"official": len(official), "husum": len(husum), "likamundi": len(lika_out), "vocab": len(vocab), "cards": len(cards), "statements": len(statements),
                                                                                         "icd_cards": sum(len(t["cards"]) for t in icd["topics"])},
                     "pass_mark": 21, "exam_size": 28},
            "questions": allq, "vocab": vocab, "cards": cards, "statements": statements, "icd": icd}
    raw = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()
    json.dump(data, open(os.path.join(OUT, "data.json"), "w"), ensure_ascii=False)
    pp = open(os.path.join(HERE, ".passphrase")).read().strip()
    os.makedirs(APP, exist_ok=True)
    open(os.path.join(APP, "data.enc"), "w").write(encrypt(raw, pp))
    report.append(f"data.json {len(raw)//1024} KB -> app/data.enc {os.path.getsize(os.path.join(APP, 'data.enc'))//1024} KB")
    # stamp data/app version into app.js and sw.js so caches refresh after a rebuild
    ver = hashlib.sha256(open(os.path.join(APP, "data.enc"), "rb").read() + open(os.path.join(APP, "app.js"), "rb").read()).hexdigest()[:10]
    for fn, pat, rep in (("app.js", r"const DATA_V = '[^']*'", f"const DATA_V = '{ver}'"), ("sw.js", r"const VERSION = '[^']*'", f"const VERSION = '{ver}'")):
        fp = os.path.join(APP, fn); txt = open(fp).read(); open(fp, "w").write(re.sub(pat, rep, txt))
    report.append(f"version stamp {ver}")
    print("\n".join(report))


if __name__ == "__main__":
    main()

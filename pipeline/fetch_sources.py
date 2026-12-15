"""Download the free official texts that ICD cards may cite besides the ICD-10-GM, and extract their page texts.

The ICD-10-GM has only short definitions; the diagnostic guidelines with the time criteria are in the WHO "Blue Book"
(Clinical descriptions and diagnostic guidelines, 1992). WHO offers it free only in English; the German edition
(Dilling/Hogrefe) exists only in print. DCR-10 (research criteria) is a scan without a text layer: kept for looking
things up, not citable. German S3 guidelines add German wording for some criteria. The AWMF register blocks scripted
downloads, so the same files come from DGPPN or university mirrors (051-028 compared: sha256 identical to the AWMF file).

Writes sources/<dir>/<file>.pdf and sources/<dir>/text.json ({file: [page text, ...]}).
Run from the repo root: .venv/bin/python -I pipeline/fetch_sources.py
"""
import json
import os
import ssl
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(HERE, "sources")

# label (as cited in the cards), folder, file, download URL, official page
SOURCES = [
    ("WHO ICD-10 Leitlinien 1992", "who", "icd10_blue_book_clinical_descriptions_diagnostic_guidelines_1992.pdf",
     "https://cdn.who.int/media/docs/default-source/classification/other-classifications/9241544228_eng.pdf",
     "https://www.who.int/publications/i/item/9241544228"),
    (None, "who", "icd10_dcr10_diagnostic_criteria_for_research_1993.pdf",
     "https://iris.who.int/server/api/core/bitstreams/7e2960a2-69a4-468f-8cff-0aec823e645e/content",
     "https://iris.who.int/handle/10665/37108"),
    ("NVL Unipolare Depression 3.1", "leitlinien", "F3_depression_nvl-005.pdf",
     "https://www.leitlinien.de/themen/depression/pdf/depression-vers3-1-lang.pdf",
     "https://www.leitlinien.de/themen/depression"),
    ("S3 Schizophrenie 038-009", "leitlinien", "F2_schizophrenie_038-009.pdf",
     "https://www.dgppn.de/_Resources/Persistent/13e45ab033b25d6acef6772c45ec5f208a9dbe5f/038-009l_S3_Schizophrenie_2025-12.pdf",
     "https://register.awmf.org/de/leitlinien/detail/038-009"),
    ("S3 Angststörungen 051-028", "leitlinien", "F4_angst_051-028.pdf",
     "https://www.unimedizin-mainz.de/fileadmin/kliniken/pt/Psychosomatik_neu/S3-Leitlinen_Angststoerung.pdf",
     "https://register.awmf.org/de/leitlinien/detail/051-028"),
    ("S3 PTBS 155-001", "leitlinien", "F4_ptbs_155-001.pdf",
     "https://www.dgppn.de/_Resources/Persistent/aba0fa4ffff4a44e780f5985c1d86f91496d8d07/155-001l_S3_Posttraumatische-Belastungsstoerung_2026-05.pdf",
     "https://register.awmf.org/de/leitlinien/detail/155-001"),
    ("S3 ADHS 028-045", "leitlinien", "F9_adhs_028-045.pdf",
     "https://www.dgppn.de/_Resources/Persistent/352a63526561b8e26f497ee2ad5ef392dcaa69c7/028-045l_S3_KF_Aufmerksamkeitsdefizit-Hyperaktivit%C3%A4tsstoerung-ADHS-Kinder-Jugendliche-Erwachsene_205-05.pdf",
     "https://register.awmf.org/de/leitlinien/detail/028-045"),
]


def _ctx():
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


def main():
    import pymupdf
    ctx, texts = _ctx(), {}
    for label, d, fn, url, _ in SOURCES:
        os.makedirs(os.path.join(SRC_DIR, d), exist_ok=True)
        path = os.path.join(SRC_DIR, d, fn)
        if not os.path.exists(path):
            body = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=180, context=ctx).read()
            if body[:5] != b"%PDF-":
                sys.exit(f"{fn}: no PDF at {url}")
            open(path, "wb").write(body)
        pages = [p.get_text() for p in pymupdf.open(path)]
        texts.setdefault(d, {})[fn] = pages
        chars = sum(map(len, pages))
        print(f"{fn}: {len(pages)} Seiten, {chars // 1000}k Zeichen" + ("" if chars > 1000 else " (Scan ohne Text – nicht zitierbar)"))
    for d, t in texts.items():
        json.dump(t, open(os.path.join(SRC_DIR, d, "text.json"), "w"), ensure_ascii=False)


if __name__ == "__main__":
    main()

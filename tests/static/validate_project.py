"""
Validador estático automatizado da plataforma BUCHO XEI!.
Verifica:
- JSON válido (package.json, manifests, configs)
- XML Android bem-formado
- Ausência das imagens substituídas (1660db1f, c67f94a3)
- Ausência de marcas/dados legados fora de LICENSE/THIRD_PARTY_NOTICES/docs
- Imports relativos válidos em customer-web e admin-panel
- Integridade das imagens PNG/JPEG preservadas e geradas
- Balanceamento sintático básico de chaves/parênteses/colchetes em JS/JSX/TS
"""
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ERRORS = []
WARNINGS = []

def check_json():
    count = 0
    for p in ROOT.rglob("*.json"):
        if "node_modules" in p.parts:
            continue
        try:
            json.loads(p.read_text(encoding="utf-8"))
            count += 1
        except Exception as e:
            ERRORS.append(f"JSON inválido: {p.relative_to(ROOT)} -> {e}")
    for p in ROOT.rglob("*.webmanifest"):
        try:
            json.loads(p.read_text(encoding="utf-8"))
            count += 1
        except Exception as e:
            ERRORS.append(f"Webmanifest inválido: {p.relative_to(ROOT)} -> {e}")
    return count

def check_xml():
    count = 0
    for p in (ROOT / "apps/android").rglob("*.xml"):
        try:
            ET.parse(p)
            count += 1
        except Exception as e:
            ERRORS.append(f"XML inválido: {p.relative_to(ROOT)} -> {e}")
    return count

def check_removed_and_legacy():
    removed_ids = ("1660db1f", "c67f94a3")
    for p in ROOT.rglob("*"):
        if not p.is_file():
            continue
        rel = str(p.relative_to(ROOT))
        low = rel.lower()
        for rid in removed_ids:
            if rid in low:
                ERRORS.append(f"Arquivo proibido ainda presente: {rel}")

    forbidden = [r"\burbaneats\b", r"prawinkrk@gmail\.com", r"\brazorpay\b", r"\bchennai\b", r"\bcoimbatore\b", r"₹"]
    allow_prefixes = ("LICENSE", "THIRD_PARTY_NOTICES.md", "docs/ASSET_MANIFEST.json", "docs/LICENCIAMENTO_E_ATIVOS.md", "tests/static/validate_project.py")
    hits = 0
    for p in ROOT.rglob("*"):
        if not p.is_file() or p.suffix.lower() not in {".js", ".jsx", ".ts", ".tsx", ".css", ".html", ".json", ".webmanifest", ".sql", ".md", ".xml", ".java", ".gradle"}:
            continue
        rel = str(p.relative_to(ROOT))
        if rel.startswith(allow_prefixes):
            continue
        txt = p.read_text(encoding="utf-8", errors="ignore")
        for pat in forbidden:
            if re.search(pat, txt, flags=re.IGNORECASE):
                ERRORS.append(f"Referência legada ({pat}) em {rel}")
                hits += 1
    return hits

def check_imports():
    checked = 0
    for app in ("apps/customer-web/src", "apps/admin-panel/src"):
        base = ROOT / app
        for p in base.rglob("*"):
            if p.suffix not in {".js", ".jsx"}:
                continue
            txt = p.read_text(encoding="utf-8")
            for m in re.findall(r'''(?:import|from)\s+['"](\.[^'"]+)['"]''', txt):
                checked += 1
                target = (p.parent / m).resolve()
                cands = [target, Path(str(target) + ".js"), Path(str(target) + ".jsx"), Path(str(target) + ".css"), target / "index.js", target / "index.jsx"]
                if not any(c.exists() for c in cands):
                    ERRORS.append(f"Import relativo quebrado em {p.relative_to(ROOT)}: {m}")
    return checked

def check_images():
    count = 0
    for p in ROOT.rglob("*"):
        if p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
            try:
                with Image.open(p) as im:
                    im.verify()
                count += 1
            except Exception as e:
                ERRORS.append(f"Imagem corrompida: {p.relative_to(ROOT)} -> {e}")
    return count

def check_delimiters():
    checked = 0
    for p in ROOT.rglob("*"):
        if p.is_file() and p.suffix in {".js", ".jsx", ".mjs", ".ts"} and "node_modules" not in p.parts:
            txt = p.read_text(encoding="utf-8")
            # Remove comments & strings heuristically
            cleaned = re.sub(r"//.*", "", txt)
            cleaned = re.sub(r"/\*.*?\*/", "", cleaned, flags=re.S)
            cleaned = re.sub(r"`(?:\\.|[^`])*`", '""', cleaned, flags=re.S)
            cleaned = re.sub(r"'(?:\\.|[^'\\])*'", "''", cleaned)
            cleaned = re.sub(r'"(?:\\.|[^"\\])*"', '""', cleaned)
            for op, cl in (("{", "}"), ("(", ")"), ("[", "]")):
                if cleaned.count(op) != cleaned.count(cl):
                    WARNINGS.append(f"Diferença de delimitadores {op}/{cl} em {p.relative_to(ROOT)} ({cleaned.count(op)} vs {cleaned.count(cl)})")
            checked += 1
    return checked

def main():
    nj = check_json()
    nx = check_xml()
    legacy_hits = check_removed_and_legacy()
    ni = check_imports()
    nim = check_images()
    nd = check_delimiters()

    print(f"JSON/Webmanifest validados: {nj}")
    print(f"XML Android validados: {nx}")
    print(f"Imports relativos verificados: {ni}")
    print(f"Imagens verificadas (PIL verify): {nim}")
    print(f"Arquivos JS/JSX/MJS/TS inspecionados: {nd}")
    print(f"Ocorrências de marca/dados legados: {legacy_hits}")

    if WARNINGS:
        print("\nAVISOS:")
        for w in WARNINGS:
            print("  -", w)
    if ERRORS:
        print("\nERROS:")
        for e in ERRORS:
            print("  -", e)
        sys.exit(1)
    print("\nRESULTADO: TODOS OS CHECKS ESTÁTICOS PASSARAM.")

if __name__ == "__main__":
    main()

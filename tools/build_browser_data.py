"""Build the browser snapshot from the existing CSVs, without network access."""
import argparse
import csv
import json
import math
import re
import unicodedata
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from custom_characters import CUSTOM_CHARACTERS, character_order


def key(text):
    plain = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub("[^a-z0-9]", "", plain.lower())


def read_csv(name):
    with (ROOT / "data" / name).open(encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))
    names = [r["Character"] for r in rows]
    if not names or any(not n.strip() for n in names) or len(set(names)) != len(names):
        raise ValueError(f"Missing or duplicate characters in {name}")
    return rows


def build():
    stats = read_csv("character_stats.csv")
    defense = {r["Character"]: r for r in read_csv("character_defense_scores.csv")}
    if set(defense) != {r["Character"] for r in stats}:
        raise ValueError("The CSV files contain different rosters")
    images = {key(p.stem): p.name for p in (ROOT / "Character_Images").iterdir() if p.is_file()}
    aliases = {"Rosalina": "Rosalina and Luma", "Pac-Man": "Pac Man"}
    output = []
    for r in stats:
        name = r["Character"]
        if not math.isclose(float(r["Non_Attack_Score"]), float(defense[name]["Non_Attack_Score"]), rel_tol=1e-9):
            raise ValueError(f"Inconsistent non-attack score: {name}")
        row = {"Character": name, **{k: float(v) for k, v in r.items() if k != "Character"},
               **{k: float(v) for k, v in defense[name].items() if k != "Character"}}
        if not all(math.isfinite(v) for k, v in row.items() if k != "Character"):
            raise ValueError(f"Nonfinite score: {name}")
        if row["Offense_Score"] < 0 or row["Non_Attack_Score"] <= 0:
            raise ValueError(f"Invalid score: {name}")
        row["portrait"] = "Character_Images/" + images[key(aliases.get(name, name))]
        output.append(row)
    original_names = {row["Character"] for row in output}
    for custom in CUSTOM_CHARACTERS:
        if custom["Character"] in original_names:
            raise ValueError(f"Custom character also appears in scraped data: {custom['Character']}")
        if not (ROOT / custom["portrait"]).is_file():
            raise ValueError(f"Missing custom portrait: {custom['Character']}")
        output.append(dict(custom))
    output.sort(key=lambda r: character_order(r["Character"]))
    return '/* Generated from the saved CSV files. Run python tools/build_browser_data.py to refresh. */\nglobalThis.SMASH_DATA = ' + json.dumps(output, ensure_ascii=False, indent=2) + ';\n'


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    generated = build()
    destination = ROOT / "data.js"
    if args.check:
        if destination.read_text(encoding="utf-8") != generated:
            raise SystemExit("data.js is stale. Run python tools/build_browser_data.py")
        print("Browser snapshot matches CSVs; all scores and portraits are valid.")
    else:
        destination.write_text(generated, encoding="utf-8")
        print("Rebuilt data.js from saved CSVs. No scraping performed.")

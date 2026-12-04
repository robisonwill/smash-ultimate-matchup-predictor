"""Compare every browser matchup against the actual Python notebook functions."""
import ast
import json
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from custom_characters import add_custom_characters
subprocess.run([sys.executable, str(ROOT / "tools/build_browser_data.py"), "--check"], check=True)
notebook = json.loads((ROOT / "smash_bros_final_project.ipynb").read_text(encoding="utf-8"))
functions = []
for cell in notebook["cells"]:
    if cell["cell_type"] != "code":
        continue
    source = "".join(cell["source"])
    try:
        tree = ast.parse(source)
    except SyntaxError:
        continue  # Jupyter magic cells are not part of the model.
    functions.extend(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name in {"compare_characters", "compare_against_roster"})
assert len(functions) == 2, "Expected one authoritative definition of each comparison function"
namespace = {"math": math, "pd": pd}
exec(compile(ast.Module(body=functions, type_ignores=[]), "notebook_model", "exec"), namespace)
stats = pd.read_csv(ROOT / "data/character_stats.csv")
stats, _ = add_custom_characters(stats)
names = sorted(stats["Character"].tolist())
pairs = [[a, b, namespace["compare_characters"](a, b, stats)] for a in names for b in names]
rosters = {a: namespace["compare_against_roster"](a, stats)[1] for a in names}
with tempfile.TemporaryDirectory() as directory:
    baseline = Path(directory) / "python_baseline.json"
    baseline.write_text(json.dumps({"pairs": pairs, "rosters": rosters}), encoding="utf-8")
    subprocess.run([os.environ.get("NODE_BINARY", "node"), str(ROOT / "tools/verify_core.js"), str(baseline)], check=True)

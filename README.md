# Super Smash Bros. Ultimate Matchup Predictor

## [▶ Run the presentation app](https://robisonwill.github.io/smash-ultimate-matchup-predictor/)

Open the link, choose two characters, and click **Start Duel**. Use **Roster Analysis** to compare a character with the other 89 characters and download the results.

The app bundles the group's saved data, 89 original portraits, and the custom Lord Python character and portrait. It never scrapes Ultimate Frame Data, starts a Python server, or installs packages during a presentation. The GitHub Pages interface runs the same matchup formula as the Python notebook in your browser. The Python Streamlit app is also included.

### Presentation backup

Download this repository using **Code → Download ZIP**, unzip it, and double-click `index.html`. The browser version also works locally without an internet connection or Python. Keep the whole folder together so the saved data and portraits remain available. GitHub Pages requires internet for the initial page load.

### Run the Python version

Use Python 3.11 or later. From the project folder:

```sh
python -m pip install -r requirements.txt
python -m streamlit run smash_presentation_app.py
```

This loads the two CSVs in `data/` and local portraits. It does not scrape. To use a notebook, install `jupyterlab` and open **`presentation.ipynb`**. Its **Run All** path loads saved data, defines the original comparison and visualization functions, and shows an example duel and roster analysis.

### Project files

| File | Purpose |
| --- | --- |
| `index.html`, `app.js`, `core.js`, `styles.css` | Browser presentation app and the Python-equivalent matchup formula |
| `data.js` | Browser snapshot generated from the saved CSVs |
| `data/character_stats.csv` | Saved offensive and non-attack scores for 89 characters |
| `data/character_defense_scores.csv` | Saved survivability, mobility, defense, utility, and total non-attack scores |
| `data/non_attack_stats.csv` | Supporting saved non-attack statistics |
| `Character_Images/` | 89 original portraits plus Lord Python with a matching dark-gray background |
| `custom_characters.py` | Hardcoded Lord Python stats, Python table loading, and custom-character ordering |
| `smash_presentation_app.py` | Group's generated Streamlit app using local CSVs |
| `presentation.ipynb` | Notebook starting from saved data; safe to Run All |
| `smash_bros_final_project.ipynb` | Full group notebook, including original scraping and scoring work; saved cell outputs cleared |
| `snapshots/` | Existing Excel exports from the group's scoring run |

### Model

For characters A and B:

```text
effective_A = offense_A / non_attack_B
effective_B = offense_B / non_attack_A
advantage_A = effective_A / (effective_A + effective_B) * 100
```

If both effective values are zero, the result is 50/50. Values within 1e-9 of 50% count as a tie. A roster comparison excludes the selected character and counts ties as half a favorable matchup. As in the final notebook, the calculation uses overall `Non_Attack_Score`, which includes survivability, mobility, defense, and utility.

These are model-based matchup advantages, **not validated win probabilities**. The model does not account for player skill, stage, specific interactions, or tournament results.

### Saved data and refreshing

The supplied CSVs, spreadsheets, and portraits were copied from the group's existing project. Their original scrape date was not recorded. Source: [Ultimate Frame Data](https://ultimateframedata.com/). No new scrape was performed for this deployment.

Only refresh when you deliberately want a new snapshot. The full notebook's Sections 1–5 include Selenium scraping and scoring; running them can take a long time and overwrite local exports. Work in a separate copy, install the additional libraries imported by the notebook, and review the new CSVs before replacing the saved presentation data.

After deliberately replacing the CSVs, rebuild and verify the browser data:

```sh
python tools/build_browser_data.py
python tools/verify.py
```

Verification requires pandas and Node.js. It checks all 8,100 ordered pairs (including self comparisons) against the Python functions extracted from the full notebook, each 89-opponent roster summary, score consistency, and portrait availability. GitHub Actions runs these checks on pushes and pull requests. GitHub Pages publishes the root of `main`.

Team: Will Robison, Aaron Libby, Tate Larsen. Educational fan project. Character artwork and game names belong to their respective owners; no affiliation with Nintendo or the source website is implied.

### Lord Python

Lord Python is a custom presentation character, not scraped game data. He is appended last in each dropdown after the alphabetical original roster. His hardcoded stats are 30 average DPS, 2.204 normalized offensive power (using the original saved roster mean DPS), and 1.5 for survivability, mobility, defense, utility, and the overall non-attack score. These values give him a predicted advantage against all 89 original characters. The same matchup formula is used for everyone. The scraped CSVs and their normalization are unchanged.

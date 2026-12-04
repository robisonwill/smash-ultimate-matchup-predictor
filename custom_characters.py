"""Presentation-only characters. The scraped CSV snapshot stays unchanged."""

# 30 DPS / the original saved roster's 13.6117 mean DPS, rounded to four places.
# Every non-attack category is set to 1.5, so their weighted score is also 1.5.
CUSTOM_CHARACTERS = [{
    "Character": "Lord Python",
    "Average DPS": 30.0,
    "Offense_Score": 2.204,
    "Non_Attack_Score": 1.5,
    "Survivability_Score": 1.5,
    "Mobility_Score": 1.5,
    "Defense_Score": 1.5,
    "Utility_Score": 1.5,
    "portrait": "Character_Images/Lord Python.png",
    "Custom_Character": True,
}]


def character_order(name):
    """Keep the original roster alphabetical, with custom characters last."""
    return (name in {row["Character"] for row in CUSTOM_CHARACTERS}, name)


def add_custom_characters(stats_df, defense_df=None):
    """Append hardcoded characters to the Python tables without duplicates."""
    import pandas as pd

    names = {row["Character"] for row in CUSTOM_CHARACTERS}
    stats_columns = ["Character", "Average DPS", "Offense_Score", "Non_Attack_Score"]
    extra_stats = pd.DataFrame([{k: row[k] for k in stats_columns} for row in CUSTOM_CHARACTERS])
    stats_df = pd.concat([stats_df.loc[~stats_df["Character"].isin(names)], extra_stats], ignore_index=True)
    if defense_df is not None:
        category_columns = ["Character", "Survivability_Score", "Mobility_Score", "Defense_Score", "Utility_Score", "Non_Attack_Score"]
        extra_defense = pd.DataFrame([{k: row[k] for k in category_columns} for row in CUSTOM_CHARACTERS])
        defense_df = pd.concat([defense_df.loc[~defense_df["Character"].isin(names)], extra_defense], ignore_index=True)
    return stats_df, defense_df

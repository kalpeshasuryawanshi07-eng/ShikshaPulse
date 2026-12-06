from __future__ import annotations

from pathlib import Path

import pandas as pd

from ml.preprocessing.clean import clean_dataset
from ml.preprocessing.validate import validate_dataset

BASE_DIR = Path(__file__).resolve().parents[1]
INPUT_PATH = BASE_DIR / 'data' / 'processed' / 'merged' / 'all_years_master.csv'
OUTPUT_PATH = BASE_DIR / 'data' / 'processed' / 'final_master_clean.csv'


def main() -> None:
    df = pd.read_csv(INPUT_PATH)
    cleaned = clean_dataset(df)
    summary = validate_dataset(cleaned)

    cleaned.to_csv(OUTPUT_PATH, index=False)

    print('Input shape:', df.shape)
    print('Cleaned shape:', cleaned.shape)
    print('Missing total:', int(cleaned.isna().sum().sum()))
    print('Duplicate school-year rows:', int(cleaned.duplicated(subset=['pseudocode', 'year']).sum()))
    print('Saved to:', OUTPUT_PATH)
    print('Summary keys:', sorted(summary.keys()))


if __name__ == '__main__':
    main()

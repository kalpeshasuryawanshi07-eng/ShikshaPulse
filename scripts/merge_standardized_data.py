from __future__ import annotations

import os
from pathlib import Path

import pandas as pd

RAW_STANDARDIZED_DIR = Path(__file__).resolve().parents[1] / 'data' / 'processed' / 'standardized'
OUTPUT_DIR = Path(__file__).resolve().parents[1] / 'data' / 'processed' / 'merged'


def merge_year_tables(year_dir: Path) -> pd.DataFrame:
    tables = []
    for file_path in sorted(year_dir.glob('*_standardized.csv')):
        df = pd.read_csv(file_path)
        if df.empty:
            continue
        if 'pseudocode' not in df.columns:
            continue
        tables.append(df)

    if not tables:
        return pd.DataFrame()

    merged = tables[0]
    for table in tables[1:]:
        merged = merged.merge(table, on=['pseudocode', 'year'], how='outer')

    return merged


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    all_years = []
    for year_dir in sorted(RAW_STANDARDIZED_DIR.iterdir()):
        if not year_dir.is_dir():
            continue
        merged_year = merge_year_tables(year_dir)
        if merged_year.empty:
            continue

        year_path = OUTPUT_DIR / f'{year_dir.name}_master.csv'
        merged_year.to_csv(year_path, index=False)
        print(f'Saved merged table: {year_path} | rows={len(merged_year)} | cols={len(merged_year.columns)}')
        all_years.append(merged_year)

    if all_years:
        combined = pd.concat(all_years, ignore_index=True)
        combined_path = OUTPUT_DIR / 'all_years_master.csv'
        combined.to_csv(combined_path, index=False)
        print(f'Saved combined master table: {combined_path} | rows={len(combined)} | cols={len(combined.columns)}')

    print(f'\nMerged data saved in: {OUTPUT_DIR}')


if __name__ == '__main__':
    main()

def validate_dataset(df):
    """Return a dataset quality summary for debugging and model readiness checks."""
    return {
        'rows': len(df),
        'columns': list(df.columns),
        'duplicate_rows': int(df.duplicated(subset=['pseudocode', 'year']).sum()),
        'missing_cells': int(df.isna().sum().sum()),
        'missing_by_column': df.isna().sum().sort_values(ascending=False).to_dict(),
        'dtypes': df.dtypes.astype(str).to_dict()
    }

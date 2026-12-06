import pandas as pd


def _combine_duplicate_suffix_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Merge duplicated columns created by merging the same school tables."""
    cleaned = df.copy()
    for col in list(cleaned.columns):
        if col.endswith('_x') and col[:-2] in cleaned.columns:
            base = col[:-2]
            y_col = f'{base}_y'
            if y_col in cleaned.columns:
                cleaned[base] = cleaned[col].combine_first(cleaned[y_col])
                cleaned = cleaned.drop(columns=[col, y_col])
    return cleaned


def clean_dataset(df: pd.DataFrame) -> pd.DataFrame:
    """Clean the merged school-year dataset before modeling."""
    cleaned = df.copy()

    cleaned = cleaned.drop_duplicates(subset=['pseudocode', 'year'], keep='last').reset_index(drop=True)
    cleaned = _combine_duplicate_suffix_columns(cleaned)

    # Standardize identifiers
    cleaned['pseudocode'] = cleaned['pseudocode'].astype(str)
    cleaned['year'] = cleaned['year'].astype(str)

    # Normalize text columns
    for column in ['district', 'block', 'school_category', 'school_type', 'state', 'management']:
        if column in cleaned.columns:
            cleaned[column] = cleaned[column].fillna('Unknown').astype(str)

    numeric_columns = [
        c for c in cleaned.columns
        if c not in {'pseudocode', 'year', 'district', 'block', 'state', 'school_category', 'school_type', 'management'}
    ]

    for column in numeric_columns:
        if column in cleaned.columns:
            cleaned[column] = pd.to_numeric(cleaned[column], errors='coerce')

    # Fill zero-like missing values that are semantically missing, but should be treated as 0.
    zero_candidate_columns = [
        'total_students', 'total_boys', 'total_girls', 'teacher_count', 'male_teachers',
        'female_teachers', 'transgender_teachers', 'regular_teachers', 'contract_teachers',
        'part_time_teachers', 'trained_teachers', 'total_class_rooms',
        'classrooms_in_good_condition', 'classrooms_needs_minor_repair',
        'classrooms_needs_major_repair', 'boundary_wall', 'total_boys_toilet', 'total_girls_toilet',
        'electricity_availability', 'library_availability', 'playground_available'
    ]
    for column in zero_candidate_columns:
        if column in cleaned.columns:
            cleaned[column] = cleaned[column].fillna(0)

    # Fill remaining missing values with medians for numeric columns and defaults for text columns.
    numeric_remaining = cleaned.select_dtypes(include=['number']).columns
    for column in numeric_remaining:
        if column in cleaned.columns:
            cleaned[column] = cleaned[column].fillna(cleaned[column].median())

    return cleaned

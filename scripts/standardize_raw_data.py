from __future__ import annotations

import os
from pathlib import Path

import pandas as pd

RAW_DIR = Path(__file__).resolve().parents[1] / 'data' / 'raw'
OUTPUT_DIR = Path(__file__).resolve().parents[1] / 'data' / 'processed' / 'standardized'


def normalize_year_folder_name(year_dir: str) -> str:
    return year_dir.strip()


def aggregate_enrolment_file(df: pd.DataFrame, year: str) -> pd.DataFrame:
    """Create one row per school from enrolment data with total counts."""
    out = df.copy()
    out['year'] = year
    out['pseudocode'] = out['pseudocode'].astype(str)

    # Total students across all class columns using common school-level pattern
    class_b_cols = [c for c in out.columns if c.endswith('_b') and c not in {'pseudocode', 'item_group', 'item_id'}]
    class_g_cols = [c for c in out.columns if c.endswith('_g') and c not in {'pseudocode', 'item_group', 'item_id'}]
    class_t_cols = [c for c in out.columns if c.endswith('_t') and c not in {'pseudocode', 'item_group', 'item_id'}]

    total_boys = out[class_b_cols].sum(axis=1, skipna=True) if class_b_cols else 0
    total_girls = out[class_g_cols].sum(axis=1, skipna=True) if class_g_cols else 0
    total_students = out[class_t_cols].sum(axis=1, skipna=True) if class_t_cols else total_boys + total_girls

    result = out.groupby('pseudocode', as_index=False).agg(
        year=('year', 'first'),
        total_students=('pseudocode', lambda s: int(total_students.loc[s.index].sum() if hasattr(total_students, 'loc') else 0)),
    )

    # More reliable per-school aggregation from the full frame directly
    school_sum = out.assign(
        total_boys=total_boys,
        total_girls=total_girls,
        total_students=total_students
    ).groupby('pseudocode', as_index=False).agg(
        year=('year', 'first'),
        total_students=('total_students', 'sum'),
        total_boys=('total_boys', 'sum'),
        total_girls=('total_girls', 'sum')
    )
    return school_sum


def standardize_profile_file(df: pd.DataFrame, year: str) -> pd.DataFrame:
    out = df.copy()
    out['year'] = year
    out['pseudocode'] = out['pseudocode'].astype(str)
    selected = {
        'pseudocode': 'pseudocode',
        'state': 'state',
        'district': 'district',
        'block': 'block',
        'school_category': 'school_category',
        'school_type': 'school_type',
        'rural_urban': 'rural_urban',
        'pincode': 'pincode',
        'lowclass': 'lowclass',
        'highclass': 'highclass',
        'managment': 'management',
        'year': 'year'
    }
    return out.loc[:, [c for c in selected if c in out.columns]].rename(columns=selected)


def standardize_teacher_file(df: pd.DataFrame, year: str) -> pd.DataFrame:
    out = df.copy()
    out['year'] = year
    out['pseudocode'] = out['pseudocode'].astype(str)
    output = out[['pseudocode', 'year']].copy()
    rename_map = {
        'total_tch': 'teacher_count',
        'male': 'male_teachers',
        'female': 'female_teachers',
        'transgender': 'transgender_teachers',
        'regular': 'regular_teachers',
        'contract': 'contract_teachers',
        'part_time': 'part_time_teachers',
        'trained_comp': 'trained_teachers'
    }
    for old_col, new_col in rename_map.items():
        if old_col in out.columns:
            output[new_col] = out[old_col]
    return output


def standardize_facility_file(df: pd.DataFrame, year: str) -> pd.DataFrame:
    out = df.copy()
    out['year'] = year
    out['pseudocode'] = out['pseudocode'].astype(str)
    output = out[['pseudocode', 'year']].copy()
    key_columns = {
        'building_status': 'building_status',
        'total_class_rooms': 'total_class_rooms',
        'classrooms_in_good_condition': 'classrooms_in_good_condition',
        'classrooms_needs_minor_repair': 'classrooms_needs_minor_repair',
        'classrooms_needs_major_repair': 'classrooms_needs_major_repair',
        'electricity_availability': 'electricity_availability',
        'library_availability': 'library_availability',
        'playground_available': 'playground_available',
        'boundary_wall': 'boundary_wall',
        'total_boys_toilet': 'total_boys_toilet',
        'total_girls_toilet': 'total_girls_toilet'
    }
    for old_col, new_col in key_columns.items():
        if old_col in out.columns:
            output[new_col] = out[old_col]
    return output


def standardize_safety_file(df: pd.DataFrame, year: str) -> pd.DataFrame:
    out = df.copy()
    out['year'] = year
    out['pseudocode'] = out['pseudocode'].astype(str)
    output = out[['pseudocode', 'year']].copy()
    key_columns = {
        'sdmp_plan_yn': 'sdmp_plan_yn',
        'struct_safaud_yn': 'struct_safaud_yn',
        'nonstr_safaud_yn': 'nonstr_safaud_yn',
        'cctv_cam_yn': 'cctv_cam_yn',
        'fire_ext_yn': 'fire_ext_yn',
        'safe_sec_audit': 'safe_sec_audit',
        'teacher_displaying_photo': 'teacher_displaying_photo',
        'self_cert_obtained_yn': 'self_cert_obtained_yn',
        'sch_youth_club_yn': 'sch_youth_club_yn',
        'sch_eco_club_yn': 'sch_eco_club_yn'
    }
    for old_col, new_col in key_columns.items():
        if old_col in out.columns:
            output[new_col] = out[old_col]
    return output


def standardize_one_file(file_path: Path, year: str) -> pd.DataFrame:
    df = pd.read_csv(file_path)
    filename = file_path.name.lower()

    if 'enrolment' in filename:
        return aggregate_enrolment_file(df, year)
    if 'profile' in filename:
        return standardize_profile_file(df, year)
    if 'teacher' in filename:
        return standardize_teacher_file(df, year)
    if 'facility' in filename:
        return standardize_facility_file(df, year)
    if 'safety' in filename:
        return standardize_safety_file(df, year)
    return df.assign(year=year, pseudocode=df['pseudocode'].astype(str) if 'pseudocode' in df.columns else None)


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    years = sorted([p for p in RAW_DIR.iterdir() if p.is_dir()])

    for year_dir in years:
        year = normalize_year_folder_name(year_dir.name)
        year_output_dir = OUTPUT_DIR / year
        year_output_dir.mkdir(parents=True, exist_ok=True)

        for file_path in sorted(year_dir.glob('*.csv')):
            standardized = standardize_one_file(file_path, year)
            out_name = file_path.name.replace('.csv', '_standardized.csv')
            standardized.to_csv(year_output_dir / out_name, index=False)
            print(f"Saved: {year_output_dir / out_name} | rows={len(standardized)}")

    print(f'\nStandardized data saved in: {OUTPUT_DIR}')


if __name__ == '__main__':
    main()

from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from pathlib import Path
import pandas as pd

router = APIRouter(prefix='/schools', tags=['schools'])

FEATURE_DATASET_PATH = Path(__file__).resolve().parents[3] / 'data' / 'processed' / 'feature_dataset.csv'
MASTER_CLEAN_PATH = Path(__file__).resolve().parents[3] / 'data' / 'processed' / 'final_master_clean.csv'

_df_features = None
_df_master = None


def _load_school_data():
    """Load school data from processed datasets."""
    global _df_features, _df_master
    if _df_features is None and FEATURE_DATASET_PATH.exists():
        _df_features = pd.read_csv(FEATURE_DATASET_PATH)
    if _df_master is None and MASTER_CLEAN_PATH.exists():
        _df_master = pd.read_csv(MASTER_CLEAN_PATH)
    return _df_features, _df_master


@router.get('/')
def list_schools(
    district: Optional[str] = Query(None, description="Filter by district name"),
    risk_level: Optional[str] = Query(
        None,
        regex='^(high|medium|low)$',
        description="Unsupported: proxy labels are not linked to school identifiers"
    ),
    limit: int = Query(default=50, ge=1, le=500, description="Number of schools to return"),
    offset: int = Query(default=0, ge=0, description="Offset for pagination")
):
    """List school-year records with district filtering and pagination."""
    if risk_level:
        raise HTTPException(
            status_code=422,
            detail='Proxy-label filtering is unavailable because model records do not contain school identifiers.'
        )

    _, df_master = _load_school_data()
    
    if df_master is None or df_master.empty:
        return {'schools': [], 'total': 0, 'limit': limit, 'offset': offset}
    
    # Preserve the source's school-year records; they are not deduplicated.
    df_schools = df_master.copy()
    
    # Filter by district if provided
    if district and 'district' in df_schools.columns:
        df_schools = df_schools[df_schools['district'].str.upper() == district.upper()]
    
    total = len(df_schools)
    
    # Apply pagination
    df_schools = df_schools.iloc[offset:offset + limit]
    
    schools = []
    for idx, row in df_schools.iterrows():
        school = {
            'pseudocode': str(row.get('pseudocode', 'Unknown')),
            'district': row.get('district', 'Unknown'),
            'year': row.get('year', 'Unknown'),
            'enrollment': int(row.get('total_students_x', 0)),
            'teachers': int(row.get('teacher_count', 0)),
            'school_type': int(row.get('school_type', 0)),
            'management': int(row.get('management', 0)),
            'rural_urban': int(row.get('rural_urban', 0)),
        }
        schools.append(school)
    
    return {
        'schools': schools,
        'total': total,
        'limit': limit,
        'offset': offset,
        'has_more': offset + limit < total
    }


@router.get('/{school_id}')
def get_school(school_id: str):
    """Get detailed information about a specific school."""
    _, df_master = _load_school_data()
    
    if df_master is None or df_master.empty:
        return {'error': 'No school data available'}
    
    # Find school by pseudocode
    school_data = df_master[df_master['pseudocode'].astype(str) == school_id]
    
    if school_data.empty:
        return {'error': f'School with ID {school_id} not found'}
    
    # Get the most recent year entry
    school_row = school_data.sort_values('year', ascending=False).iloc[0]
    
    # Build detailed school profile
    school_details = {
        'pseudocode': str(school_row.get('pseudocode', 'Unknown')),
        'district': school_row.get('district', 'Unknown'),
        'block': school_row.get('block', 'Unknown'),
        'year': school_row.get('year', 'Unknown'),
        'school_category': int(school_row.get('school_category', 0)),
        'school_type': int(school_row.get('school_type', 0)),
        'management': int(school_row.get('management', 0)),
        'rural_urban': int(school_row.get('rural_urban', 0)),
        'pincode': school_row.get('pincode', 'Unknown'),
        'enrollment': {
            'total': int(school_row.get('total_students_x', 0)),
            'boys': int(school_row.get('total_boys_x', 0)),
            'girls': int(school_row.get('total_girls_x', 0)),
        },
        'teachers': {
            'total': int(school_row.get('teacher_count', 0)),
            'male': int(school_row.get('male_teachers', 0)),
            'female': int(school_row.get('female_teachers', 0)),
            'trained': int(school_row.get('trained_teachers', 0)),
            'regular': int(school_row.get('regular_teachers', 0)),
            'contract': int(school_row.get('contract_teachers', 0)),
        },
        'facilities': {
            'total_classrooms': int(school_row.get('total_class_rooms', 0)),
            'good_condition': int(school_row.get('classrooms_in_good_condition', 0)),
            'minor_repair': int(school_row.get('classrooms_needs_minor_repair', 0)),
            'major_repair': int(school_row.get('classrooms_needs_major_repair', 0)),
            'electricity': bool(school_row.get('electricity_availability', 0)),
            'library': bool(school_row.get('library_availability', 0)),
            'playground': bool(school_row.get('playground_available', 0)),
        },
        'safety': {
            'boundary_wall': bool(school_row.get('boundary_wall', 0)),
            'cctv': bool(school_row.get('cctv_cam_yn', 0)),
            'fire_extinguisher': bool(school_row.get('fire_ext_yn', 0)),
        }
    }
    
    return school_details

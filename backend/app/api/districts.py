from fastapi import APIRouter, Query
from pathlib import Path
import pandas as pd

router = APIRouter(prefix='/districts', tags=['districts'])

FEATURE_DATASET_PATH = Path(__file__).resolve().parents[3] / 'data' / 'processed' / 'feature_dataset.csv'

_df = None


def _load_district_data():
    """Load district data from processed datasets."""
    global _df
    if _df is None and FEATURE_DATASET_PATH.exists():
        _df = pd.read_csv(FEATURE_DATASET_PATH)
    return _df


@router.get('/')
def list_districts():
    """List all districts with summary statistics."""
    df = _load_district_data()
    
    if df is None or df.empty or 'district' not in df.columns:
        return {'districts': [], 'total': 0}
    
    # Group by district and calculate summary stats
    district_groups = df.groupby('district').agg({
        'attrition_flag': ['sum', 'count', 'mean'],
        'total_students_x': 'sum',
        'teacher_count': 'sum',
        'facility_score': 'mean',
        'safety_score': 'mean'
    }).reset_index()
    
    districts = []
    for _, row in district_groups.iterrows():
        district_name = str(row[('district', '')])
        total_schools = int(row[('attrition_flag', 'count')])
        at_risk = int(row[('attrition_flag', 'sum')])
        risk_pct = row[('attrition_flag', 'mean')] * 100
        
        districts.append({
            'name': district_name,
            'total_schools': total_schools,
            'at_risk_schools': at_risk,
            'risk_percentage': round(risk_pct, 1),
            'total_students': int(row[('total_students_x', 'sum')]),
            'total_teachers': int(row[('teacher_count', 'sum')]),
            'avg_facility_score': round(row[('facility_score', 'mean')], 2),
            'avg_safety_score': round(row[('safety_score', 'mean')], 2),
            'risk_level': 'High' if risk_pct >= 70 else 'Medium' if risk_pct >= 40 else 'Low'
        })
    
    # Sort by risk percentage descending
    districts.sort(key=lambda x: x['risk_percentage'], reverse=True)
    
    return {
        'districts': districts,
        'total': len(districts)
    }


@router.get('/{district_name}')
def get_district(district_name: str):
    """Get detailed information about a specific district."""
    df = _load_district_data()
    
    if df is None or df.empty:
        return {'error': 'No district data available'}
    
    # Filter by district
    df_district = df[df['district'].str.upper() == district_name.upper()] if 'district' in df.columns else df
    
    if df_district.empty:
        return {'error': f'District {district_name} not found'}
    
    # Calculate comprehensive district metrics
    total_schools = len(df_district)
    at_risk_schools = int(df_district['attrition_flag'].sum()) if 'attrition_flag' in df_district.columns else 0
    risk_percentage = (at_risk_schools / total_schools * 100) if total_schools > 0 else 0
    enrollment_records = df_district[
        df_district['total_students_x'].gt(0) & df_district['total_students_y'].gt(0)
    ] if {'total_students_x', 'total_students_y'}.issubset(df_district.columns) else df_district
    valid_growth = enrollment_records['enrolment_growth_rate'] if 'enrolment_growth_rate' in enrollment_records.columns else pd.Series(dtype=float)
    
    district_info = {
        'name': district_name.upper(),
        'total_schools': total_schools,
        'at_risk_schools': at_risk_schools,
        'low_risk_schools': total_schools - at_risk_schools,
        'risk_percentage': round(risk_percentage, 1),
        'risk_level': 'High' if risk_percentage >= 70 else 'Medium' if risk_percentage >= 40 else 'Low',
        'enrollment': {
            'total_students': int(df_district['total_students_x'].sum()) if 'total_students_x' in df_district.columns else 0,
            'total_boys': int(df_district['total_boys_x'].sum()) if 'total_boys_x' in df_district.columns else 0,
            'total_girls': int(df_district['total_girls_x'].sum()) if 'total_girls_x' in df_district.columns else 0,
            'avg_per_school': round(df_district['total_students_x'].mean(), 1) if 'total_students_x' in df_district.columns else 0,
            'avg_growth_rate': round(valid_growth.mean() * 100, 2) if not valid_growth.empty else None,
            'records_with_enrollment': int(len(enrollment_records))
        },
        'teachers': {
            'total_teachers': int(df_district['teacher_count'].sum()) if 'teacher_count' in df_district.columns else 0,
            'male_teachers': int(df_district['male_teachers'].sum()) if 'male_teachers' in df_district.columns else 0,
            'female_teachers': int(df_district['female_teachers'].sum()) if 'female_teachers' in df_district.columns else 0,
            'avg_per_school': round(df_district['teacher_count'].mean(), 1) if 'teacher_count' in df_district.columns else 0,
            'total_shortage': int(df_district['teacher_shortage'].sum()) if 'teacher_shortage' in df_district.columns else 0,
            'avg_trained': round(df_district['trained_teachers'].mean(), 1) if 'trained_teachers' in df_district.columns else 0,
            'trained_teachers': int(df_district['trained_teachers'].sum()) if 'trained_teachers' in df_district.columns else 0
        },
        'facilities': {
            'avg_facility_score': round(df_district['facility_score'].mean(), 2) if 'facility_score' in df_district.columns else 0,
            'avg_facility_readiness': round(df_district['facility_readiness'].mean(), 2) if 'facility_readiness' in df_district.columns else 0,
            'avg_safety_score': round(df_district['safety_score'].mean(), 2) if 'safety_score' in df_district.columns else 0,
            'avg_safety_index': round(df_district['safety_index'].mean(), 2) if 'safety_index' in df_district.columns else 0
        },
        'school_types': df_district['school_type'].value_counts().to_dict() if 'school_type' in df_district.columns else {},
        'management_types': df_district['management'].value_counts().to_dict() if 'management' in df_district.columns else {},
        'rural_urban': df_district['rural_urban'].value_counts().to_dict() if 'rural_urban' in df_district.columns else {}
    }
    
    return district_info


@router.get('/{district_name}/schools')
def get_district_schools(
    district_name: str,
    risk_filter: str = Query(None, regex='^(high|low)$', description="Filter by risk level"),
    limit: int = Query(default=50, ge=1, le=500)
):
    """Get list of schools in a specific district."""
    df = _load_district_data()
    
    if df is None or df.empty:
        return {'schools': [], 'total': 0}
    
    # Filter by district
    df_district = df[df['district'].str.upper() == district_name.upper()] if 'district' in df.columns else df
    
    if df_district.empty:
        return {'error': f'District {district_name} not found'}
    
    # Apply risk filter
    if risk_filter and 'attrition_flag' in df_district.columns:
        if risk_filter.lower() == 'high':
            df_district = df_district[df_district['attrition_flag'] == 1]
        elif risk_filter.lower() == 'low':
            df_district = df_district[df_district['attrition_flag'] == 0]
    
    # Limit results
    df_district = df_district.head(limit)
    
    schools = []
    for idx, row in df_district.iterrows():
        schools.append({
            'district': row.get('district', 'Unknown'),
            'block': row.get('block', 'Unknown'),
            'year': row.get('year', 'Unknown'),
            'enrollment': int(row.get('total_students_x', 0)),
            'teachers': int(row.get('teacher_count', 0)),
            'facility_score': round(row.get('facility_readiness', 0), 2),
            'safety_score': round(row.get('safety_index', 0), 2),
            'attrition_flag': int(row.get('attrition_flag', 0)),
            'risk_level': 'High' if row.get('attrition_flag', 0) == 1 else 'Low'
        })
    
    return {
        'district': district_name.upper(),
        'schools': schools,
        'total': len(schools),
        'filter': risk_filter
    }

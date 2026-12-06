import pickle
from pathlib import Path
import pandas as pd
import numpy as np

FEATURE_DATASET_PATH = Path(__file__).resolve().parents[3] / 'data' / 'processed' / 'feature_dataset.csv'
MODEL_PATH = Path(__file__).resolve().parents[3] / 'models' / 'attrition' / 'random_forest_attrition.pkl'

_df = None
_model = None


def _load_data():
    global _df, _model
    if _df is None:
        if FEATURE_DATASET_PATH.exists():
            _df = pd.read_csv(FEATURE_DATASET_PATH)
        else:
            _df = pd.DataFrame()
    
    if _model is None:
        if MODEL_PATH.exists():
            with MODEL_PATH.open('rb') as f:
                _model = pickle.load(f)
    
    return _df, _model


def get_dashboard_metrics():
    """Get summary metrics calculated from the processed dataset."""
    df, model = _load_data()
    
    if df.empty:
        return {
            'total_schools': 0,
            'attrition_risk': 0.0,
            'quality_index': 0.0,
            'critical_districts': 0,
            'districts': []
        }
    
    # This legacy metric is a row count, not a count of unique schools.
    total_schools = df['district'].count() if 'district' in df.columns else len(df)
    
    # Calculate attrition risk percentage (schools with attrition_flag=1)
    if 'attrition_flag' in df.columns:
        attrition_risk = (df['attrition_flag'].sum() / len(df) * 100) if len(df) > 0 else 0.0
    else:
        attrition_risk = 0.0
    
    # Calculate quality index based on facility and safety scores
    if 'facility_readiness' in df.columns and 'safety_index' in df.columns:
        quality_index = (
            df['facility_readiness'].mean() * 10 + 
            df['safety_index'].mean() * 10
        ) / 2
    else:
        quality_index = 0.0
    
    # District-level analytics
    districts_data = []
    if 'district' in df.columns and 'attrition_flag' in df.columns:
        district_groups = df.groupby('district').agg({
            'attrition_flag': ['sum', 'count', 'mean']
        }).reset_index()
        
        for _, row in district_groups.iterrows():
            district_name = str(row[('district', '')])
            risk_pct = row[('attrition_flag', 'mean')] * 100
            
            if risk_pct >= 70:
                level = 'High'
            elif risk_pct >= 40:
                level = 'Medium'
            else:
                level = 'Low'
            
            districts_data.append({
                'name': district_name,
                'risk': round(risk_pct, 1),
                'level': level,
                'total_schools': int(row[('attrition_flag', 'count')]),
                'at_risk_schools': int(row[('attrition_flag', 'sum')])
            })
    
    # Sort by risk descending
    districts_data.sort(key=lambda x: x['risk'], reverse=True)
    
    # Count critical districts (risk >= 70%)
    critical_districts = sum(1 for d in districts_data if d['risk'] >= 70)
    proxy_positive_records = int(df['attrition_flag'].sum()) if 'attrition_flag' in df.columns else 0
    year_coverage = []
    if 'year' in df.columns:
        for year, year_df in df.groupby('year', dropna=False):
            complete_enrollment = 0
            if {'total_students_x', 'total_students_y'}.issubset(year_df.columns):
                complete_enrollment = int(
                    (year_df['total_students_x'].gt(0) & year_df['total_students_y'].gt(0)).sum()
                )
            year_coverage.append({
                'year': str(year),
                'records': int(len(year_df)),
                'records_with_enrollment': complete_enrollment
            })
        year_coverage.sort(key=lambda item: item['year'])
    
    return {
        'total_schools': int(total_schools),
        'total_records': int(len(df)),
        'attrition_risk': round(attrition_risk, 1),
        'proxy_positive_records': proxy_positive_records,
        'proxy_negative_records': int(len(df) - proxy_positive_records),
        'quality_index': round(quality_index, 1),
        'critical_districts': critical_districts,
        'districts': districts_data,
        'year_coverage': year_coverage
    }


def get_district_analytics(district_name: str = None):
    """Get detailed analytics for a specific district or all districts."""
    df, model = _load_data()
    
    if df.empty:
        return {'error': 'No data available'}
    
    if district_name:
        df_filtered = df[df['district'].str.upper() == district_name.upper()] if 'district' in df.columns else df
    else:
        df_filtered = df
    
    if df_filtered.empty:
        return {'error': f'No data found for district: {district_name}'}
    
    # Calculate key metrics
    analytics = {
        'district': district_name or 'All',
        'total_schools': len(df_filtered),
        'at_risk_schools': int(df_filtered['attrition_flag'].sum()) if 'attrition_flag' in df_filtered.columns else 0,
        'avg_enrollment': round(df_filtered['total_students_x'].mean(), 1) if 'total_students_x' in df_filtered.columns else 0,
        'avg_teacher_count': round(df_filtered['teacher_count'].mean(), 1) if 'teacher_count' in df_filtered.columns else 0,
        'avg_facility_score': round(df_filtered['facility_readiness'].mean(), 2) if 'facility_readiness' in df_filtered.columns else 0,
        'avg_safety_score': round(df_filtered['safety_index'].mean(), 2) if 'safety_index' in df_filtered.columns else 0,
        'enrollment_trend': round(df_filtered['enrolment_growth_rate'].mean() * 100, 2) if 'enrolment_growth_rate' in df_filtered.columns else 0
    }
    
    return analytics


def get_school_rankings(top_n: int = 10, by: str = 'risk'):
    """Get top N schools ranked by risk, quality, or other metrics."""
    df, model = _load_data()
    
    if df.empty:
        return []
    
    # Calculate composite risk score
    if by == 'risk' and 'attrition_flag' in df.columns:
        df_sorted = df.sort_values('attrition_flag', ascending=False).head(top_n)
    elif by == 'quality' and 'facility_readiness' in df.columns:
        df_sorted = df.sort_values('facility_readiness', ascending=False).head(top_n)
    elif by == 'enrollment' and 'total_students_x' in df.columns:
        df_sorted = df.sort_values('total_students_x', ascending=False).head(top_n)
    else:
        df_sorted = df.head(top_n)
    
    rankings = []
    for idx, row in df_sorted.iterrows():
        rankings.append({
            'rank': len(rankings) + 1,
            'district': row.get('district', 'Unknown'),
            'enrollment': int(row.get('total_students_x', 0)),
            'teachers': int(row.get('teacher_count', 0)),
            'facility_score': round(row.get('facility_readiness', 0), 2),
            'attrition_flag': int(row.get('attrition_flag', 0))
        })
    
    return rankings

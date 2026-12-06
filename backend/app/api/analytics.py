from typing import Optional
from fastapi import APIRouter, Query

from ..services.analytics_service import (
    get_dashboard_metrics,
    get_district_analytics,
    get_school_rankings
)

router = APIRouter(prefix='/analytics', tags=['analytics'])


@router.get('/summary')
def get_summary():
    """Get overall dashboard summary with key metrics."""
    return get_dashboard_metrics()


@router.get('/districts/{district_name}')
def get_district_details(district_name: str):
    """Get detailed analytics for a specific district."""
    return get_district_analytics(district_name)


@router.get('/districts')
def get_all_districts():
    """Get analytics for all districts."""
    metrics = get_dashboard_metrics()
    return {
        'districts': metrics.get('districts', []),
        'total_districts': len(metrics.get('districts', [])),
        'critical_districts': metrics.get('critical_districts', 0)
    }


@router.get('/rankings')
def get_rankings(
    top_n: int = Query(default=10, ge=1, le=100, description="Number of schools to return"),
    by: str = Query(default='risk', regex='^(risk|quality|enrollment)$', description="Ranking criteria")
):
    """Get top N schools ranked by specified criteria."""
    return {
        'rankings': get_school_rankings(top_n=top_n, by=by),
        'criteria': by,
        'count': top_n
    }


@router.get('/trends')
def get_trends():
    """Get enrollment and attrition trends over time."""
    metrics = get_dashboard_metrics()
    
    # This can be enhanced with time-series data when available
    return {
        'current_attrition_rate': metrics.get('attrition_risk', 0),
        'quality_index': metrics.get('quality_index', 0),
        'total_schools': metrics.get('total_schools', 0),
        'message': 'Trend analysis over time requires multi-year comparison'
    }


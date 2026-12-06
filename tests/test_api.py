from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.api import predictions as predictions_api
from backend.app.api import districts as districts_api
from backend.app.api import schools as schools_api

client = TestClient(app)


def test_root_endpoint():
    response = client.get('/')
    assert response.status_code == 200
    assert 'message' in response.json()


def test_health_endpoint():
    response = client.get('/health')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'


def test_prediction_probability_is_proxy_positive_probability(monkeypatch):
    class FixedProbabilityModel:
        def predict(self, features):
            return [0]

        def predict_proba(self, features):
            return [[0.8, 0.2]]

    monkeypatch.setattr(predictions_api, '_model', FixedProbabilityModel())
    response = client.post('/predictions/attrition', json={
        'school_category': 3, 'school_type': 3, 'rural_urban': 2,
        'lowclass': 1, 'highclass': 12, 'management': 5,
        'teacher_count': 16, 'male_teachers': 0, 'female_teachers': 16,
        'transgender_teachers': 0, 'regular_teachers': 16,
        'contract_teachers': 0, 'part_time_teachers': 0, 'trained_teachers': 13,
        'total_students_x': 169, 'total_boys_x': 106, 'total_girls_x': 63,
        'total_students_y': 164, 'total_boys_y': 103, 'total_girls_y': 61,
        'enrolment_change': -5, 'enrolment_growth_rate': -0.0296,
        'teacher_shortage': 0, 'teacher_gap_rate': 0,
        'facility_score': 148.89, 'facility_readiness': 14.89,
        'safety_score': 12, 'safety_index': 1.2
    })

    assert response.status_code == 200
    assert response.json()['risk_level'] == 'Low Risk'
    assert response.json()['probability'] == 0.2


def test_district_scores_use_raw_facility_and_safety_features(monkeypatch):
    import pandas as pd

    monkeypatch.setattr(districts_api, '_df', pd.DataFrame({
        'district': ['NASHIK', 'NASHIK'],
        'attrition_flag': [1, 0],
        'total_students_x': [100, 200],
        'teacher_count': [5, 7],
        'facility_score': [100, 200],
        'safety_score': [10, 20],
    }))

    response = client.get('/districts/')

    assert response.status_code == 200
    district = response.json()['districts'][0]
    assert district['avg_facility_score'] == 150
    assert district['avg_safety_score'] == 15


def test_school_details_do_not_assign_district_proxy_label_to_school(monkeypatch):
    import pandas as pd

    monkeypatch.setattr(schools_api, '_load_school_data', lambda: (
        pd.DataFrame({'district': ['NASHIK'], 'attrition_flag': [1]}),
        pd.DataFrame({'pseudocode': ['1001'], 'district': ['NASHIK'], 'year': ['2024-25']})
    ))

    response = client.get('/schools/1001')

    assert response.status_code == 200
    assert 'risk_assessment' not in response.json()


def test_school_list_rejects_unlinked_proxy_label_filter():
    response = client.get('/schools/?risk_level=high')

    assert response.status_code == 422
    assert 'do not contain school identifiers' in response.json()['detail']

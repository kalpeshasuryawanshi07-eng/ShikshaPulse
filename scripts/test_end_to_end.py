"""
End-to-End Pipeline Test

Tests the complete data flow from raw data to model predictions and API responses:
1. Data loading and validation
2. Feature engineering
3. Model prediction
4. API endpoints
5. Data quality checks
"""

from __future__ import annotations

import sys
from pathlib import Path
import json
import time

import pandas as pd
import numpy as np
import pickle

# Add parent to path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ml.quality.data_validator import DataValidator

BASE_DIR = Path(__file__).resolve().parents[1]

# Paths
FEATURE_DATASET = BASE_DIR / 'data' / 'processed' / 'feature_dataset.csv'
MODEL_PATH = BASE_DIR / 'models' / 'attrition' / 'random_forest_attrition.pkl'
REPORT_DIR = BASE_DIR / 'models' / 'attrition' / 'reports'

# Test results
test_results = {
    'timestamp': time.strftime('%Y-%m-%d %H:%M:%S'),
    'tests_passed': 0,
    'tests_failed': 0,
    'details': []
}


def print_header(text: str):
    """Print formatted header."""
    print('\n' + '=' * 80)
    print(text)
    print('=' * 80)


def print_test(name: str, status: bool, message: str = ''):
    """Print test result."""
    status_icon = '✅' if status else '❌'
    print(f'{status_icon} {name}')
    if message:
        print(f'   {message}')
    
    test_results['details'].append({
        'test': name,
        'passed': status,
        'message': message
    })
    
    if status:
        test_results['tests_passed'] += 1
    else:
        test_results['tests_failed'] += 1


def test_data_loading():
    """Test 1: Data Loading"""
    print_header('TEST 1: DATA LOADING')
    
    try:
        df = pd.read_csv(FEATURE_DATASET)
        print_test(
            'Load feature dataset',
            True,
            f'Loaded {len(df):,} rows, {len(df.columns)} columns'
        )
        return df
    except Exception as e:
        print_test('Load feature dataset', False, str(e))
        return None


def test_data_validation(df: pd.DataFrame):
    """Test 2: Data Validation"""
    print_header('TEST 2: DATA VALIDATION')
    
    if df is None:
        print_test('Skip - no data loaded', False)
        return False
    
    try:
        validator = DataValidator()
        report = validator.validate(df)
        
        # Check schema
        print_test(
            'Schema validation',
            report['schema']['has_required_columns'],
            f"{len(report['schema']['missing_columns'])} missing columns"
        )
        
        # Check data types
        print_test(
            'Data type validation',
            report['data_types']['all_numeric'],
            f"{len(report['data_types']['non_numeric_columns'])} non-numeric columns"
        )
        
        # Overall quality score
        quality_score = report['summary']['quality_score']
        print_test(
            'Data quality score',
            quality_score >= 80,
            f'Score: {quality_score}/100'
        )
        
        return report['summary']['is_valid']
    except Exception as e:
        print_test('Data validation', False, str(e))
        return False


def test_model_loading():
    """Test 3: Model Loading"""
    print_header('TEST 3: MODEL LOADING')
    
    try:
        if not MODEL_PATH.exists():
            print_test('Model file exists', False, f'Not found: {MODEL_PATH}')
            return None
        
        print_test('Model file exists', True, str(MODEL_PATH))
        
        with MODEL_PATH.open('rb') as f:
            model = pickle.load(f)
        
        print_test('Model loaded successfully', True, f'Type: {type(model).__name__}')
        
        # Check if model has required methods
        has_predict = hasattr(model, 'predict')
        has_predict_proba = hasattr(model, 'predict_proba')
        
        print_test('Model has predict method', has_predict)
        print_test('Model has predict_proba method', has_predict_proba)
        
        return model if (has_predict and has_predict_proba) else None
    except Exception as e:
        print_test('Model loading', False, str(e))
        return None


def test_model_prediction(model, df: pd.DataFrame):
    """Test 4: Model Prediction"""
    print_header('TEST 4: MODEL PREDICTION')
    
    if model is None or df is None:
        print_test('Skip - prerequisites not met', False)
        return False
    
    try:
        # Select feature columns
        feature_columns = [
            'school_category', 'school_type', 'rural_urban', 'lowclass', 'highclass', 'management',
            'teacher_count', 'male_teachers', 'female_teachers', 'transgender_teachers',
            'regular_teachers', 'contract_teachers', 'part_time_teachers', 'trained_teachers',
            'total_students_x', 'total_boys_x', 'total_girls_x', 'total_students_y', 
            'total_boys_y', 'total_girls_y', 'enrolment_change', 'enrolment_growth_rate',
            'teacher_shortage', 'teacher_gap_rate', 'facility_score', 'facility_readiness',
            'safety_score', 'safety_index'
        ]
        
        # Test on a sample
        X_sample = df[feature_columns].head(10)
        
        # Make predictions
        predictions = model.predict(X_sample)
        probabilities = model.predict_proba(X_sample)
        
        print_test(
            'Predict on sample data',
            len(predictions) == 10,
            f'Generated {len(predictions)} predictions'
        )
        
        print_test(
            'Predict probabilities',
            probabilities.shape == (10, 2),
            f'Shape: {probabilities.shape}'
        )
        
        # Check prediction distribution
        high_risk = np.sum(predictions == 1)
        low_risk = np.sum(predictions == 0)
        
        print_test(
            'Prediction distribution',
            True,
            f'High risk: {high_risk}, Low risk: {low_risk}'
        )
        
        return True
    except Exception as e:
        print_test('Model prediction', False, str(e))
        return False


def test_model_artifacts():
    """Test 5: Model Artifacts"""
    print_header('TEST 5: MODEL ARTIFACTS & REPORTS')
    
    # Check for evaluation reports
    artifacts = {
        'confusion_matrix': REPORT_DIR / 'confusion_matrix.png',
        'feature_importance': REPORT_DIR / 'feature_importance.png',
        'roc_curve': REPORT_DIR / 'roc_curve.png',
        'evaluation_report': REPORT_DIR / 'evaluation_report.txt',
        'metrics_json': REPORT_DIR / 'metrics.json',
        'feature_importance_csv': REPORT_DIR / 'feature_importance.csv'
    }
    
    all_exist = True
    for name, path in artifacts.items():
        exists = path.exists()
        print_test(f'{name} exists', exists, str(path) if exists else 'Not found')
        if not exists:
            all_exist = False
    
    return all_exist


def test_api_health():
    """Test 6: API Health Check"""
    print_header('TEST 6: API HEALTH CHECK')
    
    try:
        import requests
        
        # Test if API is running
        response = requests.get('http://localhost:8000/health', timeout=5)
        
        print_test(
            'API server is running',
            response.status_code == 200,
            f'Status: {response.status_code}'
        )
        
        if response.status_code == 200:
            data = response.json()
            print_test('Health check response', data.get('status') == 'ok')
        
        return response.status_code == 200
    except ModuleNotFoundError:
        print_test('API server is running', False, 'requests module not installed')
        return False
    except Exception as e:
        print_test('API health check', False, str(e))
        return False


def test_api_endpoints():
    """Test 7: API Endpoints"""
    print_header('TEST 7: API ENDPOINTS')
    
    try:
        import requests
        
        base_url = 'http://localhost:8000'
        
        # Test analytics summary
        response = requests.get(f'{base_url}/analytics/summary', timeout=10)
        print_test(
            'GET /analytics/summary',
            response.status_code == 200,
            f'Status: {response.status_code}'
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"   Total schools: {data.get('total_schools', 'N/A')}")
            print(f"   Attrition risk: {data.get('attrition_risk', 'N/A')}%")
        
        # Test districts endpoint
        response = requests.get(f'{base_url}/districts', timeout=10)
        print_test(
            'GET /districts',
            response.status_code == 200,
            f'Status: {response.status_code}'
        )
        
        # Test schools endpoint
        response = requests.get(f'{base_url}/schools?limit=5', timeout=10)
        print_test(
            'GET /schools',
            response.status_code == 200,
            f'Status: {response.status_code}'
        )
        
        # Test prediction endpoint
        test_data = {
            'school_category': 1, 'school_type': 3, 'rural_urban': 2,
            'lowclass': 1, 'highclass': 4, 'management': 3,
            'teacher_count': 4, 'male_teachers': 3, 'female_teachers': 1,
            'transgender_teachers': 0, 'regular_teachers': 4, 'contract_teachers': 0,
            'part_time_teachers': 0, 'trained_teachers': 4,
            'total_students_x': 159, 'total_boys_x': 79, 'total_girls_x': 80,
            'total_students_y': 144, 'total_boys_y': 71, 'total_girls_y': 73,
            'enrolment_change': -15, 'enrolment_growth_rate': -0.094,
            'teacher_shortage': 0, 'teacher_gap_rate': 0,
            'facility_score': 22.22, 'facility_readiness': 2.22,
            'safety_score': 12, 'safety_index': 1.2
        }
        
        response = requests.post(
            f'{base_url}/predictions/attrition',
            json=test_data,
            timeout=10
        )
        print_test(
            'POST /predictions/attrition',
            response.status_code == 200,
            f'Status: {response.status_code}'
        )
        
        if response.status_code == 200:
            pred = response.json()
            print(f"   Prediction: {pred.get('attrition_prediction', 'N/A')}")
            print(f"   Risk level: {pred.get('risk_level', 'N/A')}")
            print(f"   Confidence: {pred.get('confidence', 'N/A')}")
        
        # Test validation endpoint
        response = requests.post(
            f'{base_url}/predictions/validate',
            json=test_data,
            timeout=10
        )
        print_test(
            'POST /predictions/validate',
            response.status_code == 200,
            f'Status: {response.status_code}'
        )
        
        return True
    except ModuleNotFoundError:
        print_test('API endpoints', False, 'requests module not installed')
        return False
    except Exception as e:
        print_test('API endpoints', False, str(e))
        return False


def generate_summary_report():
    """Generate final summary report"""
    print_header('END-TO-END TEST SUMMARY')
    
    total_tests = test_results['tests_passed'] + test_results['tests_failed']
    success_rate = (test_results['tests_passed'] / total_tests * 100) if total_tests > 0 else 0
    
    print(f'\nTimestamp: {test_results["timestamp"]}')
    print(f'Total Tests: {total_tests}')
    print(f'✅ Passed: {test_results["tests_passed"]}')
    print(f'❌ Failed: {test_results["tests_failed"]}')
    print(f'Success Rate: {success_rate:.1f}%')
    
    # Save detailed report
    report_path = BASE_DIR / 'test_results_end_to_end.json'
    with open(report_path, 'w') as f:
        json.dump(test_results, f, indent=2)
    
    print(f'\n💾 Detailed report saved to: {report_path}')
    
    if test_results['tests_failed'] == 0:
        print('\n🎉 All tests passed! End-to-end pipeline is working correctly.')
        return 0
    else:
        print(f'\n⚠️  {test_results["tests_failed"]} test(s) failed. Please review the results above.')
        return 1


def main():
    """Run all end-to-end tests"""
    print_header('SHIKSHAPULSE END-TO-END PIPELINE TEST')
    print(f'Started at: {test_results["timestamp"]}')
    
    # Run tests
    df = test_data_loading()
    test_data_validation(df)
    model = test_model_loading()
    test_model_prediction(model, df)
    test_model_artifacts()
    api_running = test_api_health()
    
    if api_running:
        test_api_endpoints()
    else:
        print('\n⚠️  Skipping API endpoint tests - server not running')
        print('   Start the server with: uvicorn app.main:app --reload')
    
    # Generate summary
    exit_code = generate_summary_report()
    
    print('\n' + '=' * 80)
    return exit_code


if __name__ == '__main__':
    try:
        exit_code = main()
        sys.exit(exit_code)
    except KeyboardInterrupt:
        print('\n\n⚠️  Test interrupted by user')
        sys.exit(1)
    except Exception as e:
        print(f'\n\n💥 Unexpected error: {e}')
        import traceback
        traceback.print_exc()
        sys.exit(1)

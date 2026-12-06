"""
Comprehensive integration test for ShikshaPulse frontend-backend connection.
This verifies the full prediction pipeline works end-to-end.
"""

import subprocess
import time
import sys
from pathlib import Path

def print_section(title):
    print("\n" + "="*80)
    print(f"  {title}")
    print("="*80 + "\n")

def check_dependencies():
    """Verify all required dependencies are installed."""
    print_section("DEPENDENCY CHECK")
    
    # Check Python packages
    required_packages = ['fastapi', 'uvicorn', 'sklearn', 'pandas', 'numpy']
    missing = []
    
    for package in required_packages:
        try:
            __import__(package)
            print(f"✓ {package} installed")
        except ImportError:
            missing.append(package)
            print(f"✗ {package} MISSING")
    
    if missing:
        print(f"\n⚠ Missing packages: {', '.join(missing)}")
        print("Run: pip install -r backend/requirements.txt")
        return False
    
    print("\n✓ All Python dependencies installed")
    return True

def verify_files():
    """Verify all required files exist."""
    print_section("FILE STRUCTURE VERIFICATION")
    
    required_files = [
        'backend/app/main.py',
        'backend/app/api/predictions.py',
        'frontend/src/services/api.js',
        'frontend/src/pages/Attrition.jsx',
        'frontend/src/components/PredictionForm.jsx',
        'frontend/src/components/PredictionResult.jsx',
        'models/attrition/random_forest_attrition.pkl',
        'data/processed/feature_dataset.csv',
    ]
    
    # Use current working directory which should be the ShikshaPulse root
    base_dir = Path.cwd()
    all_exist = True
    
    for file_path in required_files:
        full_path = base_dir / file_path
        exists = full_path.exists()
        status = "✓" if exists else "✗"
        print(f"{status} {file_path}")
        if not exists:
            all_exist = False
    
    if all_exist:
        print("\n✓ All required files present")
    else:
        print("\n✗ Some files are missing!")
    
    return all_exist

def check_api_endpoint():
    """Check if API endpoint is accessible."""
    print_section("API ENDPOINT CHECK")
    
    import requests
    
    try:
        response = requests.get('http://127.0.0.1:8000/health', timeout=2)
        if response.status_code == 200:
            print("✓ API is running at http://127.0.0.1:8000")
            print(f"  Response: {response.json()}")
            return True
        else:
            print(f"✗ API returned status {response.status_code}")
            return False
    except requests.ConnectionError:
        print("✗ Cannot connect to API at http://127.0.0.1:8000")
        print("  Make sure backend server is running:")
        print("  cd ShikshaPulse && python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000")
        return False
    except Exception as e:
        print(f"✗ Error checking API: {e}")
        return False

def test_prediction():
    """Test the prediction API with sample data."""
    print_section("PREDICTION ENDPOINT TEST")
    
    import requests
    import json
    
    test_data = {
        'school_category': 1.0,
        'school_type': 1.0,
        'rural_urban': 0.0,
        'lowclass': 1.0,
        'highclass': 10.0,
        'management': 1.0,
        'teacher_count': 25.0,
        'male_teachers': 15.0,
        'female_teachers': 10.0,
        'transgender_teachers': 0.0,
        'regular_teachers': 20.0,
        'contract_teachers': 5.0,
        'part_time_teachers': 0.0,
        'trained_teachers': 20.0,
        'total_students_x': 500.0,
        'total_boys_x': 280.0,
        'total_girls_x': 220.0,
        'total_students_y': 520.0,
        'total_boys_y': 290.0,
        'total_girls_y': 230.0,
        'enrolment_change': 20.0,
        'enrolment_growth_rate': 0.04,
        'teacher_shortage': 0.0,
        'teacher_gap_rate': 0.0,
        'facility_score': 0.8,
        'facility_readiness': 0.85,
        'safety_score': 0.9,
        'safety_index': 0.88,
    }
    
    try:
        print("Sending prediction request...")
        response = requests.post(
            'http://127.0.0.1:8000/predictions/attrition',
            json=test_data,
            timeout=5
        )
        
        if response.status_code == 200:
            result = response.json()
            print("✓ Prediction successful!")
            print(f"\nResult:")
            print(json.dumps(result, indent=2))
            return True
        else:
            print(f"✗ API returned status {response.status_code}")
            print(f"  Response: {response.text}")
            return False
    except requests.ConnectionError:
        print("✗ Cannot connect to API")
        return False
    except Exception as e:
        print(f"✗ Error during prediction: {e}")
        return False

def generate_report():
    """Generate a comprehensive integration report."""
    print_section("INTEGRATION REPORT")
    
    checks = {
        'Dependencies': check_dependencies(),
        'File Structure': verify_files(),
        'API Running': check_api_endpoint(),
        'Prediction Endpoint': test_prediction(),
    }
    
    print_section("SUMMARY")
    
    passed = sum(1 for v in checks.values() if v)
    total = len(checks)
    
    for check, result in checks.items():
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{status} - {check}")
    
    print(f"\nOverall: {passed}/{total} checks passed")
    
    if passed == total:
        print("\n✓ INTEGRATION READY: Frontend and backend are properly integrated!")
        print("\nTo run the full application:")
        print("  1. Backend:  python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000")
        print("  2. Frontend: cd frontend && npm run dev")
        print("  3. Navigate to: http://localhost:5173/attrition")
    else:
        print("\n✗ Some checks failed. See above for details.")
    
    return passed == total

if __name__ == '__main__':
    success = generate_report()
    sys.exit(0 if success else 1)

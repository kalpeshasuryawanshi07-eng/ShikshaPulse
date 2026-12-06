import sys
import json
import time
import subprocess
from pathlib import Path

import requests

if __name__ == '__main__':
    # Start the API server
    server_process = subprocess.Popen(
        [sys.executable, '-m', 'uvicorn', 'backend.app.main:app', '--host', '127.0.0.1', '--port', '8000'],
        cwd=str(Path(__file__).resolve().parent.parent)
    )
    
    # Wait for server to start
    time.sleep(3)
    
    try:
        # Test the prediction endpoint with sample school data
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
            'safety_index': 0.88
        }
        
        response = requests.post('http://127.0.0.1:8000/predictions/attrition', json=test_data)
        
        print('\n' + '='*80)
        print('API TEST RESULT')
        print('='*80)
        print(f'Status Code: {response.status_code}')
        print(f'Response:\n{json.dumps(response.json(), indent=2)}')
        print('='*80 + '\n')
        
    finally:
        server_process.terminate()
        server_process.wait()

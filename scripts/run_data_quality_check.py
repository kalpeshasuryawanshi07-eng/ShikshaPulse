"""
Run comprehensive data quality checks on the feature dataset.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pandas as pd

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ml.quality.data_validator import DataValidator

BASE_DIR = Path(__file__).resolve().parents[1]
FEATURE_DATASET = BASE_DIR / 'data' / 'processed' / 'feature_dataset.csv'
REPORT_DIR = BASE_DIR / 'models' / 'quality'

REPORT_DIR.mkdir(parents=True, exist_ok=True)


def print_section(title: str):
    """Print formatted section header."""
    print('\n' + '=' * 80)
    print(title)
    print('=' * 80)


def print_subsection(title: str):
    """Print formatted subsection header."""
    print(f'\n{title}')
    print('-' * 80)


def main():
    print_section('SHIKSHAPULSE DATA QUALITY CHECK')
    
    # Load feature dataset
    print(f'\n📂 Loading dataset from: {FEATURE_DATASET}')
    df = pd.read_csv(FEATURE_DATASET)
    print(f'✓ Loaded {len(df):,} rows and {len(df.columns)} columns')
    
    # Initialize validator
    validator = DataValidator()
    
    # Run validation
    print('\n🔍 Running comprehensive validation checks...')
    report = validator.validate(df)
    
    # Print results
    print_section('VALIDATION RESULTS')
    
    # Schema validation
    print_subsection('1. Schema Validation')
    schema = report['schema']
    print(f'Required columns present: {"✓ Yes" if schema["has_required_columns"] else "✗ No"}')
    print(f'Total columns: {schema["column_count"]}')
    if schema['missing_columns']:
        print(f'Missing columns: {", ".join(schema["missing_columns"])}')
    
    # Data types
    print_subsection('2. Data Type Validation')
    types = report['data_types']
    print(f'All numeric: {"✓ Yes" if types["all_numeric"] else "✗ No"}')
    if types['non_numeric_columns']:
        print(f'Non-numeric columns: {", ".join(types["non_numeric_columns"])}')
    
    # Range validation
    print_subsection('3. Range Validation')
    ranges = report['ranges']
    print(f'All values in range: {"✓ Yes" if ranges["all_in_range"] else "⚠ No"}')
    if ranges['out_of_range']:
        print(f'Columns with out-of-range values: {len(ranges["out_of_range"])}')
        for col, info in list(ranges['out_of_range'].items())[:5]:
            print(f'  • {col}: {info["count"]} values outside {info["expected_range"]}')
    
    # Consistency checks
    print_subsection('4. Consistency Validation')
    consistency = report['consistency']
    print(f'All checks passed: {"✓ Yes" if consistency["is_consistent"] else "⚠ No"}')
    if consistency['inconsistencies']:
        print(f'Inconsistencies found: {len(consistency["inconsistencies"])}')
        for issue in consistency['inconsistencies']:
            print(f'  • {issue["description"]}: {issue["count"]} rows')
    
    # Missing values
    print_subsection('5. Missing Values')
    missing = report['missing_values']
    print(f'Has missing values: {"⚠ Yes" if missing["has_missing"] else "✓ No"}')
    if missing['has_missing']:
        print(f'Total missing cells: {missing["total_missing"]:,}')
        print(f'Columns with missing values: {len(missing["missing_by_column"])}')
        # Show top 5 columns with most missing values
        sorted_missing = sorted(missing['missing_by_column'].items(), 
                               key=lambda x: x[1], reverse=True)
        for col, count in sorted_missing[:5]:
            pct = (count / len(df)) * 100
            print(f'  • {col}: {count:,} ({pct:.2f}%)')
    
    # Anomalies
    print_subsection('6. Anomaly Detection')
    anomalies = report['anomalies']
    print(f'Anomalies detected: {"⚠ Yes" if anomalies["has_anomalies"] else "✓ No"}')
    if anomalies['has_anomalies']:
        print(f'Columns with anomalies: {len(anomalies["anomalies_by_column"])}')
        # Show top 5 columns with most anomalies
        sorted_anomalies = sorted(anomalies['anomalies_by_column'].items(),
                                 key=lambda x: x[1]['count'], reverse=True)
        for col, info in sorted_anomalies[:5]:
            print(f'  • {col}: {info["count"]} anomalies ({info["percentage"]}%)')
    
    # Summary
    print_section('SUMMARY')
    summary = report['summary']
    print(f'\nData Quality Score: {summary["quality_score"]}/100')
    print(f'Validation Status: {"✓ PASSED" if summary["is_valid"] else "✗ FAILED"}')
    print(f'Total Errors: {len(summary["errors"])}')
    print(f'Total Warnings: {len(summary["warnings"])}')
    
    if summary['errors']:
        print('\n🚨 Errors:')
        for error in summary['errors']:
            print(f'  • {error}')
    
    if summary['warnings']:
        print('\n⚠️  Warnings:')
        for warning in summary['warnings'][:10]:  # Show first 10
            print(f'  • {warning}')
        if len(summary['warnings']) > 10:
            print(f'  ... and {len(summary["warnings"]) - 10} more warnings')
    
    # Save report
    report_path = REPORT_DIR / 'data_quality_report.json'
    with open(report_path, 'w') as f:
        json.dump(report, f, indent=2, default=str)
    print(f'\n💾 Full report saved to: {report_path}')
    
    # Generate summary CSV
    summary_path = REPORT_DIR / 'data_quality_summary.csv'
    summary_df = pd.DataFrame([{
        'dataset': 'feature_dataset.csv',
        'total_rows': summary['total_rows'],
        'total_columns': summary['total_columns'],
        'quality_score': summary['quality_score'],
        'is_valid': summary['is_valid'],
        'errors': len(summary['errors']),
        'warnings': len(summary['warnings']),
        'missing_values': missing['total_missing'],
        'anomalies': sum(info['count'] for info in anomalies.get('anomalies_by_column', {}).values())
    }])
    summary_df.to_csv(summary_path, index=False)
    print(f'💾 Summary saved to: {summary_path}')
    
    print('\n' + '=' * 80)
    print('✨ Data Quality Check Complete!')
    print('=' * 80 + '\n')
    
    # Return exit code based on validation status
    return 0 if summary['is_valid'] else 1


if __name__ == '__main__':
    exit_code = main()
    sys.exit(exit_code)

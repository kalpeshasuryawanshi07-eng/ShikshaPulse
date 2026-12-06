"""
Data Validation and Quality Check Module

Provides comprehensive validation for school data including:
- Schema validation
- Data type checks
- Range validation
- Consistency checks
- Anomaly detection
"""

from __future__ import annotations

from typing import Dict, List, Any
import pandas as pd
import numpy as np


class DataValidator:
    """Validates school data for quality and consistency."""
    
    # Expected feature columns for model prediction
    REQUIRED_FEATURES = [
        'school_category', 'school_type', 'rural_urban', 'lowclass', 'highclass', 'management',
        'teacher_count', 'male_teachers', 'female_teachers', 'transgender_teachers',
        'regular_teachers', 'contract_teachers', 'part_time_teachers', 'trained_teachers',
        'total_students_x', 'total_boys_x', 'total_girls_x', 'total_students_y', 
        'total_boys_y', 'total_girls_y', 'enrolment_change', 'enrolment_growth_rate',
        'teacher_shortage', 'teacher_gap_rate', 'facility_score', 'facility_readiness',
        'safety_score', 'safety_index'
    ]
    
    # Valid ranges for numeric fields
    VALID_RANGES = {
        'school_category': (1, 11),
        'school_type': (1, 3),
        'rural_urban': (1, 2),
        'lowclass': (1, 12),
        'highclass': (1, 12),
        'management': (1, 100),
        'teacher_count': (0, 500),
        'male_teachers': (0, 500),
        'female_teachers': (0, 500),
        'transgender_teachers': (0, 10),
        'regular_teachers': (0, 500),
        'contract_teachers': (0, 500),
        'part_time_teachers': (0, 100),
        'trained_teachers': (0, 500),
        'total_students_x': (0, 20000),
        'total_students_y': (0, 20000),
        'total_boys_x': (0, 15000),
        'total_boys_y': (0, 15000),
        'total_girls_x': (0, 15000),
        'total_girls_y': (0, 15000),
        'enrolment_change': (-10000, 10000),
        'enrolment_growth_rate': (-1.0, 5.0),
        'teacher_shortage': (0, 200),
        'teacher_gap_rate': (0, 1.0),
        'facility_score': (0, 400),
        'facility_readiness': (0, 40),
        'safety_score': (0, 25),
        'safety_index': (0, 3),
    }
    
    def __init__(self):
        self.validation_results = {
            'is_valid': True,
            'errors': [],
            'warnings': [],
            'quality_score': 100.0
        }
    
    def validate_schema(self, data: pd.DataFrame | Dict) -> Dict[str, Any]:
        """Validate data schema and structure."""
        results = {
            'has_required_columns': True,
            'missing_columns': [],
            'extra_columns': [],
            'column_count': 0
        }
        
        if isinstance(data, dict):
            columns = list(data.keys())
        else:
            columns = list(data.columns)
        
        results['column_count'] = len(columns)
        
        # Check for missing required columns
        missing = [col for col in self.REQUIRED_FEATURES if col not in columns]
        if missing:
            results['has_required_columns'] = False
            results['missing_columns'] = missing
            self.validation_results['errors'].append(
                f"Missing required columns: {', '.join(missing)}"
            )
            self.validation_results['is_valid'] = False
        
        return results
    
    def validate_data_types(self, data: pd.DataFrame) -> Dict[str, Any]:
        """Validate data types of columns."""
        results = {
            'all_numeric': True,
            'non_numeric_columns': [],
            'type_issues': []
        }
        
        for col in self.REQUIRED_FEATURES:
            if col not in data.columns:
                continue
            
            # Check if column can be converted to numeric
            try:
                pd.to_numeric(data[col], errors='raise')
            except (ValueError, TypeError):
                results['all_numeric'] = False
                results['non_numeric_columns'].append(col)
                self.validation_results['warnings'].append(
                    f"Column '{col}' contains non-numeric values"
                )
        
        return results
    
    def validate_ranges(self, data: pd.DataFrame) -> Dict[str, Any]:
        """Validate that values fall within expected ranges."""
        results = {
            'all_in_range': True,
            'out_of_range': {}
        }
        
        for col, (min_val, max_val) in self.VALID_RANGES.items():
            if col not in data.columns:
                continue
            
            # Convert to numeric, coercing errors
            numeric_col = pd.to_numeric(data[col], errors='coerce')
            
            # Check range
            out_of_range = numeric_col[(numeric_col < min_val) | (numeric_col > max_val)]
            
            if len(out_of_range) > 0:
                results['all_in_range'] = False
                results['out_of_range'][col] = {
                    'count': len(out_of_range),
                    'min': float(out_of_range.min()),
                    'max': float(out_of_range.max()),
                    'expected_range': (min_val, max_val)
                }
                self.validation_results['warnings'].append(
                    f"Column '{col}' has {len(out_of_range)} values outside expected range [{min_val}, {max_val}]"
                )
        
        return results
    
    def validate_consistency(self, data: pd.DataFrame) -> Dict[str, Any]:
        """Validate logical consistency of related fields."""
        results = {
            'is_consistent': True,
            'inconsistencies': []
        }
        
        # Check: total_students should equal boys + girls
        if all(col in data.columns for col in ['total_students_x', 'total_boys_x', 'total_girls_x']):
            computed_total = data['total_boys_x'] + data['total_girls_x']
            mismatch = abs(data['total_students_x'] - computed_total) > 5  # Allow small tolerance
            if mismatch.any():
                count = mismatch.sum()
                results['is_consistent'] = False
                results['inconsistencies'].append({
                    'type': 'enrollment_mismatch',
                    'count': int(count),
                    'description': 'total_students_x != total_boys_x + total_girls_x'
                })
                self.validation_results['warnings'].append(
                    f"{count} rows have enrollment totals that don't match boys + girls"
                )
        
        # Check: teacher counts consistency
        if all(col in data.columns for col in ['teacher_count', 'male_teachers', 'female_teachers']):
            computed_teachers = data['male_teachers'] + data['female_teachers']
            mismatch = abs(data['teacher_count'] - computed_teachers) > 2
            if mismatch.any():
                count = mismatch.sum()
                results['inconsistencies'].append({
                    'type': 'teacher_count_mismatch',
                    'count': int(count),
                    'description': 'teacher_count != male_teachers + female_teachers'
                })
        
        # Check: trained teachers should not exceed total teachers
        if all(col in data.columns for col in ['teacher_count', 'trained_teachers']):
            invalid = data['trained_teachers'] > data['teacher_count']
            if invalid.any():
                count = invalid.sum()
                results['is_consistent'] = False
                results['inconsistencies'].append({
                    'type': 'trained_exceeds_total',
                    'count': int(count),
                    'description': 'trained_teachers > teacher_count'
                })
                self.validation_results['errors'].append(
                    f"{count} rows have trained_teachers exceeding teacher_count"
                )
                self.validation_results['is_valid'] = False
        
        # Check: lowclass should be <= highclass
        if all(col in data.columns for col in ['lowclass', 'highclass']):
            invalid = data['lowclass'] > data['highclass']
            if invalid.any():
                count = invalid.sum()
                results['is_consistent'] = False
                results['inconsistencies'].append({
                    'type': 'class_range_invalid',
                    'count': int(count),
                    'description': 'lowclass > highclass'
                })
                self.validation_results['errors'].append(
                    f"{count} rows have lowclass > highclass"
                )
        
        return results
    
    def validate_missing_values(self, data: pd.DataFrame) -> Dict[str, Any]:
        """Check for missing values in required fields."""
        results = {
            'has_missing': False,
            'missing_by_column': {},
            'total_missing': 0
        }
        
        for col in self.REQUIRED_FEATURES:
            if col not in data.columns:
                continue
            
            missing_count = data[col].isna().sum()
            if missing_count > 0:
                results['has_missing'] = True
                results['missing_by_column'][col] = int(missing_count)
                results['total_missing'] += int(missing_count)
                
                missing_pct = (missing_count / len(data)) * 100
                if missing_pct > 10:
                    self.validation_results['errors'].append(
                        f"Column '{col}' has {missing_pct:.1f}% missing values"
                    )
                    self.validation_results['is_valid'] = False
                else:
                    self.validation_results['warnings'].append(
                        f"Column '{col}' has {missing_count} missing values ({missing_pct:.1f}%)"
                    )
        
        return results
    
    def detect_anomalies(self, data: pd.DataFrame) -> Dict[str, Any]:
        """Detect statistical anomalies using IQR method."""
        results = {
            'has_anomalies': False,
            'anomalies_by_column': {}
        }
        
        numeric_cols = [col for col in self.REQUIRED_FEATURES 
                       if col in data.columns and pd.api.types.is_numeric_dtype(data[col])]
        
        for col in numeric_cols:
            Q1 = data[col].quantile(0.25)
            Q3 = data[col].quantile(0.75)
            IQR = Q3 - Q1
            
            lower_bound = Q1 - 3 * IQR  # Use 3*IQR for extreme outliers
            upper_bound = Q3 + 3 * IQR
            
            anomalies = data[(data[col] < lower_bound) | (data[col] > upper_bound)]
            
            if len(anomalies) > 0:
                results['has_anomalies'] = True
                results['anomalies_by_column'][col] = {
                    'count': len(anomalies),
                    'percentage': round((len(anomalies) / len(data)) * 100, 2),
                    'bounds': (float(lower_bound), float(upper_bound))
                }
        
        return results
    
    def calculate_quality_score(self) -> float:
        """Calculate overall data quality score (0-100)."""
        score = 100.0
        
        # Deduct points for errors (more severe)
        score -= len(self.validation_results['errors']) * 10
        
        # Deduct points for warnings (less severe)
        score -= len(self.validation_results['warnings']) * 2
        
        # Ensure score doesn't go below 0
        score = max(0.0, score)
        
        return round(score, 2)
    
    def validate(self, data: pd.DataFrame | Dict) -> Dict[str, Any]:
        """
        Run comprehensive validation on input data.
        
        Args:
            data: DataFrame or dict containing school data
            
        Returns:
            Validation results dictionary
        """
        # Reset validation results
        self.validation_results = {
            'is_valid': True,
            'errors': [],
            'warnings': [],
            'quality_score': 100.0
        }
        
        # Convert dict to DataFrame if needed
        if isinstance(data, dict):
            data = pd.DataFrame([data])
        
        # Run all validation checks
        validation_report = {
            'schema': self.validate_schema(data),
            'data_types': self.validate_data_types(data),
            'ranges': self.validate_ranges(data),
            'consistency': self.validate_consistency(data),
            'missing_values': self.validate_missing_values(data),
            'anomalies': self.detect_anomalies(data),
            'summary': {
                'total_rows': len(data),
                'total_columns': len(data.columns),
                'is_valid': self.validation_results['is_valid'],
                'errors': self.validation_results['errors'],
                'warnings': self.validation_results['warnings'],
                'quality_score': self.calculate_quality_score()
            }
        }
        
        return validation_report


def validate_prediction_input(data: Dict) -> tuple[bool, str]:
    """
    Quick validation for prediction API input.
    
    Args:
        data: Dictionary with school features
        
    Returns:
        Tuple of (is_valid, error_message)
    """
    validator = DataValidator()
    
    # Check for required features
    missing = [col for col in validator.REQUIRED_FEATURES if col not in data]
    if missing:
        return False, f"Missing required features: {', '.join(missing[:5])}"
    
    # Check data types and ranges
    for key, value in data.items():
        if key not in validator.REQUIRED_FEATURES:
            continue
        
        # Check if numeric
        try:
            numeric_value = float(value)
        except (ValueError, TypeError):
            return False, f"Feature '{key}' must be numeric, got: {type(value).__name__}"
        
        # Check range
        if key in validator.VALID_RANGES:
            min_val, max_val = validator.VALID_RANGES[key]
            if not (min_val <= numeric_value <= max_val):
                return False, f"Feature '{key}' value {numeric_value} is outside valid range [{min_val}, {max_val}]"
    
    return True, "Validation passed"


# Export main classes and functions
__all__ = ['DataValidator', 'validate_prediction_input']

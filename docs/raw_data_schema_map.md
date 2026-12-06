# Raw Data Schema Mapping

This document records how the raw school datasets are being standardized before merging.

## Common key

- `pseudocode` is the primary school identifier across files.
- `year` is derived from the folder name (2023-24, 2024-25, 2025-26).

## File mapping

### Enrolment files
- `enrolment_data_1_*` and `enrolment_data_2_*`
- Purpose: count students by class / gender segments
- Standardized output: one row per `pseudocode` with totals like:
  - `total_students`
  - `total_boys`
  - `total_girls`

### Profile files
- `profile_data_1_*` and `profile_data_2_*`
- Purpose: school metadata and contextual fields
- Standardized output includes:
  - `pseudocode`
  - `year`
  - `district`
  - `block`
  - `school_category`
  - `school_type`
  - `rural_urban`
  - `pincode`

### Teacher file
- `teacher_data_*`
- Purpose: teacher composition and staffing information
- Standardized output includes:
  - `pseudocode`
  - `year`
  - `teacher_count`
  - `male_teachers`
  - `female_teachers`
  - `regular_teachers`
  - `contract_teachers`
  - `trained_teachers`

### Facility file
- `facility_data_*`
- Purpose: building, classroom, toilet, access, and digital infrastructure signals
- Standardized output includes:
  - `pseudocode`
  - `year`
  - `building_status`
  - `total_class_rooms`
  - `classrooms_in_good_condition`
  - `electricity_availability`
  - `library_availability`
  - `playground_available`

### Safety file
- `safety_*`
- Purpose: school safety and compliance indicators
- Standardized output includes:
  - `pseudocode`
  - `year`
  - `sdmp_plan_yn`
  - `struct_safaud_yn`
  - `cctv_cam_yn`
  - `fire_ext_yn`
  - `teacher_displaying_photo`
  - `self_cert_obtained_yn`

## Next step

After standardization, we will merge these files into a single per-school, per-year table for modeling.

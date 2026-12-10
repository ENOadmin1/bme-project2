-- Allow the activities currently offered in the member workout tracker
-- and staff attendance form. Safe to rerun.
alter table public.member_attendance
  drop constraint if exists member_attendance_workout_type_check;

alter table public.member_attendance
  add constraint member_attendance_workout_type_check
  check (workout_type is null or workout_type in (
    'Aerobics',
    'Strength training',
    'Yoga',
    'Boxing',
    'HIIT',
    'Dance fitness',
    'Circuit training',
    'Boot camp',
    'Mobility and flexibility',
    'Outdoor fitness',
    'Running',
    'Walking',
    'Cycling',
    'Other'
  ));

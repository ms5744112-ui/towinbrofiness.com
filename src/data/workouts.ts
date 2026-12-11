import type { WorkoutPlan } from '../types/fitness.ts';

export const INITIAL_WORKOUT_PLANS: WorkoutPlan[] = [
  {
    id: 'plan-beginner-foundation',
    title: 'Total Body Foundation',
    level: 'Beginner',
    category: 'Gym Workout',
    daysPerWeek: 4,
    sessionMinutes: 45,
    description: 'Build proper technique across compound barbell lifts, bodyweight pulling, and aerobic stamina.',
    schedule: [
      {
        day: 'Monday',
        focus: 'Upper Push & Core',
        exercises: [
          { exerciseId: 'mob-warmup', name: 'Dynamic Joint Warm-Up Prep', sets: 2, reps: '8–10 each', restSeconds: 30 },
          { exerciseId: 'str-bench-press', name: 'Bench Press', sets: 3, reps: '8–10', restSeconds: 120 },
          { exerciseId: 'str-shoulder-press', name: 'Overhead Shoulder Press', sets: 3, reps: '8–10', restSeconds: 90 },
          { exerciseId: 'cal-dips', name: 'Parallel Bar Dips', sets: 3, reps: '6–10', restSeconds: 90 },
          { exerciseId: 'cal-lsit', name: 'L-Sit', sets: 3, reps: '15–20s', restSeconds: 60 },
        ],
      },
      {
        day: 'Tuesday',
        focus: 'Lower Body & Pull',
        exercises: [
          { exerciseId: 'mob-warmup', name: 'Dynamic Joint Warm-Up Prep', sets: 2, reps: '8–10 each', restSeconds: 30 },
          { exerciseId: 'str-squat', name: 'Barbell Back Squats', sets: 3, reps: '8–10', restSeconds: 120 },
          { exerciseId: 'str-back', name: 'Back Training (Lat Pulldown)', sets: 3, reps: '10–12', restSeconds: 75 },
          { exerciseId: 'cal-pullup', name: 'Pull-Up Training', sets: 3, reps: '5–8 negatives', restSeconds: 90 },
          { exerciseId: 'str-legs', name: 'Leg Training (Split Squats)', sets: 3, reps: '10/leg', restSeconds: 75 },
        ],
      },
      {
        day: 'Wednesday',
        focus: 'Active Recovery & Mobility',
        isRestDay: true,
        exercises: [
          { exerciseId: 'mob-stretch', name: 'Full-Body Stretching & Mobility Flow', sets: 2, reps: '40s hold', restSeconds: 20 },
          { exerciseId: 'mob-recovery', name: 'Foam Rolling & Recovery Protocol', sets: 1, reps: '10 min', restSeconds: 0 },
        ],
      },
      {
        day: 'Thursday',
        focus: 'Cardio & Boxing Fundamentals',
        exercises: [
          { exerciseId: 'box-footwork', name: 'Boxing Footwork & Slip Drills', sets: 4, reps: '2 min round', restSeconds: 45 },
          { exerciseId: 'box-combo', name: 'Heavy Bag Boxing Combos', sets: 4, reps: '2 min round', restSeconds: 60 },
          { exerciseId: 'car-treadmill', name: 'Treadmill HIIT & Endurance', sets: 1, reps: '20 min', restSeconds: 0 },
        ],
      },
      {
        day: 'Friday',
        focus: 'Full-Body Strength & Arms',
        exercises: [
          { exerciseId: 'str-deadlift', name: 'Deadlifts (Technique)', sets: 3, reps: '6–8', restSeconds: 150 },
          { exerciseId: 'str-dumbbell', name: 'Dumbbell Training', sets: 3, reps: '10–12', restSeconds: 75 },
          { exerciseId: 'str-arms', name: 'Biceps & Triceps Training', sets: 3, reps: '12–15', restSeconds: 60 },
          { exerciseId: 'mob-stretch', name: 'Full-Body Stretching & Mobility Flow', sets: 2, reps: '30s hold', restSeconds: 15 },
        ],
      },
      { day: 'Saturday', focus: 'Light Walk & Stretching', isRestDay: true, exercises: [] },
      { day: 'Sunday', focus: 'Complete Rest', isRestDay: true, exercises: [] },
    ],
  },
  {
    id: 'plan-calisthenics-mastery',
    title: 'Calisthenics Skill & Power',
    level: 'Intermediate',
    category: 'Calisthenics',
    daysPerWeek: 5,
    sessionMinutes: 60,
    description: 'Unlock strict muscle-ups, freestanding handstands, front lever progressions, and deep dips.',
    schedule: [
      {
        day: 'Monday',
        focus: 'Handstand & Straight-Arm Push',
        exercises: [
          { exerciseId: 'cal-handstand', name: 'Handstand Training', sets: 6, reps: '25–35s hold', restSeconds: 90 },
          { exerciseId: 'cal-hspu', name: 'Handstand Push-Up', sets: 4, reps: '5–8', restSeconds: 150 },
          { exerciseId: 'cal-dips', name: 'Parallel Bar Dips', sets: 4, reps: '10–15', restSeconds: 120 },
          { exerciseId: 'cal-lsit', name: 'L-Sit', sets: 4, reps: '20s hold', restSeconds: 75 },
        ],
      },
      {
        day: 'Tuesday',
        focus: 'Explosive Pull & Levers',
        exercises: [
          { exerciseId: 'cal-muscleup', name: 'Muscle-Up Training', sets: 5, reps: '3–4', restSeconds: 150 },
          { exerciseId: 'cal-front-lever', name: 'Front Lever', sets: 5, reps: '12s tuck/straddle', restSeconds: 150 },
          { exerciseId: 'cal-pullup', name: 'Pull-Up Training', sets: 4, reps: '10–12', restSeconds: 90 },
        ],
      },
      {
        day: 'Wednesday',
        focus: 'Legs & Mobility',
        exercises: [
          { exerciseId: 'str-squat', name: 'Barbell Back Squats', sets: 4, reps: '6–8', restSeconds: 150 },
          { exerciseId: 'str-legs', name: 'Leg Training (Split Squats)', sets: 3, reps: '10/leg', restSeconds: 90 },
          { exerciseId: 'mob-stretch', name: 'Full-Body Stretching & Mobility Flow', sets: 3, reps: '45s hold', restSeconds: 15 },
        ],
      },
      {
        day: 'Thursday',
        focus: 'Planche & Back Lever',
        exercises: [
          { exerciseId: 'cal-planche', name: 'Planche Training', sets: 5, reps: '12–15s lean/tuck', restSeconds: 150 },
          { exerciseId: 'cal-back-lever', name: 'Back Lever', sets: 4, reps: '12s straddle', restSeconds: 150 },
          { exerciseId: 'cal-human-flag', name: 'Human Flag', sets: 4, reps: '8s/side', restSeconds: 150 },
        ],
      },
      {
        day: 'Friday',
        focus: 'Skill Volume & Boxing Conditioning',
        exercises: [
          { exerciseId: 'cal-handstand', name: 'Handstand Training', sets: 5, reps: '30s', restSeconds: 90 },
          { exerciseId: 'box-combo', name: 'Heavy Bag Boxing Combos', sets: 5, reps: '3 min round', restSeconds: 60 },
          { exerciseId: 'mob-recovery', name: 'Foam Rolling & Recovery Protocol', sets: 1, reps: '12 min', restSeconds: 0 },
        ],
      },
      { day: 'Saturday', focus: 'Outdoor Mobility', isRestDay: true, exercises: [] },
      { day: 'Sunday', focus: 'Rest & Recovery', isRestDay: true, exercises: [] },
    ],
  },
  {
    id: 'plan-strength-hypertrophy',
    title: 'Powerbuilding & Muscle Mass',
    level: 'Intermediate',
    category: 'Muscle Building',
    daysPerWeek: 5,
    sessionMinutes: 65,
    description: 'Heavy compound strength progressions paired with targeted chest, back, arm, and leg hypertrophy.',
    schedule: [
      {
        day: 'Monday',
        focus: 'Chest & Triceps',
        exercises: [
          { exerciseId: 'str-bench-press', name: 'Bench Press', sets: 4, reps: '5–8', restSeconds: 150 },
          { exerciseId: 'str-chest', name: 'Chest Training (Cable Fly)', sets: 4, reps: '12–15', restSeconds: 90 },
          { exerciseId: 'cal-dips', name: 'Parallel Bar Dips', sets: 3, reps: '10–12', restSeconds: 90 },
          { exerciseId: 'str-arms', name: 'Biceps & Triceps Training', sets: 4, reps: '10–12', restSeconds: 75 },
        ],
      },
      {
        day: 'Tuesday',
        focus: 'Back & Biceps',
        exercises: [
          { exerciseId: 'str-deadlift', name: 'Deadlifts', sets: 4, reps: '5', restSeconds: 180 },
          { exerciseId: 'str-back', name: 'Back Training (Pulldown/Row)', sets: 4, reps: '8–12', restSeconds: 90 },
          { exerciseId: 'cal-pullup', name: 'Pull-Up Training', sets: 3, reps: '8–10', restSeconds: 90 },
          { exerciseId: 'str-dumbbell', name: 'Dumbbell Training (Curls)', sets: 4, reps: '10–12', restSeconds: 60 },
        ],
      },
      {
        day: 'Wednesday',
        focus: 'Legs & Core',
        exercises: [
          { exerciseId: 'str-squat', name: 'Barbell Back Squats', sets: 4, reps: '5–8', restSeconds: 180 },
          { exerciseId: 'str-legs', name: 'Leg Training (Split Squats)', sets: 4, reps: '10/leg', restSeconds: 90 },
          { exerciseId: 'cal-lsit', name: 'L-Sit', sets: 4, reps: '20s', restSeconds: 60 },
        ],
      },
      {
        day: 'Thursday',
        focus: 'Shoulders & Upper Chest',
        exercises: [
          { exerciseId: 'str-shoulder-press', name: 'Overhead Shoulder Press', sets: 4, reps: '6–8', restSeconds: 120 },
          { exerciseId: 'str-dumbbell', name: 'Dumbbell Training', sets: 4, reps: '10–12', restSeconds: 90 },
          { exerciseId: 'str-chest', name: 'Chest Training', sets: 3, reps: '12–15', restSeconds: 75 },
        ],
      },
      {
        day: 'Friday',
        focus: 'Conditioning & Arms',
        exercises: [
          { exerciseId: 'str-arms', name: 'Biceps & Triceps Training', sets: 4, reps: '12', restSeconds: 60 },
          { exerciseId: 'car-treadmill', name: 'Treadmill HIIT & Endurance', sets: 8, reps: '30s sprint / 60s walk', restSeconds: 60 },
          { exerciseId: 'mob-recovery', name: 'Foam Rolling & Recovery Protocol', sets: 1, reps: '10 min', restSeconds: 0 },
        ],
      },
      { day: 'Saturday', focus: 'Active Recovery', isRestDay: true, exercises: [] },
      { day: 'Sunday', focus: 'Rest Day', isRestDay: true, exercises: [] },
    ],
  },
  {
    id: 'plan-boxing-shred',
    title: 'Combat Boxing & Fat Loss',
    level: 'Beginner',
    category: 'Boxing',
    daysPerWeek: 4,
    sessionMinutes: 50,
    description: 'High-output boxing rounds, footwork drills, and interval cardio designed for conditioning and fat loss.',
    schedule: [
      {
        day: 'Monday',
        focus: 'Heavy Bag & Core',
        exercises: [
          { exerciseId: 'mob-warmup', name: 'Dynamic Joint Warm-Up Prep', sets: 2, reps: '10', restSeconds: 30 },
          { exerciseId: 'box-combo', name: 'Heavy Bag Boxing Combos', sets: 6, reps: '3 min round', restSeconds: 60 },
          { exerciseId: 'cal-lsit', name: 'L-Sit', sets: 4, reps: '15–20s', restSeconds: 60 },
        ],
      },
      {
        day: 'Wednesday',
        focus: 'Footwork, Speed Bag & HIIT',
        exercises: [
          { exerciseId: 'box-footwork', name: 'Boxing Footwork & Slip Drills', sets: 5, reps: '3 min round', restSeconds: 45 },
          { exerciseId: 'box-speedbag', name: 'Speed Bag Rhythm & Conditioning', sets: 4, reps: '2 min round', restSeconds: 45 },
          { exerciseId: 'car-treadmill', name: 'Treadmill HIIT & Endurance', sets: 8, reps: '30s/60s', restSeconds: 60 },
        ],
      },
      {
        day: 'Friday',
        focus: 'Strength & Power Punching',
        exercises: [
          { exerciseId: 'str-squat', name: 'Barbell Back Squats', sets: 3, reps: '8', restSeconds: 120 },
          { exerciseId: 'str-bench-press', name: 'Bench Press', sets: 3, reps: '8', restSeconds: 120 },
          { exerciseId: 'box-combo', name: 'Heavy Bag Boxing Combos', sets: 4, reps: '3 min round', restSeconds: 60 },
        ],
      },
      {
        day: 'Saturday',
        focus: 'Endurance & Mobility',
        exercises: [
          { exerciseId: 'car-treadmill', name: 'Treadmill HIIT & Endurance', sets: 1, reps: '30 min steady', restSeconds: 0 },
          { exerciseId: 'mob-stretch', name: 'Full-Body Stretching & Mobility Flow', sets: 2, reps: '45s', restSeconds: 15 },
        ],
      },
      { day: 'Tuesday', focus: 'Rest', isRestDay: true, exercises: [] },
      { day: 'Thursday', focus: 'Rest', isRestDay: true, exercises: [] },
      { day: 'Sunday', focus: 'Rest', isRestDay: true, exercises: [] },
    ],
  },
  {
    id: 'plan-home-bodyweight',
    title: 'Zero-Equipment Home Shred',
    level: 'Beginner',
    category: 'Home Workout',
    daysPerWeek: 4,
    sessionMinutes: 40,
    description: 'Effective at-home bodyweight routine targeting upper push, core, legs, and mobility with minimal floor space.',
    schedule: [
      {
        day: 'Monday',
        focus: 'Home Push & Handstand Prep',
        exercises: [
          { exerciseId: 'mob-warmup', name: 'Dynamic Joint Warm-Up Prep', sets: 2, reps: '10', restSeconds: 30 },
          { exerciseId: 'cal-handstand', name: 'Handstand Training', sets: 5, reps: '25s wall hold', restSeconds: 75 },
          { exerciseId: 'cal-hspu', name: 'Handstand Push-Up (Pike)', sets: 4, reps: '8–10', restSeconds: 90 },
          { exerciseId: 'cal-lsit', name: 'L-Sit', sets: 4, reps: '15s', restSeconds: 60 },
        ],
      },
      {
        day: 'Tuesday',
        focus: 'Home Legs & Shadowboxing',
        exercises: [
          { exerciseId: 'str-legs', name: 'Leg Training (Split Squats)', sets: 4, reps: '12/leg', restSeconds: 60 },
          { exerciseId: 'box-footwork', name: 'Boxing Footwork & Slip Drills', sets: 5, reps: '2 min', restSeconds: 45 },
          { exerciseId: 'mob-stretch', name: 'Full-Body Stretching & Mobility Flow', sets: 2, reps: '45s', restSeconds: 15 },
        ],
      },
      {
        day: 'Thursday',
        focus: 'Doorframe / Bar Pull & Core',
        exercises: [
          { exerciseId: 'cal-pullup', name: 'Pull-Up Training', sets: 4, reps: '6–10', restSeconds: 90 },
          { exerciseId: 'cal-dips', name: 'Parallel Bar / Chair Dips', sets: 4, reps: '10–12', restSeconds: 75 },
          { exerciseId: 'cal-lsit', name: 'L-Sit', sets: 4, reps: '20s', restSeconds: 60 },
        ],
      },
      {
        day: 'Saturday',
        focus: 'Conditioning & Mobility',
        exercises: [
          { exerciseId: 'box-footwork', name: 'Boxing Footwork & Slip Drills', sets: 6, reps: '2 min', restSeconds: 30 },
          { exerciseId: 'mob-recovery', name: 'Foam Rolling & Recovery Protocol', sets: 1, reps: '10 min', restSeconds: 0 },
        ],
      },
      { day: 'Wednesday', focus: 'Rest', isRestDay: true, exercises: [] },
      { day: 'Friday', focus: 'Rest', isRestDay: true, exercises: [] },
      { day: 'Sunday', focus: 'Rest', isRestDay: true, exercises: [] },
    ],
  },
  {
    id: 'plan-advanced-elite',
    title: 'Elite Calisthenics & Barbell Hybrid',
    level: 'Advanced',
    category: 'Strength Training',
    daysPerWeek: 5,
    sessionMinutes: 75,
    description: 'High-level strength integration combining 90-degree HSPUs, full planche, one-arm handstand, and heavy squats/deadlifts.',
    schedule: [
      {
        day: 'Monday',
        focus: 'Planche, 90° HSPU & Bench',
        exercises: [
          { exerciseId: 'cal-one-arm-handstand', name: 'One-Arm Handstand', sets: 6, reps: '10s/side', restSeconds: 150 },
          { exerciseId: 'cal-planche', name: 'Planche Training', sets: 5, reps: '8–10s straddle/full', restSeconds: 180 },
          { exerciseId: 'cal-hspu90', name: '90-Degree Handstand Push-Up', sets: 4, reps: '3–4', restSeconds: 180 },
          { exerciseId: 'str-bench-press', name: 'Bench Press', sets: 4, reps: '3–5 heavy', restSeconds: 180 },
        ],
      },
      {
        day: 'Tuesday',
        focus: 'Front Lever, Muscle-Up & Deadlift',
        exercises: [
          { exerciseId: 'cal-front-lever', name: 'Front Lever', sets: 5, reps: '10s full', restSeconds: 180 },
          { exerciseId: 'cal-muscleup', name: 'Muscle-Up Training', sets: 4, reps: '4 strict', restSeconds: 150 },
          { exerciseId: 'str-deadlift', name: 'Deadlifts', sets: 4, reps: '3–4 heavy', restSeconds: 240 },
        ],
      },
      {
        day: 'Wednesday',
        focus: 'Squats & Recovery',
        exercises: [
          { exerciseId: 'str-squat', name: 'Barbell Back Squats', sets: 5, reps: '3–5 heavy', restSeconds: 210 },
          { exerciseId: 'mob-recovery', name: 'Foam Rolling & Recovery Protocol', sets: 1, reps: '15 min', restSeconds: 0 },
        ],
      },
      {
        day: 'Thursday',
        focus: 'Human Flag & Back Lever',
        exercises: [
          { exerciseId: 'cal-human-flag', name: 'Human Flag', sets: 5, reps: '10s/side', restSeconds: 180 },
          { exerciseId: 'cal-back-lever', name: 'Back Lever', sets: 4, reps: '15s full', restSeconds: 150 },
          { exerciseId: 'str-shoulder-press', name: 'Overhead Shoulder Press', sets: 4, reps: '4–6', restSeconds: 150 },
        ],
      },
      {
        day: 'Friday',
        focus: 'Championship Boxing & Bodybuilding',
        exercises: [
          { exerciseId: 'box-combo', name: 'Heavy Bag Boxing Combos', sets: 8, reps: '3 min', restSeconds: 45 },
          { exerciseId: 'str-arms', name: 'Biceps & Triceps Training', sets: 4, reps: '10–12', restSeconds: 75 },
          { exerciseId: 'mob-stretch', name: 'Full-Body Stretching & Mobility Flow', sets: 3, reps: '60s', restSeconds: 15 },
        ],
      },
      { day: 'Saturday', focus: 'Zone 2 Run & Mobility', isRestDay: true, exercises: [] },
      { day: 'Sunday', focus: 'Full Nervous System Rest', isRestDay: true, exercises: [] },
    ],
  },
  {
    id: 'plan-weight-loss',
    title: 'Metabolic Lean Cut',
    level: 'Beginner',
    category: 'Weight Loss',
    daysPerWeek: 5,
    sessionMinutes: 45,
    description: 'Preserve lean muscle with compound resistance training while burning calories through boxing and treadmill HIIT.',
    schedule: [
      {
        day: 'Monday',
        focus: 'Full-Body Circuit Strength',
        exercises: [
          { exerciseId: 'str-squat', name: 'Barbell Back Squats', sets: 3, reps: '10', restSeconds: 90 },
          { exerciseId: 'str-bench-press', name: 'Bench Press', sets: 3, reps: '10', restSeconds: 90 },
          { exerciseId: 'str-back', name: 'Back Training', sets: 3, reps: '12', restSeconds: 75 },
          { exerciseId: 'car-treadmill', name: 'Treadmill HIIT & Endurance', sets: 6, reps: '30s/60s', restSeconds: 60 },
        ],
      },
      {
        day: 'Tuesday',
        focus: 'Boxing Conditioning',
        exercises: [
          { exerciseId: 'box-footwork', name: 'Boxing Footwork & Slip Drills', sets: 4, reps: '3 min', restSeconds: 45 },
          { exerciseId: 'box-combo', name: 'Heavy Bag Boxing Combos', sets: 5, reps: '3 min', restSeconds: 60 },
        ],
      },
      {
        day: 'Wednesday',
        focus: 'Active Mobility',
        isRestDay: true,
        exercises: [
          { exerciseId: 'mob-stretch', name: 'Full-Body Stretching & Mobility Flow', sets: 2, reps: '45s', restSeconds: 15 },
        ],
      },
      {
        day: 'Thursday',
        focus: 'Upper/Lower Superset',
        exercises: [
          { exerciseId: 'str-legs', name: 'Leg Training (Split Squats)', sets: 3, reps: '12/leg', restSeconds: 60 },
          { exerciseId: 'cal-dips', name: 'Parallel Bar Dips', sets: 3, reps: '10', restSeconds: 75 },
          { exerciseId: 'cal-pullup', name: 'Pull-Up Training', sets: 3, reps: '8', restSeconds: 75 },
        ],
      },
      {
        day: 'Friday',
        focus: 'Speed Bag & Endurance',
        exercises: [
          { exerciseId: 'box-speedbag', name: 'Speed Bag Rhythm & Conditioning', sets: 4, reps: '2 min', restSeconds: 45 },
          { exerciseId: 'car-treadmill', name: 'Treadmill HIIT & Endurance', sets: 1, reps: '25 min steady', restSeconds: 0 },
        ],
      },
      { day: 'Saturday', focus: 'Walking & Recovery', isRestDay: true, exercises: [] },
      { day: 'Sunday', focus: 'Rest', isRestDay: true, exercises: [] },
    ],
  },
  {
    id: 'plan-bodybuilding-split',
    title: 'Classic Aesthetic Bodybuilding',
    level: 'Intermediate',
    category: 'Bodybuilding',
    daysPerWeek: 5,
    sessionMinutes: 60,
    description: 'Dedicated muscle-group split focused on mind-muscle connection, controlled eccentrics, and balanced proportions.',
    schedule: [
      {
        day: 'Monday',
        focus: 'Chest & Abs',
        exercises: [
          { exerciseId: 'str-bench-press', name: 'Bench Press', sets: 4, reps: '8–10', restSeconds: 120 },
          { exerciseId: 'str-chest', name: 'Chest Training (Cable Fly)', sets: 4, reps: '12–15', restSeconds: 75 },
          { exerciseId: 'cal-dips', name: 'Parallel Bar Dips', sets: 3, reps: '12', restSeconds: 90 },
          { exerciseId: 'cal-lsit', name: 'L-Sit', sets: 4, reps: '20s', restSeconds: 60 },
        ],
      },
      {
        day: 'Tuesday',
        focus: 'Back Width & Thickness',
        exercises: [
          { exerciseId: 'cal-pullup', name: 'Pull-Up Training', sets: 4, reps: '10', restSeconds: 90 },
          { exerciseId: 'str-back', name: 'Back Training', sets: 4, reps: '10–12', restSeconds: 90 },
          { exerciseId: 'str-deadlift', name: 'Deadlifts (Controlled)', sets: 3, reps: '6–8', restSeconds: 150 },
        ],
      },
      {
        day: 'Wednesday',
        focus: 'Legs',
        exercises: [
          { exerciseId: 'str-squat', name: 'Barbell Back Squats', sets: 4, reps: '8–10', restSeconds: 150 },
          { exerciseId: 'str-legs', name: 'Leg Training (Split Squats)', sets: 4, reps: '12/leg', restSeconds: 90 },
        ],
      },
      {
        day: 'Thursday',
        focus: 'Shoulders',
        exercises: [
          { exerciseId: 'str-shoulder-press', name: 'Overhead Shoulder Press', sets: 4, reps: '8–10', restSeconds: 120 },
          { exerciseId: 'str-dumbbell', name: 'Dumbbell Training', sets: 4, reps: '12–15', restSeconds: 75 },
        ],
      },
      {
        day: 'Friday',
        focus: 'Arms (Biceps & Triceps)',
        exercises: [
          { exerciseId: 'str-arms', name: 'Biceps & Triceps Training', sets: 5, reps: '10–12', restSeconds: 60 },
          { exerciseId: 'str-dumbbell', name: 'Dumbbell Training', sets: 4, reps: '12', restSeconds: 60 },
        ],
      },
      { day: 'Saturday', focus: 'Rest & Recovery', isRestDay: true, exercises: [] },
      { day: 'Sunday', focus: 'Rest', isRestDay: true, exercises: [] },
    ],
  },
];

export type FitnessLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type GymZoneId =
  | 'calisthenics'
  | 'strength'
  | 'boxing'
  | 'cardio'
  | 'stretching'
  | 'warmup'
  | 'recovery';

export type ExerciseAnimationKey =
  | 'pullup'
  | 'muscleup'
  | 'handstand'
  | 'hspu'
  | 'hspu90'
  | 'planche'
  | 'front_lever'
  | 'back_lever'
  | 'human_flag'
  | 'lsit'
  | 'dips'
  | 'one_arm_handstand'
  | 'bench_press'
  | 'squat'
  | 'deadlift'
  | 'dumbbell_curl'
  | 'shoulder_press'
  | 'tricep_pushdown'
  | 'chest_fly'
  | 'lat_pulldown'
  | 'leg_press'
  | 'boxing_combo'
  | 'boxing_footwork'
  | 'speed_bag'
  | 'treadmill_run'
  | 'stretch_flow'
  | 'warmup_prep'
  | 'recovery_roll';

export interface ExerciseLevelPrescription {
  sets: string;
  repsOrHold: string;
  rest: string;
  progression: string;
}

export interface ExerciseItem {
  id: string;
  name: string;
  zone: GymZoneId;
  category: 'Calisthenics' | 'Strength' | 'Boxing' | 'Cardio' | 'Mobility & Recovery';
  difficulty: FitnessLevel;
  equipment: string;
  targetMuscles: string[];
  animationKey: ExerciseAnimationKey;
  overview: string;
  steps: string[];
  bodyPositioning: string[];
  breathing: string;
  commonMistakes: string[];
  safety: string[];
  prescriptions: {
    Beginner: ExerciseLevelPrescription;
    Intermediate: ExerciseLevelPrescription;
    Advanced: ExerciseLevelPrescription;
  };
}

export interface TrainerProfile {
  id: string;
  name: string;
  title: string;
  zone: GymZoneId;
  specialty: string;
  experienceYears: number;
  bio: string;
  coachingStyle: string;
  featuredExerciseIds: string[];
  position3D: [number, number, number];
  rotationY: number;
  accentColor: string;
  attireColor: string;
}

export type MealSlot = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface FoodItem {
  id: string;
  name: string;
  localName: string;
  category: 'Protein' | 'Carbohydrate' | 'Healthy Fat' | 'Vegetable & Micronutrient';
  mealSlots: MealSlot[];
  servingLabel: string;
  gramsPerServing: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  calories: number;
  estimatedBdtPrice: number;
  priceUnitNote: string;
  sourceNote: string;
}

export interface WorkoutPlanExercise {
  exerciseId: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
}

export interface WorkoutDaySchedule {
  day: string;
  focus: string;
  isRestDay?: boolean;
  exercises: WorkoutPlanExercise[];
}

export interface WorkoutPlan {
  id: string;
  title: string;
  level: FitnessLevel;
  category:
    | 'Home Workout'
    | 'Gym Workout'
    | 'Calisthenics'
    | 'Bodybuilding'
    | 'Strength Training'
    | 'Boxing'
    | 'Weight Loss'
    | 'Muscle Building';
  daysPerWeek: number;
  sessionMinutes: number;
  description: string;
  schedule: WorkoutDaySchedule[];
}

export interface WorkoutLogEntry {
  id: string;
  planId: string;
  title: string;
  category: string;
  date: string;
  durationMinutes: number;
  completedExercises: number;
  totalExercises: number;
  totalSetsCompleted: number;
}

export interface WeightProgressEntry {
  date: string;
  weightKg: number;
  note?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  heightCm: number;
  weightKg: number;
  fitnessLevel: FitnessLevel;
  fitnessGoal: string;
  createdAt: string;
  workoutHistory: WorkoutLogEntry[];
  weightHistory: WeightProgressEntry[];
}

export interface SiteContent {
  brandName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  location: string;
  email: string;
  phone: string;
  announcement: string;
}

export type NavSection =
  | 'home'
  | 'virtual-gym'
  | 'calisthenics'
  | 'strength'
  | 'boxing'
  | 'exercises'
  | 'ai-trainer'
  | 'planner'
  | 'nutrition'
  | 'diet-plans'
  | 'progress'
  | 'about'
  | 'contact'
  | 'auth'
  | 'admin';

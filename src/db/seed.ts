// Seed exercise catalog. Real data — these are the canonical lifts the user
// will log against. More exercises can be added via the Library screen later.

export type SeedExercise = {
  id: string;
  name: string;
  category: 'compound' | 'accessory' | 'isolation';
  muscles: string[];
  defaultWeightKg: number;
  defaultReps: number;
  defaultRpe: number;
  defaultRestSec: number;
};

export const SEED_EXERCISES: SeedExercise[] = [
  { id: 'bench_press',     name: 'Barbell Bench Press', category: 'compound',  muscles: ['Chest','Triceps','Shoulders'], defaultWeightKg: 60,  defaultReps: 5,  defaultRpe: 8, defaultRestSec: 240 },
  { id: 'incline_bench',   name: 'Incline Bench Press', category: 'compound',  muscles: ['Chest','Shoulders','Triceps'], defaultWeightKg: 50,  defaultReps: 6,  defaultRpe: 8, defaultRestSec: 200 },
  { id: 'weighted_pullup', name: 'Weighted Pull-Up',    category: 'compound',  muscles: ['Lats','Biceps','Upper Back'],  defaultWeightKg: 0,   defaultReps: 5,  defaultRpe: 8, defaultRestSec: 210 },
  { id: 'squat',           name: 'Barbell Back Squat',  category: 'compound',  muscles: ['Quads','Glutes','Core'],       defaultWeightKg: 80,  defaultReps: 5,  defaultRpe: 8, defaultRestSec: 240 },
  { id: 'rdl',             name: 'Romanian Deadlift',   category: 'compound',  muscles: ['Hamstrings','Glutes'],         defaultWeightKg: 80,  defaultReps: 6,  defaultRpe: 8, defaultRestSec: 180 },
  { id: 'deadlift',        name: 'Conventional Deadlift', category: 'compound', muscles: ['Hamstrings','Glutes','Lower Back'], defaultWeightKg: 100, defaultReps: 5, defaultRpe: 8, defaultRestSec: 240 },
  { id: 'ohp',             name: 'Overhead Press',      category: 'compound',  muscles: ['Shoulders','Triceps'],         defaultWeightKg: 40,  defaultReps: 6,  defaultRpe: 8, defaultRestSec: 180 },
  { id: 'barbell_row',     name: 'Bent-Over Row',       category: 'compound',  muscles: ['Upper Back','Lats','Biceps'],  defaultWeightKg: 60,  defaultReps: 6,  defaultRpe: 8, defaultRestSec: 180 },
  { id: 'dips',            name: 'Weighted Dips',       category: 'compound',  muscles: ['Triceps','Chest'],             defaultWeightKg: 0,   defaultReps: 8,  defaultRpe: 8, defaultRestSec: 150 },
  { id: 'cable_row',       name: 'Cable Seated Row',    category: 'accessory', muscles: ['Upper Back','Biceps'],         defaultWeightKg: 50,  defaultReps: 10, defaultRpe: 7, defaultRestSec: 90  },
  { id: 'lat_pulldown',    name: 'Lat Pulldown',        category: 'accessory', muscles: ['Lats','Biceps'],               defaultWeightKg: 50,  defaultReps: 10, defaultRpe: 7, defaultRestSec: 90  },
  { id: 'tricep_pushdown', name: 'Tricep Pushdown',     category: 'isolation', muscles: ['Triceps'],                     defaultWeightKg: 25,  defaultReps: 12, defaultRpe: 7, defaultRestSec: 60  },
  { id: 'cable_curl',      name: 'Cable Bicep Curl',    category: 'isolation', muscles: ['Biceps'],                      defaultWeightKg: 18,  defaultReps: 12, defaultRpe: 7, defaultRestSec: 60  },
  { id: 'face_pull',       name: 'Face Pull',           category: 'isolation', muscles: ['Shoulders','Upper Back'],      defaultWeightKg: 22,  defaultReps: 15, defaultRpe: 6, defaultRestSec: 45  },
  { id: 'lateral_raise',   name: 'Lateral Raise',       category: 'isolation', muscles: ['Shoulders'],                   defaultWeightKg: 10,  defaultReps: 15, defaultRpe: 7, defaultRestSec: 45  },
];

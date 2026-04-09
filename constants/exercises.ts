export type ExerciseCategory =
  | 'Running'
  | 'Walking'
  | 'Cycling'
  | 'Swimming'
  | 'Strength'
  | 'Cardio'
  | 'Flexibility'
  | 'Sports'
  | 'Water Sports'
  | 'Other';

export type Exercise = {
  id: string;
  name: string;
  met: number;
  category: ExerciseCategory;
};

export const exercises: Exercise[] = [
  // Running
  { id: 'run-jog', name: 'Jogging (5 mph)', met: 7.0, category: 'Running' },
  { id: 'run-moderate', name: 'Running (6 mph)', met: 8.0, category: 'Running' },
  { id: 'run-fast', name: 'Running (7.5 mph)', met: 9.8, category: 'Running' },
  { id: 'run-sprint', name: 'Running (9 mph)', met: 11.5, category: 'Running' },
  { id: 'run-treadmill', name: 'Treadmill Running', met: 8.0, category: 'Running' },
  { id: 'run-trail', name: 'Trail Running', met: 9.0, category: 'Running' },
  { id: 'run-stairs', name: 'Running Stairs', met: 15.0, category: 'Running' },

  // Walking
  { id: 'walk-slow', name: 'Walking (2 mph)', met: 2.5, category: 'Walking' },
  { id: 'walk-moderate', name: 'Walking (3.5 mph)', met: 3.5, category: 'Walking' },
  { id: 'walk-brisk', name: 'Brisk Walking (4 mph)', met: 5.0, category: 'Walking' },
  { id: 'walk-uphill', name: 'Walking Uphill', met: 6.0, category: 'Walking' },
  { id: 'walk-dog', name: 'Walking the Dog', met: 3.0, category: 'Walking' },
  { id: 'hike', name: 'Hiking', met: 6.0, category: 'Walking' },
  { id: 'hike-heavy', name: 'Hiking with Pack', met: 7.5, category: 'Walking' },

  // Cycling
  { id: 'cycle-leisure', name: 'Cycling (Leisure)', met: 4.0, category: 'Cycling' },
  { id: 'cycle-moderate', name: 'Cycling (12-14 mph)', met: 6.0, category: 'Cycling' },
  { id: 'cycle-vigorous', name: 'Cycling (14-16 mph)', met: 8.0, category: 'Cycling' },
  { id: 'cycle-fast', name: 'Cycling (16-19 mph)', met: 10.0, category: 'Cycling' },
  { id: 'cycle-mountain', name: 'Mountain Biking', met: 8.5, category: 'Cycling' },
  { id: 'cycle-stationary', name: 'Stationary Bike (moderate)', met: 5.5, category: 'Cycling' },
  { id: 'cycle-spin', name: 'Spin Class', met: 8.5, category: 'Cycling' },

  // Swimming
  { id: 'swim-freestyle', name: 'Swimming (Freestyle)', met: 6.0, category: 'Swimming' },
  { id: 'swim-backstroke', name: 'Swimming (Backstroke)', met: 5.0, category: 'Swimming' },
  { id: 'swim-breaststroke', name: 'Swimming (Breaststroke)', met: 5.3, category: 'Swimming' },
  { id: 'swim-butterfly', name: 'Swimming (Butterfly)', met: 8.0, category: 'Swimming' },
  { id: 'swim-laps', name: 'Swimming Laps (vigorous)', met: 9.8, category: 'Swimming' },
  { id: 'swim-treading', name: 'Treading Water', met: 3.5, category: 'Swimming' },

  // Strength
  { id: 'weight-training', name: 'Weight Training', met: 3.5, category: 'Strength' },
  { id: 'weight-vigorous', name: 'Weight Training (vigorous)', met: 6.0, category: 'Strength' },
  { id: 'bodyweight', name: 'Bodyweight Exercises', met: 3.8, category: 'Strength' },
  { id: 'pushups', name: 'Push-ups', met: 3.8, category: 'Strength' },
  { id: 'pullups', name: 'Pull-ups', met: 4.0, category: 'Strength' },
  { id: 'squats', name: 'Squats (bodyweight)', met: 5.0, category: 'Strength' },
  { id: 'deadlift', name: 'Deadlifts', met: 6.0, category: 'Strength' },
  { id: 'bench-press', name: 'Bench Press', met: 3.5, category: 'Strength' },
  { id: 'kettlebell', name: 'Kettlebell Workout', met: 6.0, category: 'Strength' },
  { id: 'resistance-bands', name: 'Resistance Bands', met: 3.5, category: 'Strength' },
  { id: 'circuit-training', name: 'Circuit Training', met: 8.0, category: 'Strength' },

  // Cardio
  { id: 'hiit', name: 'HIIT', met: 8.0, category: 'Cardio' },
  { id: 'jump-rope', name: 'Jump Rope', met: 10.0, category: 'Cardio' },
  { id: 'jump-rope-slow', name: 'Jump Rope (slow)', met: 8.0, category: 'Cardio' },
  { id: 'rowing', name: 'Rowing Machine', met: 7.0, category: 'Cardio' },
  { id: 'rowing-vigorous', name: 'Rowing Machine (vigorous)', met: 8.5, category: 'Cardio' },
  { id: 'elliptical', name: 'Elliptical', met: 5.0, category: 'Cardio' },
  { id: 'stair-climber', name: 'Stair Climber', met: 9.0, category: 'Cardio' },
  { id: 'aerobics', name: 'Aerobics', met: 6.5, category: 'Cardio' },
  { id: 'aerobics-step', name: 'Step Aerobics', met: 7.5, category: 'Cardio' },
  { id: 'dancing', name: 'Dancing (general)', met: 5.0, category: 'Cardio' },
  { id: 'dancing-vigorous', name: 'Dancing (vigorous)', met: 7.0, category: 'Cardio' },
  { id: 'zumba', name: 'Zumba', met: 6.5, category: 'Cardio' },
  { id: 'boxing', name: 'Boxing (bag)', met: 5.5, category: 'Cardio' },
  { id: 'boxing-sparring', name: 'Boxing (sparring)', met: 7.8, category: 'Cardio' },
  { id: 'kickboxing', name: 'Kickboxing', met: 7.0, category: 'Cardio' },
  { id: 'jumping-jacks', name: 'Jumping Jacks', met: 8.0, category: 'Cardio' },
  { id: 'burpees', name: 'Burpees', met: 8.0, category: 'Cardio' },

  // Flexibility
  { id: 'yoga', name: 'Yoga', met: 2.5, category: 'Flexibility' },
  { id: 'yoga-power', name: 'Power Yoga', met: 4.0, category: 'Flexibility' },
  { id: 'yoga-hot', name: 'Hot Yoga', met: 4.0, category: 'Flexibility' },
  { id: 'pilates', name: 'Pilates', met: 3.0, category: 'Flexibility' },
  { id: 'stretching', name: 'Stretching', met: 2.3, category: 'Flexibility' },
  { id: 'tai-chi', name: 'Tai Chi', met: 3.0, category: 'Flexibility' },
  { id: 'foam-rolling', name: 'Foam Rolling', met: 2.0, category: 'Flexibility' },

  // Sports
  { id: 'basketball', name: 'Basketball', met: 6.5, category: 'Sports' },
  { id: 'soccer', name: 'Soccer', met: 7.0, category: 'Sports' },
  { id: 'tennis', name: 'Tennis', met: 7.3, category: 'Sports' },
  { id: 'badminton', name: 'Badminton', met: 5.5, category: 'Sports' },
  { id: 'volleyball', name: 'Volleyball', met: 4.0, category: 'Sports' },
  { id: 'table-tennis', name: 'Table Tennis', met: 4.0, category: 'Sports' },
  { id: 'golf', name: 'Golf (walking)', met: 4.3, category: 'Sports' },
  { id: 'baseball', name: 'Baseball', met: 5.0, category: 'Sports' },
  { id: 'softball', name: 'Softball', met: 5.0, category: 'Sports' },
  { id: 'hockey', name: 'Hockey', met: 8.0, category: 'Sports' },
  { id: 'lacrosse', name: 'Lacrosse', met: 8.0, category: 'Sports' },
  { id: 'rugby', name: 'Rugby', met: 8.3, category: 'Sports' },
  { id: 'wrestling', name: 'Wrestling', met: 6.0, category: 'Sports' },
  { id: 'martial-arts', name: 'Martial Arts', met: 5.0, category: 'Sports' },
  { id: 'racquetball', name: 'Racquetball', met: 7.0, category: 'Sports' },
  { id: 'rock-climbing', name: 'Rock Climbing', met: 8.0, category: 'Sports' },
  { id: 'skateboarding', name: 'Skateboarding', met: 5.0, category: 'Sports' },
  { id: 'skiing', name: 'Skiing (downhill)', met: 6.0, category: 'Sports' },
  { id: 'skiing-xc', name: 'Cross-Country Skiing', met: 9.0, category: 'Sports' },
  { id: 'snowboarding', name: 'Snowboarding', met: 5.3, category: 'Sports' },
  { id: 'ice-skating', name: 'Ice Skating', met: 7.0, category: 'Sports' },

  // Water Sports
  { id: 'kayaking', name: 'Kayaking', met: 5.0, category: 'Water Sports' },
  { id: 'canoeing', name: 'Canoeing', met: 3.5, category: 'Water Sports' },
  { id: 'surfing', name: 'Surfing', met: 3.0, category: 'Water Sports' },
  { id: 'water-polo', name: 'Water Polo', met: 10.0, category: 'Water Sports' },
  { id: 'paddleboard', name: 'Stand-up Paddleboarding', met: 6.0, category: 'Water Sports' },

  // Other
  { id: 'gardening', name: 'Gardening', met: 3.8, category: 'Other' },
  { id: 'house-cleaning', name: 'House Cleaning', met: 3.3, category: 'Other' },
  { id: 'mowing-lawn', name: 'Mowing Lawn', met: 5.5, category: 'Other' },
  { id: 'shoveling-snow', name: 'Shoveling Snow', met: 6.0, category: 'Other' },
  { id: 'moving-furniture', name: 'Moving Furniture', met: 6.0, category: 'Other' },
];

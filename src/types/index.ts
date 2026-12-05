export type ModuleId = 'A' | 'B' | 'C' | 'D';
export type ModuleStatus = 'available' | 'in-progress' | 'planned';
export type DataStatus = 'TEXTBOOK' | 'EMPIRICAL' | 'ASSUMED' | 'CALCULATED' | 'UNVERIFIED';

export interface LessonUnit {
  id: string;
  title: string;
  subtitle: string;
  status: ModuleStatus;
}

export interface LearningStep {
  title: string;
  prompt: string;
  hint: string;
  knowledge: string;
}

export interface ModuleDefinition {
  id: ModuleId;
  title: string;
  subtitle: string;
  description: string;
  status: ModuleStatus;
  units: LessonUnit[];
}

export interface SavedAttempt {
  id: string;
  moduleId: ModuleId;
  unitId: string;
  createdAt: string;
  answers: Record<number, string>;
}

/** A single numeric observation surfaced in the results column. */
export interface ObservationMetric {
  label: string;
  value: string;
  note?: string;
}

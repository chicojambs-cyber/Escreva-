export type CompetenceAxisId = 
  | 'letramento' 
  | 'sintaxe' 
  | 'coesao' 
  | 'estrutura' 
  | 'pontuacao' 
  | 'vocabulario' 
  | 'genero';

export interface CompetenceAxis {
  id: CompetenceAxisId;
  name: string;
  description: string;
  iconName: string;
  color: string;
  levels: {
    level: number;
    title: string;
    description: string;
  }[];
}

export type ActivityDifficulty = 'Aquecimento' | 'Básico' | 'Intermediário' | 'Avançado' | 'Final' | 'Reforço';
export type ActivityType = 'Visual' | 'Auditiva' | 'Interativa' | 'Escrita livre';
export type TextGenre = 'Narrativo' | 'Expositivo' | 'Descritivo' | 'Argumentativo' | 'Instrucional';
export type GradeLevel = '1º ano' | '2º ano' | '3º ano' | '4º ano' | '5º ano';

export interface EvaluationCriterion {
  id: string;
  question: string;
  isCritical?: boolean;
}

export interface Activity {
  id: string;
  title: string;
  axisId: CompetenceAxisId;
  difficulty: ActivityDifficulty;
  type: ActivityType;
  genre: TextGenre;
  gradeLevels: GradeLevel[];
  description: string;
  teacherInstructions: string;
  studentTask: string;
  visualPrompt?: string;
  targetLevel: string;
  criteria: EvaluationCriterion[];
  isReinforcement?: boolean;
  parentActivityId?: string;
  writingHypothesis?: string;
  targetWritingHypothesis?: string;
  bnccSkillCode?: string;
}

export type AttemptResultStatus = 'Aprovada' | 'Reprovada' | 'Pendente';

export interface CriterionEvaluation {
  criterionId: string;
  answer: 'Sim' | 'Não' | 'Parcial';
}

export interface ActivityAttempt {
  id: string;
  activityId: string;
  date: string;
  evaluations: CriterionEvaluation[];
  teacherNotes?: string;
  status: AttemptResultStatus;
}

export interface TrailItem {
  id: string;
  activityId: string;
  order: number;
  status: 'bloqueada' | 'desbloqueada' | 'aprovada' | 'reprovada';
  attempts: ActivityAttempt[];
  isReinforcement?: boolean;
}

export interface StudentAxisLevel {
  axisId: CompetenceAxisId;
  currentLevel: number; // 1 to 5
  targetLevel: number; // 1 to 5
}

export interface DiagnosticQuestion {
  id: string;
  axisId: CompetenceAxisId;
  question: string;
  options: {
    label: string;
    level: number;
  }[];
}

export interface Student {
  id: string;
  name: string;
  grade: GradeLevel;
  classId: string;
  avatarUrl?: string;
  axisLevels: Record<CompetenceAxisId, { current: number; target: number }>;
  trail: TrailItem[];
  currentStepIndex: number;
  diagnosticDate?: string;
  diagnosticType?: 'Raio-X' | 'Modo Rápido';
  notes?: string;
  writingHypothesis?: string;
  targetWritingHypothesis?: string;
  psychogenesisSubHypothesis?: string;
  writingSample?: string;
  isDemo?: boolean;
}

export interface SchoolBranding {
  id: string;
  slug: string;
  name: string;
  logoDataUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  slogan: string;
  manifesto: string;
  dpoContact: string;
  ownerUid?: string;
  memberUids?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PilotRequest {
  id: string;
  schoolName: string;
  cityState: string;
  coordinatorName: string;
  email: string;
  whatsapp: string;
  planInterest: 'escola_piloto' | 'escola' | 'rede_secretaria';
  classesCount: string;
  notes?: string;
  status: 'pending' | 'contacted';
  createdAt: string;
}

export interface ClassRoom {
  id: string;
  name: string;
  grade: GradeLevel;
  year: string;
  schoolName: string;
  schoolId?: string;
  lgpdConsentAt?: string;
  lgpdConsentConfirmedBy?: string;
  lgpdDpoContact?: string;
  isDemo?: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  priceMonthly: string;
  tagline: string;
  features: string[];
  isPopular?: boolean;
}

export interface OrderBump {
  id: string;
  title: string;
  price: string;
  description: string;
  type: 'one-time' | 'subscription';
  whenOffered: string;
}

/**
 * PROJETO OFICIAL COMERCIAL: Escreva+ | Plataforma de Intervenção Textual (Projeto b885feab-e8bf-457a-bd3e-9c5ade50f875).
 * NOTA INTERNA (Gestão de Produto - Tarefa 8): O aplicativo duplicado "TrilhIA+" na mesma conta não deve ser duplicado aqui e deve ser arquivado para manter o Escreva+ como produto oficial de venda B2C/B2B.
 */
import React, { useState, useEffect, useMemo } from 'react';
import {
  setItemIndexedDB,
  getItemIndexedDB,
  saveSafetySnapshot,
  scanEmergencyRecoverableData,
  downloadBackupJSON
} from './lib/indexedDBStorage';
import {
  Users,
  User,
  Plus,
  Zap,
  BookOpen,
  CheckCircle,
  CheckCircle2,
  AlertTriangle,
  Printer,
  FileText,
  FileCode,
  Download,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  Menu,
  RefreshCw,
  Target,
  Check,
  X,
  Search,
  Sparkles,
  Award,
  HelpCircle,
  Play,
  Copy,
  PlusCircle,
  RotateCcw,
  FileCheck,
  PenTool,
  Trash2,
  Maximize2,
  Monitor,
  Scaling,
  UserPlus,
  Palette,
  Type,
  Sliders,
  Hash,
  LogOut,
  LogIn,
  ShieldCheck,
  UserCheck,
  Share2,
  Eye,
  EyeOff,
  Video,
  Clock,
  Calendar,
  Edit3,
  Filter,
  Layers,
  ArrowUpDown,
  Database,
  Gamepad2,
  Building2,
  Newspaper,
  Cloud,
  BarChart3,
  Lock,
  MessageSquare,
  Star,
  Settings,
  Volume2,
  CopyCheck,
  CalendarCheck
} from 'lucide-react';
import { generateExerciseList } from './utils/proceduralGenerators';
import {
  SoundIntruderDifficulty,
  SoundIntruderExercise,
  SoundIntruderWritingSpace,
  generateSoundIntruderExercises,
  getWritingSpaceLabel,
  formatSoundIntruderLine
} from './utils/soundIntruderGenerator';
import { GENERATED_50_PER_AXIS_BANK } from './data/activityBankData';
import { generateSimilarLiteracyActivity } from './data/literacyData';
import confetti from 'canvas-confetti';
import { ParentReportModal, getActivityDisplayName } from './components/ParentReportModal';
import { TutorialModal } from './components/TutorialModal';
import { TextThemeGeneratorView } from './components/TextThemeGeneratorView';
import { LiteracyTrailView } from './components/LiteracyTrailView';
import { LiteracyPrintModal } from './components/LiteracyPrintModal';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import {
  StudentDiagnosticModal,
  DiagnosticDraftPayload,
  DIAGNOSTIC_DRAFT_STORAGE_KEY,
  inferAxisLevelsFromHypothesis
} from './components/StudentDiagnosticModal';
import { TodayLessonView, OnboardingProgress, RecommendedGameKey } from './components/TodayLessonView';
import { QuickFeedbackWidget, FeedbackRating } from './components/QuickFeedbackWidget';
import { MarketingKitModal } from './components/MarketingKitModal';
import { DataSafetyBackupModal } from './components/DataSafetyBackupModal';
import { AuthModal } from './components/AuthModal';
import { LoginScreen } from './components/LoginScreen';
import { InteractiveGamesView, GameKey } from './components/games/InteractiveGamesView';
import { EnterpriseView } from './components/EnterpriseView';
import { NewsView } from './components/NewsView';
import { AdminLicenseModal } from './components/AdminLicenseModal';
import { SchoolPrintHeader, SchoolPrintFooter } from './components/SchoolPrintHeader';
import { PrivacyTermsModal, LgpdConsentModal, PilotRequestModal } from './components/LgpdModals';
import { BuyerSupportModal } from './components/BuyerSupportModal';
import {
  GlobalTrialBar,
  TrialExpiredFullscreen,
  STORAGE_TRIAL_START_KEY,
  calculateTrialTimeLeft,
  TrialTimeLeft
} from './components/GlobalTrialGate';
import { 
  PSYCHOGENESIS_SUB_HYPOTHESES, 
  getPsychogenesisSubHypothesisById, 
  calculateEvolutionInterval, 
  generateGamifiedActivitiesForInterval,
  getSimpleRaioXExplanation
} from './data/psychogenesisData';
import { COMPETENCE_AXES, INITIAL_ACTIVITIES } from './data/initialData';
import {
  DEMO_CLASS_ID,
  DEMO_SCHOOL_CLASS,
  DEMO_STUDENT,
  DEMO_STUDENT_ID
} from './data/demoClassPreset';
import {
  Activity,
  ClassRoom,
  CompetenceAxisId,
  GradeLevel,
  PilotRequest,
  SchoolBranding,
  Student
} from './types';
import { 
  subscribeToStudents, 
  subscribeToCustomActivities, 
  saveStudentToFirestore, 
  deleteStudentFromFirestore, 
  saveCustomActivityToFirestore,
  deleteCustomActivityFromFirestore,
  seedInitialStudentsIfEmpty,
  subscribeToAuth,
  loginWithGoogle,
  logoutUser,
  getAuthErrorMessage,
  subscribeToUserLicense,
  syncUserProfileOnAuth,
  syncUserTrialStart,
  subscribeToClasses,
  saveClassToFirestore,
  deleteClassFromFirestore,
  subscribeToUserSchools,
  saveSchoolToFirestore,
  deleteSchoolFromFirestore,
  subscribeToSchoolStudents,
  saveSchoolStudentToFirestore,
  deleteSchoolStudentFromFirestore,
  subscribeToSchoolClasses,
  saveSchoolClassToFirestore,
  deleteSchoolClassFromFirestore,
  subscribeToSchoolCustomActivities,
  saveSchoolCustomActivityToFirestore,
  deleteSchoolCustomActivityFromFirestore,
  sendPilotRequest,
  migrateLocalDataToCloud,
  saveDiagnosticDraftToFirestore,
  deleteDiagnosticDraftFromFirestore,
  saveQuickFeedbackToFirestore,
  UserLicense
} from './lib/firebase';
import { User as FirebaseUser } from 'firebase/auth';
import { LiteracyActivity } from './data/literacyData';
import { printElement, exportToPDF, exportToDoc } from './utils/exportUtils';
import { isSpeechSupported, speakText } from './utils/speechUtils';

// Icon Helper Component
const Icon = ({ name, className = 'w-5 h-5' }: { name: string; className?: string }) => {
  const icons: Record<string, React.ReactNode> = {
    Users: <Users className={className} />,
    User: <User className={className} />,
    Plus: <Plus className={className} />,
    Zap: <Zap className={className} />,
    BookOpen: <BookOpen className={className} />,
    CheckCircle: <CheckCircle className={className} />,
    AlertTriangle: <AlertTriangle className={className} />,
    Printer: <Printer className={className} />,
    FileText: <FileText className={className} />,
    ChevronRight: <ChevronRight className={className} />,
    RefreshCw: <RefreshCw className={className} />,
    Target: <Target className={className} />,
    Check: <Check className={className} />,
    X: <X className={className} />,
    Search: <Search className={className} />,
    Sparkles: <Sparkles className={className} />,
    Award: <Award className={className} />,
    HelpCircle: <HelpCircle className={className} />,
    Play: <Play className={className} />,
    Copy: <Copy className={className} />,
    PlusCircle: <PlusCircle className={className} />,
    RotateCcw: <RotateCcw className={className} />
  };
  return (icons[name] || <Sparkles className={className} />) as React.ReactElement;
};

// Data Interfaces
export interface ActivityItem {
  id: string;
  axis: string;
  level: string;
  bncc: string;
  title: string;
  description: string;
  instruction: string;
  sampleContent: string[];
  rubric: string[];
  isCustom?: boolean;
  createdAt?: number | string;
  updatedAt?: number | string;
  activityType?: 'standard' | 'sound_intruder';
  writingSpaceMode?: SoundIntruderWritingSpace;
  showRhymeTip?: boolean;
  intruderExercises?: SoundIntruderExercise[];
}

// Helpers para Identificação e Ordenação por Data de Modificação
export function isUserCreatedActivity(act: ActivityItem, customList: ActivityItem[] = []): boolean {
  if (act.isCustom) return true;
  if (customList.some((c) => c.id === act.id)) return true;
  const id = String(act.id || '');
  if (
    id.startsWith('act-custom-') ||
    id.startsWith('act-theme-') ||
    id.startsWith('act-ref-') ||
    id.startsWith('act_user_') ||
    id.startsWith('custom_')
  ) {
    return true;
  }
  return false;
}

export function getActivityModifiedTimestamp(act: ActivityItem): number {
  if (typeof act.updatedAt === 'number' && act.updatedAt > 0) return act.updatedAt;
  if (typeof act.updatedAt === 'string') {
    const p = Date.parse(act.updatedAt);
    if (!isNaN(p)) return p;
  }
  if (typeof act.createdAt === 'number' && act.createdAt > 0) return act.createdAt;
  if (typeof act.createdAt === 'string') {
    const p = Date.parse(act.createdAt);
    if (!isNaN(p)) return p;
  }
  const match = String(act.id || '').match(/\d{10,15}/);
  if (match) {
    const num = Number(match[0]);
    if (!isNaN(num) && num > 1000000000) return num;
  }
  return 0;
}

export function formatActivityDate(timestamp: number | string | undefined): string {
  if (!timestamp) return 'Criada recentemente';
  try {
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return 'Criada recentemente';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return 'Criada recentemente';
  }
}

export interface PresetTemplate {
  name: string;
  axis: string;
  level: string;
  bncc: string;
  title: string;
  description: string;
  instruction: string;
  sampleContent: string[];
  rubric: string[];
}

export interface TrailStudentItem {
  activityId: string;
  status: 'approved' | 'active' | 'reprovado' | 'locked';
  score: number | null;
}

export interface StudentData {
  id: string;
  name: string;
  grade: string;
  classId?: string;
  targetLevel?: string;
  axisLevels: Record<string, any>;
  trail: any[];
  currentStepIndex?: number;
  diagnosticDate?: string;
  diagnosticType?: string;
  notes?: string;
  writingHypothesis?: string;
  targetWritingHypothesis?: string;
  psychogenesisSubHypothesis?: string;
  writingSample?: string;
  isDemo?: boolean;
}

// Initial Base Data
const BASE_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-101',
    axis: 'Sintaxe',
    level: 'Aquecimento',
    bncc: 'EF12LP05',
    title: 'Completar lacunas em frases ilustradas',
    description: 'Preencher a palavra que falta para dar sentido completo à frase.',
    instruction: 'Leia as frases abaixo e escolha a palavra certa no quadro para completar.',
    sampleContent: [
      '1. O ______ correu atrás da bola no quintal. (gato / mesa)',
      '2. Maria comeu uma ______ gostosa no lanche. (maçã / pedra)',
      '3. O sol nasce pela ______ e ilumina a cidade. (manhã / meia)'
    ],
    rubric: [
      'Escreveu a palavra no local correto?',
      'Identificou o sentido lógico da frase?',
      'Evoluiu sem necessitar de mediação direta?'
    ]
  },
  {
    id: 'act-102',
    axis: 'Sintaxe',
    level: 'Básico',
    bncc: 'EF02LP07',
    title: 'Organizar palavras bagunçadas em frases',
    description: 'Reorganizar os termos em ordem lógica (Sujeito + Verbo + Complemento).',
    instruction: 'Coloque as palavras na ordem certa para formar frases completas com sentido.',
    sampleContent: [
      '1. [escola / A / bonita / é] ➔ ___________________________',
      '2. [jogou / Pedro / futebol / ontem] ➔ ___________________________',
      '3. [doces / Maria / gosta / de] ➔ ___________________________'
    ],
    rubric: [
      'A frase iniciou com letra maiúscula?',
      'As palavras estão na ordem lógica correta?',
      'Usou ponto final na conclusão da frase?'
    ]
  },
  {
    id: 'act-103',
    axis: 'Sintaxe',
    level: 'Intermediário',
    bncc: 'EF03LP09',
    title: 'Criação de Frases Descritivas com Sujeito e Ação',
    description: 'Produzir frases completas com sujeito e ação a partir de uma cena.',
    instruction: 'Observe o ambiente da sua sala de aula e escreva 3 frases completas sobre o que está acontecendo.',
    sampleContent: [
      'Frase 1: __________________________________________________',
      'Frase 2: __________________________________________________',
      'Frase 3: __________________________________________________'
    ],
    rubric: [
      'Produziu exatamente as 3 frases propostas?',
      'Todas as frases contêm sujeito e ação (verbo)?',
      'Evitou a repetição excessiva da mesma palavra?'
    ]
  },
  {
    id: 'act-104',
    axis: 'Coesão',
    level: 'Avançado',
    bncc: 'EF04LP10',
    title: 'Unir frases com conectivos (e, mas, porque)',
    description: 'Usar conectivos para articular duas ideias em um único período.',
    instruction: 'Junte as duas frases em uma só usando o conectivo indicado entre parênteses.',
    sampleContent: [
      '1. Mariana estava com fome. Ela comeu uma fruta. (porque) ➔ _______________________________________',
      '2. Lucas queria ir ao parque. Estava chovendo muito. (mas) ➔ _______________________________________',
      '3. Fui à biblioteca. Peguei um livro emprestado. (e) ➔ _______________________________________'
    ],
    rubric: [
      'Usou o conectivo correto para o sentido desejado?',
      'Eliminou repetições desnecessárias ao unir as frases?',
      'A pontuação foi mantida adequadamente?'
    ]
  },
  {
    id: 'act-105',
    axis: 'Estrutura',
    level: 'Final',
    bncc: 'EF05LP12',
    title: 'Parágrafo Narrativo com Início, Meio e Fim',
    description: 'Produzir um parágrafo fluido com introdução, desenvolvimento e fecho.',
    instruction: 'Escreva uma pequena história sobre "Um passeio inesquecível". Siga o roteiro guiado abaixo.',
    sampleContent: [
      'Início (Era uma vez... / Certo dia...): ________________________________________________________________',
      'Meio (De repente / Então aconteceu que...): ___________________________________________________________',
      'Fim (Por fim / Foi assim que...): ____________________________________________________________________'
    ],
    rubric: [
      'O texto apresenta início, desenvolvimento e encerramento claros?',
      'Os parágrafos contêm frases bem estruturadas?',
      'Demonstra autonomia e boa pontuação?'
    ]
  }
];

const PRESET_TEMPLATES: PresetTemplate[] = [
  {
    name: 'Concordância Verbal & Sujeito',
    axis: 'Sintaxe',
    level: 'Básico',
    bncc: 'EF03LP08',
    title: 'Treino de Concordância entre Sujeito e Verbo',
    description: 'Atividade para adequar o verbo ao plural ou singular do sujeito da frase.',
    instruction: 'Escolha o verbo correto dentro do parênteses para completar a frase em concordância.',
    sampleContent: [
      '1. Os alunos (estudou / estudaram) bastante para a prova de Língua Portuguesa. ➔ ____________',
      '2. A professora (explicou / explicaram) o exercício para a turma. ➔ ____________',
      '3. Nós (vamos / vai) ao museu na próxima semana. ➔ ____________'
    ],
    rubric: [
      'Identificou a quantidade (singular ou plural) do sujeito?',
      'Flexionou o verbo corretamente em todas as frases?',
      'Conseguiu ler as frases com entonação fluida?'
    ]
  },
  {
    name: 'Conectivos de Causa e Oposição',
    axis: 'Coesão',
    level: 'Intermediário',
    bncc: 'EF04LP11',
    title: 'Uso dos Conectivos "Porém", "Portanto" e "Pois"',
    description: 'Desenvolvimento de coesão textual avançada com conjunções coordenativas.',
    instruction: 'Preencha as lacunas com o conectivo adequado (porém / portanto / pois).',
    sampleContent: [
      '1. Treinei bastante durante o mês, ______ consegui vencer o campeonato. (porém / portanto)',
      '2. Queria brincar no pátio, ______ a chuva começou de repente. (porém / portanto)',
      '3. Cheguei cedo à escola, ______ precisei entregar a tarefa antes do sinal. (pois / porém)'
    ],
    rubric: [
      'Diferenciou o sentido de oposição e de conclusão?',
      'Usou a vírgula antes dos conectivos adequadamente?',
      'Escreveu com caligrafia legível nas lacunas?'
    ]
  },
  {
    name: 'Pontuação: Vírgulas e Travessões',
    axis: 'Pontuação',
    level: 'Intermediário',
    bncc: 'EF03LP05',
    title: 'Pontuando Diálogos e Enumerações',
    description: 'Aplicação prática de vírgulas em listas e travessão para falas de personagens.',
    instruction: 'Coloque as vírgulas e os travessões nos locais corretos dos trechos abaixo.',
    sampleContent: [
      '1. Na mochila levei caderno lápis borracha e régua. ➔ ___________________________________',
      '2. O menino olhou para a mãe e disse: Quero ajudar a preparar o bolo. ➔ __________________',
      '3. Compramos maçãs bananas laranjas e uvas na feira. ➔ ___________________________________'
    ],
    rubric: [
      'Empregou a vírgula para separar elementos da lista?',
      'Usou o travessão para indicar o início da fala do personagem?',
      'Manteve a frase legível e organizada?'
    ]
  },
  {
    name: 'Ortografia: Emprego de R e RR',
    axis: 'Ortografia',
    level: 'Aquecimento',
    bncc: 'EF02LP03',
    title: 'Desafio Ortográfico: R forte ou r fraco?',
    description: 'Diferenciação sonora e escrita entre o R brando e o duplo RR.',
    instruction: 'Complete as palavras com R ou RR de acordo com a pronúncia correta.',
    sampleContent: [
      '1. O ca____o (carro) andou rápido pela estrada. (r / rr)',
      '2. A ca____a (cara) do palhaço estava engraçada. (r / rr)',
      '3. O fe____o (ferro) de passar estava bem quente. (r / rr)'
    ],
    rubric: [
      'Reconheceu o som forte entre vogais (RR)?',
      'Aplicou o R simples corretamente no som brando?',
      'Evoluiu na escrita sem hesitações?'
    ]
  }
];

const createReforcoActivity = (baseActivity: ActivityItem, attemptCount = 1): ActivityItem => {
  const now = Date.now();
  const newId = `act-ref-${now}`;
  return {
    id: newId,
    axis: baseActivity.axis,
    level: `Reforço Guiado #${attemptCount}`,
    bncc: baseActivity.bncc,
    title: `[REFORÇO ADAPTATIVO] ${baseActivity.title}`,
    description: `Atividade de apoio com mais mediação visual e passos divididos para superar o bloqueio em ${baseActivity.axis}.`,
    instruction: `Leia os exemplos em destaque e complete os exercícios com auxílio das dicas visualmente destacadas.`,
    sampleContent: [
      `Dica Guiada de Apoio: Observe a estrutura (Sujeito + Ação ➔ "O menino" + "corre no parque").`,
      `1. Complete com auxílio: [cachorro / O / latiu alto] ➔ ___________________________`,
      `2. Monte a frase passo a passo: O (sujeito) ______ (ação) no jardim. (brinca / casa)`,
      `3. Escreva 1 frase simples contendo uma pessoa e uma ação: ___________________________`
    ],
    rubric: [
      `Compreendeu o modelo do exemplo guiado?`,
      `Conseguiu identificar o sujeito e a ação com o apoio das dicas?`,
      `Demonstrou avanço em relação à tentativa anterior?`
    ],
    isCustom: true,
    createdAt: now,
    updatedAt: now
  };
};

const INITIAL_STUDENTS: StudentData[] = [];

export interface EvaluationState {
  itemIndex: number;
  activityId: string;
  itemId?: string;
  title: string;
  axis: string;
  level: string;
  bncc?: string;
  rubric: string[];
  description?: string;
  studentTask?: string;
}

// Lista de Administradores/Criadores autorizados a visualizar ferramentas de Marketing e Divulgação
const ADMIN_EMAILS = [
  'chicojambs@gmail.com'
];

const AXIS_SCORE_MAP: Record<string, number> = {
  Aquecimento: 1,
  Básico: 2,
  Intermediário: 3,
  Avançado: 4,
  Final: 5,
  'Bloqueado (Palavras Soltas)': 1,
  Bloqueado: 1,
  'Frases Curtas Sem Pontuação': 2,
  'Conectivos Básicos (E, Mas)': 2,
  'Frases Estruturadas': 3,
  'Conectivos Diversificados': 4,
  'Parágrafos Conectados': 4,
  'Texto Narrativo Fluido': 5,
  'Alfabético Consolidado': 4,
  'Em Desenvolvimento': 2,
  'Regra Direta': 3,
  'Bilhete e Legenda': 3
};

function resolveStudentAxisScore(val: any): number {
  if (typeof val === 'number' && !isNaN(val)) return Math.min(5, Math.max(1, val));
  if (val && typeof val === 'object' && typeof val.current === 'number') return Math.min(5, Math.max(1, val.current));
  if (typeof val === 'string') {
    if (AXIS_SCORE_MAP[val]) return AXIS_SCORE_MAP[val];
    const lower = val.toLowerCase();
    if (lower.includes('bloqueado')) return 1;
    if (lower.includes('básico') || lower.includes('basico') || lower.includes('curt')) return 2;
    if (lower.includes('estrutur') || lower.includes('intermedi')) return 3;
    if (lower.includes('avanç') || lower.includes('conect') || lower.includes('consolid')) return 4;
    if (lower.includes('fluido') || lower.includes('final')) return 5;
  }
  return 2;
}

function classifyStudentFerreiroMacro(student: StudentData): 'pre_silabico' | 'silabico' | 'silabico_alfabetico' | 'alfabetico' {
  const raw = `${student.writingHypothesis || ''} ${student.psychogenesisSubHypothesis || ''}`.toLowerCase();
  if (raw.includes('pré-sil') || raw.includes('pre-sil') || raw.includes('ps_') || raw.includes('grafismo')) {
    return 'pre_silabico';
  }
  if (raw.includes('silábico-alfab') || raw.includes('silabico-alfab') || raw.includes('silábica-alfab') || raw.includes('sa_')) {
    return 'silabico_alfabetico';
  }
  if (raw.includes('alfab')) {
    return 'alfabetico';
  }
  if (raw.includes('siláb') || raw.includes('silab') || raw.includes('s_')) {
    return 'silabico';
  }
  const letScore = resolveStudentAxisScore(student.axisLevels?.Letramento ?? student.axisLevels?.letramento);
  if (letScore <= 1) return 'pre_silabico';
  if (letScore === 2) return 'silabico';
  if (letScore === 3) return 'silabico_alfabetico';
  return 'alfabetico';
}

export default function App() {
  // Estado White Label: Unidades Escolares e Turmas Isoladas
  const [schools, setSchools] = useState<SchoolBranding[]>(() => {
    try {
      const saved = localStorage.getItem('escreva_plus_schools');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [activeSchoolId, setActiveSchoolId] = useState<string>(() => {
    try {
      return localStorage.getItem('escreva_plus_active_school_id') || '';
    } catch (e) {
      return '';
    }
  });
  const [classes, setClasses] = useState<ClassRoom[]>(() => {
    try {
      const saved = localStorage.getItem('escreva_plus_classes');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [activeClassId, setActiveClassId] = useState<string>(() => {
    try {
      return localStorage.getItem('escreva_plus_active_class_id') || '';
    } catch (e) {
      return '';
    }
  });

  // Estado de Atividades Customizadas
  const [customActivities, setCustomActivities] = useState<ActivityItem[]>(() => {
    try {
      const saved = localStorage.getItem('escreva_plus_custom_acts');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Lista Completa Unificada (Base + Banco de 50 por Eixo + Customizadas)
  const allActivities = useMemo(() => {
    return [...BASE_ACTIVITIES, ...GENERATED_50_PER_AXIS_BANK, ...customActivities];
  }, [customActivities]);

  // Estado de Alunos
  const [students, setStudents] = useState<StudentData[]>(() => {
    try {
      const saved = localStorage.getItem('escreva_plus_students');
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleaned = parsed.filter(
          (s: any) =>
            s.id !== 'est-01' &&
            s.id !== 'est-02' &&
            s.id !== 'pedro' &&
            s.id !== 'ana' &&
            s.id !== 'lucas' &&
            s.name !== 'Pedro Henrique Santos' &&
            s.name !== 'Maria Clara Oliveira' &&
            s.name !== 'Pedro Silva' &&
            s.name !== 'Ana Souza' &&
            s.name !== 'Lucas Oliveira'
        );
        return cleaned;
      }
      return INITIAL_STUDENTS;
    } catch (e) {
      return INITIAL_STUDENTS;
    }
  });

  // Estado de Autenticação Firebase do Usuário / Professor
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isGuestMode, setIsGuestMode] = useState<boolean>(false);
  const [isStorageHydrated, setIsStorageHydrated] = useState<boolean>(false);
  const [showBackupModal, setShowBackupModal] = useState<boolean>(false);
  const [hasPendingLocalData, setHasPendingLocalData] = useState<boolean>(false);
  const [localMigrationSnapshot, setLocalMigrationSnapshot] = useState<{
    students: StudentData[];
    customActivities: ActivityItem[];
    classes: ClassRoom[];
    schools: SchoolBranding[];
  } | null>(null);
  const [isMigratingToCloud, setIsMigratingToCloud] = useState<boolean>(false);

  const activeSchool = useMemo(
    () => schools.find((s) => s.id === activeSchoolId) || null,
    [schools, activeSchoolId]
  );

  const activeClass = useMemo(
    () => classes.find((c) => c.id === activeClassId) || classes[0] || null,
    [classes, activeClassId]
  );

  // Escutar Estado de Login do Firebase
  useEffect(() => {
    const unsub = subscribeToAuth((user) => {
      setAuthUser(user);
      setIsAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Hidratação e Auto-recuperação de Segurança do IndexedDB na inicialização
  useEffect(() => {
    let isMounted = true;

    async function hydrateStorage() {
      try {
        let candidateStudents = students;
        let candidateActivities = customActivities;

        if (candidateStudents.length === 0) {
          const idbStudents = await getItemIndexedDB<StudentData[]>('escreva_plus_students');
          if (idbStudents && idbStudents.length > 0) {
            candidateStudents = idbStudents;
          } else {
            const emergencySnaps = await scanEmergencyRecoverableData();
            if (emergencySnaps.length > 0 && emergencySnaps[0].students?.length > 0) {
              candidateStudents = emergencySnaps[0].students;
            }
          }
        }

        if (candidateActivities.length === 0) {
          const idbActs = await getItemIndexedDB<ActivityItem[]>('escreva_plus_custom_acts');
          if (idbActs && idbActs.length > 0) {
            candidateActivities = idbActs;
          }
        }

        if (isMounted) {
          if (candidateStudents.length > 0 && candidateStudents !== students) {
            setStudents(candidateStudents);
            notify(`✨ Auto-recuperação: ${candidateStudents.length} alunos restaurados da cópia de segurança local!`);
          }
          if (candidateActivities.length > 0 && candidateActivities !== customActivities) {
            setCustomActivities(candidateActivities);
          }
          setIsStorageHydrated(true);
        }
      } catch (err) {
        console.warn('Erro na hidratação de segurança do IndexedDB:', err);
        if (isMounted) setIsStorageHydrated(true);
      }
    }

    hydrateStorage();

    return () => {
      isMounted = false;
    };
  }, []);

  // Persistir escolas e turmas em localStorage
  useEffect(() => {
    try {
      localStorage.setItem('escreva_plus_schools', JSON.stringify(schools));
    } catch (e) {}
  }, [schools]);

  useEffect(() => {
    try {
      localStorage.setItem('escreva_plus_active_school_id', activeSchoolId);
    } catch (e) {}
  }, [activeSchoolId]);

  useEffect(() => {
    try {
      localStorage.setItem('escreva_plus_classes', JSON.stringify(classes));
    } catch (e) {}
  }, [classes]);

  useEffect(() => {
    try {
      localStorage.setItem('escreva_plus_active_class_id', activeClassId);
    } catch (e) {}
  }, [activeClassId]);

  // Salvar no LocalStorage + IndexedDB para modo offline/visitante resiliente (apenas após hidratação)
  useEffect(() => {
    if (!isStorageHydrated) return;
    try {
      localStorage.setItem('escreva_plus_custom_acts', JSON.stringify(customActivities));
    } catch (e) {}
    setItemIndexedDB('escreva_plus_custom_acts', customActivities);
  }, [customActivities, isStorageHydrated]);

  useEffect(() => {
    if (!isStorageHydrated) return;
    try {
      localStorage.setItem('escreva_plus_students', JSON.stringify(students));
    } catch (e) {}
    setItemIndexedDB('escreva_plus_students', students);

    if (students.length > 0) {
      saveSafetySnapshot(students, customActivities);
    }
  }, [students, customActivities, isStorageHydrated]);

  // Helpers de Persistência em Nuvem Isolada por Usuário OU por Escola White Label (/schools/{schoolId})
  const markGuestDirtyIfOffline = () => {
    if (!authUser) {
      try {
        localStorage.setItem('escreva_plus_guest_dirty', 'true');
      } catch (e) {}
    }
  };

  const persistStudentCloud = (st: StudentData) => {
    if (!authUser) {
      markGuestDirtyIfOffline();
      return;
    }
    if (activeSchoolId) {
      saveSchoolStudentToFirestore(activeSchoolId, st);
    } else {
      saveStudentToFirestore(authUser.uid, st);
    }
  };

  const removeStudentCloud = (studentId: string) => {
    if (!authUser) return;
    if (activeSchoolId) {
      deleteSchoolStudentFromFirestore(activeSchoolId, studentId);
    } else {
      deleteStudentFromFirestore(authUser.uid, studentId);
    }
  };

  const persistActivityCloud = (act: ActivityItem) => {
    if (!authUser) {
      markGuestDirtyIfOffline();
      return;
    }
    if (activeSchoolId) {
      saveSchoolCustomActivityToFirestore(activeSchoolId, act);
    } else {
      saveCustomActivityToFirestore(authUser.uid, act);
    }
  };

  const removeActivityCloud = (activityId: string) => {
    if (!authUser) return;
    if (activeSchoolId) {
      deleteSchoolCustomActivityFromFirestore(activeSchoolId, activityId);
    } else {
      deleteCustomActivityFromFirestore(authUser.uid, activityId);
    }
  };

  const persistClassCloud = (cls: ClassRoom) => {
    if (!authUser) {
      markGuestDirtyIfOffline();
      return;
    }
    if (activeSchoolId) {
      saveSchoolClassToFirestore(activeSchoolId, cls);
    } else {
      saveClassToFirestore(authUser.uid, cls);
    }
  };

  const removeClassCloud = (classId: string) => {
    if (!authUser) return;
    if (activeSchoolId) {
      deleteSchoolClassFromFirestore(activeSchoolId, classId);
    } else {
      deleteClassFromFirestore(authUser.uid, classId);
    }
  };

  // Sincronização em Tempo Real ISOLADA por Usuário OU Unidade Escolar no Firestore
  useEffect(() => {
    if (!authUser?.uid) return;

    // Detectar dados locais criados no Modo Visitante aguardando migração explícita
    let guestDirty = false;
    try {
      guestDirty = localStorage.getItem('escreva_plus_guest_dirty') === 'true';
    } catch (e) {}

    if (
      guestDirty &&
      (students.length > 0 || customActivities.length > 0 || classes.length > 0 || schools.length > 0)
    ) {
      setLocalMigrationSnapshot({
        students: [...students],
        customActivities: [...customActivities],
        classes: [...classes],
        schools: [...schools]
      });
      setHasPendingLocalData(true);
    }

    if (!activeSchoolId) {
      seedInitialStudentsIfEmpty(authUser.uid, INITIAL_STUDENTS);
    }

    const unsubSchools = subscribeToUserSchools(authUser.uid, (cloudSchools) => {
      if (cloudSchools && cloudSchools.length > 0) {
        setSchools(cloudSchools);
      }
    });

    const unsubStudents = activeSchoolId
      ? subscribeToSchoolStudents(activeSchoolId, (cloudStudents) => {
          setStudents(cloudStudents);
        })
      : subscribeToStudents(authUser.uid, (cloudStudents) => {
          if (cloudStudents && (cloudStudents.length > 0 || !guestDirty)) {
            setStudents(cloudStudents);
          }
        });

    const unsubClasses = activeSchoolId
      ? subscribeToSchoolClasses(activeSchoolId, (cloudClasses) => {
          setClasses(cloudClasses);
        })
      : subscribeToClasses(authUser.uid, (cloudClasses) => {
          if (cloudClasses && (cloudClasses.length > 0 || !guestDirty)) {
            setClasses(cloudClasses);
          }
        });

    const unsubActivities = activeSchoolId
      ? subscribeToSchoolCustomActivities(activeSchoolId, (cloudActivities) => {
          setCustomActivities(cloudActivities);
        })
      : subscribeToCustomActivities(authUser.uid, (cloudActivities) => {
          if (cloudActivities && (cloudActivities.length > 0 || !guestDirty)) {
            setCustomActivities(cloudActivities);
          }
        });

    const unsubLicense = authUser.email
      ? subscribeToUserLicense(authUser.email, (lic) => {
          setUserLicense(lic);
        })
      : () => {};

    syncUserProfileOnAuth(authUser, trialStart)
      .then((syncedStart) => {
        if (typeof syncedStart === 'number' && !isNaN(syncedStart) && syncedStart !== trialStart) {
          setTrialStart(syncedStart);
          try {
            localStorage.setItem(STORAGE_TRIAL_START_KEY, syncedStart.toString());
          } catch (e) {}
        }
      })
      .catch((err) => {
        console.warn('Não foi possível sincronizar perfil e início do teste no Firestore:', err);
      });

    return () => {
      unsubSchools();
      unsubStudents();
      unsubClasses();
      unsubActivities();
      unsubLicense();
    };
  }, [authUser, activeSchoolId]);

  const handleMigrateLocalToCloud = async () => {
    if (!authUser?.uid) return;
    setIsMigratingToCloud(true);
    try {
      const payload = localMigrationSnapshot || {
        students,
        customActivities,
        classes,
        schools
      };
      const result = await migrateLocalDataToCloud(authUser.uid, payload, activeSchoolId || undefined);
      try {
        localStorage.removeItem('escreva_plus_guest_dirty');
      } catch (e) {}
      setHasPendingLocalData(false);
      setLocalMigrationSnapshot(null);
      notify(`☁️ Migração concluída: ${result.migratedCount} registro(s) salvo(s) na nuvem com segurança!`);
    } catch (err) {
      console.error('Erro ao migrar dados locais para a nuvem:', err);
      notify('⚠️ Não foi possível concluir a migração agora. Tente novamente.');
    } finally {
      setIsMigratingToCloud(false);
    }
  };

  const handleDismissLocalMigration = () => {
    try {
      localStorage.removeItem('escreva_plus_guest_dirty');
    } catch (e) {}
    setHasPendingLocalData(false);
    setLocalMigrationSnapshot(null);
  };

  // Licença do Usuário e Painel de Controle de Compradores
  const [userLicense, setUserLicense] = useState<UserLicense | null>(null);
  const [showAdminLicenseModal, setShowAdminLicenseModal] = useState<boolean>(false);

  // Temporizador Global de 7 Dias Corridos (Tela Inteira)
  const [trialStart, setTrialStart] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TRIAL_START_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed)) return parsed;
      }
      const now = Date.now();
      localStorage.setItem(STORAGE_TRIAL_START_KEY, now.toString());
      return now;
    } catch (e) {
      return Date.now();
    }
  });

  const [trialTimeLeft, setTrialTimeLeft] = useState<TrialTimeLeft>(() =>
    calculateTrialTimeLeft(trialStart)
  );
  const [adminSimulateExpired, setAdminSimulateExpired] = useState<boolean>(false);

  useEffect(() => {
    const updateTimer = () => {
      setTrialTimeLeft(calculateTrialTimeLeft(trialStart));
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [trialStart]);

  // Navegação de Abas (Aula de Hoje como tela inicial)
  const [currentTab, setCurrentTab] = useState<'today' | 'dashboard' | 'diagnostic' | 'trail' | 'alfabetizacao' | 'library' | 'themes' | 'games' | 'empresas' | 'noticias'>('today');
  const [initialGameForView, setInitialGameForView] = useState<GameKey | undefined>(undefined);
  const [showSettingsMenu, setShowSettingsMenu] = useState<boolean>(false);
  const [literacyPrintActivity, setLiteracyPrintActivity] = useState<LiteracyActivity | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
    return students.length > 0 ? students[0].id : '';
  });

  // Progresso dos 3 passos iniciais ("Comece por aqui")
  const [onboardingSteps, setOnboardingSteps] = useState<OnboardingProgress>(() => {
    try {
      const saved = localStorage.getItem('escreva_plus_onboarding_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { mappedStudent: false, playedGame: false, printedSheet: false };
  });

  useEffect(() => {
    try {
      localStorage.setItem('escreva_plus_onboarding_v1', JSON.stringify(onboardingSteps));
    } catch {}
  }, [onboardingSteps]);

  const effectiveOnboarding: OnboardingProgress = useMemo(
    () => ({
      mappedStudent: onboardingSteps.mappedStudent || students.length > 0,
      playedGame: onboardingSteps.playedGame,
      printedSheet: onboardingSteps.printedSheet
    }),
    [onboardingSteps, students.length]
  );

  const markStudentMapped = () => {
    setOnboardingSteps((prev) => (prev.mappedStudent ? prev : { ...prev, mappedStudent: true }));
  };
  const markGamePlayed = () => {
    setOnboardingSteps((prev) => (prev.playedGame ? prev : { ...prev, playedGame: true }));
  };
  const markSheetPrinted = () => {
    setOnboardingSteps((prev) => (prev.printedSheet ? prev : { ...prev, printedSheet: true }));
  };

  useEffect(() => {
    if (students.length > 0) {
      if (!selectedStudentId || !students.some((s) => s.id === selectedStudentId)) {
        setSelectedStudentId(students[0].id);
      }
    } else {
      if (selectedStudentId !== '') {
        setSelectedStudentId('');
      }
    }
  }, [students, selectedStudentId]);

  // Filtros do Banco de Atividades + Favoritos e Recentes
  const [bankAxisFilter, setBankAxisFilter] = useState<string>('Todos');
  const [bankGradeFilter, setBankGradeFilter] = useState<'Todos' | '1º-2º' | '3º-5º'>('Todos');
  const [bankShowFavoritesOnly, setBankShowFavoritesOnly] = useState<boolean>(false);
  const [bankSearchQuery, setBankSearchQuery] = useState<string>('');
  const [bankOnlyUserCreated, setBankOnlyUserCreated] = useState<boolean>(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);

  const [favoriteActivityIds, setFavoriteActivityIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('escreva_plus_fav_activities_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [recentActivityIds, setRecentActivityIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('escreva_plus_recent_activities_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const toggleFavoriteActivity = (actId: string) => {
    setFavoriteActivityIds((prev) => {
      const exists = prev.includes(actId);
      const next = exists ? prev.filter((id) => id !== actId) : [actId, ...prev];
      try {
        localStorage.setItem('escreva_plus_fav_activities_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const recordRecentActivity = (actId: string) => {
    setRecentActivityIds((prev) => {
      const next = [actId, ...prev.filter((id) => id !== actId)].slice(0, 6);
      try {
        localStorage.setItem('escreva_plus_recent_activities_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Modais de Controle
  const [showGeneratorModal, setShowGeneratorModal] = useState<boolean>(false);
  const [showTutorialModal, setShowTutorialModal] = useState<boolean>(false);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showParentReportModal, setShowParentReportModal] = useState<boolean>(false);
  const [selectedPrintActivityId, setSelectedPrintActivityId] = useState<string>(BASE_ACTIVITIES[0].id);
  const [fontCase, setFontCase] = useState<'default' | 'uppercase' | 'lowercase'>('default');
  const [printBw, setPrintBw] = useState<boolean>(false);
  const [printPerPage, setPrintPerPage] = useState<1 | 2>(1);
  const [showIntruderAnswerKeyOnPrint, setShowIntruderAnswerKeyOnPrint] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfExportSuccess, setPdfExportSuccess] = useState<boolean>(false);
  const [evaluationModal, setEvaluationModal] = useState<EvaluationState | null>(null);
  const [evalAnswers, setEvalAnswers] = useState<Record<number, string>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deleteConfirmStudent, setDeleteConfirmStudent] = useState<{ id: string; name: string } | null>(null);
  const [deleteConfirmActivity, setDeleteConfirmActivity] = useState<ActivityItem | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState<boolean>(false);
  const [showMoreMenu, setShowMoreMenu] = useState<boolean>(false);
  const [diagnosticStep, setDiagnosticStep] = useState<1 | 2>(1);
  const [diagnosticMode, setDiagnosticMode] = useState<'quick' | 'complete'>('quick');
  const [inlineSavedLabel, setInlineSavedLabel] = useState<string | null>(null);
  const [diagnosticNameError, setDiagnosticNameError] = useState<string | null>(null);
  const [showDiagnosticModal, setShowDiagnosticModal] = useState<boolean>(false);
  const [showMarketingKitModal, setShowMarketingKitModal] = useState<boolean>(false);
  const [marketingKitInitialTab, setMarketingKitInitialTab] = useState<'carrossel' | 'gerador' | 'legendas' | 'proposta' | 'personalizar'>('carrossel');
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [legalModalTab, setLegalModalTab] = useState<'privacy' | 'terms' | null>(null);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);
  const [showPilotModal, setShowPilotModal] = useState<boolean>(false);
  const [showCreateClassModal, setShowCreateClassModal] = useState<boolean>(false);
  const [newClassForm, setNewClassForm] = useState<{ name: string; grade: GradeLevel; year: string }>({
    name: '',
    grade: '3º ano',
    year: '2027'
  });
  const [showGuestCloudPromptModal, setShowGuestCloudPromptModal] = useState<boolean>(false);
  const [guestCloudPromptDismissed, setGuestCloudPromptDismissed] = useState<boolean>(false);
  const [showLgpdConsentModal, setShowLgpdConsentModal] = useState<boolean>(false);
  const [pendingMappingMode, setPendingMappingMode] = useState<'tab' | 'modal' | null>(null);
  const [pendingStudentSubmission, setPendingStudentSubmission] = useState<boolean>(false);
  const [authErrorModal, setAuthErrorModal] = useState<{
    title: string;
    message: string;
    code?: string;
    isPopupBlocked?: boolean;
  } | null>(null);

  // Função robusta de Login com Google
  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthErrorModal(null);
    try {
      const result = await loginWithGoogle();
      if (result?.user) {
        notify(`✨ Bem-vindo(a), ${result.user.displayName || result.user.email}! Seu banco de dados privado foi ativado.`);
        setShowAuthModal(false);
        setShowGuestCloudPromptModal(false);
      }
    } catch (err) {
      const errInfo = getAuthErrorMessage(err);
      console.error('Falha no login com Google:', err);
      setAuthErrorModal(errInfo);
      setShowAuthModal(true);
      notify(`⚠️ ${errInfo.title}: ${errInfo.message.slice(0, 60)}...`);
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Portões pré-mapeamento: 1) Convite nuvem no Modo Visitante (antes do 1º aluno) e 2) Consentimento LGPD da turma
  const openStudentMappingFlow = (mode: 'tab' | 'modal' = 'tab') => {
    if (!authUser && !guestCloudPromptDismissed && students.length === 0) {
      setPendingMappingMode(mode);
      setShowGuestCloudPromptModal(true);
      return;
    }

    if (!activeClass || !activeClass.lgpdConsentAt) {
      setPendingMappingMode(mode);
      setShowLgpdConsentModal(true);
      return;
    }

    if (mode === 'modal') {
      setShowDiagnosticModal(true);
    } else {
      setDiagnosticStep(1);
      setDiagnosticNameError(null);
      setCurrentTab('diagnostic');
    }
  };

  const handleConfirmLgpdConsent = (confirmedBy: string) => {
    const nowIso = new Date().toISOString();
    const dpo = activeSchool?.dpoContact || '[a preencher]';

    if (activeClass) {
      const updatedClass: ClassRoom = {
        ...activeClass,
        lgpdConsentAt: nowIso,
        lgpdConsentConfirmedBy: confirmedBy,
        lgpdDpoContact: dpo
      };
      setClasses((prev) => prev.map((c) => (c.id === updatedClass.id ? updatedClass : c)));
      persistClassCloud(updatedClass);
    } else {
      const defaultClass: ClassRoom = {
        id: `turma-${Date.now()}`,
        name: '3º Ano A - Turma Principal',
        grade: '3º ano',
        year: '2027',
        schoolName: activeSchool?.name || 'Escreva+',
        schoolId: activeSchool?.id,
        lgpdConsentAt: nowIso,
        lgpdConsentConfirmedBy: confirmedBy,
        lgpdDpoContact: dpo
      };
      setClasses((prev) => [defaultClass, ...prev]);
      setActiveClassId(defaultClass.id);
      persistClassCloud(defaultClass);
    }

    setShowLgpdConsentModal(false);
    notify('Consentimento LGPD registrado para esta turma!');

    if (pendingStudentSubmission) {
      setPendingStudentSubmission(false);
      // Re-dispara criação do aluno diretamente
      createStudentRecord(activeClass?.id || activeClassId);
      return;
    }

    if (pendingMappingMode === 'modal') {
      setShowDiagnosticModal(true);
    } else if (pendingMappingMode === 'tab') {
      setDiagnosticStep(1);
      setDiagnosticNameError(null);
      setCurrentTab('diagnostic');
    }
    setPendingMappingMode(null);
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newClassForm.name.trim() || `${newClassForm.grade.toUpperCase()} - Nova Turma`;
    const newClass: ClassRoom = {
      id: `turma-${Date.now()}`,
      name: cleanName,
      grade: newClassForm.grade,
      year: newClassForm.year || '2027',
      schoolName: activeSchool?.name || 'Escreva+',
      schoolId: activeSchool?.id
    };
    setClasses((prev) => [newClass, ...prev]);
    setActiveClassId(newClass.id);
    persistClassCloud(newClass);
    setNewClassForm({ name: '', grade: '3º ano', year: '2027' });
    setShowCreateClassModal(false);
    notify(`Turma "${newClass.name}" criada com sucesso!`);
  };

  const handleSaveSchool = (school: SchoolBranding) => {
    setSchools((prev) => {
      const exists = prev.some((s) => s.id === school.id);
      return exists ? prev.map((s) => (s.id === school.id ? school : s)) : [school, ...prev];
    });
    setActiveSchoolId(school.id);
    if (authUser?.uid) {
      saveSchoolToFirestore(authUser.uid, school);
    } else {
      markGuestDirtyIfOffline();
    }
    notify(`Marca da unidade "${school.name}" salva e aplicada aos documentos A4!`);
  };

  const handleDeleteSchool = (schoolId: string) => {
    setSchools((prev) => prev.filter((s) => s.id !== schoolId));
    if (activeSchoolId === schoolId) {
      setActiveSchoolId('');
    }
    if (authUser?.uid) {
      deleteSchoolFromFirestore(schoolId);
    }
    notify('Unidade escolar removida.');
  };

  const handleSelectSchool = (nextSchoolId: string) => {
    if (nextSchoolId === activeSchoolId) return;
    if (authUser?.uid) {
      // Isolamento estrito ao alternar unidade no Firestore
      setStudents([]);
      setClasses([]);
      setCustomActivities([]);
      setSelectedStudentId('');
      setActiveClassId('');
    }
    setActiveSchoolId(nextSchoolId);
    const target = schools.find((s) => s.id === nextSchoolId);
    notify(
      target
        ? `Unidade ativa alterada para: ${target.name} (dados isolados).`
        : 'Espaço individual do professor ativado.'
    );
  };

  // Modo Gravação / Visão do Usuário (Permite ocultar menus de admin para gravação de tela)
  const [recordingMode, setRecordingMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('escreva_plus_recording_mode') === 'true';
    }
    return false;
  });

  // Verificação de Acesso Exclusivo de Administrador/Criador (Apenas para o criador da plataforma)
  const isRealAdmin = useMemo(() => {
    if (!authUser?.email) {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (params.get('admin') === 'true' || localStorage.getItem('escreva_plus_admin') === 'true') {
          return true;
        }
      }
      return false;
    }
    return ADMIN_EMAILS.includes(authUser.email.toLowerCase().trim());
  }, [authUser]);

  // Verificação estrita do ADM Master autenticado (para controles sensíveis de teste/expiração)
  const isMasterAdmin = useMemo(() => {
    if (!authUser?.email) return false;
    return ADMIN_EMAILS.includes(authUser.email.toLowerCase().trim());
  }, [authUser]);

  // Se o Modo Gravação estiver ativo, oculta os controles administrativos
  const isUserAdmin = isRealAdmin && !recordingMode;
  const showMasterTrialControls = isMasterAdmin && !recordingMode;

  const handleSimulateTrialExpired = () => {
    if (!isMasterAdmin) return;
    setAdminSimulateExpired(true);
    notify('Simulação ADM Master ativada: visualizando tela inteira de teste expirado.');
  };

  const handleResetTrial = () => {
    if (!isMasterAdmin) return;
    const now = Date.now();
    setTrialStart(now);
    setAdminSimulateExpired(false);
    try {
      localStorage.setItem(STORAGE_TRIAL_START_KEY, now.toString());
    } catch (e) {}
    if (authUser?.uid) {
      syncUserTrialStart(authUser.uid, now, authUser.email, true).catch(() => {});
    }
    notify('Período de teste de 7 dias reiniciado pelo ADM Master.');
  };

  const hasPaidLicense = userLicense?.status === 'active';
  const isBlockedByLicense = userLicense?.status === 'blocked';
  const isAppLockedByTrial = isMasterAdmin
    ? adminSimulateExpired
    : !hasPaidLicense && (trialTimeLeft.isExpired || isBlockedByLicense);

  const effectiveTimeLeft: TrialTimeLeft = adminSimulateExpired
    ? { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true, totalMs: 0 }
    : trialTimeLeft;

  // Form de Novo Aluno (Com Dupla Classificação: BNCC + Psicogênese Ponto A & Ponto B + Amostra)
  const [newStudentForm, setNewStudentForm] = useState({
    name: '',
    grade: '3º Ano EF',
    targetLevel: 'Frases Completas e Coesão',
    psychogenesisId: 'ps_unigrafica',
    customPointB: '',
    currentSyntax: 'Bloqueado (Palavras Soltas)',
    currentCohesion: 'Bloqueado',
    writingSample: ''
  });

  // Auto-salvamento contínuo do formulário inline de diagnóstico
  useEffect(() => {
    if (currentTab !== 'diagnostic') return;
    const hasDraftData = Boolean(newStudentForm.name.trim() || newStudentForm.writingSample.trim());
    if (!hasDraftData) return;

    const now = new Date();
    const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const draftPayload: DiagnosticDraftPayload = {
      mode: diagnosticMode === 'quick' ? 'Modo Rápido' : 'Raio-X',
      name: newStudentForm.name,
      grade: (newStudentForm.grade.toLowerCase().replace(' ef', '') as GradeLevel) || '3º ano',
      targetClassId: activeClass?.id || '',
      notes: '',
      writingSample: newStudentForm.writingSample,
      selectedPsychogenesisId: newStudentForm.psychogenesisId,
      selectedTargetPsychogenesisId:
        newStudentForm.customPointB || getPsychogenesisSubHypothesisById(newStudentForm.psychogenesisId).expectedPointBId,
      raioXAnswers: {},
      manualAxisLevels: inferAxisLevelsFromHypothesis(newStudentForm.psychogenesisId),
      updatedAt: now.toISOString()
    };

    try {
      localStorage.setItem(DIAGNOSTIC_DRAFT_STORAGE_KEY, JSON.stringify(draftPayload));
      setInlineSavedLabel(timeStr);
    } catch {}

    if (!authUser?.uid) return;
    const timer = setTimeout(() => {
      saveDiagnosticDraftToFirestore(authUser.uid, draftPayload).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [currentTab, newStudentForm, diagnosticMode, activeClass?.id, authUser?.uid]);

  // Form do Gerador de Fichas
  const [genForm, setGenForm] = useState<{
    creationMode: 'standard' | 'sound_intruder';
    title: string;
    axis: string;
    level: string;
    bncc: string;
    description: string;
    instruction: string;
    exerciseCount: number;
    exerciseLines: string[];
    rubric1: string;
    rubric2: string;
    rubric3: string;
    intruderDifficulty: SoundIntruderDifficulty;
    intruderCount: number;
    intruderWritingSpace: SoundIntruderWritingSpace;
    intruderShowTip: boolean;
    intruderExercises: SoundIntruderExercise[];
  }>({
    creationMode: 'standard',
    title: '',
    axis: 'Sintaxe',
    level: 'Básico',
    bncc: 'EF03LP09',
    description: '',
    instruction: '',
    exerciseCount: 5,
    exerciseLines: generateExerciseList('sintaxe', 'Básico', 5),
    rubric1: 'Demonstrou atenção e autonomia ao responder?',
    rubric2: 'Aplica as regras do eixo trabalhado?',
    rubric3: 'Apresenta escrita legível e limpa?',
    intruderDifficulty: 'Fácil',
    intruderCount: 5,
    intruderWritingSpace: 'intruder_and_rhyme',
    intruderShowTip: false,
    intruderExercises: generateSoundIntruderExercises('Fácil', 5)
  });

  const openNewGeneratorModal = (mode: 'standard' | 'sound_intruder' = 'standard') => {
    setEditingActivityId(null);
    if (mode === 'sound_intruder') {
      const initialDiff: SoundIntruderDifficulty = 'Fácil';
      const initialCount = 5;
      const initialExercises = generateSoundIntruderExercises(initialDiff, initialCount);
      setGenForm({
        creationMode: 'sound_intruder',
        title: 'Intruso Sonoro: Caça à Rima Perdida',
        axis: 'Letramento',
        level: initialDiff,
        bncc: 'EF01LP13',
        description: 'Identificação da palavra que não pertence à família sonora de rimas com registro escrito.',
        instruction: 'Leia as palavras de cada quadro, circule a palavra intrusa (que não rima) e preencha o espaço de escrita.',
        exerciseCount: initialCount,
        exerciseLines: initialExercises.map((ex, i) => formatSoundIntruderLine(ex, i)),
        rubric1: 'Identificou e circulou a palavra intrusa em cada grupo?',
        rubric2: 'Escreveu uma nova palavra que rima com a família sonora?',
        rubric3: 'Manteve escrita legível nos espaços pautados?',
        intruderDifficulty: initialDiff,
        intruderCount: initialCount,
        intruderWritingSpace: 'intruder_and_rhyme',
        intruderShowTip: false,
        intruderExercises: initialExercises
      });
    } else {
      setGenForm({
        creationMode: 'standard',
        title: '',
        axis: 'Sintaxe',
        level: 'Básico',
        bncc: 'EF03LP09',
        description: '',
        instruction: '',
        exerciseCount: 5,
        exerciseLines: generateExerciseList('sintaxe', 'Básico', 5),
        rubric1: 'Demonstrou atenção e autonomia ao responder?',
        rubric2: 'Aplica as regras do eixo trabalhado?',
        rubric3: 'Apresenta escrita legível e limpa?',
        intruderDifficulty: 'Fácil',
        intruderCount: 5,
        intruderWritingSpace: 'intruder_and_rhyme',
        intruderShowTip: false,
        intruderExercises: generateSoundIntruderExercises('Fácil', 5)
      });
    }
    setShowGeneratorModal(true);
  };

  // Passos do Tutorial Guiado
  const [activeTutorialStep, setActiveTutorialStep] = useState(0);

  const activeStudent = useMemo(() => {
    if (!students || students.length === 0) return null;
    return students.find((s) => s.id === selectedStudentId) || students[0] || null;
  }, [students, selectedStudentId]);

  const printActivity = useMemo(() => {
    return allActivities.find((a) => a.id === selectedPrintActivityId) || allActivities[0];
  }, [allActivities, selectedPrintActivityId]);

  // Toast Helper
  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // FUNÇÃO DE AJUSTE AUTOMÁTICO DE TELA E IFRAME
  const handleAutoAdjustScreen = () => {
    try {
      // 1. Calcular dimensões reais do documento/conteúdo
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        document.body.offsetHeight,
        document.documentElement.offsetHeight,
        document.getElementById('root')?.scrollHeight || 0
      );
      const docWidth = document.documentElement.clientWidth || window.innerWidth;

      // 2. Comunicar com o iFrame pai (Google Sites, Canvas, Blogger, WordPress, etc)
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'resize', height: docHeight, width: docWidth }, '*');
        window.parent.postMessage({ action: 'setHeight', height: docHeight }, '*');
        window.parent.postMessage(`resize:${docHeight}`, '*');
      }

      // 3. Suporte para Host Google Apps Script / Google Sites
      if ((window as any).google?.script?.host?.setHeight) {
        (window as any).google.script.host.setHeight(docHeight);
      }

      // 4. Forçar evento de resize no browser
      window.dispatchEvent(new Event('resize'));

      notify(`✨ Ajuste automático de tela concluído! (${docWidth}px × ${docHeight}px)`);
    } catch (err) {
      console.warn('Erro ao recalcular dimensões da tela:', err);
    }
  };

  // Monitoramento Contínuo para Ajuste Dinâmico de Altura
  useEffect(() => {
    const syncScreenDimensions = () => {
      const height = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        document.getElementById('root')?.scrollHeight || 0
      );
      if (height > 0) {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'resize', height, width: window.innerWidth }, '*');
        }
        if ((window as any).google?.script?.host?.setHeight) {
          (window as any).google.script.host.setHeight(height);
        }
      }
    };

    syncScreenDimensions();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        syncScreenDimensions();
      });
      observer.observe(document.body);
    }

    window.addEventListener('resize', syncScreenDimensions);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', syncScreenDimensions);
    };
  }, [currentTab, showGeneratorModal, showPrintModal, showParentReportModal, evaluationModal]);

  // Carregar Turma de Exemplo em 1 Clique [DEMONSTRAÇÃO]
  const handleLoadDemoClass = () => {
    setClasses((prev) => {
      if (prev.some((c) => c.id === DEMO_CLASS_ID)) return prev;
      return [DEMO_SCHOOL_CLASS, ...prev];
    });
    setActiveClassId(DEMO_CLASS_ID);

    const demoStudentData: StudentData = {
      id: DEMO_STUDENT.id,
      name: DEMO_STUDENT.name,
      grade: '2º Ano EF',
      classId: DEMO_STUDENT.classId,
      targetLevel: 'Frases Completas e Coesão',
      writingHypothesis: DEMO_STUDENT.writingHypothesis,
      targetWritingHypothesis: DEMO_STUDENT.targetWritingHypothesis,
      psychogenesisSubHypothesis: DEMO_STUDENT.psychogenesisSubHypothesis,
      writingSample: DEMO_STUDENT.writingSample,
      isDemo: true,
      notes: DEMO_STUDENT.notes,
      axisLevels: {
        Letramento: 'Silábico-Alfabético',
        Sintaxe: 'Frases Curtas Sem Pontuação',
        Coesão: 'Conectivos Básicos (E, Mas)',
        Estrutura: 'Em Desenvolvimento',
        Pontuação: 'Básico',
        Ortografia: 'Regra Direta',
        Gênero: 'Bilhete e Legenda'
      },
      trail: [
        { activityId: 'act-101', status: 'approved', score: 95 },
        { activityId: 'act-102', status: 'active', score: null },
        { activityId: 'act-103', status: 'locked', score: null }
      ]
    };

    setStudents((prev) => {
      if (prev.some((s) => s.id === DEMO_STUDENT_ID)) return prev;
      return [demoStudentData, ...prev];
    });
    setSelectedStudentId(DEMO_STUDENT_ID);
    markStudentMapped();
    notify('Turma de exemplo [DEMONSTRAÇÃO] pronta para explorar!');
  };

  // Salvar Feedback Rápido ("Deu certo com a turma?")
  const handleSaveQuickFeedback = (entry: {
    contextType: 'game' | 'sheet' | 'lesson';
    contextId: string;
    contextTitle: string;
    rating: FeedbackRating;
    createdAt: string;
  }) => {
    if (authUser?.uid) {
      saveQuickFeedbackToFirestore(authUser.uid, {
        id: `fb-${Date.now()}`,
        ...entry
      }).catch(() => {});
    }
  };

  // Abrir Visualizador A4 de Impressão
  const handleOpenPrintPreview = (actId: string) => {
    setSelectedPrintActivityId(actId);
    recordRecentActivity(actId);
    setShowPrintModal(true);
  };

  // Executar Impressão Nativa (A4)
  const executeDirectPrint = () => {
    markSheetPrinted();
    printElement('printable-a4-sheet');
  };

  // Exportar Ficha como PDF (.pdf)
  const executeExportPDF = async () => {
    markSheetPrinted();
    const title = printActivity?.title || 'ficha-atividade';
    const filename = `ficha-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
    try {
      setIsExportingPdf(true);
      notify('Iniciando geração do arquivo PDF da ficha de atividade...');
      const success = await exportToPDF('printable-a4-sheet', filename);
      if (success) {
        setPdfExportSuccess(true);
        notify('✓ Arquivo PDF exportado e salvo com sucesso!');
        setTimeout(() => setPdfExportSuccess(false), 6000);
      } else {
        notify('Ficha enviada para impressão / download.');
      }
    } catch (err) {
      notify('Erro ao gerar arquivo PDF da ficha.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Exportar Ficha como Word (.doc)
  const executeExportDoc = () => {
    markSheetPrinted();
    const title = printActivity?.title || 'Ficha de Atividade';
    const filename = `ficha-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
    exportToDoc('printable-a4-sheet', title, filename);
    notify('Download do arquivo Word (.doc) iniciado!');
  };

  // Copiar Texto da Ficha
  const copySheetTextToClipboard = () => {
    if (!printActivity) return;
    const formattedText = `===========================================================
FICHA DE EXERCÍCIO PEDAGÓGICO - PLATAFORMA ESCREVA+
===========================================================
ESCOLA: ___________________________________________________
ALUNO(A): ${activeStudent ? activeStudent.name : '___________________________'}
TURMA: ${activeStudent ? activeStudent.grade : '3º Ano EF'}
EIXO: ${printActivity.axis} | NÍVEL: ${printActivity.level} | BNCC: ${printActivity.bncc}
TÍTULO: ${printActivity.title}
INSTRUÇÃO: ${printActivity.instruction || printActivity.description}

EXERCÍCIOS PARA O ALUNO:
${printActivity.sampleContent.map((item, idx) => `${idx + 1}. ${item}`).join('\n\n')}

CRITÉRIOS DE AVALIAÇÃO DA PROFESSORA:
${printActivity.rubric.map((r, idx) => `[  ] ${idx + 1}. ${r}`).join('\n')}
===========================================================`;

    navigator.clipboard.writeText(formattedText).then(() => {
      notify(' Conteúdo da Ficha copiado para a área de transferência!');
    });
  };

  // Submeter Criação ou Edição de Ficha no Gerador
  const handleCreateCustomActivity = (e: React.FormEvent, shouldPrint: boolean = false) => {
    e.preventDefault();

    const isSoundIntruder = genForm.creationMode === 'sound_intruder';
    const cleanTitle = genForm.title.trim() || (isSoundIntruder ? 'Intruso Sonoro: Caça à Rima Perdida' : '');
    if (!cleanTitle) return;

    const validLines = genForm.exerciseLines.filter((line) => line.trim().length > 0);
    const finalContent = isSoundIntruder
      ? genForm.intruderExercises.map((ex, idx) => formatSoundIntruderLine(ex, idx))
      : validLines.length > 0
      ? validLines
      : generateExerciseList(genForm.axis, genForm.level, genForm.exerciseCount);

    const effectiveAxis = isSoundIntruder ? 'Letramento' : genForm.axis;
    const effectiveLevel = isSoundIntruder ? genForm.intruderDifficulty : genForm.level;
    const effectiveBncc = genForm.bncc || (isSoundIntruder ? 'EF01LP13' : 'EF03LP01');
    const now = Date.now();

    if (editingActivityId) {
      // Atualizar ficha existente
      const existing = customActivities.find((c) => c.id === editingActivityId);
      const updatedAct: ActivityItem = {
        id: editingActivityId,
        axis: effectiveAxis,
        level: effectiveLevel,
        bncc: effectiveBncc,
        title: cleanTitle,
        description:
          genForm.description ||
          (isSoundIntruder
            ? `Atividade de Intruso Sonoro com ${genForm.intruderExercises.length} grupos de rimas (${genForm.intruderDifficulty}) e ${getWritingSpaceLabel(genForm.intruderWritingSpace)}.`
            : `Ficha de intervenção com ${finalContent.length} exercícios de ${genForm.axis} no nível ${genForm.level}.`),
        instruction:
          genForm.instruction ||
          (isSoundIntruder
            ? 'Leia as palavras de cada quadro, circule a palavra intrusa (que não rima) e utilize o espaço de escrita.'
            : 'Leia com atenção e responda aos exercícios propostos.'),
        sampleContent: finalContent,
        rubric: [
          genForm.rubric1 || 'Aplica as regras do eixo trabalhado?',
          genForm.rubric2 || 'Demonstrou autonomia no preenchimento?',
          genForm.rubric3 || 'Apresenta escrita legível e limpa?'
        ],
        isCustom: true,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        ...(isSoundIntruder
          ? {
              activityType: 'sound_intruder' as const,
              writingSpaceMode: genForm.intruderWritingSpace,
              showRhymeTip: genForm.intruderShowTip,
              intruderExercises: genForm.intruderExercises
            }
          : {
              activityType: 'standard' as const
            })
      };

      setCustomActivities((prev) => prev.map((c) => (c.id === editingActivityId ? updatedAct : c)));
      persistActivityCloud(updatedAct);
      setSelectedPrintActivityId(updatedAct.id);
      setShowGeneratorModal(false);
      setEditingActivityId(null);
      if (shouldPrint) {
        setShowPrintModal(true);
      }
      notify(` Ficha "${updatedAct.title}" atualizada com sucesso no Banco de Atividades!`);
    } else {
      // Criar nova ficha
      const newId = `act-custom-${now}`;
      const newAct: ActivityItem = {
        id: newId,
        axis: effectiveAxis,
        level: effectiveLevel,
        bncc: effectiveBncc,
        title: isSoundIntruder
          ? `${cleanTitle} (${genForm.intruderExercises.length} Grupos • ${genForm.intruderDifficulty})`
          : `${cleanTitle} (${finalContent.length} Q. • ${genForm.level})`,
        description:
          genForm.description ||
          (isSoundIntruder
            ? `Atividade de Intruso Sonoro com ${genForm.intruderExercises.length} grupos de rimas (${genForm.intruderDifficulty}) e ${getWritingSpaceLabel(genForm.intruderWritingSpace)}.`
            : `Ficha de intervenção com ${finalContent.length} exercícios de ${genForm.axis} no nível ${genForm.level}.`),
        instruction:
          genForm.instruction ||
          (isSoundIntruder
            ? 'Leia as palavras de cada quadro, circule a palavra intrusa (que não rima) e utilize o espaço de escrita.'
            : 'Leia com atenção e responda aos exercícios propostos.'),
        sampleContent: finalContent,
        rubric: [
          genForm.rubric1 || 'Aplica as regras do eixo trabalhado?',
          genForm.rubric2 || 'Demonstrou autonomia no preenchimento?',
          genForm.rubric3 || 'Apresenta escrita legível e limpa?'
        ],
        isCustom: true,
        createdAt: now,
        updatedAt: now,
        ...(isSoundIntruder
          ? {
              activityType: 'sound_intruder' as const,
              writingSpaceMode: genForm.intruderWritingSpace,
              showRhymeTip: genForm.intruderShowTip,
              intruderExercises: genForm.intruderExercises
            }
          : {
              activityType: 'standard' as const
            })
      };

      setCustomActivities((prev) => [newAct, ...prev]);
      persistActivityCloud(newAct);
      setSelectedPrintActivityId(newAct.id);
      setShowGeneratorModal(false);
      if (shouldPrint) {
        setShowPrintModal(true);
      }
      notify(` Nova Ficha "${newAct.title}" com ${finalContent.length} exercícios criada e salva no Banco!`);
    }

    setGenForm({
      creationMode: 'standard',
      title: '',
      axis: 'Sintaxe',
      level: 'Básico',
      bncc: 'EF03LP09',
      description: '',
      instruction: '',
      exerciseCount: 5,
      exerciseLines: generateExerciseList('sintaxe', 'Básico', 5),
      rubric1: 'Demonstrou atenção e autonomia ao responder?',
      rubric2: 'Aplica as regras do eixo trabalhado?',
      rubric3: 'Apresenta escrita legível e limpa?',
      intruderDifficulty: 'Fácil',
      intruderCount: 5,
      intruderWritingSpace: 'intruder_and_rhyme',
      intruderShowTip: false,
      intruderExercises: generateSoundIntruderExercises('Fácil', 5)
    });
  };

  // Abrir Modal de Edição de Ficha Customizada
  const handleEditCustomActivity = (act: ActivityItem) => {
    setEditingActivityId(act.id);
    const isIntruder = act.activityType === 'sound_intruder' && (act.intruderExercises?.length || 0) > 0;
    setGenForm({
      creationMode: isIntruder ? 'sound_intruder' : 'standard',
      title: act.title,
      axis: act.axis,
      level: act.level,
      bncc: act.bncc,
      description: act.description,
      instruction: act.instruction,
      exerciseCount: act.sampleContent?.length || 5,
      exerciseLines: act.sampleContent && act.sampleContent.length > 0 ? [...act.sampleContent] : generateExerciseList(act.axis, act.level, 5),
      rubric1: act.rubric?.[0] || 'Aplica as regras do eixo trabalhado?',
      rubric2: act.rubric?.[1] || 'Demonstrou autonomia no preenchimento?',
      rubric3: act.rubric?.[2] || 'Apresenta escrita legível e limpa?',
      intruderDifficulty: (act.level as SoundIntruderDifficulty) || 'Fácil',
      intruderCount: act.intruderExercises?.length || 5,
      intruderWritingSpace: act.writingSpaceMode || 'intruder_and_rhyme',
      intruderShowTip: Boolean(act.showRhymeTip),
      intruderExercises:
        act.intruderExercises && act.intruderExercises.length > 0
          ? act.intruderExercises
          : generateSoundIntruderExercises('Fácil', 5)
    });
    setShowGeneratorModal(true);
  };

  // Excluir Ficha Customizada do Banco (confirmação in-app)
  const handleDeleteCustomActivity = (act: ActivityItem) => {
    setDeleteConfirmActivity(act);
  };

  const confirmDeleteCustomActivity = () => {
    if (!deleteConfirmActivity) return;
    const act = deleteConfirmActivity;
    setCustomActivities((prev) => prev.filter((c) => c.id !== act.id));
    removeActivityCloud(act.id);
    setDeleteConfirmActivity(null);
    notify(`Ficha "${act.title}" excluída com sucesso do Banco.`);
  };

  // Aplicar modelo pronto no gerador
  const applyPresetToGenForm = (preset: PresetTemplate) => {
    const presetLines = preset.sampleContent.length > 0 ? preset.sampleContent : generateExerciseList(preset.axis, preset.level, 5);
    setGenForm((prev) => ({
      ...prev,
      creationMode: 'standard',
      title: preset.title,
      axis: preset.axis,
      level: preset.level,
      bncc: preset.bncc,
      description: preset.description,
      instruction: preset.instruction,
      exerciseCount: presetLines.length,
      exerciseLines: presetLines,
      rubric1: preset.rubric[0] || '',
      rubric2: preset.rubric[1] || '',
      rubric3: preset.rubric[2] || ''
    }));
  };

  // Adicionar atividade do Banco diretamente para a Trilha do Aluno
  const addActivityToStudentTrail = (activityId: string) => {
    if (!activeStudent) return;

    const alreadyInTrail = activeStudent.trail.some((t) => t.activityId === activityId);
    if (alreadyInTrail) {
      notify(` Esta ficha já está na trilha do aluno ${activeStudent.name}!`);
      return;
    }

    setStudents((prev) => prev.map((s) => {
      if (s.id !== activeStudent.id) return s;
      const updated = {
        ...s,
        trail: [
          ...s.trail,
          { activityId, status: 'active' as const, score: null }
        ]
      };
      persistStudentCloud(updated);
      return updated;
    }));

    notify(` Ficha adicionada com sucesso à Trilha de ${activeStudent.name}!`);
  };

  // Substituir Atividade na Trilha por outra do mesmo eixo a partir do Banco de 50
  const handleReplaceActivity = (activityId: string) => {
    if (!activeStudent) return;
    const currentAct = allActivities.find((a) => a.id === activityId);
    if (!currentAct) return;

    const usedIds = new Set(activeStudent.trail.map((t) => t.activityId));

    // Buscar no banco de 50 modelo do mesmo eixo que ainda não esteja na trilha
    const axisCandidates = allActivities.filter(
      (a) => a.axis.toLowerCase() === currentAct.axis.toLowerCase() && !usedIds.has(a.id)
    );

    let replacementAct: ActivityItem;
    if (axisCandidates.length > 0) {
      replacementAct = axisCandidates[Math.floor(Math.random() * axisCandidates.length)];
    } else {
      replacementAct = createReforcoActivity(currentAct, 1);
      setCustomActivities((prev) => [...prev, replacementAct]);
      persistActivityCloud(replacementAct);
    }

    setStudents((prev) => prev.map((s) => {
      if (s.id !== activeStudent.id) return s;
      const updatedTrail = s.trail.map((t) => {
        if (t.activityId === activityId) {
          return { ...t, activityId: replacementAct.id, status: 'active' as const, score: null };
        }
        return t;
      });
      const updatedStudent = { ...s, trail: updatedTrail };
      persistStudentCloud(updatedStudent);
      return updatedStudent;
    }));

    setSelectedPrintActivityId(replacementAct.id);
    notify(` Atividade substituída com sucesso por nova proposta do eixo ${currentAct.axis}!`);
  };

  const createStudentRecord = (resolvedClassId?: string) => {
    if (!newStudentForm.name.trim()) return;

    const newId = `est-${Date.now()}`;
    const selectedPsycho = getPsychogenesisSubHypothesisById(newStudentForm.psychogenesisId || 'ps_unigrafica');
    const targetPsychoId = newStudentForm.customPointB || selectedPsycho.expectedPointBId;
    const targetPsychoObj = getPsychogenesisSubHypothesisById(targetPsychoId);

    const { trailItems: intervalTrail } = generateGamifiedActivitiesForInterval(
      selectedPsycho.id,
      targetPsychoObj.id,
      newStudentForm.name
    );

    const finalClassId = resolvedClassId || activeClass?.id || 'turma-principal';

    const newStudent: StudentData = {
      id: newId,
      name: newStudentForm.name.trim(),
      grade: newStudentForm.grade,
      classId: finalClassId,
      targetLevel: newStudentForm.targetLevel,
      writingHypothesis: selectedPsycho.subTitle,
      targetWritingHypothesis: targetPsychoObj.subTitle,
      psychogenesisSubHypothesis: selectedPsycho.id,
      writingSample: newStudentForm.writingSample.trim() || undefined,
      notes: `Classificação: ${selectedPsycho.subTitle} ➔ Meta: ${targetPsychoObj.subTitle}`,
      axisLevels: {
        'Letramento': 'Alfabético Consolidado',
        'Sintaxe': newStudentForm.currentSyntax,
        'Coesão': newStudentForm.currentCohesion,
        'Estrutura': 'Em Desenvolvimento',
        'Pontuação': 'Básico',
        'Ortografia': 'Regra Direta',
        'Gênero': 'Bilhete e Legenda'
      },
      trail: intervalTrail.length > 0 ? intervalTrail : [
        { activityId: 'act-101', status: 'approved', score: 100 },
        { activityId: 'act-102', status: 'active', score: null },
        { activityId: 'act-103', status: 'locked', score: null }
      ]
    };

    setStudents((prev) => [newStudent, ...prev]);
    persistStudentCloud(newStudent);
    setSelectedStudentId(newId);
    markStudentMapped();
    try {
      localStorage.removeItem(DIAGNOSTIC_DRAFT_STORAGE_KEY);
    } catch {}
    if (authUser?.uid) {
      deleteDiagnosticDraftFromFirestore(authUser.uid).catch(() => {});
    }
    setInlineSavedLabel(null);
    setNewStudentForm({
      name: '',
      grade: '3º Ano EF',
      targetLevel: 'Frases Completas e Coesão',
      psychogenesisId: 'ps_unigrafica',
      customPointB: '',
      currentSyntax: 'Bloqueado (Palavras Soltas)',
      currentCohesion: 'Bloqueado',
      writingSample: ''
    });
    setDiagnosticStep(1);
    setDiagnosticNameError(null);
    setCurrentTab('trail');
    notify(`Aluno ${newStudent.name} cadastrado com classificação completa!`);
  };

  // Submeter Novo Aluno (com trava LGPD se a turma ainda não tiver consentimento confirmado)
  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentForm.name.trim()) return;

    if (!activeClass || !activeClass.lgpdConsentAt) {
      setPendingStudentSubmission(true);
      setShowLgpdConsentModal(true);
      return;
    }

    createStudentRecord(activeClass.id);
  };

  // Excluir Aluno
  const handleDeleteStudent = (studentId: string, studentName: string) => {
    setDeleteConfirmStudent({ id: studentId, name: studentName });
  };

  const confirmDeleteStudent = () => {
    if (!deleteConfirmStudent) return;
    const { id: studentId, name: studentName } = deleteConfirmStudent;
    const updated = students.filter((s) => s.id !== studentId);
    setStudents(updated);
    removeStudentCloud(studentId);
    if (selectedStudentId === studentId) {
      setSelectedStudentId(updated[0]?.id || '');
    }
    setDeleteConfirmStudent(null);
    notify(`Aluno "${studentName}" excluído com sucesso.`);
  };

  // Abrir Modal de Avaliação
  const openEvaluation = (item: any, activityItem?: ActivityItem, itemIndex?: number) => {
    const act = activityItem || allActivities.find((a) => a.id === item.activityId || a.id === item.id) || allActivities[0];
    const defaultRubric = [
      'Demonstrou compreensão da proposta e dos objetivos da atividade?',
      'Executou a escrita com clareza, legibilidade e autonomia?',
      'Atingiu o critério pedagógico e as habilidades esperadas para esta etapa?'
    ];
    
    const rubric = (act && act.rubric && act.rubric.length > 0)
      ? act.rubric
      : (item.rubric && item.rubric.length > 0)
      ? item.rubric
      : defaultRubric;

    const computedIndex = typeof itemIndex === 'number' 
      ? itemIndex 
      : (activeStudent?.trail ? activeStudent.trail.findIndex((t: any) => (item.id && t.id === item.id) || (item.activityId && t.activityId === item.activityId)) : 0);

    const title = getActivityDisplayName(item, allActivities);
    const axis = item.macroLevel || item.axis || act?.axis || 'Letramento / BNCC';
    const level = item.levelTitle || item.level || act?.level || 'Prática de Escrita';
    const bncc = Array.isArray(item.bnccSkills) ? item.bnccSkills.join(', ') : (item.bnccSkills || act?.bncc || 'BNCC');

    const modalData: EvaluationState = {
      itemIndex: computedIndex >= 0 ? computedIndex : 0,
      activityId: item.activityId || act?.id || `act-${Date.now()}`,
      itemId: item.id,
      title,
      axis,
      level,
      bncc,
      rubric,
      description: item.description || act?.description || 'Avaliação de desempenho do aluno nesta etapa.',
      studentTask: item.studentTask || act?.sampleContent?.join('\n')
    };

    setEvaluationModal(modalData);

    const initialAnswers: Record<number, string> = {};
    rubric.forEach((_, rIdx) => {
      initialAnswers[rIdx] = 'Sim';
    });
    setEvalAnswers(initialAnswers);
  };

  const submitEvaluation = () => {
    if (!evaluationModal || !activeStudent) return;

    const totalQuestions = evaluationModal.rubric.length;
    let simCount = 0;
    let parcialCount = 0;

    Object.values(evalAnswers).forEach((val) => {
      if (val === 'Sim') simCount += 1;
      if (val === 'Parcial') parcialCount += 0.5;
    });

    const scorePercent = Math.round(((simCount + parcialCount) / (totalQuestions || 1)) * 100);
    const isApproved = scorePercent >= 65;

    if (isApproved) {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#10b981', '#059669', '#34d399', '#6ee7b7'],
      });
    }

    setStudents((prev) => prev.map((s) => {
      if (s.id !== activeStudent.id) return s;

      let updatedTrail = [...s.trail];
      let currentIdx = evaluationModal.itemIndex;

      if (
        currentIdx < 0 ||
        currentIdx >= updatedTrail.length ||
        (evaluationModal.itemId && updatedTrail[currentIdx]?.id !== evaluationModal.itemId) &&
        (evaluationModal.activityId && updatedTrail[currentIdx]?.activityId !== evaluationModal.activityId)
      ) {
        currentIdx = updatedTrail.findIndex((t: any) => 
          (evaluationModal.itemId && t.id === evaluationModal.itemId) ||
          (evaluationModal.activityId && t.activityId === evaluationModal.activityId)
        );
      }

      if (currentIdx === -1 && updatedTrail.length > 0) {
        currentIdx = 0;
      }

      if (currentIdx !== -1 && updatedTrail[currentIdx]) {
        const itemTitle = evaluationModal.title;

        if (isApproved) {
          updatedTrail[currentIdx] = {
            ...updatedTrail[currentIdx],
            status: 'approved',
            score: scorePercent,
            title: updatedTrail[currentIdx].title || itemTitle,
            evaluatedAt: new Date().toLocaleDateString('pt-BR'),
            evalAnswers
          };

          // Desbloqueia a próxima atividade se estiver bloqueada
          if (currentIdx + 1 < updatedTrail.length) {
            const nextItem = updatedTrail[currentIdx + 1];
            if (nextItem.status === 'locked' || nextItem.status === 'bloqueada' || !nextItem.status) {
              updatedTrail[currentIdx + 1] = {
                ...nextItem,
                status: 'active'
              };
            }
          }

          notify(` Avaliação registrada! Aluno ${activeStudent.name} aprovado com ${scorePercent}% na atividade "${itemTitle}"!`);
        } else {
          // REPROVADO: Seleciona ou gera atividade de reforço
          const currentActObj = allActivities.find((a) => a.id === evaluationModal.activityId) || {
            id: evaluationModal.activityId,
            axis: evaluationModal.axis,
            level: evaluationModal.level,
            bncc: evaluationModal.bncc || 'BNCC',
            title: evaluationModal.title,
            description: evaluationModal.description || '',
            instruction: '',
            sampleContent: [],
            rubric: evaluationModal.rubric
          };

          const usedIds = new Set(s.trail.map((t: any) => t.activityId));
          const axisBank = allActivities.filter(
            (a) => a.axis.toLowerCase() === currentActObj.axis.toLowerCase() && !usedIds.has(a.id)
          );

          let replacementAct: ActivityItem;
          if (axisBank.length > 0) {
            replacementAct = axisBank[Math.floor(Math.random() * axisBank.length)];
          } else {
            const attempts = updatedTrail.filter((t: any) => t.activityId?.startsWith('act-ref-')).length + 1;
            replacementAct = createReforcoActivity(currentActObj, attempts);
            setCustomActivities((cPrev) => [...cPrev, replacementAct]);
          }

          updatedTrail[currentIdx] = {
            ...updatedTrail[currentIdx],
            status: 'reprovado',
            score: scorePercent,
            title: updatedTrail[currentIdx].title || itemTitle,
            evaluatedAt: new Date().toLocaleDateString('pt-BR'),
            evalAnswers
          };

          updatedTrail.splice(currentIdx + 1, 0, {
            id: `tr_${Date.now()}_ref`,
            activityId: replacementAct.id,
            title: replacementAct.title,
            description: replacementAct.description,
            status: 'active',
            score: null
          });

          setSelectedPrintActivityId(replacementAct.id);
          notify(` Avaliação registrada (${scorePercent}%). Ficha de apoio/reforço adicionada à trilha!`);
        }
      }

      const updatedStudent = { ...s, trail: updatedTrail };
      persistStudentCloud(updatedStudent);
      return updatedStudent;
    }));

    setEvaluationModal(null);
  };

  // Refazer Atividade Reprovada
  const handleRetryActivity = (activityId: string) => {
    if (!activeStudent) return;
    setStudents((prev) => prev.map((s) => {
      if (s.id !== activeStudent.id) return s;
      const updatedTrail = s.trail.map((t) => {
        if (t.activityId === activityId) {
          return { ...t, status: 'active' as const, score: null };
        }
        return t;
      });
      const updatedStudent = { ...s, trail: updatedTrail };
      persistStudentCloud(updatedStudent);
      return updatedStudent;
    }));
    setSelectedPrintActivityId(activityId);
    notify(' Atividade liberada novamente para tentativa do aluno.');
  };

  // Aplicar restauração de dados via Backup (.JSON) ou Snapshot do navegador
  const handleRestoreData = (
    restoredStudents: StudentData[],
    restoredActivities?: ActivityItem[],
    mode: 'replace' | 'merge' = 'replace'
  ) => {
    if (mode === 'replace') {
      setStudents(restoredStudents);
      if (restoredActivities && restoredActivities.length > 0) {
        setCustomActivities(restoredActivities);
      }
      restoredStudents.forEach((st) => persistStudentCloud(st));
      if (restoredActivities) {
        restoredActivities.forEach((act) => persistActivityCloud(act));
      }
      if (restoredStudents.length > 0) {
        setSelectedStudentId(restoredStudents[0].id);
      }
    } else {
      setStudents((prev) => {
        const existingIds = new Set(prev.map((s) => s.id));
        const newOnes = restoredStudents.filter((s) => !existingIds.has(s.id));
        const merged = [...prev, ...newOnes];
        newOnes.forEach((st) => persistStudentCloud(st));
        return merged;
      });
      if (restoredActivities && restoredActivities.length > 0) {
        setCustomActivities((prev) => {
          const existingIds = new Set(prev.map((a) => a.id));
          const newActs = restoredActivities.filter((a) => !existingIds.has(a.id));
          const merged = [...prev, ...newActs];
          newActs.forEach((act) => persistActivityCloud(act));
          return merged;
        });
      }
    }
  };

  // Zerar dados locais com backup preventivo automático
  const handleResetData = () => {
    if (students.length > 0 || customActivities.length > 0) {
      downloadBackupJSON(students, customActivities);
    }
    setStudents([]);
    setCustomActivities([]);
    localStorage.removeItem('escreva_plus_custom_acts');
    localStorage.removeItem('escreva_plus_students');
    setSelectedStudentId('');
    notify('🧹 Dados locais esvaziados. Uma cópia preventiva foi salva no seu computador.');
  };

  // Vincular tema de redação gerado ao Acompanhamento de Evolução do Aluno
  const handleAttachToStudentProgress = (studentId: string, themeTitle: string, genre: string) => {
    const now = Date.now();
    const newActivityId = `act-theme-${now}`;
    const customThemeAct: ActivityItem = {
      id: newActivityId,
      axis: 'Gênero',
      level: 'Produção Textual',
      bncc: 'EF15LP05',
      title: `[PRODUÇÃO TEXTUAL] ${themeTitle}`,
      description: `Proposta de redação do gênero ${genre} atribuída para acompanhamento de evolução.`,
      instruction: `Escreva o texto com atenção à estrutura, coerência, pontuação e parágrafos.`,
      sampleContent: [
        `1. Tema Proposto: ${themeTitle}`,
        `2. Gênero Textual: ${genre}`,
        `3. Atividade em folha pautada A4 concluída e vinculada.`
      ],
      rubric: [
        'Organizou a narrativa/texto em parágrafos estruturados?',
        'Empregou a pontuação e iniciais maiúsculas adequadamente?',
        'Apresentou vocabulário rico e coerência temática?'
      ],
      isCustom: true,
      createdAt: now,
      updatedAt: now
    };

    setCustomActivities((prev) => [customThemeAct, ...prev]);
    persistActivityCloud(customThemeAct);

    setStudents((prev) => prev.map((s) => {
      if (s.id !== studentId) return s;
      const updatedStudent = {
        ...s,
        trail: [
          ...s.trail,
          { activityId: newActivityId, status: 'active' as const, score: null }
        ]
      };
      persistStudentCloud(updatedStudent);
      return updatedStudent;
    }));

    notify(` Tema "${themeTitle}" cadastrado no Acompanhamento de Evolução!`);
  };

  // Total de fichas criadas pelo usuário
  const userCreatedActivitiesCount = useMemo(() => {
    return allActivities.filter((act) => isUserCreatedActivity(act, customActivities)).length;
  }, [allActivities, customActivities]);

  const filteredBankActivities = useMemo(() => {
    let list = allActivities;

    if (bankOnlyUserCreated) {
      list = list.filter((act) => isUserCreatedActivity(act, customActivities));
      list = [...list].sort((a, b) => getActivityModifiedTimestamp(b) - getActivityModifiedTimestamp(a));
    }

    if (bankShowFavoritesOnly) {
      list = list.filter((act) => favoriteActivityIds.includes(act.id));
    }

    return list.filter((act) => {
      const matchesAxis = bankAxisFilter === 'Todos' || act.axis.toLowerCase() === bankAxisFilter.toLowerCase();
      const q = bankSearchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        act.title.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q) ||
        act.bncc.toLowerCase().includes(q);
      let matchesGrade = true;
      if (bankGradeFilter === '1º-2º') {
        matchesGrade =
          /ef0[12]|ef12/i.test(act.bncc) ||
          ['Aquecimento', 'Básico'].includes(act.level);
      } else if (bankGradeFilter === '3º-5º') {
        matchesGrade =
          /ef0[345]|ef15|ef35/i.test(act.bncc) ||
          ['Intermediário', 'Avançado', 'Reforço', 'Produção Textual'].includes(act.level);
      }
      return matchesAxis && matchesSearch && matchesGrade;
    });
  }, [allActivities, customActivities, bankOnlyUserCreated, bankShowFavoritesOnly, favoriteActivityIds, bankAxisFilter, bankGradeFilter, bankSearchQuery]);

  const stats = useMemo(() => {
    const totalStudents = students.length;
    let totalCompleted = 0;
    let totalActivities = 0;

    students.forEach((s) => {
      s.trail.forEach((t) => {
        totalActivities++;
        if (t.status === 'approved' || t.status === 'aprovada') totalCompleted++;
      });
    });

    const approvalRate = totalActivities > 0 ? Math.round((totalCompleted / totalActivities) * 100) : 0;

    return {
      totalStudents,
      totalCompleted,
      totalActivities,
      approvalRate
    };
  }, [students]);

  const classReportData = useMemo(() => {
    const scopedStudents = activeClass
      ? students.filter((s) => !s.classId || s.classId === activeClass.id || classes.length <= 1)
      : students;

    const total = scopedStudents.length;
    const ferreiroCounts = {
      pre_silabico: 0,
      silabico: 0,
      silabico_alfabetico: 0,
      alfabetico: 0
    };

    scopedStudents.forEach((st) => {
      const bucket = classifyStudentFerreiroMacro(st);
      ferreiroCounts[bucket]++;
    });

    const axisBreakdown = COMPETENCE_AXES.map((axis) => {
      if (total === 0) {
        return {
          id: axis.id,
          name: axis.name,
          avgScore: 0,
          lagPercent: 0,
          criticalCount: 0
        };
      }
      let sum = 0;
      let criticalCount = 0;
      scopedStudents.forEach((st) => {
        const rawVal =
          st.axisLevels?.[axis.name] ??
          st.axisLevels?.[axis.id] ??
          st.axisLevels?.[axis.name.replace('ç', 'c')] ??
          st.axisLevels?.[axis.id === 'vocabulario' ? 'Ortografia' : axis.name];
        const score = resolveStudentAxisScore(rawVal);
        sum += score;
        if (score <= 2) criticalCount++;
      });
      const avgScore = Number((sum / total).toFixed(1));
      const lagPercent = Math.round(((5 - avgScore) / 4) * 100);
      return {
        id: axis.id,
        name: axis.name,
        avgScore,
        lagPercent: Math.max(0, Math.min(100, lagPercent)),
        criticalCount
      };
    }).sort((a, b) => a.avgScore - b.avgScore);

    return {
      scopedStudents,
      total,
      ferreiroCounts,
      axisBreakdown
    };
  }, [students, activeClass, classes.length]);

  // Carregamento inicial do estado de autenticação
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50/50 to-emerald-100 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-emerald-200 shadow-xl flex flex-col items-center space-y-4 max-w-sm w-full text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-xl shadow-md border border-emerald-500 animate-pulse">
            E+
          </div>
          <div>
            <h3 className="font-display font-black text-lg text-slate-900">Escreva+</h3>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">Carregando ambiente pedagógico seguro...</p>
          </div>
          <div className="w-8 h-8 border-3 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  // TELA DE LOGIN INICIAL (Abre como padrão para login com Google ou e-mail e senha)
  if (!authUser && !isGuestMode) {
    return (
      <LoginScreen
        onContinueAsGuest={() => {
          setIsGuestMode(true);
          notify('👤 Modo Visitante ativado: você pode explorar todas as funções e atividades.');
        }}
        onOpenDemo={() => {
          setIsGuestMode(true);
          handleLoadDemoClass();
          setCurrentTab('today');
        }}
        onLoginSuccess={() => {
          notify('✨ Acesso realizado com sucesso! Bem-vindo(a) ao Escreva+.');
        }}
      />
    );
  }

  // TELA DE BLOQUEIO EM TELA INTEIRA APÓS OS 7 DIAS DE TESTE (OU SIMULAÇÃO DO ADM MASTER)
  if (isAppLockedByTrial) {
    return (
      <TrialExpiredFullscreen
        trialStart={trialStart}
        isBlockedByLicense={isBlockedByLicense && !adminSimulateExpired}
        userEmail={authUser?.email}
        isLoggedIn={Boolean(authUser)}
        isMasterAdmin={isMasterAdmin}
        onSwitchAccount={() => {
          setIsGuestMode(false);
          if (authUser) {
            logoutUser();
          }
        }}
        onLogout={() => {
          logoutUser();
          setIsGuestMode(false);
          notify('Sessão encerrada com sucesso.');
        }}
        onResetTrial={handleResetTrial}
        onExitSimulation={
          isMasterAdmin && adminSimulateExpired
            ? () => setAdminSimulateExpired(false)
            : undefined
        }
        notify={notify}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased w-full overflow-x-hidden">
      
      {/* TEMPORIZADOR GLOBAL (VISÍVEL APENAS PARA O ADM MASTER; RODA EM SEGUNDO PLANO PARA USUÁRIOS) */}
      {showMasterTrialControls && (
        <GlobalTrialBar
          trialStart={trialStart}
          timeLeft={effectiveTimeLeft}
          isMasterAdmin={showMasterTrialControls}
          onSimulateExpired={handleSimulateTrialExpired}
          onResetTrial={handleResetTrial}
        />
      )}

      {/* NOTIFICAÇÃO TOAST */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-emerald-400/40 flex items-center space-x-2 text-xs font-bold animate-fadeIn no-print max-w-sm">
          <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* CABEÇALHO / NAVBAR OTIMIZADO PARA DESKTOP, TELA CHEIA E DISPOSITIVOS MÓVEIS */}
      <header className="bg-white border-b border-emerald-200/80 sticky top-0 z-30 shadow-xs no-print w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-col space-y-2.5">
          
          {/* LINHA 1: BRANDING + ABAS PRINCIPAIS + DROPDOWN MAIS + MENU MOBILE + CONTA */}
          <div className="flex items-center justify-between gap-2 border-b border-emerald-100 pb-2.5 relative">
            
            {/* BRANDING LOGO + HAMBÚRGUER MOBILE */}
            <div className="flex items-center space-x-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowMobileMenu((prev) => !prev)}
                className="lg:hidden p-2 rounded-xl bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer"
                aria-label="Abrir menu de navegação"
                aria-expanded={showMobileMenu}
              >
                {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div 
                className="flex items-center space-x-2 cursor-pointer" 
                onClick={() => {
                  setCurrentTab('today');
                  setShowMobileMenu(false);
                }}
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-black font-display text-sm flex items-center justify-center shadow-xs border border-emerald-700">
                  E+
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-display font-black text-base sm:text-lg text-emerald-950 tracking-tight">Escreva+</span>
                  <span className="text-[11px] font-extrabold px-2 py-0.5 bg-emerald-100 text-emerald-900 rounded-lg border border-emerald-200 hidden sm:inline">
                    Pedagógico
                  </span>
                </div>
              </div>

              <PwaInstallBanner />
            </div>

            {/* NAVEGAÇÃO DESKTOP: 7 ABAS FIXAS NO TOPO */}
            <nav className="hidden lg:flex items-center gap-1 shrink">
              <button
                onClick={() => {
                  setCurrentTab('today');
                  setShowSettingsMenu(false);
                }}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  currentTab === 'today'
                    ? 'bg-emerald-600 text-white font-black shadow-xs'
                    : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/60'
                }`}
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Aula de Hoje</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab('dashboard');
                  setShowSettingsMenu(false);
                }}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  currentTab === 'dashboard'
                    ? 'bg-emerald-600 text-white font-black shadow-xs'
                    : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/60'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Turma</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab('trail');
                  setShowSettingsMenu(false);
                }}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  currentTab === 'trail'
                    ? 'bg-emerald-600 text-white font-black shadow-xs'
                    : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/60'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Trilha</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab('alfabetizacao');
                  setShowSettingsMenu(false);
                }}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  currentTab === 'alfabetizacao'
                    ? 'bg-emerald-600 text-white font-black shadow-xs'
                    : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/60'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Alfabetização</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab('games');
                  setShowSettingsMenu(false);
                }}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  currentTab === 'games'
                    ? 'bg-emerald-600 text-white font-black shadow-xs'
                    : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/60'
                }`}
                title="Jogos coletivos para lousa e impressão"
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Jogos</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab('library');
                  setShowSettingsMenu(false);
                }}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  currentTab === 'library' || currentTab === 'themes'
                    ? 'bg-emerald-600 text-white font-black shadow-xs'
                    : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/60'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Fichas &amp; Temas</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab('empresas');
                  setShowSettingsMenu(false);
                }}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  currentTab === 'empresas'
                    ? 'bg-emerald-600 text-white font-black shadow-xs'
                    : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/60'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Escolas &amp; Planos</span>
              </button>
            </nav>

            {/* CONTROLES DA DIREITA: NUVEM, CONFIGURAÇÕES, ADMIN E CONTA */}
            <div className="flex items-center space-x-1.5 shrink-0">
              {authUser && (
                <span
                  className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900"
                  title="Seus alunos, turmas e fichas estão salvos automaticamente na nuvem"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Dados salvos na nuvem</span>
                </span>
              )}

              {/* POPOVER CONFIGURAÇÕES (ITENS SECUNDÁRIOS AGRUPADOS) */}
              <div className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => setShowSettingsMenu((prev) => !prev)}
                  className={`p-2 rounded-xl border transition cursor-pointer flex items-center gap-1 text-xs font-bold ${
                    showSettingsMenu || ['diagnostic', 'noticias'].includes(currentTab)
                      ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                      : 'bg-white text-emerald-900 hover:bg-emerald-50 border-emerald-200'
                  }`}
                  title="Configurações, Backup, Tutorial e Diagnóstico"
                  aria-label="Configurações"
                >
                  <Settings className="w-4 h-4 text-emerald-700" />
                </button>

                {showSettingsMenu && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setShowSettingsMenu(false)} />
                    <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-emerald-200 py-2 z-40 space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowSettingsMenu(false);
                          openStudentMappingFlow('tab');
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-950 flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4 text-emerald-600" />
                        <span>+ Mapear Novo Aluno</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setCurrentTab('noticias');
                          setShowSettingsMenu(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-950 flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <Newspaper className="w-4 h-4 text-emerald-600" />
                        <span>Notícias Pedagógicas</span>
                      </button>

                      <div className="border-t border-emerald-100 my-1" />

                      <button
                        type="button"
                        onClick={() => {
                          setShowBackupModal(true);
                          setShowSettingsMenu(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-950 flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <Database className="w-4 h-4 text-emerald-600" />
                        <span>Backup &amp; Dados</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowTutorialModal(true);
                          setShowSettingsMenu(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-950 flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <HelpCircle className="w-4 h-4 text-emerald-600" />
                        <span>Tutorial &amp; Guia</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {isUserAdmin && (
                <div className="hidden lg:flex items-center space-x-1.5">
                  <button
                    onClick={() => setShowAdminLicenseModal(true)}
                    className="px-2.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition flex items-center space-x-1 shrink-0 cursor-pointer"
                    title="Painel de Usuários e Licenças: Ver usuários conectados, liberar acessos e ver mensagens"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
                    <span className="whitespace-nowrap">Usuários &amp; Licenças</span>
                  </button>

                  <button
                    onClick={() => {
                      setMarketingKitInitialTab('gerador');
                      setShowMarketingKitModal(true);
                    }}
                    className="hidden xl:flex px-2.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border border-emerald-300 shadow-xs transition items-center space-x-1 shrink-0 cursor-pointer"
                    title="Criar novos materiais de divulgação (Visível apenas para ADM)"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="whitespace-nowrap">Criar Material</span>
                  </button>

                  <button
                    onClick={() => {
                      setMarketingKitInitialTab('carrossel');
                      setShowMarketingKitModal(true);
                    }}
                    className="hidden xl:flex px-2.5 py-1.5 text-xs font-bold rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 shadow-xs transition items-center space-x-1 shrink-0 cursor-pointer"
                    title="Abrir Kit de Divulgação (Visível apenas para Administrador)"
                  >
                    <Share2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="whitespace-nowrap">Kit</span>
                  </button>
                </div>
              )}

              {isRealAdmin && (
                <button
                  onClick={() => {
                    const next = !recordingMode;
                    setRecordingMode(next);
                    localStorage.setItem('escreva_plus_recording_mode', String(next));
                    notify(next ? 'Modo Gravação ATIVADO: Tela limpa como Professor.' : 'Modo Administrador restaurado.');
                  }}
                  className={`hidden sm:flex px-2.5 py-1.5 text-xs font-bold rounded-xl transition items-center space-x-1.5 shrink-0 cursor-pointer shadow-xs border ${
                    recordingMode
                      ? 'bg-amber-100 text-amber-950 border-amber-400 hover:bg-amber-200'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                  }`}
                  title={recordingMode ? "Sair do Modo Gravação" : "Ocultar ferramentas de administrador"}
                >
                  {recordingMode ? <Eye className="w-3.5 h-3.5 text-amber-800" /> : <EyeOff className="w-3.5 h-3.5 text-emerald-700" />}
                  <span className="whitespace-nowrap hidden md:inline">{recordingMode ? 'Visão Professor' : 'Modo Gravação'}</span>
                </button>
              )}

              {/* USUÁRIO & BANCO DE DADOS PRIVADO ISOLADO */}
              <div className="flex items-center space-x-1.5 shrink-0">
                {authUser ? (
                  <div className="flex items-center space-x-2 bg-emerald-50/90 border border-emerald-200 px-2 py-1 rounded-xl shadow-2xs">
                    {authUser.photoURL ? (
                      <img src={authUser.photoURL} alt={authUser.displayName || 'Avatar'} className="w-7 h-7 rounded-full border border-emerald-400" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                        {authUser.email?.[0]?.toUpperCase() || 'U'}
                      </div>
                    )}
                    <div className="hidden md:flex flex-col text-left pr-1">
                      <span className="text-[11px] font-extrabold text-slate-900 leading-tight truncate max-w-[120px]">
                        {authUser.displayName || authUser.email?.split('@')[0]}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-0.5 leading-tight">
                        {isRealAdmin ? (
                          <span className="text-emerald-800 font-black">Admin Master</span>
                        ) : userLicense?.status === 'active' ? (
                          <span className="text-emerald-800 font-black">Licença Ativa</span>
                        ) : (
                          <span className="text-slate-600 font-bold">Conta Ativa</span>
                        )}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        logoutUser();
                        setIsGuestMode(false);
                        notify('Sessão encerrada com sucesso.');
                      }}
                      className="p-1.5 hover:bg-emerald-200/80 rounded-lg text-slate-600 hover:text-slate-900 transition cursor-pointer"
                      title="Sair da Conta (Logout)"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setIsGuestMode(false);
                    }}
                    className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition flex items-center space-x-1.5 shrink-0 cursor-pointer"
                    title="Acessar tela de login com Google ou e-mail e senha"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span className="whitespace-nowrap hidden sm:inline">Entrar / Criar Conta</span>
                    <span className="whitespace-nowrap sm:hidden">Entrar</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* DRAWER MOBILE (VISÍVEL EM TELAS MENORES QUE LG) */}
          {showMobileMenu && (
            <div className="lg:hidden bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 space-y-2 animate-fadeIn">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'today', label: 'Aula de Hoje', icon: CalendarCheck },
                  { id: 'dashboard', label: 'Turma', icon: Users },
                  { id: 'trail', label: 'Trilha', icon: Zap },
                  { id: 'alfabetizacao', label: 'Alfabetização', icon: Palette },
                  { id: 'games', label: 'Jogos', icon: Gamepad2 },
                  { id: 'library', label: 'Fichas & Temas', icon: BookOpen },
                  { id: 'themes', label: 'Temas Redação', icon: PenTool },
                  { id: 'diagnostic', label: '+ Novo Aluno', icon: UserPlus },
                  { id: 'empresas', label: 'Escolas & Planos', icon: Building2 },
                  { id: 'noticias', label: 'Notícias', icon: Newspaper },
                ].map((tabItem) => {
                  const IconComp = tabItem.icon;
                  const isActive = currentTab === tabItem.id;
                  return (
                    <button
                      key={tabItem.id}
                      type="button"
                      onClick={() => {
                        setShowMobileMenu(false);
                        if (tabItem.id === 'diagnostic') {
                          openStudentMappingFlow('tab');
                          return;
                        }
                        setCurrentTab(tabItem.id as any);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                        isActive
                          ? 'bg-emerald-600 text-white font-black shadow-xs'
                          : 'bg-white text-emerald-950 border border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      <IconComp className="w-4 h-4 shrink-0" />
                      <span className="truncate">{tabItem.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-emerald-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setShowBackupModal(true);
                    setShowMobileMenu(false);
                  }}
                  className="px-3 py-2 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Backup &amp; Dados</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowTutorialModal(true);
                    setShowMobileMenu(false);
                  }}
                  className="px-3 py-2 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Tutorial</span>
                </button>
                {isUserAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAdminLicenseModal(true);
                        setShowMobileMenu(false);
                      }}
                      className="px-3 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Licenças</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMarketingKitInitialTab('carrossel');
                        setShowMarketingKitModal(true);
                        setShowMobileMenu(false);
                      }}
                      className="px-3 py-2 bg-white text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Kit Divulgação</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* LINHA 2 (CONTEXTO): SELETOR DE ALUNO ATIVO (SEM FORÇAR TROCA DE ABA) + AÇÕES RÁPIDAS */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            
            {/* CAMPO DE SELEÇÃO DO ALUNO */}
            <div className="flex items-center space-x-2 bg-emerald-50/70 px-2.5 py-1.5 rounded-xl border border-emerald-200/80 w-full sm:w-auto justify-between sm:justify-start">
              <span className="text-xs font-extrabold text-emerald-900 shrink-0">Aluno Ativo:</span>
              {students.length > 0 ? (
                <div className="flex items-center space-x-1.5 flex-1 sm:flex-initial">
                  <select
                    value={selectedStudentId}
                    onChange={(e) => {
                      setSelectedStudentId(e.target.value);
                    }}
                    className="bg-white text-xs font-bold text-slate-900 border border-emerald-300 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs cursor-pointer w-full sm:w-auto max-w-[210px] sm:max-w-xs truncate"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id} className="bg-white text-slate-900 font-bold">
                        {s.name} ({s.grade})
                      </option>
                    ))}
                  </select>
                  {activeStudent && (
                    <button
                      onClick={() => handleDeleteStudent(activeStudent.id, activeStudent.name)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer shrink-0"
                      title={`Excluir aluno ${activeStudent.name}`}
                      aria-label={`Excluir aluno ${activeStudent.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-500 font-bold px-2 py-0.5">Nenhum aluno cadastrado</span>
                  <button
                    onClick={() => setShowBackupModal(true)}
                    className="text-[11px] font-bold text-emerald-900 bg-white hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300 transition flex items-center gap-1 cursor-pointer"
                    title="Tentar recuperar alunos salvos ou restaurar backup"
                  >
                    <RefreshCw className="w-3 h-3 text-emerald-700" />
                    <span>Recuperar?</span>
                  </button>
                </div>
              )}
            </div>

            {/* AÇÕES CONTEXTUAIS RÁPIDAS */}
            <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap">
              <button
                onClick={() => openStudentMappingFlow('tab')}
                className="justify-center px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-50/70 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 transition flex items-center space-x-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-emerald-700" />
                <span className="whitespace-nowrap">+ Novo Aluno</span>
              </button>

              <button
                onClick={() => setShowGeneratorModal(true)}
                className="flex-1 sm:flex-initial justify-center px-3 py-1.5 text-xs font-bold rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 shadow-2xs transition flex items-center space-x-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5 text-emerald-700" />
                <span className="whitespace-nowrap">Gerar Ficha</span>
              </button>

              <button
                onClick={() => setShowParentReportModal(true)}
                className="flex-1 sm:flex-initial justify-center px-3 py-1.5 text-xs font-bold rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 shadow-2xs transition flex items-center space-x-1.5 cursor-pointer"
                title="Gerar Relatório de Evolução para Pais e Direção"
              >
                <FileText className="w-3.5 h-3.5 text-emerald-700" />
                <span className="whitespace-nowrap">Relatório Pais/Direção</span>
              </button>
            </div>

          </div>

        </div>
      </header>

      {/* AVISO PERMANENTE DE MODO VISITANTE (TAREFA 5) */}
      {!authUser && (
        <div className="bg-amber-50 border-b border-amber-300 px-3 sm:px-6 py-2.5 no-print">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs">
            <div className="flex items-start sm:items-center gap-2 text-amber-950 font-bold">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                Você está no Modo Visitante. Os dados ficam só neste navegador. Conecte sua conta Google para salvar na nuvem e não perder o mapeamento.
              </span>
            </div>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoggingIn}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isLoggingIn ? 'Conectando...' : 'Conectar Google para salvar na nuvem'}</span>
            </button>
          </div>
        </div>
      )}

      {/* BANNER DE MIGRAÇÃO DE DADOS LOCAIS PARA A NUVEM APÓS LOGIN (TAREFA 5) */}
      {authUser && hasPendingLocalData && (
        <div className="bg-emerald-100 border-b border-emerald-300 px-3 sm:px-6 py-2.5 no-print">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs">
            <div className="flex items-start sm:items-center gap-2 text-emerald-950 font-bold">
              <Cloud className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                Encontramos mapeamentos salvos localmente neste navegador ({localMigrationSnapshot?.students.length || students.length} aluno(s) e {localMigrationSnapshot?.classes.length || classes.length} turma(s)). Deseja enviar para sua conta na nuvem agora?
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleMigrateLocalToCloud}
                disabled={isMigratingToCloud}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>{isMigratingToCloud ? 'Migrando...' : 'Migrar meus dados locais para a nuvem'}</span>
              </button>
              <button
                type="button"
                onClick={handleDismissLocalMigration}
                className="px-2.5 py-1.5 bg-white hover:bg-emerald-50 text-emerald-900 font-bold rounded-xl border border-emerald-300 cursor-pointer"
              >
                Agora não
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2.5 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">

        {/* TAB 0: AULA DE HOJE (TELA INICIAL DA PROFESSORA) */}
        {currentTab === 'today' && (
          <TodayLessonView
            classes={classes}
            students={students.map((s) => {
              const axisLevels: Record<CompetenceAxisId, { current: number; target: number }> = {
                letramento: { current: resolveStudentAxisScore(s.axisLevels?.Letramento ?? s.axisLevels?.letramento), target: 5 },
                sintaxe: { current: resolveStudentAxisScore(s.axisLevels?.Sintaxe ?? s.axisLevels?.sintaxe), target: 4 },
                coesao: { current: resolveStudentAxisScore(s.axisLevels?.Coesão ?? s.axisLevels?.coesao), target: 4 },
                estrutura: { current: resolveStudentAxisScore(s.axisLevels?.Estrutura ?? s.axisLevels?.estrutura), target: 4 },
                pontuacao: { current: resolveStudentAxisScore(s.axisLevels?.Pontuação ?? s.axisLevels?.pontuacao), target: 4 },
                vocabulario: { current: resolveStudentAxisScore(s.axisLevels?.Ortografia ?? s.axisLevels?.vocabulario), target: 5 },
                genero: { current: resolveStudentAxisScore(s.axisLevels?.Gênero ?? s.axisLevels?.genero), target: 4 }
              };
              return {
                id: s.id,
                name: s.name,
                grade: (s.grade?.toLowerCase().replace(' ef', '') as GradeLevel) || '3º ano',
                classId: s.classId || activeClass?.id || 'turma-padrao',
                writingHypothesis: s.writingHypothesis,
                targetWritingHypothesis: s.targetWritingHypothesis,
                psychogenesisSubHypothesis: s.psychogenesisSubHypothesis,
                writingSample: s.writingSample,
                isDemo: s.isDemo,
                notes: s.notes,
                axisLevels,
                trail: s.trail.map((t, idx) => ({
                  id: `t_${idx}`,
                  activityId: t.activityId,
                  order: idx,
                  status:
                    t.status === 'approved' || t.status === 'aprovada'
                      ? 'aprovada'
                      : t.status === 'reprovado' || t.status === 'reprovada'
                      ? 'reprovada'
                      : 'desbloqueada',
                  attempts: []
                })),
                currentStepIndex: 0
              };
            })}
            activities={INITIAL_ACTIVITIES}
            selectedClassId={activeClass?.id || ''}
            onSelectClassId={setActiveClassId}
            onboarding={effectiveOnboarding}
            onCreateFirstClass={() => setShowCreateClassModal(true)}
            onLoadDemoClass={handleLoadDemoClass}
            onOpenStudentDiagnostic={() => openStudentMappingFlow('tab')}
            onOpenGame={(gameKey: RecommendedGameKey) => {
              setInitialGameForView(gameKey === 'story' ? 'continue_story' : gameKey);
              markGamePlayed();
              setCurrentTab('games');
            }}
            onOpenSheet={(act) => {
              const axisName = COMPETENCE_AXES.find((c) => c.id === act.axisId)?.name || 'Letramento';
              const match =
                allActivities.find((a) => a.id === act.id || a.title.toLowerCase() === act.title.toLowerCase()) ||
                allActivities.find((a) => a.axis.toLowerCase() === axisName.toLowerCase()) ||
                allActivities[0];
              handleOpenPrintPreview(match.id);
            }}
            onOpenParentReport={(st) => {
              setSelectedStudentId(st.id);
              setShowParentReportModal(true);
            }}
            onSaveFeedback={handleSaveQuickFeedback}
          />
        )}

        {/* TAB 1: DASHBOARD DA TURMA */}
        {currentTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* ESTADO VAZIO HIERÁRQUICO QUANDO NÃO HÁ TURMA NEM ALUNOS */}
            {classes.length === 0 && students.length === 0 ? (
              <div className="bg-gradient-to-br from-emerald-100/90 via-emerald-50 to-teal-50 rounded-3xl p-6 sm:p-10 text-slate-900 shadow-sm border border-emerald-200 space-y-6">
                <div className="max-w-2xl space-y-2">
                  <span className="inline-flex items-center px-3 py-1 bg-white/90 text-emerald-800 text-xs font-extrabold rounded-full border border-emerald-200 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 mr-2" />
                    Comece por aqui • 3 passos simples
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-black text-emerald-950 tracking-tight">
                    Configure sua primeira turma ou explore uma demonstração pronta
                  </h2>
                  <p className="text-sm text-slate-700 font-medium leading-relaxed">
                    Em menos de 1 minuto você cria sua turma real ou carrega a Turma de Exemplo [DEMONSTRAÇÃO] com aluno mapeado, Raio-X simples e ficha A4 pronta.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateClassModal(true)}
                    className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Criar minha primeira turma</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadDemoClass}
                    className="px-5 py-3.5 bg-white hover:bg-emerald-50 text-emerald-900 font-extrabold text-sm rounded-xl border border-emerald-300 shadow-2xs transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-700" />
                    <span>Ver turma de exemplo</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-emerald-200/80">
                  {[
                    { step: '1', label: 'Mapear 1 aluno', done: effectiveOnboarding.mappedStudent },
                    { step: '2', label: 'Jogar 1 jogo na lousa', done: effectiveOnboarding.playedGame },
                    { step: '3', label: 'Imprimir 1 ficha A4', done: effectiveOnboarding.printedSheet },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-bold ${
                        item.done ? 'bg-emerald-100/80 border-emerald-300 text-emerald-950' : 'bg-white/80 border-emerald-200 text-slate-700'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${item.done ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-900'}`}>
                        {item.done ? '✓' : item.step}
                      </span>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
            <div className="bg-gradient-to-br from-emerald-100/90 via-emerald-50 to-teal-50 rounded-3xl p-6 sm:p-8 text-slate-900 shadow-sm border border-emerald-200 relative overflow-hidden">
              <div className="relative z-10 max-w-3xl">
                <span className="inline-flex items-center px-3 py-1 bg-white/90 text-emerald-800 text-xs font-extrabold rounded-full border border-emerald-200 shadow-2xs mb-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 mr-2"></span>
                  {activeSchool
                    ? `Unidade Ativa: ${activeSchool.name} • Dados Isolados`
                    : 'Ensino Fundamental Anos Iniciais • Banco com 355 Fichas por Eixo BNCC'}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-950">
                  Painel da Turma • Escreva+
                </h2>
                <p className="mt-2 text-slate-700 text-sm leading-relaxed font-medium">
                  Acompanhe o nível psicogenético de Ferreiro, os eixos BNCC que precisam de atenção na semana e emita relatórios prontos para pais e coordenação.
                </p>

                <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <button
                    onClick={() => openStudentMappingFlow('tab')}
                    className="w-full sm:w-auto justify-center px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 font-black text-white text-xs sm:text-sm rounded-xl transition shadow-sm flex items-center space-x-2 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Mapear Novo Aluno</span>
                  </button>

                  <button
                    onClick={() => setShowParentReportModal(true)}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 bg-white hover:bg-emerald-50 text-emerald-900 font-bold text-xs sm:text-sm rounded-xl border border-emerald-300 transition shadow-2xs flex items-center space-x-2 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-emerald-700" />
                    <span>Relatório 1 Página (WhatsApp)</span>
                  </button>

                  <button
                    onClick={() => setShowGeneratorModal(true)}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 bg-white hover:bg-emerald-50 font-bold text-emerald-900 text-xs sm:text-sm rounded-xl border border-emerald-300 transition shadow-2xs flex items-center space-x-2 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4 text-emerald-700" />
                    <span>Gerar Nova Ficha</span>
                  </button>
                </div>
              </div>
            </div>
            )}

            {/* BARRA DE TURMA & ESCOLA ATIVA (WHITE LABEL ISOLADO) */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-emerald-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-emerald-700" />
                  <span className="text-xs font-extrabold text-emerald-950">Unidade:</span>
                  <select
                    value={activeSchoolId}
                    onChange={(e) => handleSelectSchool(e.target.value)}
                    className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-slate-900 cursor-pointer"
                  >
                    <option value="">Espaço Individual da Professora</option>
                    {schools.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name} (/{sc.slug})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-700" />
                  <span className="text-xs font-extrabold text-emerald-950">Turma Ativa:</span>
                  <select
                    value={activeClass?.id || ''}
                    onChange={(e) => setActiveClassId(e.target.value)}
                    className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-slate-900 cursor-pointer"
                  >
                    {classes.length === 0 ? (
                      <option value="">Nenhuma turma criada ainda</option>
                    ) : (
                      classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name} ({cls.grade} • {cls.year})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateClassModal(true)}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Nova Turma</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('empresas')}
                  className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Marca da Escola</span>
                </button>
              </div>
            </div>

            {/* MÉTRICAS CHAVE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-emerald-200/80 shadow-xs flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Alunos Mapeados</p>
                  <h4 className="font-display text-2xl font-black text-emerald-950">{stats.totalStudents}</h4>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-emerald-200/80 shadow-xs flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold shrink-0">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Fichas Aprovadas</p>
                  <h4 className="font-display text-2xl font-black text-emerald-950">{stats.totalCompleted}</h4>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-emerald-200/80 shadow-xs flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Taxa de Sucesso</p>
                  <h4 className="font-display text-2xl font-black text-emerald-950">{stats.approvalRate}%</h4>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-emerald-200/80 shadow-xs flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold shrink-0">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Banco de Fichas</p>
                  <h4 className="font-display text-2xl font-black text-emerald-950">{allActivities.length} Modelos</h4>
                </div>
              </div>
            </div>

            {/* RELATÓRIO DA TURMA: PSICOGÊNESE (FERREIRO) + HABILIDADES BNCC MAIS DEFASADAS (TAREFA 7) */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-emerald-200/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-4 no-print">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-black text-emerald-950">
                      Relatório da Turma • Ferreiro &amp; Habilidades BNCC Mais Defasadas
                    </h3>
                    <p className="text-xs text-slate-600 font-medium">
                      Visão diagnóstica real para coordenação pedagógica e planejamento de intervenção coletiva
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      markSheetPrinted();
                      printElement('class-report-a4-sheet');
                    }}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Imprimir Relatório da Turma</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      markSheetPrinted();
                      await exportToPDF('class-report-a4-sheet', 'relatorio-turma-escreva-mais');
                      notify('Relatório da turma exportado em PDF!');
                    }}
                    className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Exportar .PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      markSheetPrinted();
                      exportToDoc('class-report-a4-sheet', 'Relatório Diagnóstico da Turma', 'relatorio-turma-escreva-mais');
                      notify('Relatório da turma exportado em Word (.doc)!');
                    }}
                    className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileCode className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Exportar .DOC</span>
                  </button>
                </div>
              </div>

              <div id="class-report-a4-sheet" className="bg-white rounded-2xl p-2 sm:p-4 space-y-4">
                <SchoolPrintHeader
                  school={activeSchool}
                  documentTitle="RELATÓRIO DIAGNÓSTICO DA TURMA"
                  rightMetaTop={activeClass ? activeClass.name : 'Todas as Turmas'}
                  rightMetaBottom={`${classReportData.total} aluno(s) mapeado(s)`}
                />

                {classReportData.total === 0 ? (
                  <div className="p-6 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-center space-y-3">
                    <p className="text-sm font-black text-emerald-950">
                      Nenhum aluno mapeado ainda - faça o primeiro diagnóstico
                    </p>
                    <p className="text-xs text-slate-600 font-medium max-w-lg mx-auto">
                      Assim que o primeiro aluno da turma for avaliado pelo Raio-X de Ferreiro e BNCC, este painel exibirá a distribuição por hipótese de escrita e os eixos mais defasados.
                    </p>
                    <button
                      type="button"
                      onClick={() => openStudentMappingFlow('tab')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer no-print"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Fazer Primeiro Diagnóstico</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 mb-2.5">
                        1. Quantidade de Alunos por Nível Psicogenético (Ferreiro)
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          { label: 'Pré-Silábica', count: classReportData.ferreiroCounts.pre_silabico },
                          { label: 'Silábica', count: classReportData.ferreiroCounts.silabico },
                          { label: 'Silábica-Alfabética', count: classReportData.ferreiroCounts.silabico_alfabetico },
                          { label: 'Alfabética', count: classReportData.ferreiroCounts.alfabetico }
                        ].map((item) => {
                          const pct = Math.round((item.count / (classReportData.total || 1)) * 100);
                          return (
                            <div
                              key={item.label}
                              className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-1"
                            >
                              <span className="text-[11px] font-bold text-slate-600 block">{item.label}</span>
                              <div className="flex items-baseline justify-between">
                                <span className="text-xl font-black text-emerald-950">{item.count}</span>
                                <span className="text-xs font-extrabold text-emerald-800">{pct}%</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 mb-2.5">
                        2. Habilidades BNCC Mais Defasadas na Turma (Ordem de Prioridade)
                      </h4>
                      {classReportData.axisBreakdown[0] && (
                        <div className="mb-3 p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 block">
                              Eixo que precisa de reforço na semana
                            </span>
                            <p className="text-sm font-black text-slate-900 mt-0.5">
                              {classReportData.axisBreakdown[0].name} — Média {classReportData.axisBreakdown[0].avgScore}/5
                            </p>
                          </div>
                          <span className="px-3 py-1 bg-white border border-amber-300 rounded-xl text-xs font-black text-amber-950 shrink-0">
                            {classReportData.axisBreakdown[0].criticalCount} aluno(s) em nível crítico • Defasagem {classReportData.axisBreakdown[0].lagPercent}%
                          </span>
                        </div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {classReportData.axisBreakdown.map((axis, idx) => (
                          <div
                            key={axis.id}
                            className="p-3 rounded-xl border border-emerald-200 bg-white flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-black text-emerald-800">#{idx + 1}</span>
                                <span className="text-xs font-extrabold text-slate-900 truncate">{axis.name}</span>
                              </div>
                              <span className="text-[11px] text-slate-600 font-semibold block">
                                Média: {axis.avgScore}/5 • {axis.criticalCount} aluno(s) em nível crítico (≤ 2)
                              </span>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 border ${
                                axis.lagPercent >= 50
                                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                                  : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                              }`}
                            >
                              Defasagem {axis.lagPercent}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <SchoolPrintFooter
                  school={activeSchool}
                  rightText={`Relatório da Turma • ${new Date().toLocaleDateString('pt-BR')}`}
                />
              </div>
            </div>

            {/* LISTA DE ALUNOS */}
            <div className="bg-white rounded-3xl p-6 border border-emerald-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-100 pb-4">
                <div>
                  <h3 className="font-display text-xl font-extrabold text-emerald-950">Alunos e Trilhas Ativas</h3>
                  <p className="text-xs text-slate-600 font-medium">Clique no aluno para gerenciar as fichas, aplicar avaliações e emitir o relatório escolar</p>
                </div>
              </div>

              {students.length === 0 ? (
                <div className="p-6 bg-emerald-50/50 border border-emerald-200 rounded-2xl text-center space-y-2.5">
                  <p className="text-sm font-black text-emerald-950">
                    Nenhum aluno mapeado ainda - faça o primeiro diagnóstico
                  </p>
                  <button
                    type="button"
                    onClick={() => openStudentMappingFlow('tab')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Mapear Primeiro Aluno</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {students.map((student) => {
                    const approvedCount = student.trail.filter(
                      (t) => t.status === 'approved' || t.status === 'aprovada'
                    ).length;
                    const progress = Math.round((approvedCount / (student.trail.length || 1)) * 100);

                    return (
                      <div 
                        key={student.id} 
                        className={`p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between space-y-4 ${
                          student.id === activeStudent?.id 
                            ? 'border-emerald-500 bg-emerald-50/50 shadow-sm ring-2 ring-emerald-200' 
                            : 'border-emerald-200/70 bg-white hover:bg-emerald-50/30 hover:border-emerald-300'
                        }`}
                        onClick={() => {
                          setSelectedStudentId(student.id);
                          setCurrentTab('trail');
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold flex items-center justify-center font-display shadow-xs shrink-0">
                              {student.name.charAt(0)}
                            </div>
                            <div>
                              <h4 className="font-bold text-base text-slate-900">{student.name}</h4>
                              <span className="text-xs text-slate-500 font-semibold">{student.grade}</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[11px] px-2.5 py-1 bg-emerald-100 text-emerald-900 font-bold rounded-xl border border-emerald-200">
                              Meta: {student.targetLevel}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteStudent(student.id, student.name);
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                              title={`Excluir ${student.name}`}
                              aria-label={`Excluir ${student.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-600">Progresso da Trilha</span>
                            <span className="text-emerald-800">{approvedCount} de {student.trail.length} ({progress}%)</span>
                          </div>
                          <div className="w-full bg-emerald-100 h-2.5 rounded-full overflow-hidden">
                            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-emerald-100 text-xs font-extrabold text-emerald-700">
                          <span>Ver Fichas da Trilha</span>
                          <ChevronRight className="w-4 h-4 text-emerald-700" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: DIAGNÓSTICO / NOVO ALUNO (MODO RÁPIDO 30s E MODO COMPLETO + AUTO-SAVE) */}
        {currentTab === 'diagnostic' && (
          <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200/80 shadow-sm space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-100 pb-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-full border border-emerald-200">
                    Dupla Classificação: Psicogênese &amp; BNCC
                  </span>
                  {inlineSavedLabel && (
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 text-[11px] font-bold rounded-lg border border-emerald-200 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-700" />
                      <span>Salvo às {inlineSavedLabel}</span>
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl font-black text-emerald-950 mt-2">
                  Cadastrar Aluno &amp; Diagnóstico Inicial
                </h2>
                <p className="text-slate-600 text-xs font-medium max-w-lg mt-0.5">
                  Use o Modo Rápido (30s) para mapear apenas com hipótese e amostra, ou o Modo Completo para ajustar cada detalhe da BNCC.
                </p>
              </div>

              <button
                type="button"
                onClick={() => openStudentMappingFlow('modal')}
                className="px-4 py-2.5 bg-white hover:bg-emerald-50 text-emerald-900 font-bold text-xs rounded-xl border border-emerald-300 shadow-2xs transition flex items-center space-x-2 shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <span>Abrir Raio-X em Modal</span>
              </button>
            </div>

            {/* SELETOR MODO RÁPIDO vs MODO COMPLETO */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setDiagnosticMode('quick');
                  setDiagnosticStep(1);
                }}
                className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 cursor-pointer ${
                  diagnosticMode === 'quick'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                    : 'bg-emerald-50/50 border-emerald-200 text-emerald-950 hover:bg-emerald-50'
                }`}
              >
                <Zap className={`w-5 h-5 shrink-0 ${diagnosticMode === 'quick' ? 'text-white' : 'text-emerald-700'}`} />
                <div>
                  <span className="text-xs font-black block">Modo Rápido (30s)</span>
                  <span className={`text-[11px] font-semibold block ${diagnosticMode === 'quick' ? 'text-emerald-100' : 'text-slate-600'}`}>
                    Hipótese + 1 exemplo e pronto
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDiagnosticMode('complete')}
                className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 cursor-pointer ${
                  diagnosticMode === 'complete'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                    : 'bg-emerald-50/50 border-emerald-200 text-emerald-950 hover:bg-emerald-50'
                }`}
              >
                <Sliders className={`w-5 h-5 shrink-0 ${diagnosticMode === 'complete' ? 'text-white' : 'text-emerald-700'}`} />
                <div>
                  <span className="text-xs font-black block">Modo Completo</span>
                  <span className={`text-[11px] font-semibold block ${diagnosticMode === 'complete' ? 'text-emerald-100' : 'text-slate-600'}`}>
                    Subníveis Ferreiro + Ponto B + BNCC
                  </span>
                </div>
              </button>
            </div>

            {/* INDICADOR DE ETAPAS (APENAS NO MODO COMPLETO) */}
            {diagnosticMode === 'complete' && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDiagnosticStep(1)}
                  className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 cursor-pointer ${
                    diagnosticStep === 1
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-2xs'
                      : 'bg-white border-emerald-200/70 text-slate-600 hover:bg-emerald-50/40'
                  }`}
                >
                  <span className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${
                    diagnosticStep === 1 ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    1
                  </span>
                  <div>
                    <span className="text-[11px] font-bold uppercase text-emerald-700 block">Etapa 1 de 2</span>
                    <span className="text-xs font-extrabold block">Identificação &amp; Ponto A</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!newStudentForm.name.trim()) {
                      setDiagnosticNameError('Informe o apelido ou iniciais do aluno para avançar.');
                      return;
                    }
                    setDiagnosticNameError(null);
                    setDiagnosticStep(2);
                  }}
                  className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 cursor-pointer ${
                    diagnosticStep === 2
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-2xs'
                      : 'bg-white border-emerald-200/70 text-slate-600 hover:bg-emerald-50/40'
                  }`}
                >
                  <span className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${
                    diagnosticStep === 2 ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    2
                  </span>
                  <div>
                    <span className="text-[11px] font-bold uppercase text-emerald-700 block">Etapa 2 de 2</span>
                    <span className="text-xs font-extrabold block">Meta Ponto B &amp; BNCC</span>
                  </div>
                </button>
              </div>
            )}

            <form onSubmit={handleCreateStudent} className="space-y-5">
              {(diagnosticMode === 'quick' || diagnosticStep === 1) && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl flex items-center gap-2 text-[11px] font-bold text-emerald-950">
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      LGPD: informe apenas apelido ou iniciais para identificar o aluno na turma. Não informe nome completo, foto, e-mail ou telefone.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                        Apelido ou Iniciais do Aluno *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Biel / G.A.S. (não use nome completo)"
                        value={newStudentForm.name}
                        onChange={(e) => {
                          setNewStudentForm({ ...newStudentForm, name: e.target.value });
                          if (diagnosticNameError) setDiagnosticNameError(null);
                        }}
                        className="w-full px-4 py-3 rounded-xl border border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-slate-900 bg-white"
                      />
                      {diagnosticNameError && (
                        <p className="text-xs font-bold text-rose-600 mt-1">{diagnosticNameError}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                        Ano Escolar / Série
                      </label>
                      <select
                        value={newStudentForm.grade}
                        onChange={(e) => setNewStudentForm({ ...newStudentForm, grade: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-slate-900 bg-white"
                      >
                        <option>1º Ano EF</option>
                        <option>2º Ano EF</option>
                        <option>3º Ano EF</option>
                        <option>4º Ano EF</option>
                        <option>5º Ano EF</option>
                      </select>
                    </div>
                  </div>

                  {/* PONTO A */}
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                      <span className="font-extrabold text-xs uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                        <Target className="w-4 h-4 text-emerald-700" />
                        <span>Ponto A: Hipótese Atual do Aluno (Ferreiro)</span>
                      </span>
                      <span className="text-[11px] font-bold text-emerald-800 bg-white px-2.5 py-0.5 rounded-lg border border-emerald-200">
                        Diagnóstico Atual
                      </span>
                    </div>

                    <div>
                      <select
                        value={newStudentForm.psychogenesisId}
                        onChange={(e) => setNewStudentForm({ ...newStudentForm, psychogenesisId: e.target.value, customPointB: '' })}
                        className="w-full bg-white border border-emerald-300 rounded-xl p-3 font-bold text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500"
                      >
                        <optgroup label="1. PRÉ-SILÁBICA">
                          {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Pré-Silábica').map((s) => (
                            <option key={s.id} value={s.id}>
                              Pré-Silábica: {s.subTitle}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="2. SILÁBICA">
                          {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Silábica').map((s) => (
                            <option key={s.id} value={s.id}>
                              Silábica: {s.subTitle}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="3. SILÁBICA-ALFABÉTICA">
                          {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Silábica-Alfabética').map((s) => (
                            <option key={s.id} value={s.id}>
                              Silábico-Alfabética: {s.subTitle}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="4. ALFABÉTICA">
                          {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Alfabética').map((s) => (
                            <option key={s.id} value={s.id}>
                              Alfabética: {s.subTitle}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    {(() => {
                      const currentPsy = getPsychogenesisSubHypothesisById(newStudentForm.psychogenesisId);
                      const simple = getSimpleRaioXExplanation(newStudentForm.psychogenesisId);
                      return (
                        <div className="space-y-2.5">
                          <div className="bg-white p-3.5 rounded-xl border border-emerald-200 text-xs text-slate-800 space-y-1.5">
                            <p><span className="font-extrabold text-emerald-950">Caracterização Atual:</span> {currentPsy.characterization}</p>
                            <p>
                              <span className="font-extrabold text-emerald-950">Exemplo da Escrita:</span>{' '}
                              <code className="bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200 font-mono font-bold text-emerald-900">
                                {currentPsy.practicalExample}
                              </code>
                            </p>
                          </div>

                          {/* RAIO-X EM LINGUAGEM SIMPLES */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div className="bg-emerald-100/70 border border-emerald-200 p-2.5 rounded-xl">
                              <span className="text-[10px] font-black uppercase text-emerald-900 block">O que já faz</span>
                              <p className="text-xs font-semibold text-slate-800 mt-0.5">{simple.whatStudentDoes}</p>
                            </div>
                            <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
                              <span className="text-[10px] font-black uppercase text-amber-900 block">O que ainda confunde</span>
                              <p className="text-xs font-semibold text-slate-800 mt-0.5">{simple.whatStillConfuses}</p>
                            </div>
                            <div className="bg-white border border-emerald-300 p-2.5 rounded-xl">
                              <span className="text-[10px] font-black uppercase text-emerald-800 block">Próximo passo</span>
                              <p className="text-xs font-semibold text-slate-800 mt-0.5">{simple.nextStep}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      Exemplo da escrita do aluno (opcional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder='Ex: escreveu "KVALO" para cavalo ou "O MENINO JOGO BOLA"'
                      value={newStudentForm.writingSample}
                      onChange={(e) => setNewStudentForm({ ...newStudentForm, writingSample: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold text-slate-900 bg-white"
                    />
                  </div>

                  <div className="pt-2 flex justify-between items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setCurrentTab('dashboard')}
                      className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition cursor-pointer"
                    >
                      Cancelar
                    </button>
                    {diagnosticMode === 'quick' ? (
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
                      >
                        <Zap className="w-4 h-4" />
                        <span>Salvar Aluno &amp; Gerar Trilha</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!newStudentForm.name.trim()) {
                            setDiagnosticNameError('Informe o apelido ou iniciais do aluno para avançar.');
                            return;
                          }
                          setDiagnosticNameError(null);
                          setDiagnosticStep(2);
                        }}
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
                      >
                        <span>Continuar: Definir Meta (Ponto B)</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {diagnosticMode === 'complete' && diagnosticStep === 2 && (
                <div className="space-y-4 animate-fadeIn">
                  {/* PONTO B & META DE PRODUÇÃO TEXTUAL */}
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                      <span className="font-extrabold text-xs uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                        <Target className="w-4 h-4 text-emerald-700" />
                        <span>Ponto B &amp; Meta de Evolução</span>
                      </span>
                      <span className="text-[11px] font-bold text-emerald-800 bg-white px-2.5 py-0.5 rounded-lg border border-emerald-200">
                        {newStudentForm.name} ({newStudentForm.grade})
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-emerald-950 font-extrabold mb-1">
                          Ponto B: Objetivo Desejado (Meta Alvo):
                        </label>
                        <select
                          value={newStudentForm.customPointB || getPsychogenesisSubHypothesisById(newStudentForm.psychogenesisId).expectedPointBId}
                          onChange={(e) => setNewStudentForm({ ...newStudentForm, customPointB: e.target.value })}
                          className="w-full bg-white border border-emerald-300 rounded-xl p-2.5 font-bold text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500"
                        >
                          <optgroup label="1. PRÉ-SILÁBICA">
                            {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Pré-Silábica').map((s) => (
                              <option key={s.id} value={s.id}>
                                Pré-Silábica: {s.subTitle}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="2. SILÁBICA">
                            {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Silábica').map((s) => (
                              <option key={s.id} value={s.id}>
                                Silábica: {s.subTitle}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="3. SILÁBICA-ALFABÉTICA">
                            {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Silábica-Alfabética').map((s) => (
                              <option key={s.id} value={s.id}>
                                Silábico-Alfabética: {s.subTitle}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="4. ALFABÉTICA">
                            {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Alfabética').map((s) => (
                              <option key={s.id} value={s.id}>
                                Alfabética: {s.subTitle}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </div>

                      <div>
                        <label className="block text-emerald-950 font-extrabold mb-1">
                          Meta de Produção Textual (BNCC):
                        </label>
                        <select
                          value={newStudentForm.targetLevel}
                          onChange={(e) => setNewStudentForm({ ...newStudentForm, targetLevel: e.target.value })}
                          className="w-full bg-white border border-emerald-300 rounded-xl p-2.5 font-bold text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500"
                        >
                          <option>Frases Completas e Coesão</option>
                          <option>Parágrafo Estruturado com Conectivos</option>
                          <option>Texto Narrativo Fluido com Pontuação</option>
                        </select>
                      </div>
                    </div>

                    {(() => {
                      const currentPsy = getPsychogenesisSubHypothesisById(newStudentForm.psychogenesisId);
                      const targetId = newStudentForm.customPointB || currentPsy.expectedPointBId;
                      const intervalInfo = calculateEvolutionInterval(newStudentForm.psychogenesisId, targetId);

                      return (
                        <div className="bg-white p-3.5 rounded-xl border border-emerald-200 text-xs text-emerald-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                          <div>
                            <span className="font-black text-emerald-900 flex items-center gap-1.5">
                              <Zap className="w-4 h-4 text-emerald-600" />
                              <span>Intervalo Calculado: {intervalInfo.levelsToEvolve} nível(is) de evolução</span>
                            </span>
                            <span className="text-[11px] text-slate-600 font-semibold block mt-0.5">
                              Ponto A ({currentPsy.subTitle}) ➔ Ponto B ({intervalInfo.pointB.subTitle})
                            </span>
                          </div>
                          <div className="bg-emerald-100 px-3 py-1 rounded-xl border border-emerald-300 font-extrabold text-[11px] text-emerald-900 shrink-0">
                            {intervalInfo.totalXp} XP no Total
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* PAINEL 2: CLASSIFICAÇÃO DA BNCC (SINTAXE E FRASES) */}
                  <div className="bg-emerald-50/40 border border-emerald-200 rounded-2xl p-4 space-y-3">
                    <span className="font-extrabold text-xs uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-emerald-700" />
                      <span>Classificação BNCC: Nível Sintático Inicial</span>
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Sintaxe Atual</label>
                        <select
                          value={newStudentForm.currentSyntax}
                          onChange={(e) => setNewStudentForm({ ...newStudentForm, currentSyntax: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-emerald-200 text-xs font-bold text-slate-900 bg-white focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="Bloqueado (Palavras Soltas)">Nível 1 - Bloqueado (Apenas Palavras Soltas)</option>
                          <option value="Frases Curtas Sem Pontuação">Nível 2 - Frases Curtas com Dificuldade de Coesão</option>
                          <option value="Frases Estruturadas">Nível 3 - Frases Estruturadas com Sujeito e Predicado</option>
                          <option value="Parágrafos Conectados">Nível 4 - Parágrafos Conectados</option>
                          <option value="Texto Narrativo Fluido">Nível 5 - Texto Narrativo Fluido e Autônomo</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Coesão Atual</label>
                        <select
                          value={newStudentForm.currentCohesion}
                          onChange={(e) => setNewStudentForm({ ...newStudentForm, currentCohesion: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-emerald-200 text-xs font-bold text-slate-900 bg-white focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="Bloqueado">Nível 1 - Sem Conectivos</option>
                          <option value="Conectivos Básicos (E, Mas)">Nível 2 - Conectivos Básicos (e, mas)</option>
                          <option value="Conectivos Diversificados">Nível 3 - Conectivos Diversificados (porque, pois, então)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-between items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDiagnosticStep(1)}
                      className="px-5 py-2.5 bg-white hover:bg-emerald-50 text-emerald-900 text-xs font-bold rounded-xl border border-emerald-300 transition flex items-center space-x-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Voltar</span>
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
                    >
                      <span>Gerar Trilha Inicial Personalizada</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </form>

          </div>
        )}

        {/* TAB 3: TRILHA DO ALUNO */}
        {currentTab === 'trail' && !activeStudent && (
          <div className="bg-emerald-50/60 border border-emerald-200 p-8 sm:p-12 text-center rounded-3xl space-y-4 shadow-xs">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto">
              <UserPlus className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-emerald-950 tracking-tight">Nenhum Aluno Mapeado</h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              Você ainda não possui alunos cadastrados. Mapeie um novo aluno para gerar a Trilha Adaptativa de Intervenção Pedagógica.
            </p>
            <button
              onClick={() => openStudentMappingFlow('tab')}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-sm transition inline-flex items-center space-x-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Mapear Primeiro Aluno</span>
            </button>
          </div>
        )}

        {currentTab === 'trail' && activeStudent && (
          <div className="space-y-6">
            
            {/* PERFIL DO ALUNO */}
            <div className="bg-white rounded-3xl p-6 border border-emerald-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print-area">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-black text-xl flex items-center justify-center font-display shadow-sm shrink-0">
                  {activeStudent.name.charAt(0)}
                </div>
                <div>
                  <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-wider">{activeStudent.grade}</span>
                  <h2 className="font-display text-2xl font-black text-emerald-950">{activeStudent.name}</h2>
                  <p className="text-xs text-slate-600 font-semibold">Meta: <span className="text-emerald-900 font-bold">{activeStudent.targetLevel}</span></p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowGeneratorModal(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl transition flex items-center space-x-1.5 shadow-sm cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Gerar Nova Ficha</span>
                </button>

                <button
                  onClick={() => handleOpenPrintPreview(selectedPrintActivityId)}
                  className="px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-900 font-bold text-xs rounded-xl border border-emerald-300 transition flex items-center space-x-1.5 shadow-2xs cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-emerald-700" />
                  <span>Visualizar Impressão A4</span>
                </button>

                <button
                  onClick={() => setShowParentReportModal(true)}
                  className="px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-900 font-bold text-xs rounded-xl border border-emerald-300 transition flex items-center space-x-1.5 shadow-2xs cursor-pointer"
                  title="Baixar histórico completo de atividades e dados do aluno em PDF"
                >
                  <Download className="w-4 h-4 text-emerald-700" />
                  <span>Baixar Histórico e Dados (PDF)</span>
                </button>

                <button
                  onClick={() => handleDeleteStudent(activeStudent.id, activeStudent.name)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-slate-200 transition cursor-pointer"
                  title="Excluir este aluno"
                  aria-label="Excluir este aluno"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* TIMELINE DA TRILHA */}
            <div className="bg-white rounded-3xl p-6 border border-emerald-200/80 shadow-xs space-y-6 no-print-area">
              <div className="border-b border-emerald-100 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-emerald-950">Fichas de Atividade na Trilha do Aluno</h3>
                  <p className="text-xs text-slate-600 font-medium">
                    Em caso de reprovação, o sistema seleciona automaticamente uma nova atividade correspondente do banco de 50 modelos do mesmo eixo.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {activeStudent.trail.map((item, idx) => {
                  const activity = allActivities.find((a) => a.id === item.activityId || a.id === item.id) || allActivities[0];
                  const title = getActivityDisplayName(item, allActivities);
                  const axis = item.macroLevel || item.axis || activity.axis || 'Sintaxe';
                  const level = item.levelTitle || item.level || activity.level || 'Básico';
                  const bncc = Array.isArray(item.bnccSkills) ? item.bnccSkills.join(', ') : (item.bnccSkills || activity.bncc || 'EF03LP09');
                  const description = item.description || activity.description;
                  const isApproved = item.status === 'approved' || item.status === 'aprovada';
                  const isActive = item.status === 'active' || item.status === 'desbloqueada';
                  const isReprovado = item.status === 'reprovado' || item.status === 'reprovada';

                  return (
                    <div 
                      key={`${item.activityId || item.id || idx}-${idx}`} 
                      className={`p-5 rounded-2xl border transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        isApproved 
                          ? 'border-emerald-300 bg-emerald-50/50 shadow-2xs' 
                          : isActive 
                          ? 'border-emerald-500 bg-white shadow-sm ring-2 ring-emerald-200' 
                          : isReprovado
                          ? 'border-rose-200 bg-rose-50/40'
                          : 'border-slate-200 bg-slate-50/70 opacity-85'
                      }`}
                    >
                      <div className="flex items-start space-x-4">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-xs text-white shrink-0 shadow-xs ${
                          isApproved ? 'bg-emerald-600' : isActive ? 'bg-emerald-500' : isReprovado ? 'bg-rose-500' : 'bg-slate-400'
                        }`}>
                          {isApproved ? <Check className="w-5 h-5 text-white" /> : isReprovado ? <X className="w-5 h-5 text-white" /> : idx + 1}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2 flex-wrap gap-1">
                            <span className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-lg border ${
                              String(item.activityId || '').startsWith('act-ref-') 
                                ? 'bg-amber-100 text-amber-900 border-amber-300' 
                                : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                            }`}>
                              {axis} • {level}
                            </span>
                            <span className="text-[11px] font-bold text-slate-500">BNCC: {bncc}</span>
                          </div>
                          <h4 className="font-extrabold text-sm text-slate-900">{title}</h4>
                          <p className="text-xs text-slate-600 font-medium line-clamp-2">{description}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 flex-wrap gap-y-2 self-end md:self-center">
                        <button
                          onClick={() => openEvaluation(item, activity, idx)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-xs transition flex items-center space-x-1.5 cursor-pointer"
                          title="Abre a avaliação pedagógica para registrar se o aluno atingiu os objetivos desta atividade"
                        >
                          <FileCheck className="w-4 h-4" />
                          <span>{isApproved ? 'Reavaliar / Corrigir' : 'Corrigir Atividade'}</span>
                        </button>

                        <button
                          onClick={() => handleOpenPrintPreview(item.activityId || activity.id)}
                          className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 text-xs font-bold rounded-xl border border-emerald-300 transition flex items-center space-x-1.5 shadow-2xs cursor-pointer"
                          title="Imprimir esta ficha em folha A4"
                        >
                          <Printer className="w-4 h-4 text-emerald-700" />
                          <span>Imprimir Ficha</span>
                        </button>

                        <button
                          onClick={() => handleReplaceActivity(item.activityId || activity.id)}
                          className="px-3 py-2 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-900 text-xs font-bold rounded-xl border border-emerald-200 transition flex items-center space-x-1 cursor-pointer"
                          title="Trocar por outra atividade correspondente do mesmo nível"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Trocar</span>
                        </button>

                        {isApproved && (
                          <span className="px-3 py-1.5 bg-emerald-100 text-emerald-950 text-xs font-black rounded-xl border border-emerald-300">
                            Aprovado ({item.score}%)
                          </span>
                        )}

                        {isReprovado && (
                          <span className="px-2.5 py-1.5 bg-rose-100 text-rose-950 text-xs font-black rounded-xl border border-rose-300">
                            Substituída ({item.score}%)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: TRILHA LÚDICA DE ALFABETIZAÇÃO */}
        {currentTab === 'alfabetizacao' && (
          <LiteracyTrailView
            activeStudent={activeStudent}
            onAddToStudentTrail={(actId) => {
              addActivityToStudentTrail(actId);
              notify('Atividade de Alfabetização adicionada à Trilha do Aluno!');
            }}
            onOpenPrintModal={(act) => setLiteracyPrintActivity(act)}
          />
        )}

        {/* TAB 4: BANCO DE FICHAS */}
        {currentTab === 'library' && (
          <div className="space-y-6">
            {/* SUB-NAVEGAÇÃO UNIFICADA: FICHAS & TEMAS */}
            <div className="inline-flex bg-emerald-100/70 p-1 rounded-2xl border border-emerald-200">
              <button
                type="button"
                onClick={() => setCurrentTab('library')}
                className="px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 text-white shadow-xs cursor-pointer"
              >
                Fichas Pedagógicas ({allActivities.length})
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('themes')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-emerald-900 hover:bg-white/70 transition cursor-pointer"
              >
                Temas de Redação
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-black text-emerald-950">
                  {bankOnlyUserCreated
                    ? `Minhas Fichas Criadas (${filteredBankActivities.length} de ${userCreatedActivitiesCount})`
                    : `Banco de Fichas (${allActivities.length} Modelos)`}
                </h2>
                <p className="text-xs text-slate-600 font-medium">
                  {bankOnlyUserCreated
                    ? 'Exibindo apenas as atividades criadas pelo usuário, ordenadas da mais recente para a mais antiga.'
                    : 'Contém modelos por eixo pedagógico da BNCC e atividades autorais criadas pelos professores.'}
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  onClick={() => openNewGeneratorModal('sound_intruder')}
                  className="px-4 py-2.5 bg-white hover:bg-emerald-50 font-black text-emerald-900 border border-emerald-300 text-xs rounded-xl transition shadow-2xs flex items-center space-x-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  <span>Criar Intruso Sonoro</span>
                </button>
                <button
                  onClick={() => openNewGeneratorModal('standard')}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 font-black text-white text-xs rounded-xl transition shadow-sm flex items-center space-x-2 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Criar Nova Ficha</span>
                </button>
              </div>
            </div>

            {/* BARRA DE PESQUISA, BOTÃO DE FICHAS DO USUÁRIO E EIXOS */}
            <div className="bg-white p-4 rounded-2xl border border-emerald-200/80 shadow-xs space-y-3.5">
              
              {/* LINHA SUPERIOR: BUSCA E TOGGLE DE FICHAS DO USUÁRIO */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <div className="flex-1 flex items-center bg-emerald-50/50 rounded-xl px-3 py-2 border border-emerald-200">
                  <Search className="w-4 h-4 text-emerald-700 mr-2" />
                  <input
                    type="text"
                    placeholder="Buscar ficha por título, descrição ou código BNCC..."
                    value={bankSearchQuery}
                    onChange={(e) => setBankSearchQuery(e.target.value)}
                    className="bg-transparent w-full text-xs font-bold text-slate-900 focus:outline-none"
                  />
                  {bankSearchQuery && (
                    <button
                      onClick={() => setBankSearchQuery('')}
                      className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setBankOnlyUserCreated(!bankOnlyUserCreated)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between gap-2 shadow-2xs cursor-pointer border ${
                    bankOnlyUserCreated
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
                  }`}
                  title="Exibir apenas atividades criadas por você, ordenadas da mais recente para a mais antiga"
                >
                  <div className="flex items-center space-x-2">
                    <Sparkles className={`w-4 h-4 ${bankOnlyUserCreated ? 'text-white' : 'text-emerald-700'}`} />
                    <span>Criadas pelo Usuário</span>
                  </div>
                  <div className="flex items-center space-x-1.5 pl-1.5 border-l border-emerald-300/60">
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-black ${
                      bankOnlyUserCreated ? 'bg-emerald-800 text-emerald-100' : 'bg-emerald-200 text-emerald-950'
                    }`}>
                      {userCreatedActivitiesCount}
                    </span>
                    <Clock className={`w-3.5 h-3.5 ${bankOnlyUserCreated ? 'text-emerald-200' : 'text-emerald-700'}`} />
                  </div>
                </button>
              </div>

              {bankOnlyUserCreated && (
                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl px-3.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center space-x-2 text-emerald-900 font-bold">
                    <ArrowUpDown className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      Modo Ativo: <strong>Apenas Fichas Criadas pelo Usuário</strong> (organizadas da mais recente para a mais antiga).
                    </span>
                  </div>
                  <button
                    onClick={() => setBankOnlyUserCreated(false)}
                    className="text-xs font-black text-emerald-700 hover:text-emerald-900 underline cursor-pointer self-start sm:self-auto"
                  >
                    Ver todas as {allActivities.length} fichas do banco
                  </button>
                </div>
              )}

              {/* FILTROS POR ANO E FAVORITOS */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="text-slate-500 shrink-0">Ano / Acesso rápido:</span>
                {([
                  { id: 'Todos', label: 'Todos os Anos' },
                  { id: '1º-2º', label: '1º e 2º ano' },
                  { id: '3º-5º', label: '3º ao 5º ano' },
                ] as const).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setBankGradeFilter(g.id)}
                    className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                      bankGradeFilter === g.id
                        ? 'bg-emerald-700 text-white font-extrabold shadow-xs'
                        : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setBankShowFavoritesOnly((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer border ${
                    bankShowFavoritesOnly
                      ? 'bg-amber-500 text-white border-amber-600 font-extrabold shadow-xs'
                      : 'bg-amber-50/70 text-amber-900 hover:bg-amber-100 border-amber-200'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${bankShowFavoritesOnly ? 'fill-white text-white' : 'text-amber-600'}`} />
                  <span>Favoritas ({favoriteActivityIds.length})</span>
                </button>
              </div>

              {/* FILTROS POR EIXO BNCC */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs font-bold">
                <span className="text-slate-500 shrink-0 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Filtrar Eixo:</span>
                </span>
                {['Todos', 'Sintaxe', 'Coesão', 'Letramento', 'Estrutura', 'Pontuação', 'Ortografia', 'Gênero'].map((axis) => (
                  <button
                    key={axis}
                    onClick={() => setBankAxisFilter(axis)}
                    className={`px-3 py-1.5 rounded-xl transition shrink-0 cursor-pointer ${
                      bankAxisFilter === axis
                        ? 'bg-emerald-600 text-white font-extrabold shadow-xs'
                        : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    {axis}
                  </button>
                ))}
              </div>
            </div>

            {/* FAIXA DE FICHAS RECENTES */}
            {recentActivityIds.length > 0 && (
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-3 flex items-center gap-2 overflow-x-auto">
                <span className="text-[11px] font-black uppercase text-emerald-900 shrink-0 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Recentes:</span>
                </span>
                {recentActivityIds.map((rid) => {
                  const recAct = allActivities.find((a) => a.id === rid);
                  if (!recAct) return null;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => handleOpenPrintPreview(recAct.id)}
                      className="px-3 py-1.5 bg-white hover:bg-emerald-100 text-emerald-950 border border-emerald-200 rounded-xl text-xs font-bold shrink-0 transition cursor-pointer truncate max-w-[220px]"
                    >
                      {recAct.title}
                    </button>
                  );
                })}
              </div>
            )}

            {/* ESTADO VAZIO QUANDO NÃO HÁ FICHAS */}
            {filteredBankActivities.length === 0 && (
              <div className="bg-white rounded-3xl p-10 border border-emerald-200 shadow-xs text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center font-bold">
                  <Sparkles className="w-7 h-7 text-emerald-600" />
                </div>
                <div className="max-w-md mx-auto space-y-2">
                  <h3 className="font-display text-lg font-black text-slate-900">
                    {bankOnlyUserCreated
                      ? 'Nenhuma ficha criada pelo usuário encontrada'
                      : 'Nenhuma ficha encontrada com estes filtros'}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    {bankOnlyUserCreated
                      ? 'Você ainda não possui fichas autorais cadastradas com os filtros atuais. Crie uma nova ficha personalizada agora mesmo!'
                      : 'Tente alterar os termos de busca ou selecione outro eixo pedagógico.'}
                  </p>
                </div>
                {bankOnlyUserCreated && (
                  <button
                    onClick={() => {
                      setEditingActivityId(null);
                      setShowGeneratorModal(true);
                    }}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 font-black text-white text-xs rounded-xl transition shadow-sm inline-flex items-center space-x-2 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>+ Criar Primeira Ficha</span>
                  </button>
                )}
              </div>
            )}

            {/* GRID DE FICHAS DO BANCO */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBankActivities.map((act) => {
                const isUserCreated = isUserCreatedActivity(act, customActivities);
                const modTimestamp = getActivityModifiedTimestamp(act);
                const dateStr = formatActivityDate(modTimestamp);

                return (
                  <div
                    key={act.id}
                    className={`bg-white rounded-3xl p-5 border shadow-xs flex flex-col justify-between space-y-4 transition ${
                      isUserCreated
                        ? 'border-emerald-300 ring-1 ring-emerald-200/60 bg-gradient-to-b from-emerald-50/30 to-white'
                        : 'border-emerald-200/70 hover:border-emerald-300'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-lg border ${
                            isUserCreated
                              ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                              : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                          }`}>
                            {act.axis} • {act.level}
                          </span>
                          {isUserCreated && (
                            <span className="text-[11px] font-bold uppercase px-2 py-0.5 bg-teal-50 text-teal-900 rounded-lg border border-teal-200 flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-teal-700" />
                              <span>Autoral</span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-500">BNCC: {act.bncc}</span>
                          <button
                            type="button"
                            onClick={() => toggleFavoriteActivity(act.id)}
                            className="p-1.5 rounded-lg hover:bg-amber-50 transition cursor-pointer"
                            title={favoriteActivityIds.includes(act.id) ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                            aria-label="Favoritar ficha"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                favoriteActivityIds.includes(act.id)
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-slate-400 hover:text-amber-500'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-base text-slate-900 leading-snug">{act.title}</h4>
                        {isUserCreated && (
                          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-800 mt-1">
                            <Clock className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>Modificada: {dateStr}</span>
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 font-medium leading-relaxed line-clamp-3">{act.description}</p>
                    </div>

                    <div className="pt-3 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          onClick={() => handleOpenPrintPreview(act.id)}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shadow-2xs cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Imprimir A4</span>
                        </button>

                        <button
                          onClick={() => addActivityToStudentTrail(act.id)}
                          className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold rounded-xl border border-emerald-200 transition flex items-center space-x-1 cursor-pointer"
                          title={`Adicionar à trilha de ${activeStudent?.name}`}
                        >
                          <Plus className="w-3.5 h-3.5 text-emerald-700" />
                          <span>+ Na Trilha</span>
                        </button>
                      </div>

                      {isUserCreated && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEditCustomActivity(act)}
                            className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition cursor-pointer"
                            title="Editar esta ficha"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCustomActivity(act)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                            title="Excluir ficha"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: TEMAS DE REDAÇÃO / PRODUÇÃO DE TEXTO */}
        {currentTab === 'themes' && (
          <div className="space-y-4">
            <div className="inline-flex bg-emerald-100/70 p-1 rounded-2xl border border-emerald-200">
              <button
                type="button"
                onClick={() => setCurrentTab('library')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-emerald-900 hover:bg-white/70 transition cursor-pointer"
              >
                Fichas Pedagógicas ({allActivities.length})
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('themes')}
                className="px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 text-white shadow-xs cursor-pointer"
              >
                Temas de Redação
              </button>
            </div>

            <TextThemeGeneratorView
              classes={
                classes.length > 0
                  ? classes.map((c) => ({
                      ...c,
                      schoolName: activeSchool?.name || c.schoolName || 'Escreva+'
                    }))
                  : [
                      {
                        id: 'turma-padrao',
                        name: 'Turma Atual (Configure em Turma > + Nova Turma)',
                        grade: '3º ano',
                        year: '2027',
                        schoolName: activeSchool?.name || 'Escreva+'
                      }
                    ]
              }
              students={students.map((s) => {
                const axisLevels: Record<CompetenceAxisId, { current: number; target: number }> = {
                  letramento: { current: resolveStudentAxisScore(s.axisLevels?.Letramento ?? s.axisLevels?.letramento), target: 5 },
                  sintaxe: { current: resolveStudentAxisScore(s.axisLevels?.Sintaxe ?? s.axisLevels?.sintaxe), target: 4 },
                  coesao: { current: resolveStudentAxisScore(s.axisLevels?.Coesão ?? s.axisLevels?.coesao), target: 4 },
                  estrutura: { current: resolveStudentAxisScore(s.axisLevels?.Estrutura ?? s.axisLevels?.estrutura), target: 4 },
                  pontuacao: { current: resolveStudentAxisScore(s.axisLevels?.Pontuação ?? s.axisLevels?.pontuacao), target: 4 },
                  vocabulario: { current: resolveStudentAxisScore(s.axisLevels?.Ortografia ?? s.axisLevels?.vocabulario), target: 5 },
                  genero: { current: resolveStudentAxisScore(s.axisLevels?.Gênero ?? s.axisLevels?.genero), target: 4 }
                };
                return {
                  id: s.id,
                  name: s.name,
                  grade: (s.grade?.toLowerCase() as any) || '3º ano',
                  classId: s.classId || activeClass?.id || 'turma-padrao',
                  axisLevels,
                  trail: s.trail.map((t, idx) => ({
                    id: `t_${idx}`,
                    activityId: t.activityId,
                    order: idx,
                    status: t.status === 'approved' || t.status === 'aprovada' ? 'aprovada' : t.status === 'reprovado' || t.status === 'reprovada' ? 'reprovada' : 'desbloqueada',
                    attempts: []
                  })),
                  currentStepIndex: 0
                };
              })}
              onAttachToStudentProgress={handleAttachToStudentProgress}
              schoolBranding={activeSchool}
              onMarkSheetPrinted={markSheetPrinted}
              onSaveFeedback={handleSaveQuickFeedback}
            />
          </div>
        )}

        {/* TAB 6: JOGOS INTERATIVOS COLETIVOS */}
        {currentTab === 'games' && (
          <InteractiveGamesView
            schoolBranding={activeSchool}
            initialGame={initialGameForView}
            onNavigateToSheet={(sheetId) => {
              const target = (sheetId && allActivities.find((a) => a.id === sheetId)) || allActivities[0];
              handleOpenPrintPreview(target.id);
            }}
            onMarkGamePlayed={markGamePlayed}
            onMarkSheetPrinted={markSheetPrinted}
            onSaveFeedback={handleSaveQuickFeedback}
          />
        )}

        {/* TAB 7: EMPRESAS & TESTE DE 7 DIAS (COM TERMO DE QUALIFICAÇÃO) */}
        {currentTab === 'empresas' && (
          <EnterpriseView
            studentsCount={students.length}
            students={students}
            classes={classes}
            schools={schools}
            activeSchoolId={activeSchoolId}
            onSelectSchool={handleSelectSchool}
            onSaveSchool={handleSaveSchool}
            onDeleteSchool={handleDeleteSchool}
            onNavigateTab={setCurrentTab}
            onOpenSupport={() => setShowSupportModal(true)}
            onSubmitPilotRequest={async (req: PilotRequest) => {
              await sendPilotRequest(req);
            }}
            isLoggedIn={Boolean(authUser)}
            notify={notify}
            trialStart={trialStart}
            timeLeft={effectiveTimeLeft}
            isMasterAdmin={showMasterTrialControls}
            onSimulateExpired={handleSimulateTrialExpired}
            onResetTrial={handleResetTrial}
          />
        )}

        {/* TAB 8: ABA DE NOTÍCIAS PEDAGÓGICAS E ATUALIZAÇÕES */}
        {currentTab === 'noticias' && (
          <NewsView />
        )}

      </main>

      {/* MODAL: GERADOR DE FICHAS */}
      {showGeneratorModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto no-print">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-5 my-8 border border-emerald-200">
            
            <div className="flex items-center justify-between border-b border-emerald-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  {editingActivityId ? <Edit3 className="w-6 h-6 text-emerald-700" /> : <PlusCircle className="w-6 h-6 text-emerald-700" />}
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase text-emerald-700 tracking-wider">
                    {editingActivityId ? 'Edição Pedagógica' : 'Criação Pedagógica'}
                  </span>
                  <h3 className="font-display text-xl font-black text-emerald-950">
                    {editingActivityId ? 'Editar Ficha de Atividade' : 'Gerador de Novas Fichas'}
                  </h3>
                </div>
              </div>
              <button 
                onClick={() => {
                  setShowGeneratorModal(false);
                  setEditingActivityId(null);
                }} 
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-emerald-50 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* SELETOR DE TIPO DE ATIVIDADE NO MÓDULO */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50/70 border border-emerald-200 p-2.5 rounded-2xl">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setGenForm((prev) => ({ ...prev, creationMode: 'standard' }))}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                    genForm.creationMode === 'standard'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                  }`}
                >
                  Ficha Padrão (BNCC)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGenForm((prev) => {
                      const exercises =
                        prev.intruderExercises.length > 0
                          ? prev.intruderExercises
                          : generateSoundIntruderExercises(prev.intruderDifficulty, prev.intruderCount);
                      return {
                        ...prev,
                        creationMode: 'sound_intruder',
                        title: prev.title.trim() ? prev.title : 'Intruso Sonoro: Caça à Rima Perdida',
                        axis: 'Letramento',
                        bncc: 'EF01LP13',
                        instruction:
                          prev.instruction.trim() ||
                          'Leia as palavras de cada quadro, circule a palavra intrusa (que não rima) e utilize o espaço de escrita.',
                        intruderExercises: exercises,
                        exerciseLines: exercises.map((ex, i) => formatSoundIntruderLine(ex, i))
                      };
                    })
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
                    genForm.creationMode === 'sound_intruder'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Intruso Sonoro (Rimas)</span>
                </button>
              </div>
              <span className="text-[11px] font-bold text-emerald-900 px-2">
                {genForm.creationMode === 'sound_intruder'
                  ? 'Gerador personalizado com layout A4 otimizado e pauta de escrita'
                  : 'Criação livre por eixo pedagógico da BNCC'}
              </span>
            </div>

            {genForm.creationMode === 'standard' && (
              /* MODELOS DE PREENCHIMENTO RÁPIDO */
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider">
                   Modelos Prontos (Preenchimento em 1-Clique)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_TEMPLATES.map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => applyPresetToGenForm(preset)}
                      className="p-2.5 text-left bg-emerald-50/50 hover:bg-emerald-100/70 border border-emerald-200 rounded-xl transition space-y-1 cursor-pointer"
                    >
                      <span className="text-[11px] font-black uppercase text-emerald-800 block">{preset.axis}</span>
                      <p className="text-xs font-bold text-slate-800 line-clamp-1">{preset.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* FORMULÁRIO COMPLETO DA FICHA */}
            <form onSubmit={handleCreateCustomActivity} className="space-y-4 pt-2">
              {genForm.creationMode === 'sound_intruder' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        Título da Atividade (Intruso Sonoro) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Intruso Sonoro: Caça à Rima Perdida"
                        value={genForm.title}
                        onChange={(e) => setGenForm({ ...genForm, title: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">Código BNCC</label>
                      <input
                        type="text"
                        placeholder="EF01LP13"
                        value={genForm.bncc}
                        onChange={(e) => setGenForm({ ...genForm, bncc: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                      />
                    </div>
                  </div>

                  {/* CONTROLES DE PERSONALIZAÇÃO DO INTRUSO SONORO */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-200">
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1 flex items-center gap-1">
                        <Sliders className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Nível de Dificuldade</span>
                      </label>
                      <select
                        value={genForm.intruderDifficulty}
                        onChange={(e) => {
                          const nextDiff = e.target.value as SoundIntruderDifficulty;
                          const nextList = generateSoundIntruderExercises(nextDiff, genForm.intruderCount);
                          setGenForm({
                            ...genForm,
                            intruderDifficulty: nextDiff,
                            level: nextDiff,
                            intruderExercises: nextList,
                            exerciseLines: nextList.map((ex, idx) => formatSoundIntruderLine(ex, idx))
                          });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs font-bold text-emerald-950 bg-white focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Fácil">Fácil (4 palavras • rimas simples)</option>
                        <option value="Intermediário">Intermediário (5 palavras • variadas)</option>
                        <option value="Avançado">Avançado (5 palavras • pegadinhas)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-emerald-800 uppercase mb-1 flex items-center gap-1">
                        <Hash className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Qtd. de Exercícios</span>
                      </label>
                      <select
                        value={genForm.intruderCount}
                        onChange={(e) => {
                          const qty = Number(e.target.value);
                          const nextList = generateSoundIntruderExercises(genForm.intruderDifficulty, qty);
                          setGenForm({
                            ...genForm,
                            intruderCount: qty,
                            exerciseCount: qty,
                            intruderExercises: nextList,
                            exerciseLines: nextList.map((ex, idx) => formatSoundIntruderLine(ex, idx))
                          });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs font-extrabold text-emerald-950 bg-white focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value={3}>3 Exercícios</option>
                        <option value={4}>4 Exercícios</option>
                        <option value={5}>5 Exercícios (Padrão)</option>
                        <option value={6}>6 Exercícios</option>
                        <option value={8}>8 Exercícios (A4 Compacto 2 col.)</option>
                        <option value={10}>10 Exercícios (A4 Compacto 2 col.)</option>
                        <option value={12}>12 Exercícios (A4 Completo)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        Espaço para Escrita (A4)
                      </label>
                      <select
                        value={genForm.intruderWritingSpace}
                        onChange={(e) =>
                          setGenForm({
                            ...genForm,
                            intruderWritingSpace: e.target.value as SoundIntruderWritingSpace
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs font-bold text-emerald-950 bg-white focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="intruder_and_rhyme">Circular + Escrever nova rima</option>
                        <option value="intruder_rhyme_and_sentence">Circular + Rima + Frase pautada</option>
                        <option value="circle_only">Apenas circular a palavra intrusa</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={genForm.intruderShowTip}
                        onChange={(e) => setGenForm({ ...genForm, intruderShowTip: e.target.checked })}
                        className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                      />
                      <span>Mostrar pista da terminação sonora na folha (ex: -ATO)</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        const nextList = generateSoundIntruderExercises(
                          genForm.intruderDifficulty,
                          genForm.intruderCount
                        );
                        setGenForm({
                          ...genForm,
                          intruderExercises: nextList,
                          exerciseLines: nextList.map((ex, idx) => formatSoundIntruderLine(ex, idx))
                        });
                      }}
                      className="px-3.5 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 font-black text-xs rounded-xl border border-emerald-300 flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-emerald-800" />
                      <span>Sortear Novos Grupos</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                      Instrução para o Aluno
                    </label>
                    <input
                      type="text"
                      value={genForm.instruction}
                      onChange={(e) => setGenForm({ ...genForm, instruction: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                    />
                  </div>

                  {/* LISTA EDITÁVEL DOS GRUPOS DE INTRUSO SONORO */}
                  <div className="space-y-2 border-t border-emerald-100 pt-3">
                    <span className="text-xs font-black text-slate-800 block">
                      Grupos Gerados ({genForm.intruderExercises.length} exercícios — editáveis se desejar):
                    </span>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {genForm.intruderExercises.map((ex, exIdx) => (
                        <div
                          key={ex.id}
                          className="flex flex-col sm:flex-row sm:items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2"
                        >
                          <span className="text-xs font-black text-emerald-800 shrink-0 w-14">
                            #{exIdx + 1} ({ex.rhymeFamilyLabel})
                          </span>
                          <input
                            type="text"
                            value={ex.words.join(', ')}
                            onChange={(e) => {
                              const parsed = e.target.value
                                .split(',')
                                .map((w) => w.trim())
                                .filter(Boolean);
                              const updated = [...genForm.intruderExercises];
                              updated[exIdx] = { ...ex, words: parsed.length > 0 ? parsed : ex.words };
                              setGenForm({ ...genForm, intruderExercises: updated });
                            }}
                            className="flex-1 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900"
                          />
                          <span className="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg shrink-0">
                            Intruso: {ex.intruderWord}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
              <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">Título da Atividade *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Treino de Pontuação com Vírgulas"
                    value={genForm.title}
                    onChange={(e) => setGenForm({ ...genForm, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">Eixo BNCC</label>
                  <select
                    value={genForm.axis}
                    onChange={(e) => setGenForm({ ...genForm, axis: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white"
                  >
                    <option>Sintaxe</option>
                    <option>Coesão</option>
                    <option>Letramento</option>
                    <option>Estrutura</option>
                    <option>Pontuação</option>
                    <option>Ortografia</option>
                    <option>Gênero</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1 flex items-center gap-1">
                    <Sliders className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Nível de Dificuldade</span>
                  </label>
                  <select
                    value={genForm.level}
                    onChange={(e) => {
                      const newLevel = e.target.value;
                      const newLines = generateExerciseList(genForm.axis, newLevel, genForm.exerciseCount);
                      setGenForm({ ...genForm, level: newLevel, exerciseLines: newLines });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs font-bold text-emerald-950 bg-emerald-50/50 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Aquecimento">Aquecimento (Iniciante)</option>
                    <option value="Básico">Básico (Essencial)</option>
                    <option value="Intermediário">Intermediário (Padrão)</option>
                    <option value="Avançado">Avançado (Desafio)</option>
                    <option value="Reforço">Reforço Pedagógico</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-emerald-700 uppercase mb-1 flex items-center gap-1 font-mono">
                    <Hash className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Qtd. de Exercícios *</span>
                  </label>
                  <select
                    value={genForm.exerciseCount}
                    onChange={(e) => {
                      const count = Number(e.target.value);
                      const newLines = generateExerciseList(genForm.axis, genForm.level, count);
                      setGenForm({ ...genForm, exerciseCount: count, exerciseLines: newLines });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs font-extrabold text-emerald-950 bg-emerald-50 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value={2}>2 Exercícios (Curto)</option>
                    <option value={3}>3 Exercícios (Padrão Pílula)</option>
                    <option value={5}>5 Exercícios (Ficha Completa)</option>
                    <option value={8}>8 Exercícios (Treino Intensivo)</option>
                    <option value={10}>10 Exercícios (Avaliativo)</option>
                    <option value={12}>12 Exercícios (Desafio)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">Código BNCC</label>
                  <input
                    type="text"
                    placeholder="Ex: EF03LP09"
                    value={genForm.bncc}
                    onChange={(e) => setGenForm({ ...genForm, bncc: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">Instrução para o Aluno</label>
                <input
                  type="text"
                  placeholder="Ex: Leia os exercícios e preencha as frases com atenção."
                  value={genForm.instruction}
                  onChange={(e) => setGenForm({ ...genForm, instruction: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                />
              </div>

              {/* QUESTÕES E EXERCÍCIOS */}
              <div className="space-y-3 pt-2 border-t border-emerald-100">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-600" />
                    <span>Exercícios da Ficha ({genForm.exerciseLines.length} Questões - {genForm.level})</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const reGen = generateExerciseList(genForm.axis, genForm.level, genForm.exerciseCount);
                      setGenForm({ ...genForm, exerciseLines: reGen });
                    }}
                    className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Auto-gerar Exercícios ({genForm.exerciseCount})</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {genForm.exerciseLines.map((lineText, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-emerald-700 shrink-0 w-6 text-right">
                        #{idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={lineText}
                        onChange={(e) => {
                          const updated = [...genForm.exerciseLines];
                          updated[idx] = e.target.value;
                          setGenForm({ ...genForm, exerciseLines: updated });
                        }}
                        placeholder={`Exercício ${idx + 1}...`}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
              </div>
              )}

              {/* PAINEL DE PRÉ-VISUALIZAÇÃO A4 AO VIVO */}
              <div className="pt-3 border-t border-emerald-100 space-y-2" data-testid="composition-sheet-preview-pane">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wide text-slate-800 flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-emerald-600" />
                    <span>Pré-visualização da Ficha A4 em Tempo Real</span>
                  </span>
                  <span className="text-[11px] bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
                    Layout da Folha A4 Pronto
                  </span>
                </div>

                <div className="bg-emerald-50/50 p-3 sm:p-4 rounded-2xl border border-emerald-200 text-xs max-h-72 overflow-y-auto" data-testid="live-a4-sheet-preview">
                  <div className="bg-white p-4 sm:p-5 rounded-xl border-2 border-slate-900 shadow-sm space-y-3 font-sans">
                    {/* Cabeçalho A4 */}
                    <div className="border-b-2 border-slate-900 pb-2.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <span className="text-[11px] font-black uppercase text-emerald-800 tracking-wider block">
                          PLATAFORMA ESCREVA+ • ATIVIDADE PEDAGÓGICA
                        </span>
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">
                          {genForm.title || 'Ficha de Produção Textual e Exercícios'}
                        </h4>
                      </div>
                      <div className="text-right text-[11px] text-slate-700 font-bold shrink-0">
                        <p>DATA: ____/____/2026</p>
                        <p className="text-slate-500 font-mono">ANO LETIVO: 2026</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <div>ALUNO(A): <span className="text-slate-900 font-black">{activeStudent ? activeStudent.name : '___________________________'}</span></div>
                      <div>TURMA: <span className="text-slate-900 font-black">{activeStudent ? activeStudent.grade : '3º Ano EF'}</span></div>
                      <div>EIXO: <span className="text-emerald-800 font-black uppercase">{genForm.axis}</span></div>
                      <div>NÍVEL: <span className="text-emerald-800 font-black">{genForm.level}</span> • BNCC: <span className="text-slate-900 font-mono">{genForm.bncc || 'EF03LP09'}</span></div>
                    </div>

                    {genForm.instruction && (
                      <div className="p-2.5 bg-emerald-50/70 rounded-xl border border-emerald-200 text-[11px] text-emerald-950 leading-relaxed">
                        <strong className="text-emerald-900">Orientações para o Aluno:</strong> {genForm.instruction}
                      </div>
                    )}

                    {/* Lista dos Exercícios com Pauta de Escrita */}
                    {genForm.creationMode === 'sound_intruder' ? (
                      <div className="space-y-2 pt-1">
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 block">
                          Exercícios de Intruso Sonoro ({genForm.intruderExercises.length} Grupos • Layout Otimizado A4):
                        </span>
                        <div
                          className={`grid gap-2 ${
                            genForm.intruderExercises.length >= 8 &&
                            genForm.intruderWritingSpace !== 'intruder_rhyme_and_sentence'
                              ? 'grid-cols-1 sm:grid-cols-2'
                              : 'grid-cols-1'
                          }`}
                        >
                          {genForm.intruderExercises.map((ex, idx) => (
                            <div
                              key={ex.id}
                              className="border border-slate-300 rounded-xl p-2 bg-white space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-black text-emerald-900">
                                  {idx + 1}. Circule a palavra que NÃO rima:
                                </span>
                                {genForm.intruderShowTip && (
                                  <span className="text-[10px] font-bold text-slate-600">
                                    Som: {ex.rhymeFamilyLabel}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {ex.words.map((w, wIdx) => (
                                  <span
                                    key={wIdx}
                                    className="px-2.5 py-1 border border-slate-700 rounded-lg text-[11px] font-extrabold text-slate-900 bg-slate-50/50"
                                  >
                                    {w}
                                  </span>
                                ))}
                              </div>
                              {genForm.intruderWritingSpace !== 'circle_only' && (
                                <div className="pt-1 space-y-1.5">
                                  <div className="flex items-end gap-1.5 text-[10px] font-bold text-slate-700">
                                    <span className="shrink-0">Nova palavra que rima:</span>
                                    <span className="flex-1 border-b border-dashed border-slate-400">&nbsp;</span>
                                  </div>
                                  {genForm.intruderWritingSpace === 'intruder_rhyme_and_sentence' && (
                                    <div className="flex items-end gap-1.5 text-[10px] font-bold text-slate-700">
                                      <span className="shrink-0">Crie uma frase:</span>
                                      <span className="flex-1 border-b border-dashed border-slate-400">&nbsp;</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 pt-1">
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 block">
                          Exercícios da Proposta ({genForm.exerciseLines.length} Questões):
                        </span>
                        {genForm.exerciseLines.map((line, idx) => (
                          <div key={idx} className="space-y-1 pb-1.5 border-b border-slate-100 last:border-b-0">
                            <p className="text-xs font-semibold text-slate-900">
                              <strong>{idx + 1}.</strong> {line}
                            </p>
                            <div className="space-y-1 pt-0.5">
                              <div className="border-b border-dashed border-slate-300 h-3"></div>
                              <div className="border-b border-dashed border-slate-300 h-3"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Rubrica Pedagógica */}
                    <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
                      <span>Critérios: {genForm.rubric1} • {genForm.rubric2}</span>
                      <span className="font-bold text-slate-800">Nota / Visto: [ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ]</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex flex-wrap justify-end gap-2.5 border-t border-emerald-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowGeneratorModal(false);
                    setEditingActivityId(null);
                  }}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={(e) => handleCreateCustomActivity(e, true)}
                  className="px-5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-xl shadow-2xs transition flex items-center space-x-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-emerald-700" />
                  <span>Imprimir Ficha A4</span>
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingActivityId ? 'Salvar Alterações' : 'Salvar & Gerar Ficha'}</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* MODAL: IMPRESSÃO A4 */}
      {showPrintModal && printActivity && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-6 border border-emerald-200">
            
            <div className="flex flex-wrap items-center justify-between border-b border-emerald-100 pb-4 gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-700">Visualização para Impressão A4</span>
                <h3 className="font-display text-xl font-black text-emerald-950">
                  Ficha Pedagógica: {printActivity.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {printActivity.activityType === 'sound_intruder' && (
                  <label className="flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-950 border border-emerald-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showIntruderAnswerKeyOnPrint}
                      onChange={(e) => setShowIntruderAnswerKeyOnPrint(e.target.checked)}
                      className="w-3.5 h-3.5 accent-emerald-600 rounded cursor-pointer"
                    />
                    <span>Gabarito no Rodapé</span>
                  </label>
                )}

                {/* Font Case Selector */}
                <div className="flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-950 border border-emerald-300">
                  <Type className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="text-[11px] uppercase text-emerald-800 font-bold hidden sm:inline">Fonte:</span>
                  <select
                    value={fontCase}
                    onChange={(e) => setFontCase(e.target.value as 'default' | 'uppercase' | 'lowercase')}
                    className="bg-transparent text-emerald-950 font-bold text-xs border-none focus:outline-none cursor-pointer"
                  >
                    <option value="default" className="bg-white text-slate-900">Padrão da Língua Portuguesa</option>
                    <option value="uppercase" className="bg-white text-slate-900">Apenas Maiúsculas (Caixa Alta)</option>
                    <option value="lowercase" className="bg-white text-slate-900">Somente Minúsculas</option>
                  </select>
                </div>

                {/* Modo P&B Econômico */}
                <button
                  type="button"
                  onClick={() => setPrintBw((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    printBw
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                  }`}
                  title="Remover fundos coloridos para economizar tinta na impressão"
                >
                  {printBw ? '✓ P&B Econômico' : 'Modo P&B'}
                </button>

                {/* 1 ou 2 por A4 */}
                <button
                  type="button"
                  onClick={() => setPrintPerPage((prev) => (prev === 1 ? 2 : 1))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1 cursor-pointer ${
                    printPerPage === 2
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-white text-emerald-900 border-emerald-300 hover:bg-emerald-50'
                  }`}
                  title="Economize papel imprimindo duas cópias na mesma folha A4"
                >
                  <CopyCheck className="w-3.5 h-3.5" />
                  <span>{printPerPage === 2 ? '2 por A4' : '1 por A4'}</span>
                </button>

                {isSpeechSupported() && (
                  <button
                    type="button"
                    onClick={() => speakText(`${printActivity.title}. ${printActivity.instruction || printActivity.description}`)}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                    title="Ouvir instrução em voz alta"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="hidden sm:inline">Ouvir</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleReplaceActivity(printActivity.id)}
                  className="px-3.5 py-1.5 bg-white hover:bg-emerald-50 text-emerald-900 font-bold border border-emerald-300 text-xs rounded-xl shadow-2xs transition flex items-center space-x-1.5 cursor-pointer shrink-0"
                  title="Trocar esta atividade por outra proposta do mesmo eixo pedagógico"
                >
                  <RotateCcw className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="hidden sm:inline">Trocar Atividade</span>
                </button>

                <button onClick={() => setShowPrintModal(false)} className="p-2 text-slate-500 hover:text-emerald-800 bg-white hover:bg-emerald-50 rounded-xl border border-emerald-200 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* CARTA DE EXERCÍCIO COM ESTILO A4 REFORÇADO */}
            <div
              id="printable-a4-sheet"
              data-print-font-case={fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'mixed'}
              className={`p-5 sm:p-6 bg-white border-2 border-slate-900 rounded-2xl space-y-4 text-slate-900 shadow-inner max-w-3xl mx-auto print:max-w-none print:border-none print:shadow-none print:p-0 ${
                fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'normal-case'
              } ${printBw ? 'print-bw-clean' : ''}`}
            >
              <SchoolPrintHeader
                school={activeSchool}
                documentTitle="FICHA DE INTERVENÇÃO PEDAGÓGICA"
                rightMetaTop="DATA: ____/____/2027"
                rightMetaBottom="ANO LETIVO: 2027"
              />
              <div className={`flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-slate-800 px-3 py-2 rounded-xl border ${printBw ? 'bg-white border-slate-900' : 'bg-slate-50 border-slate-200'}`}>
                <span>ALUNO(A): {activeStudent ? activeStudent.name : '___________________________'}</span>
                <span>TURMA: {activeStudent ? activeStudent.grade : activeClass ? activeClass.name : '3º Ano EF'}</span>
              </div>

              {/* BARRA PADRONIZADA DE METADADOS */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-800">
                  <span className={`px-2 py-0.5 rounded border ${printBw ? 'bg-white border-slate-800' : 'bg-slate-100 border-slate-300'}`}>
                    Ano: {activeStudent?.grade || activeClass?.grade || '1º ao 5º Ano'}
                  </span>
                  <span className={`px-2 py-0.5 rounded border ${printBw ? 'bg-white border-slate-800' : 'bg-slate-100 border-slate-300'}`}>
                    Eixo: {printActivity.axis}
                  </span>
                  <span className={`px-2 py-0.5 rounded border ${printBw ? 'bg-white border-slate-800' : 'bg-slate-100 border-slate-300'}`}>
                    BNCC: {printActivity.bncc}
                  </span>
                  <span className={`px-2 py-0.5 rounded border ${printBw ? 'bg-white border-slate-800' : 'bg-slate-100 border-slate-300'}`}>
                    Nível: {printActivity.level}
                  </span>
                  <span className={`px-2 py-0.5 rounded border ${printBw ? 'bg-white border-slate-800' : 'bg-slate-100 border-slate-300'}`}>
                    Tempo: ~15 min
                  </span>
                </div>
                <h3 className="font-display font-black text-lg text-slate-900">
                  {printActivity.title}
                </h3>
                <p className="font-reading text-sm text-slate-900 font-semibold">
                  Instrução: {printActivity.instruction || printActivity.description}
                </p>
                <div className={`px-3 py-1.5 rounded-lg border text-xs font-bold text-slate-800 ${printBw ? 'bg-white border-slate-700' : 'bg-emerald-50/70 border-emerald-300'}`}>
                  Exemplo respondido: Observe o modelo da questão 1 e escreva sua resposta com letra caprichada nas linhas abaixo.
                </div>
              </div>

              {/* CONTEÚDO DOS EXERCÍCIOS (OTIMIZADO PARA A4) */}
              {printActivity.activityType === 'sound_intruder' && printActivity.intruderExercises?.length ? (
                <div className="space-y-3 py-1">
                  <div
                    className={`grid gap-2.5 ${
                      printActivity.intruderExercises.length >= 8 &&
                      printActivity.writingSpaceMode !== 'intruder_rhyme_and_sentence'
                        ? 'grid-cols-2'
                        : 'grid-cols-1'
                    }`}
                  >
                    {printActivity.intruderExercises.map((ex, idx) => {
                      const isCompact = printActivity.intruderExercises!.length >= 8;
                      const writingMode = printActivity.writingSpaceMode || 'intruder_and_rhyme';

                      return (
                        <div
                          key={ex.id}
                          className={`border-2 border-slate-800 rounded-xl bg-white break-inside-avoid ${
                            isCompact ? 'p-2.5 space-y-1.5' : 'p-3 space-y-2'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-1">
                            <span className="font-reading text-xs font-black text-slate-900">
                              {idx + 1}. Circule a palavra intrusa (que não rima):
                            </span>
                            {printActivity.showRhymeTip && (
                              <span className="text-[10px] font-bold text-slate-700 shrink-0">
                                Pista: {ex.rhymeFamilyLabel}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 py-0.5">
                            {ex.words.map((word, wIdx) => (
                              <span
                                key={wIdx}
                                className={`font-reading border-2 border-slate-800 rounded-xl font-black text-slate-900 bg-white ${
                                  isCompact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
                                }`}
                              >
                                {word}
                              </span>
                            ))}
                          </div>

                          {writingMode !== 'circle_only' && (
                            <div className="pt-1 space-y-2">
                              <div className="flex items-end gap-2 text-[11px] font-bold text-slate-800">
                                <span className="shrink-0">Escreva uma palavra que rima com o grupo:</span>
                                <span className="flex-1 border-b-2 border-dashed border-slate-500 h-5">&nbsp;</span>
                              </div>
                              {writingMode === 'intruder_rhyme_and_sentence' && (
                                <div className="flex items-end gap-2 text-[11px] font-bold text-slate-800">
                                  <span className="shrink-0">Frase usando a palavra rimada:</span>
                                  <span className="flex-1 border-b-2 border-dashed border-slate-500 h-6">&nbsp;</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {showIntruderAnswerKeyOnPrint && (
                    <div className="border-t-2 border-dashed border-slate-400 pt-2 text-[10px] font-bold text-slate-700">
                      Gabarito (Intrusos):{' '}
                      {printActivity.intruderExercises
                        .map((ex, i) => `${i + 1}. ${ex.intruderWord}`)
                        .join('  •  ')}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6 py-2">
                  {printActivity.sampleContent && printActivity.sampleContent.map((line, idx) => (
                    <div key={idx} className="space-y-2.5">
                      <p className="font-reading text-base font-bold text-slate-900 leading-relaxed">{line}</p>
                      <div className="h-11 border-b-2 border-dashed border-slate-500"></div>
                    </div>
                  ))}
                </div>
              )}

              <SchoolPrintFooter
                school={activeSchool}
                rightText={`BNCC: ${printActivity.bncc} • Página 1 de 1`}
              />

              {/* SEGUNDA CÓPIA COMPACTA NA MESMA FOLHA A4 */}
              {printPerPage === 2 && (
                <div className="pt-4 mt-4 border-t-2 border-dashed border-slate-700 space-y-3 break-inside-avoid">
                  <div className="flex items-center justify-between text-[11px] font-black text-slate-800">
                    <span>2ª CÓPIA NA MESMA FOLHA A4 — {printActivity.title}</span>
                    <span>ALUNO(A): ______________________</span>
                  </div>
                  <p className="font-reading text-xs font-bold text-slate-800">
                    Instrução: {printActivity.instruction || printActivity.description}
                  </p>
                  <div className="space-y-3">
                    {(printActivity.sampleContent || []).slice(0, 4).map((line, idx) => (
                      <div key={`dup_${idx}`} className="space-y-1.5">
                        <p className="font-reading text-xs font-bold text-slate-900">{line}</p>
                        <div className="h-7 border-b-2 border-dashed border-slate-500" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* AÇÕES DE IMPRESSÃO E EXPORTAÇÃO */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-emerald-100">
              <button
                type="button"
                onClick={copySheetTextToClipboard}
                className="px-3.5 py-2 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-900 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 cursor-pointer border border-emerald-200"
              >
                <Copy className="w-4 h-4 text-emerald-700" />
                <span>Copiar Texto</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={executeExportDoc}
                  className="px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 cursor-pointer"
                  title="Baixar arquivo Word (.doc)"
                >
                  <FileCode className="w-4 h-4 text-emerald-700" />
                  <span>Exportar .DOC</span>
                </button>

                <button
                  type="button"
                  onClick={executeExportPDF}
                  disabled={isExportingPdf}
                  className="px-4 py-2 bg-white hover:bg-emerald-50 disabled:opacity-50 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 cursor-pointer"
                  title="Baixar arquivo PDF (.pdf)"
                  data-testid="btn-export-sheet-pdf"
                >
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <span>{isExportingPdf ? 'Gerando PDF...' : pdfExportSuccess ? '✓ PDF Exportado!' : 'Exportar .PDF'}</span>
                </button>

                <button
                  type="button"
                  onClick={executeDirectPrint}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
                  title="Imprimir folha A4"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir Ficha A4</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPrintModal(false)}
                  className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-600 border border-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>

            <QuickFeedbackWidget
              contextType="sheet"
              contextId={printActivity.id}
              contextTitle={printActivity.title}
              onSaveFeedback={handleSaveQuickFeedback}
              compact
            />

            {pdfExportSuccess && (
              <div
                className="bg-emerald-100 border-2 border-emerald-400 text-emerald-950 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 animate-fadeIn shadow-2xs"
                data-testid="pdf-export-success"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>✓ Arquivo PDF da ficha gerado e baixado com sucesso!</span>
              </div>
            )}

          </div>
        </div>
      )}

      {/* MODAL: AVALIAÇÃO PEDAGÓGICA DA ATIVIDADE */}
      {evaluationModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-emerald-200">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
              <div>
                <span className="text-[11px] uppercase font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                  Avaliação Pedagógica de Desempenho
                </span>
                <h3 className="font-display text-base font-extrabold text-slate-900 mt-1.5">
                  {evaluationModal.title}
                </h3>
                <p className="text-xs text-slate-600 font-medium">
                  Aluno(a): <span className="font-bold text-slate-900">{activeStudent?.name}</span> • Eixo: <span className="font-bold text-slate-900">{evaluationModal.axis}</span>
                </p>
              </div>
              <button 
                onClick={() => setEvaluationModal(null)} 
                className="text-slate-400 hover:text-slate-700 bg-emerald-50/60 hover:bg-emerald-100 p-1.5 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-700 font-medium">
              Avalie o desempenho do(a) aluno(a) marcando cada critério pedagógico observado:
            </p>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {evaluationModal.rubric.map((criterion, cIdx) => (
                <div key={cIdx} className="p-3.5 bg-emerald-50/40 rounded-xl border border-emerald-200 space-y-2">
                  <p className="text-xs font-bold text-slate-900 leading-snug">
                    {cIdx + 1}. {criterion}
                  </p>
                  <div className="flex space-x-2">
                    {['Sim', 'Parcial', 'Não'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setEvalAnswers((prev) => ({ ...prev, [cIdx]: opt }))}
                        className={`flex-1 py-1.5 text-xs font-extrabold rounded-xl border transition cursor-pointer ${
                          evalAnswers[cIdx] === opt
                            ? opt === 'Sim'
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                              : opt === 'Parcial'
                              ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                              : 'bg-rose-500 text-white border-rose-500 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-emerald-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">
                {Object.keys(evalAnswers).length} de {evaluationModal.rubric.length} critérios preenchidos
              </span>

              <div className="flex space-x-2">
                <button
                  onClick={() => setEvaluationModal(null)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={submitEvaluation}
                  disabled={Object.keys(evalAnswers).length < evaluationModal.rubric.length}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl disabled:opacity-50 transition shadow-sm cursor-pointer flex items-center space-x-1.5"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Salvar Correção</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RELATÓRIO OFICIAL PARA PAIS E DIREÇÃO */}
      <ParentReportModal
        isOpen={showParentReportModal}
        onClose={() => setShowParentReportModal(false)}
        student={activeStudent}
        students={students}
        onSelectStudent={(id) => setSelectedStudentId(id)}
        allActivities={allActivities}
        schoolBranding={activeSchool}
      />

      {/* MODAL: TUTORIAL */}
      <TutorialModal
        isOpen={showTutorialModal}
        onClose={() => setShowTutorialModal(false)}
      />

      {/* MODAL: CONFIRMAR EXCLUSÃO DE ALUNO */}
      {deleteConfirmStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-rose-200 animate-fadeIn">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">Confirmação de Exclusão</span>
                <h3 className="font-display text-xl font-black text-slate-900">Excluir Aluno</h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Tem certeza de que deseja excluir o aluno <span className="text-slate-900 font-extrabold">"{deleteConfirmStudent.name}"</span>?
              <br />
              <span className="text-rose-600 font-semibold block mt-1">Todos os dados de progresso e trilha pedagógica serão permanentemente removidos.</span>
            </p>

            <div className="pt-2 flex items-center justify-end space-x-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmStudent(null)}
                className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteStudent}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-xl shadow-sm transition cursor-pointer flex items-center space-x-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Sim, Excluir Aluno</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR EXCLUSÃO DE FICHA DO BANCO */}
      {deleteConfirmActivity && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-rose-200 animate-fadeIn">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">Confirmação de Exclusão</span>
                <h3 className="font-display text-xl font-black text-slate-900">Excluir Ficha</h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Deseja realmente excluir a ficha <span className="text-slate-900 font-extrabold">"{deleteConfirmActivity.title}"</span> do Banco de Atividades?
            </p>

            <div className="pt-2 flex items-center justify-end space-x-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmActivity(null)}
                className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteCustomActivity}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-xl shadow-sm transition cursor-pointer flex items-center space-x-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Sim, Excluir Ficha</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RAIO-X DIAGNÓSTICO E CADASTRO COMPLETO DE ALUNO */}
      <StudentDiagnosticModal
        isOpen={showDiagnosticModal}
        onClose={() => setShowDiagnosticModal(false)}
        selectedClassId={activeClass?.id || 'turma-principal'}
        classes={classes}
        onAutoSaveDraft={(draft) => {
          try {
            localStorage.setItem(DIAGNOSTIC_DRAFT_STORAGE_KEY, JSON.stringify(draft));
          } catch {}
          if (authUser?.uid) {
            return saveDiagnosticDraftToFirestore(authUser.uid, draft);
          }
        }}
        onClearDraft={() => {
          try {
            localStorage.removeItem(DIAGNOSTIC_DRAFT_STORAGE_KEY);
          } catch {}
          if (authUser?.uid) {
            deleteDiagnosticDraftFromFirestore(authUser.uid).catch(() => {});
          }
        }}
        onSaveStudent={(newSt) => {
          const formattedStudent: StudentData = {
            id: newSt.id,
            name: newSt.name,
            grade: newSt.grade,
            classId: newSt.classId || activeClass?.id || 'turma-principal',
            targetLevel: newSt.writingHypothesis || 'Frases Completas e Coesão',
            writingHypothesis: newSt.writingHypothesis,
            targetWritingHypothesis: newSt.targetWritingHypothesis,
            psychogenesisSubHypothesis: newSt.psychogenesisSubHypothesis,
            writingSample: (newSt as any).writingSample,
            notes: newSt.notes,
            axisLevels: newSt.axisLevels || { 'Letramento': 'Alfabético Consolidado', 'Sintaxe': 'Bloqueado (Palavras Soltas)' },
            trail: (newSt.trail as any[]) || []
          };
          setStudents((prev) => [formattedStudent, ...prev]);
          persistStudentCloud(formattedStudent);
          setSelectedStudentId(formattedStudent.id);
          markStudentMapped();
          setCurrentTab('trail');
          notify(` Aluno ${formattedStudent.name} cadastrado com diagnóstico completo!`);
        }}
      />

      {/* MODAL DE IMPRESSÃO LÚDICA DE ALFABETIZAÇÃO */}
      {literacyPrintActivity && (
        <LiteracyPrintModal
          activity={literacyPrintActivity}
          studentName={activeStudent?.name || '_______________________'}
          studentGrade={activeStudent?.grade || '1º Ano EF / Alfabetização'}
          onClose={() => setLiteracyPrintActivity(null)}
          onSwapActivity={(act) => {
            const newAct = generateSimilarLiteracyActivity(act);
            setLiteracyPrintActivity(newAct);
            notify(` Atividade lúdica trocada por uma nova proposta!`);
          }}
          schoolBranding={activeSchool}
          onMarkSheetPrinted={markSheetPrinted}
          onSaveFeedback={handleSaveQuickFeedback}
        />
      )}

      {/* MODAL DO KIT DE DIVULGAÇÃO & MARKETING PEDAGÓGICO (APENAS ADMINISTRADOR) */}
      {isUserAdmin && (
        <MarketingKitModal
          isOpen={showMarketingKitModal}
          onClose={() => setShowMarketingKitModal(false)}
          initialTab={marketingKitInitialTab}
        />
      )}

      {/* MODAL DE GESTÃO DE USUÁRIOS, LICENÇAS E COMPRADORES (APENAS ADMINISTRADOR) */}
      {isUserAdmin && (
        <AdminLicenseModal
          isOpen={showAdminLicenseModal}
          onClose={() => setShowAdminLicenseModal(false)}
          notify={notify}
          isAdminAuthenticated={Boolean(
            authUser?.email &&
            ADMIN_EMAILS.includes(authUser.email.toLowerCase().trim()) &&
            authUser.emailVerified
          )}
          adminEmail={authUser?.email}
        />
      )}

      {/* MODAL DE AUTENTICAÇÃO E DIAGNÓSTICO DE ERROS */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLogin={handleGoogleLogin}
        isLoading={isLoggingIn}
        errorInfo={authErrorModal}
        onClearError={() => setAuthErrorModal(null)}
      />

      {/* MODAL DE SEGURANÇA, BACKUP E RECUPERAÇÃO DE DADOS */}
      <DataSafetyBackupModal
        isOpen={showBackupModal}
        onClose={() => setShowBackupModal(false)}
        students={students}
        customActivities={customActivities}
        classesCount={classes.length}
        activeSchoolName={activeSchool?.name || ''}
        hasPendingLocalData={hasPendingLocalData}
        onMigrateLocalToCloud={handleMigrateLocalToCloud}
        authUser={authUser}
        onLoginGoogle={handleGoogleLogin}
        onRestoreData={handleRestoreData}
        onResetData={handleResetData}
        notify={notify}
      />

      {/* MODAL: CRIAR NOVA TURMA */}
      {showCreateClassModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-emerald-200 space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-black text-emerald-950">Nova Turma</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateClassModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-emerald-50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateClass} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-extrabold text-slate-700 mb-1">Nome da Turma *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 3º Ano A - Manhã"
                  value={newClassForm.name}
                  onChange={(e) => setNewClassForm({ ...newClassForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-extrabold text-slate-700 mb-1">Ano Escolar</label>
                  <select
                    value={newClassForm.grade}
                    onChange={(e) => setNewClassForm({ ...newClassForm, grade: e.target.value as GradeLevel })}
                    className="w-full px-3 py-2.5 rounded-xl border border-emerald-200 font-bold text-slate-900 bg-white"
                  >
                    <option value="1º ano">1º ano</option>
                    <option value="2º ano">2º ano</option>
                    <option value="3º ano">3º ano</option>
                    <option value="4º ano">4º ano</option>
                    <option value="5º ano">5º ano</option>
                  </select>
                </div>
                <div>
                  <label className="block font-extrabold text-slate-700 mb-1">Ano Letivo</label>
                  <input
                    type="text"
                    value={newClassForm.year}
                    onChange={(e) => setNewClassForm({ ...newClassForm, year: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-emerald-200 font-bold text-slate-900"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-emerald-100">
                <button
                  type="button"
                  onClick={() => setShowCreateClassModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
                >
                  Criar Turma
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PRÉ-MAPEAMENTO PARA VISITANTE: CONECTAR GOOGLE EM 1 CLIQUE (TAREFA 5) */}
      {showGuestCloudPromptModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[55] flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-emerald-200 space-y-4">
            <div className="flex items-start justify-between border-b border-emerald-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Cloud className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Antes de mapear seu 1º aluno
                  </span>
                  <h3 className="font-display text-base font-black text-emerald-950 mt-0.5">
                    Salvar mapeamento na nuvem?
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuestCloudPromptModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              Você está no <strong>Modo Visitante</strong> (os dados ficam apenas neste navegador). Conecte sua conta Google em 1 clique para salvar seus alunos e relatórios na nuvem e acessá-los de qualquer computador.
            </p>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoggingIn}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{isLoggingIn ? 'Conectando...' : 'Conectar Google para salvar na nuvem'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextMode = pendingMappingMode || 'tab';
                  setGuestCloudPromptDismissed(true);
                  setShowGuestCloudPromptModal(false);
                  if (!activeClass || !activeClass.lgpdConsentAt) {
                    setShowLgpdConsentModal(true);
                    return;
                  }
                  if (nextMode === 'modal') {
                    setShowDiagnosticModal(true);
                  } else {
                    setDiagnosticStep(1);
                    setDiagnosticNameError(null);
                    setCurrentTab('diagnostic');
                  }
                }}
                className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Continuar só neste navegador (Visitante)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL LGPD: CONSENTIMENTO DO RESPONSÁVEL ANTES DO 1º ALUNO DA TURMA (TAREFA 6) */}
      <LgpdConsentModal
        isOpen={showLgpdConsentModal}
        classNameLabel={activeClass?.name || 'Turma Principal'}
        dpoContact={activeSchool?.dpoContact || '[a preencher]'}
        onOpenPrivacy={(tab) => setLegalModalTab(tab)}
        onCancel={() => {
          setShowLgpdConsentModal(false);
          setPendingMappingMode(null);
          setPendingStudentSubmission(false);
        }}
        onConfirm={handleConfirmLgpdConsent}
      />

      {/* MODAL LGPD: POLÍTICA DE PRIVACIDADE E TERMOS DE USO */}
      <PrivacyTermsModal
        isOpen={legalModalTab !== null}
        initialTab={legalModalTab || 'privacy'}
        dpoContact={activeSchool?.dpoContact || '[a preencher]'}
        onClose={() => setLegalModalTab(null)}
      />

      {/* MODAL PILOTO & PROPOSTA B2B */}
      <PilotRequestModal
        isOpen={showPilotModal}
        initialPlan="escola_piloto"
        onClose={() => setShowPilotModal(false)}
        onSubmitRequest={async (req: PilotRequest) => {
          await sendPilotRequest(req);
          notify('Solicitação de piloto enviada com sucesso!');
        }}
      />

      {/* MODAL SUPORTE PARA CLIENTES / PILOTOS EXISTENTES */}
      <BuyerSupportModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
        initialEmail={authUser?.email || ''}
      />

      {/* RODAPÉ GLOBAL: LGPD + DPO + PILOTO VS SUPORTE (TAREFAS 3 & 6) */}
      <footer className="bg-white border-t border-emerald-200/80 py-5 px-4 sm:px-6 no-print mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-bold text-emerald-900">
              <span>Escreva+ • Plataforma de Intervenção Textual (1º ao 5º ano)</span>
              <button
                type="button"
                onClick={() => setLegalModalTab('privacy')}
                className="underline hover:text-emerald-700 cursor-pointer"
              >
                Política de Privacidade (LGPD)
              </button>
              <button
                type="button"
                onClick={() => setLegalModalTab('terms')}
                className="underline hover:text-emerald-700 cursor-pointer"
              >
                Termo de Uso
              </button>
            </div>
            <p className="text-[11px] text-slate-600 font-semibold">
              Encarregado de Dados (DPO): <strong className="text-slate-800">{activeSchool?.dpoContact || '[a preencher]'}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPilotModal(true)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Quero ser escola piloto</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSupportModal(true)}
              className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-300 font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
              <span>Falar com o Administrador (para quem já comprou ou está no piloto)</span>
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  User,
  Plus,
  Zap,
  BookOpen,
  CheckCircle,
  AlertTriangle,
  Printer,
  FileText,
  FileCode,
  Download,
  ChevronRight,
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
  UserCheck
} from 'lucide-react';
import { generateExerciseList } from './utils/proceduralGenerators';
import { GENERATED_50_PER_AXIS_BANK } from './data/activityBankData';
import { generateSimilarLiteracyActivity } from './data/literacyData';
import { ParentReportModal } from './components/ParentReportModal';
import { TextThemeGeneratorView } from './components/TextThemeGeneratorView';
import { LiteracyTrailView } from './components/LiteracyTrailView';
import { LiteracyPrintModal } from './components/LiteracyPrintModal';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { StudentDiagnosticModal } from './components/StudentDiagnosticModal';
import { 
  PSYCHOGENESIS_SUB_HYPOTHESES, 
  getPsychogenesisSubHypothesisById, 
  calculateEvolutionInterval, 
  generateGamifiedActivitiesForInterval 
} from './data/psychogenesisData';
import { 
  subscribeToStudents, 
  subscribeToCustomActivities, 
  saveStudentToFirestore, 
  deleteStudentFromFirestore, 
  saveCustomActivityToFirestore,
  seedInitialStudentsIfEmpty,
  subscribeToAuth,
  loginWithGoogle,
  logoutUser
} from './lib/firebase';
import { User as FirebaseUser } from 'firebase/auth';
import { LiteracyActivity } from './data/literacyData';
import { printElement, exportToPDF, exportToDoc } from './utils/exportUtils';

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
  const newId = `act-ref-${Date.now()}`;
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
    ]
  };
};

const INITIAL_STUDENTS: StudentData[] = [];

export default function App() {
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

  // Escutar Estado de Login do Firebase
  useEffect(() => {
    const unsub = subscribeToAuth((user) => {
      setAuthUser(user);
      setIsAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Salvar no LocalStorage para modo offline/convidado
  useEffect(() => {
    try {
      localStorage.setItem('escreva_plus_custom_acts', JSON.stringify(customActivities));
    } catch (e) {}
  }, [customActivities]);

  useEffect(() => {
    try {
      localStorage.setItem('escreva_plus_students', JSON.stringify(students));
    } catch (e) {}
  }, [students]);

  // Sincronização em Tempo Real ISOLADA por Usuário no Firestore
  useEffect(() => {
    if (!authUser?.uid) return;

    // Semente inicial no banco do usuário caso esteja vazio
    seedInitialStudentsIfEmpty(authUser.uid, INITIAL_STUDENTS);

    // Escuta alterações em tempo real na coleção exclusiva de alunos do usuário: /users/{userId}/students
    const unsubStudents = subscribeToStudents(authUser.uid, (cloudStudents) => {
      if (cloudStudents && cloudStudents.length > 0) {
        setStudents(cloudStudents);
      }
    });

    // Escuta alterações em tempo real nas atividades do usuário: /users/{userId}/custom_activities
    const unsubActivities = subscribeToCustomActivities(authUser.uid, (cloudActivities) => {
      if (cloudActivities && cloudActivities.length > 0) {
        setCustomActivities(cloudActivities);
      }
    });

    return () => {
      unsubStudents();
      unsubActivities();
    };
  }, [authUser]);

  // Navegação de Abas
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'diagnostic' | 'trail' | 'alfabetizacao' | 'library' | 'themes'>('dashboard');
  const [literacyPrintActivity, setLiteracyPrintActivity] = useState<LiteracyActivity | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
    return students.length > 0 ? students[0].id : '';
  });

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

  // Filtros do Banco de Atividades
  const [bankAxisFilter, setBankAxisFilter] = useState<string>('Todos');
  const [bankSearchQuery, setBankSearchQuery] = useState<string>('');

  // Modais de Controle
  const [showGeneratorModal, setShowGeneratorModal] = useState<boolean>(false);
  const [showTutorialModal, setShowTutorialModal] = useState<boolean>(false);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showParentReportModal, setShowParentReportModal] = useState<boolean>(false);
  const [selectedPrintActivityId, setSelectedPrintActivityId] = useState<string>(BASE_ACTIVITIES[0].id);
  const [fontCase, setFontCase] = useState<'default' | 'uppercase' | 'lowercase'>('default');
  const [evaluationModal, setEvaluationModal] = useState<ActivityItem | null>(null);
  const [evalAnswers, setEvalAnswers] = useState<Record<number, string>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deleteConfirmStudent, setDeleteConfirmStudent] = useState<{ id: string; name: string } | null>(null);
  const [showDiagnosticModal, setShowDiagnosticModal] = useState<boolean>(false);

  // Form de Novo Aluno (Com Dupla Classificação: BNCC + Psicogênese Ponto A & Ponto B)
  const [newStudentForm, setNewStudentForm] = useState({
    name: '',
    grade: '3º Ano EF',
    targetLevel: 'Frases Completas e Coesão',
    psychogenesisId: 'ps_unigrafica',
    customPointB: '',
    currentSyntax: 'Bloqueado (Palavras Soltas)',
    currentCohesion: 'Bloqueado'
  });

  // Form do Gerador de Fichas
  const [genForm, setGenForm] = useState<{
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
  }>({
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
    rubric3: 'Apresenta escrita legível e limpa?'
  });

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

  // Abrir Visualizador A4 de Impressão
  const handleOpenPrintPreview = (actId: string) => {
    setSelectedPrintActivityId(actId);
    setShowPrintModal(true);
  };

  // Executar Impressão Nativa (A4)
  const executeDirectPrint = () => {
    printElement('printable-a4-sheet');
  };

  // Exportar Ficha como PDF (.pdf)
  const executeExportPDF = () => {
    const title = printActivity?.title || 'ficha-atividade';
    const filename = `ficha-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
    exportToPDF('printable-a4-sheet', filename);
    notify('Gerando arquivo PDF da ficha de atividade...');
  };

  // Exportar Ficha como Word (.doc)
  const executeExportDoc = () => {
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

  // Submeter Criação de Nova Ficha no Gerador
  const handleCreateCustomActivity = (e: React.FormEvent, shouldPrint: boolean = false) => {
    e.preventDefault();
    if (!genForm.title.trim()) return;

    const validLines = genForm.exerciseLines.filter((line) => line.trim().length > 0);
    const finalContent = validLines.length > 0
      ? validLines
      : generateExerciseList(genForm.axis, genForm.level, genForm.exerciseCount);

    const newId = `act-custom-${Date.now()}`;
    const newAct: ActivityItem = {
      id: newId,
      axis: genForm.axis,
      level: genForm.level,
      bncc: genForm.bncc || 'EF03LP01',
      title: `${genForm.title} (${finalContent.length} Q. • ${genForm.level})`,
      description: genForm.description || `Ficha de intervenção com ${finalContent.length} exercícios de ${genForm.axis} no nível ${genForm.level}.`,
      instruction: genForm.instruction || 'Leia com atenção e responda aos exercícios propostos.',
      sampleContent: finalContent,
      rubric: [
        genForm.rubric1 || 'Aplica as regras do eixo trabalhado?',
        genForm.rubric2 || 'Demonstrou autonomia no preenchimento?',
        genForm.rubric3 || 'Apresenta escrita legível e limpa?'
      ]
    };

    setCustomActivities((prev) => [newAct, ...prev]);
    if (authUser) saveCustomActivityToFirestore(authUser.uid, newAct);
    setShowGeneratorModal(false);
    setGenForm({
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
      rubric3: 'Apresenta escrita legível e limpa?'
    });

    setSelectedPrintActivityId(newAct.id);
    if (shouldPrint) {
      setShowPrintModal(true);
    }
    notify(` Nova Ficha "${newAct.title}" com ${finalContent.length} exercícios criada e salva no Banco!`);
  };

  // Aplicar modelo pronto no gerador
  const applyPresetToGenForm = (preset: PresetTemplate) => {
    const presetLines = preset.sampleContent.length > 0 ? preset.sampleContent : generateExerciseList(preset.axis, preset.level, 5);
    setGenForm({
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
    });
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
      if (authUser) saveStudentToFirestore(authUser.uid, updated);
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
      if (authUser) saveCustomActivityToFirestore(authUser.uid, replacementAct);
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
      if (authUser) saveStudentToFirestore(authUser.uid, updatedStudent);
      return updatedStudent;
    }));

    setSelectedPrintActivityId(replacementAct.id);
    notify(` Atividade substituída com sucesso por nova proposta do eixo ${currentAct.axis}!`);
  };

  // Submeter Novo Aluno
  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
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

    const newStudent: StudentData = {
      id: newId,
      name: newStudentForm.name,
      grade: newStudentForm.grade,
      classId: 'c1',
      targetLevel: newStudentForm.targetLevel,
      writingHypothesis: selectedPsycho.subTitle,
      targetWritingHypothesis: targetPsychoObj.subTitle,
      psychogenesisSubHypothesis: selectedPsycho.id,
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
    if (authUser) saveStudentToFirestore(authUser.uid, newStudent);
    setSelectedStudentId(newId);
    setNewStudentForm({ 
      name: '', 
      grade: '3º Ano EF', 
      targetLevel: 'Frases Completas e Coesão', 
      psychogenesisId: 'ps_unigrafica',
      customPointB: '',
      currentSyntax: 'Bloqueado (Palavras Soltas)', 
      currentCohesion: 'Bloqueado' 
    });
    setCurrentTab('trail');
    notify(` Aluno ${newStudent.name} cadastrado com classificação completa!`);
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
    if (authUser) deleteStudentFromFirestore(authUser.uid, studentId);
    if (selectedStudentId === studentId) {
      setSelectedStudentId(updated[0]?.id || '');
    }
    setDeleteConfirmStudent(null);
    notify(`Aluno "${studentName}" excluído com sucesso.`);
  };

  // Abrir Modal de Avaliação
  const openEvaluation = (activity: ActivityItem) => {
    setEvaluationModal(activity);
    setEvalAnswers({});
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

    setStudents((prev) => prev.map((s) => {
      if (s.id !== activeStudent.id) return s;

      let updatedTrail = [...s.trail];
      const currentIdx = updatedTrail.findIndex((t) => t.activityId === evaluationModal.id);

      if (currentIdx !== -1) {
        if (isApproved) {
          updatedTrail[currentIdx] = {
            ...updatedTrail[currentIdx],
            status: 'approved',
            score: scorePercent
          };
          if (currentIdx + 1 < updatedTrail.length) {
            updatedTrail[currentIdx + 1] = {
              ...updatedTrail[currentIdx + 1],
              status: 'active'
            };
          }
          notify(` Parabéns! Aluno aprovado com ${scorePercent}% de aproveitamento!`);
        } else {
          // REPROVADO: Escolhe outra atividade do banco de 50 do mesmo eixo
          const currentActObj = allActivities.find((a) => a.id === evaluationModal.id) || evaluationModal;
          const usedIds = new Set(s.trail.map((t) => t.activityId));

          const axisBank = allActivities.filter(
            (a) => a.axis.toLowerCase() === currentActObj.axis.toLowerCase() && !usedIds.has(a.id)
          );

          let replacementAct: ActivityItem;
          if (axisBank.length > 0) {
            replacementAct = axisBank[Math.floor(Math.random() * axisBank.length)];
          } else {
            const attempts = updatedTrail.filter((t) => t.activityId.startsWith('act-ref-')).length + 1;
            replacementAct = createReforcoActivity(currentActObj, attempts);
            setCustomActivities((cPrev) => [...cPrev, replacementAct]);
          }

          updatedTrail[currentIdx] = {
            ...updatedTrail[currentIdx],
            status: 'reprovado',
            score: scorePercent
          };

          updatedTrail.splice(currentIdx + 1, 0, {
            activityId: replacementAct.id,
            status: 'active',
            score: null
          });

          setSelectedPrintActivityId(replacementAct.id);
          notify(` Reprovação registrada. Selecionada automaticamente nova atividade do eixo "${currentActObj.axis}" no nível correspondente!`);
        }
      }

      const updatedStudent = { ...s, trail: updatedTrail };
      if (authUser) saveStudentToFirestore(authUser.uid, updatedStudent);
      return updatedStudent;
    }));

    setEvaluationModal(null);
  };

  // Refazer Atividade Reprovada
  const handleRetryActivity = (activityId: string) => {
    setStudents((prev) => prev.map((s) => {
      if (s.id !== activeStudent.id) return s;
      const updatedTrail = s.trail.map((t) => {
        if (t.activityId === activityId) {
          return { ...t, status: 'active' as const, score: null };
        }
        return t;
      });
      const updatedStudent = { ...s, trail: updatedTrail };
      if (authUser) saveStudentToFirestore(authUser.uid, updatedStudent);
      return updatedStudent;
    }));
    setSelectedPrintActivityId(activityId);
    notify(' Atividade liberada novamente para tentativa do aluno.');
  };

  // Restaurar dados originais (limpar dados)
  const handleResetData = () => {
    if (window.confirm('Deseja limpar todos os alunos e atividades customizadas?')) {
      setStudents([]);
      setCustomActivities([]);
      localStorage.removeItem('escreva_plus_custom_acts');
      localStorage.removeItem('escreva_plus_students');
      setSelectedStudentId('');
      notify(' Dados limpos com sucesso!');
    }
  };

  // Vincular tema de redação gerado ao Acompanhamento de Evolução do Aluno
  const handleAttachToStudentProgress = (studentId: string, themeTitle: string, genre: string) => {
    const newActivityId = `act-theme-${Date.now()}`;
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
      ]
    };

    setCustomActivities((prev) => [customThemeAct, ...prev]);
    if (authUser) saveCustomActivityToFirestore(authUser.uid, customThemeAct);

    setStudents((prev) => prev.map((s) => {
      if (s.id !== studentId) return s;
      const updatedStudent = {
        ...s,
        trail: [
          ...s.trail,
          { activityId: newActivityId, status: 'active' as const, score: null }
        ]
      };
      if (authUser) saveStudentToFirestore(authUser.uid, updatedStudent);
      return updatedStudent;
    }));

    notify(` Tema "${themeTitle}" cadastrado no Acompanhamento de Evolução!`);
  };

  const filteredBankActivities = useMemo(() => {
    return allActivities.filter((act) => {
      const matchesAxis = bankAxisFilter === 'Todos' || act.axis.toLowerCase() === bankAxisFilter.toLowerCase();
      const matchesSearch =
        act.title.toLowerCase().includes(bankSearchQuery.toLowerCase()) ||
        act.description.toLowerCase().includes(bankSearchQuery.toLowerCase()) ||
        act.bncc.toLowerCase().includes(bankSearchQuery.toLowerCase());
      return matchesAxis && matchesSearch;
    });
  }, [allActivities, bankAxisFilter, bankSearchQuery]);

  const stats = useMemo(() => {
    const totalStudents = students.length;
    let totalCompleted = 0;
    let totalActivities = 0;

    students.forEach((s) => {
      s.trail.forEach((t) => {
        totalActivities++;
        if (t.status === 'approved') totalCompleted++;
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased w-full overflow-x-hidden">
      
      {/* NOTIFICAÇÃO TOAST */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-logoNavy text-white px-4 py-3 rounded-2xl shadow-xl border border-indigo-400/30 flex items-center space-x-2 text-xs font-bold animate-bounce no-print">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* CABEÇALHO / NAVBAR OTIMIZADO PARA DESKTOP E DISPOSITIVOS MÓVEIS */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs no-print w-full overflow-hidden">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-2 flex flex-col space-y-2">
          
          {/* LINHA 1: BRANDING + ABAS NAVEGAÇÃO DE ROLAGEM SUAVE + TUTORIAL */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 overflow-hidden">
            
            {/* BRANDING LOGO */}
            <div className="flex items-center space-x-2 shrink-0">
              <div 
                className="flex items-center space-x-2 cursor-pointer" 
                onClick={() => setCurrentTab('dashboard')}
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-logoPurple via-logoPink to-logoOrange p-0.5 shadow-xs">
                  <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center text-logoNavy font-black font-display text-xs sm:text-sm">
                    E+
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="font-display font-black text-base text-logoNavy tracking-tight">Escreva+</span>
                  <span className="text-[8px] sm:text-[9px] font-extrabold uppercase px-1.5 py-0.5 bg-purple-100 text-logoPurple rounded-md border border-purple-200 hidden xs:inline">
                    Pedagógico
                  </span>
                </div>
              </div>

              {/* PWA INSTALL & CLOUD SYNC BANNER */}
              <PwaInstallBanner />
            </div>

            {/* NAVEGAÇÃO SUPERIOR: ABAS COM ROLAGEM HORIZONTAL NO MOBILE */}
            <nav className="flex items-center space-x-1 sm:space-x-1.5 overflow-x-auto scrollbar-none py-0.5 px-0.5 max-w-full shrink">
              <button
                onClick={() => setCurrentTab('dashboard')}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1 shrink-0 cursor-pointer ${
                  currentTab === 'dashboard' ? 'bg-slate-900 text-amber-300 font-extrabold shadow-xs' : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Turma</span>
              </button>

              <button
                onClick={() => setCurrentTab('diagnostic')}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1 shrink-0 cursor-pointer ${
                  currentTab === 'diagnostic' ? 'bg-indigo-600 text-white font-black shadow-xs' : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo Aluno</span>
              </button>

              <button
                onClick={() => setCurrentTab('trail')}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1 shrink-0 cursor-pointer ${
                  currentTab === 'trail' ? 'bg-purple-600 text-white font-black shadow-xs' : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Trilha</span>
              </button>

              <button
                onClick={() => setCurrentTab('alfabetizacao')}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1 shrink-0 cursor-pointer ${
                  currentTab === 'alfabetizacao' ? 'bg-pink-600 text-white font-black shadow-xs' : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Palette className="w-3.5 h-3.5 text-yellow-300" />
                <span className="whitespace-nowrap">Alfabetização</span>
              </button>

              <button
                onClick={() => setCurrentTab('themes')}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1 shrink-0 cursor-pointer ${
                  currentTab === 'themes' ? 'bg-emerald-600 text-white font-black shadow-xs' : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Temas</span>
              </button>

              <button
                onClick={() => setCurrentTab('library')}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center space-x-1 shrink-0 cursor-pointer ${
                  currentTab === 'library' ? 'bg-amber-500 text-slate-950 font-black shadow-xs' : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Banco ({allActivities.length})</span>
              </button>

              <button
                onClick={() => setShowTutorialModal(true)}
                className="px-2.5 py-1.5 text-xs font-bold rounded-xl bg-slate-800 text-slate-100 hover:bg-slate-900 shadow-xs transition flex items-center space-x-1 shrink-0 cursor-pointer"
                title="Abrir Tutorial e Guia Pedagógico"
              >
                <HelpCircle className="w-3.5 h-3.5 text-amber-300" />
                <span>Tutorial</span>
              </button>

              {/* USUÁRIO & BANCO DE DADOS PRIVADO ISOLADO */}
              <div className="flex items-center space-x-1.5 shrink-0 border-l border-slate-200 pl-2 ml-1">
                {authUser ? (
                  <div className="flex items-center space-x-1.5 bg-emerald-50/90 border border-emerald-200/80 p-1 rounded-xl shadow-2xs">
                    {authUser.photoURL ? (
                      <img src={authUser.photoURL} alt={authUser.displayName || 'Avatar'} className="w-6 h-6 rounded-full border border-emerald-400" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]">
                        {authUser.email?.[0]?.toUpperCase() || 'U'}
                      </div>
                    )}
                    <div className="hidden md:flex flex-col text-left pr-1">
                      <span className="text-[10px] font-extrabold text-slate-800 leading-tight truncate max-w-[110px]">
                        {authUser.displayName || authUser.email?.split('@')[0]}
                      </span>
                      <span className="text-[8px] font-bold text-emerald-700 flex items-center gap-0.5">
                        <ShieldCheck className="w-2.5 h-2.5 text-emerald-600" /> Banco Privado
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        logoutUser();
                        notify('Sessão encerrada. Dados locais de demonstração visíveis.');
                      }}
                      className="p-1 hover:bg-emerald-200/80 rounded-lg text-slate-600 hover:text-slate-900 transition cursor-pointer"
                      title="Sair da Conta (Logout)"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={async () => {
                      try {
                        await loginWithGoogle();
                        notify(' Login com Google realizado! Seu banco de dados privado foi ativado.');
                      } catch (e) {
                        notify('Não foi possível realizar o login. Tente novamente.');
                      }
                    }}
                    className="px-2.5 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-logoPurple to-indigo-600 text-white hover:opacity-95 shadow-xs transition flex items-center space-x-1.5 shrink-0 cursor-pointer"
                    title="Entrar com Google para ativar seu banco de dados individual e privado"
                  >
                    <LogIn className="w-3.5 h-3.5 text-amber-300" />
                    <span className="whitespace-nowrap hidden sm:inline">Entrar (Banco Privado)</span>
                    <span className="whitespace-nowrap sm:hidden">Entrar</span>
                  </button>
                )}
              </div>
            </nav>

          </div>

          {/* LINHA 2 (DE BAIXO): SELETOR DE ALUNO + BOTOES GERAR FICHA E RELATÓRIO PAIS/DIREÇÃO */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-0.5">
            
            {/* CAMPO DE SELEÇÃO DO ALUNO */}
            <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 w-full sm:w-auto justify-between sm:justify-start">
              <span className="text-xs font-extrabold text-slate-600 pl-1 shrink-0">Aluno Ativo:</span>
              {students.length > 0 ? (
                <div className="flex items-center space-x-1 flex-1 sm:flex-initial">
                  <select
                    value={selectedStudentId}
                    onChange={(e) => {
                      setSelectedStudentId(e.target.value);
                      setCurrentTab('trail');
                    }}
                    className="bg-white text-xs font-extrabold text-slate-900 border border-slate-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-logoPurple shadow-xs cursor-pointer w-full sm:w-auto max-w-[200px] sm:max-w-xs truncate"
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
                      className="p-1 text-rose-600 hover:bg-rose-100 border border-rose-200 rounded-lg transition cursor-pointer shrink-0"
                      title={`Excluir aluno ${activeStudent.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <span className="text-xs text-slate-400 font-bold px-2 py-0.5">Nenhum aluno cadastrado</span>
              )}
            </div>

            {/* BOTÕES DE AÇÃO NA LINHA DE BAIXO */}
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <button
                onClick={() => setShowGeneratorModal(true)}
                className="flex-1 sm:flex-initial justify-center px-3 py-1.5 text-xs font-black rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 border border-emerald-500 shadow-xs transition flex items-center space-x-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5 text-slate-950" />
                <span className="whitespace-nowrap">Gerar Ficha</span>
              </button>

              <button
                onClick={() => setShowParentReportModal(true)}
                className="flex-1 sm:flex-initial justify-center px-3 py-1.5 text-xs font-black rounded-xl bg-indigo-300 hover:bg-indigo-200 text-slate-950 border border-indigo-400 shadow-xs transition flex items-center space-x-1.5 cursor-pointer"
                title="Gerar Relatório de Evolução para Pais e Direção"
              >
                <FileText className="w-3.5 h-3.5 text-slate-950" />
                <span className="whitespace-nowrap">Relatório Pais/Direção</span>
              </button>
            </div>

          </div>

        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2.5 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">

        {/* TAB 1: DASHBOARD DA TURMA */}
        {currentTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* BANNER PRINCIPAL */}
            <div className="bg-gradient-to-br from-sky-50 via-purple-50/50 to-pink-50 rounded-3xl p-6 sm:p-8 text-slate-800 shadow-sm border border-slate-200/60 relative overflow-hidden">
              <div className="relative z-10 max-w-3xl">
                <span className="inline-flex items-center px-3 py-1 bg-white/90 text-logoPurple text-xs font-extrabold rounded-full border border-purple-200 shadow-sm mb-3">
                  <span className="w-2 h-2 rounded-full bg-logoPurple mr-2 animate-pulse"></span>
                  Ensino Fundamental Anos Iniciais • Banco com 50 Modelos por Eixo BNCC
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-logoNavy">
                  Plataforma Escreva+ • Intervenção Textual e Redação
                </h2>
                <p className="mt-2 text-slate-700 text-sm leading-relaxed font-semibold">
                  Gere fichas pedagógicas personalizadas, imprima em folha A4 limpa e acompanhe a evolução de cada aluno com substituição adaptativa em um banco de 50 modelos por eixo.
                </p>

                <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
                  <button
                    onClick={() => setShowParentReportModal(true)}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black text-xs sm:text-sm rounded-xl border border-indigo-400 transition shadow-xs flex items-center space-x-2 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-slate-950" />
                    <span>📄 Relatório Pais & Direção</span>
                  </button>

                  <button
                    onClick={() => setShowGeneratorModal(true)}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 bg-emerald-400 hover:bg-emerald-300 font-black text-slate-950 text-xs sm:text-sm rounded-xl border border-emerald-500 transition shadow-xs flex items-center space-x-2 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4 text-slate-950" />
                    <span>Gerar Nova Ficha de Exercício</span>
                  </button>

                  <button
                    onClick={() => setCurrentTab('diagnostic')}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 bg-purple-300 hover:bg-purple-200 font-black text-slate-950 text-xs sm:text-sm rounded-xl border border-purple-400 transition shadow-xs flex items-center space-x-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-slate-950" />
                    <span>Mapear Novo Aluno</span>
                  </button>

                  <button
                    onClick={() => setShowTutorialModal(true)}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold text-xs sm:text-sm rounded-xl transition shadow-xs flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-slate-900" />
                    <span>Ver Tutorial</span>
                  </button>

                  <button
                    onClick={handleResetData}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 bg-white hover:bg-emerald-50 text-emerald-700 font-extrabold text-xs sm:text-sm rounded-xl transition border border-emerald-300 shadow-xs flex items-center space-x-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Restaurar Exemplo</span>
                  </button>
                </div>
              </div>
            </div>

            {/* MÉTRICAS CHAVE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-logoCyan flex items-center justify-center font-bold">
                  <Users className="w-6 h-6 text-logoCyan" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Alunos Mapeados</p>
                  <h4 className="font-display text-2xl font-black text-logoNavy">{stats.totalStudents}</h4>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-100 text-logoPurple flex items-center justify-center font-bold">
                  <CheckCircle className="w-6 h-6 text-logoPurple" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Fichas Aprovadas</p>
                  <h4 className="font-display text-2xl font-black text-logoNavy">{stats.totalCompleted}</h4>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Award className="w-6 h-6 text-emerald-700" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Taxa de Sucesso</p>
                  <h4 className="font-display text-2xl font-black text-logoNavy">{stats.approvalRate}%</h4>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-100 text-logoOrange flex items-center justify-center font-bold">
                  <BookOpen className="w-6 h-6 text-logoOrange" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Banco de Fichas</p>
                  <h4 className="font-display text-2xl font-black text-logoNavy">{allActivities.length} Modelos</h4>
                </div>
              </div>
            </div>

            {/* LISTA DE ALUNOS */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-xl font-extrabold text-logoNavy">Alunos e Trilhas Ativas</h3>
                  <p className="text-xs text-slate-500 font-semibold">Clique no aluno para gerenciar as fichas, aplicar avaliações e emitir o relatório escolar</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {students.map((student) => {
                  const approvedCount = student.trail.filter((t) => t.status === 'approved').length;
                  const progress = Math.round((approvedCount / (student.trail.length || 1)) * 100);

                  return (
                    <div 
                      key={student.id} 
                      className={`p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between space-y-4 ${
                        student.id === activeStudent?.id 
                          ? 'border-logoPurple bg-purple-50/30 shadow-md ring-2 ring-purple-200' 
                          : 'border-slate-200/80 bg-white hover:bg-slate-50'
                      }`}
                      onClick={() => {
                        setSelectedStudentId(student.id);
                        setCurrentTab('trail');
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-logoCyan to-logoBlue text-white font-extrabold flex items-center justify-center font-display shadow-sm">
                            {student.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-bold text-base text-logoNavy">{student.name}</h4>
                            <span className="text-xs text-slate-500 font-semibold">{student.grade}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs px-2.5 py-1 bg-purple-100 text-logoPurple font-extrabold rounded-lg">
                            Meta: {student.targetLevel}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteStudent(student.id, student.name);
                            }}
                            className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-200 rounded-lg transition cursor-pointer flex items-center space-x-1"
                            title={`Excluir ${student.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                            <span className="text-[11px] font-bold">Excluir</span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-slate-500">Progresso da Trilha</span>
                          <span className="text-logoPurple">{approvedCount} de {student.trail.length} ({progress}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-gradient-to-r from-logoPurple to-logoPink h-full rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-extrabold text-logoBlue">
                        <span>Ver Fichas da Trilha</span>
                        <ChevronRight className="w-4 h-4 text-logoBlue" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: DIAGNÓSTICO / NOVO ALUNO */}
        {currentTab === 'diagnostic' && (
          <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="px-3 py-1 bg-purple-100 text-logoPurple text-xs font-black rounded-full border border-purple-200">
                  Dupla Classificação: Psicogênese & BNCC
                </span>
                <h2 className="font-display text-2xl font-black text-logoNavy mt-1">
                  Cadastrar Aluno & Diagnóstico Inicial
                </h2>
                <p className="text-slate-500 text-xs font-semibold max-w-lg">
                  Defina a hipótese de escrita (Ponto A e Ponto B da Tabela Psicogenética de Ferreiro) e o nível sintático BNCC.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDiagnosticModal(true)}
                className="px-4 py-2.5 bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-xs rounded-xl border border-amber-400 shadow-md transition flex items-center space-x-2 shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-900" />
                <span>Abrir Raio-X Diagnóstico Ampliado</span>
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-5">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    Nome Completo do Aluno
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Gabriel Alves de Sousa"
                    value={newStudentForm.name}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-logoPurple text-sm font-bold text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      Ano Escolar / Turma
                    </label>
                    <select
                      value={newStudentForm.grade}
                      onChange={(e) => setNewStudentForm({ ...newStudentForm, grade: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-logoPurple text-sm font-bold text-slate-900 bg-white"
                    >
                      <option>1º Ano EF</option>
                      <option>2º Ano EF</option>
                      <option>3º Ano EF</option>
                      <option>4º Ano EF</option>
                      <option>5º Ano EF</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      Meta de Produção Textual (BNCC)
                    </label>
                    <select
                      value={newStudentForm.targetLevel}
                      onChange={(e) => setNewStudentForm({ ...newStudentForm, targetLevel: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-logoPurple text-sm font-bold text-slate-900 bg-white"
                    >
                      <option>Frases Completas e Coesão</option>
                      <option>Parágrafo Estruturado com Conectivos</option>
                      <option>Texto Narrativo Fluido com Pontuação</option>
                    </select>
                  </div>
                </div>

                {/* PAINEL 1: CLASSIFICAÇÃO DA HIPÓTESE DE ESCRITA (PSICOGÊNESE - FERREIRO & TEBEROSKY) */}
                <div className="bg-purple-50/70 border-2 border-purple-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-purple-200 pb-2">
                    <span className="font-extrabold text-xs uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-purple-700" />
                      <span>Classificação por Hipótese de Escrita (Psicogênese - Ferreiro)</span>
                    </span>
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md">
                      Ponto A ➔ Ponto B
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-purple-950 font-extrabold mb-1">
                        Ponto A: Hipótese Atual do Aluno:
                      </label>
                      <select
                        value={newStudentForm.psychogenesisId}
                        onChange={(e) => setNewStudentForm({ ...newStudentForm, psychogenesisId: e.target.value, customPointB: '' })}
                        className="w-full bg-white border border-purple-300 rounded-xl p-2.5 font-bold text-slate-900 text-xs focus:ring-2 focus:ring-purple-500"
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
                      <label className="block text-purple-950 font-extrabold mb-1">
                        Ponto B: Objetivo Desejado (Meta Alvo de Evolução):
                      </label>
                      <select
                        value={newStudentForm.customPointB || getPsychogenesisSubHypothesisById(newStudentForm.psychogenesisId).expectedPointBId}
                        onChange={(e) => setNewStudentForm({ ...newStudentForm, customPointB: e.target.value })}
                        className="w-full bg-white border border-purple-300 rounded-xl p-2.5 font-bold text-slate-900 text-xs focus:ring-2 focus:ring-purple-500"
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
                  </div>

                  {(() => {
                    const currentPsy = getPsychogenesisSubHypothesisById(newStudentForm.psychogenesisId);
                    const targetId = newStudentForm.customPointB || currentPsy.expectedPointBId;
                    const intervalInfo = calculateEvolutionInterval(newStudentForm.psychogenesisId, targetId);

                    return (
                      <div className="space-y-2">
                        <div className="bg-gradient-to-r from-purple-100 to-indigo-100 p-3 rounded-xl border border-purple-200 text-xs text-purple-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                          <div>
                            <span className="font-black text-purple-900 block flex items-center gap-1.5">
                              <Zap className="w-4 h-4 text-amber-500" />
                              <span>Intervalo Calculado: {intervalInfo.levelsToEvolve} nível(is) de evolução</span>
                            </span>
                            <span className="text-[11px] text-purple-800 font-semibold block mt-0.5">
                              Ponto A ({currentPsy.subTitle}) ➔ Ponto B ({intervalInfo.pointB.subTitle})
                            </span>
                          </div>
                          <div className="bg-white px-2.5 py-1 rounded-lg border border-purple-300 font-extrabold text-[11px] text-amber-600 shadow-2xs">
                            🏆 {intervalInfo.totalXp} XP no Total
                          </div>
                        </div>

                        <div className="bg-purple-100/60 p-2.5 rounded-xl border border-purple-200 text-xs text-purple-950 space-y-1">
                          <p><span className="font-extrabold text-purple-900">Caracterização Atual:</span> {currentPsy.characterization}</p>
                          <p><span className="font-extrabold text-yellow-900">Exemplo da Escrita:</span> <code className="bg-white px-1.5 py-0.5 rounded border border-purple-300 font-mono font-bold text-amber-900">{currentPsy.practicalExample}</code></p>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* PAINEL 2: CLASSIFICAÇÃO DA BNCC (SINTAXE E FRASES) */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <span className="font-extrabold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <span>Classificação BNCC: Nível Sintático Inicial</span>
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Sintaxe Atual</label>
                      <select
                        value={newStudentForm.currentSyntax}
                        onChange={(e) => setNewStudentForm({ ...newStudentForm, currentSyntax: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white"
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
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white"
                      >
                        <option value="Bloqueado">Nível 1 - Sem Conectivos</option>
                        <option value="Conectivos Básicos (E, Mas)">Nível 2 - Conectivos Básicos (e, mas)</option>
                        <option value="Conectivos Diversificados">Nível 3 - Conectivos Diversificados (porque, pois, então)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setCurrentTab('dashboard')}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold rounded-xl border border-slate-300 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-black rounded-xl shadow-md transition flex items-center space-x-1.5 cursor-pointer border border-amber-400/30"
                >
                  <span>Gerar Trilha Inicial Personalizada</span>
                  <ChevronRight className="w-4 h-4 text-amber-300" />
                </button>
              </div>
            </form>

          </div>
        )}

        {/* TAB 3: TRILHA DO ALUNO */}
        {currentTab === 'trail' && !activeStudent && (
          <div className="bg-white border border-slate-200 p-8 sm:p-12 text-center rounded-none space-y-4 shadow-sm">
            <div className="w-16 h-16 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center mx-auto">
              <UserPlus className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Nenhum Aluno Mapeado</h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              Você ainda não possui alunos cadastrados. Mapeie um novo aluno para gerar a Trilha Adaptativa de Intervenção Pedagógica.
            </p>
            <button
              onClick={() => setCurrentTab('diagnostic')}
              className="px-6 py-3 bg-indigo-300 hover:bg-indigo-200 text-slate-950 border border-indigo-400 font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition inline-flex items-center space-x-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-slate-950" />
              <span>Mapear Primeiro Aluno</span>
            </button>
          </div>
        )}

        {currentTab === 'trail' && activeStudent && (
          <div className="space-y-6">
            
            {/* PERFIL DO ALUNO */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 no-print-area">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-logoCyan to-logoBlue text-white font-black text-xl flex items-center justify-center font-display shadow-md">
                  {activeStudent.name.charAt(0)}
                </div>
                <div>
                  <span className="text-xs font-extrabold text-logoPurple uppercase tracking-wider">{activeStudent.grade}</span>
                  <h2 className="font-display text-2xl font-black text-logoNavy">{activeStudent.name}</h2>
                  <p className="text-xs text-slate-600 font-bold">Meta: <span className="text-logoNavy">{activeStudent.targetLevel}</span></p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowParentReportModal(true)}
                  className="px-4 py-2 bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black text-xs rounded-xl border border-indigo-400 transition flex items-center space-x-1.5 shadow-sm cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-slate-950" />
                  <span>📄 Relatório Pais & Direção</span>
                </button>

                <button
                  onClick={() => setShowGeneratorModal(true)}
                  className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs rounded-xl border border-emerald-500 transition flex items-center space-x-1.5 shadow-sm cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-slate-950" />
                  <span>Gerar Nova Ficha</span>
                </button>

                <button
                  onClick={() => handleOpenPrintPreview(selectedPrintActivityId)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-300 font-black text-xs rounded-xl border border-amber-400/30 transition flex items-center space-x-1.5 shadow-sm cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-amber-300" />
                  <span>Visualizar Ficha para Impressão A4</span>
                </button>

                <button
                  onClick={() => handleDeleteStudent(activeStudent.id, activeStudent.name)}
                  className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold rounded-xl border border-rose-200 transition flex items-center space-x-1.5 shadow-xs cursor-pointer"
                  title="Excluir este aluno"
                >
                  <Trash2 className="w-4 h-4 text-rose-600" />
                  <span>Excluir Aluno</span>
                </button>
              </div>
            </div>

            {/* TIMELINE DA TRILHA */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6 no-print-area">
              <div className="border-b pb-3 flex justify-between items-center">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-logoNavy">Fichas de Atividade na Trilha do Aluno</h3>
                  <p className="text-xs text-slate-500 font-semibold">
                    Em caso de reprovação, o sistema seleciona automaticamente uma nova atividade correspondente do banco de 50 modelos do mesmo eixo.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {activeStudent.trail.map((item, idx) => {
                  const activity = allActivities.find((a) => a.id === item.activityId) || allActivities[0];
                  const isApproved = item.status === 'approved';
                  const isActive = item.status === 'active';
                  const isReprovado = item.status === 'reprovado';
                  const isLocked = item.status === 'locked';

                  return (
                    <div 
                      key={`${item.activityId}-${idx}`} 
                      className={`p-5 rounded-2xl border transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        isApproved 
                          ? 'border-emerald-200 bg-emerald-50/30' 
                          : isActive 
                          ? 'border-logoPurple bg-purple-50/40 shadow-sm ring-1 ring-purple-200' 
                          : isReprovado
                          ? 'border-rose-200 bg-rose-50/30'
                          : 'border-slate-200 bg-slate-50 opacity-70'
                      }`}
                    >
                      <div className="flex items-start space-x-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs text-white shrink-0 ${
                          isApproved ? 'bg-emerald-500' : isActive ? 'bg-logoPurple' : isReprovado ? 'bg-rose-500' : 'bg-slate-400'
                        }`}>
                          {isApproved ? <Check className="w-4 h-4 text-white" /> : isReprovado ? <X className="w-4 h-4 text-white" /> : idx + 1}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                              activity.id.startsWith('act-ref-') 
                                ? 'bg-amber-100 text-amber-900 border-amber-300' 
                                : 'bg-white text-logoNavy border-slate-300'
                            }`}>
                              {activity.axis} • {activity.level}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">BNCC: {activity.bncc}</span>
                          </div>
                          <h4 className="font-bold text-sm text-logoNavy">{activity.title}</h4>
                          <p className="text-xs text-slate-600 font-semibold">{activity.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 flex-wrap gap-y-2 self-end md:self-center">
                        {/* BOTÃO PARA TROCAR ATIVIDADE */}
                        <button
                          onClick={() => handleReplaceActivity(activity.id)}
                          className="px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold rounded-xl border border-amber-300 transition flex items-center space-x-1 shadow-2xs cursor-pointer"
                          title="Trocar por outra atividade correspondente do mesmo nível"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-amber-800" />
                          <span>Trocar Atividade</span>
                        </button>

                        {/* BOTÃO PARA IMPRIMIR ESTA FICHA ESPECÍFICA */}
                        <button
                          onClick={() => handleOpenPrintPreview(activity.id)}
                          className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-extrabold rounded-xl border border-emerald-300 transition flex items-center space-x-1.5 shadow-xs active:scale-95 cursor-pointer"
                          title="Imprimir esta ficha em A4"
                        >
                          <Printer className="w-4 h-4 text-emerald-600" />
                          <span>Imprimir Ficha</span>
                        </button>

                        {/* BOTÃO PARA CORRIGIR ATIVIDADE */}
                        <button
                          onClick={() => openEvaluation(activity)}
                          className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 border border-emerald-500 text-xs font-black rounded-xl shadow-md transition flex items-center space-x-1.5 active:scale-95 cursor-pointer"
                          title="Abre o questionário pedagógico de correção para registrar a avaliação do aluno"
                        >
                          <FileCheck className="w-4 h-4 text-slate-950" />
                          <span>{isApproved ? 'Reavaliar / Corrigir' : 'Corrigir Atividade'}</span>
                        </button>

                        {isApproved && (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-900 text-xs font-black rounded-lg border border-emerald-300">
                            Aprovado ({item.score}%)
                          </span>
                        )}

                        {isReprovado && (
                          <span className="px-2.5 py-1 bg-rose-100 text-rose-900 text-xs font-black rounded-lg border border-rose-300">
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-black text-logoNavy">Banco de Fichas ({allActivities.length} Modelos)</h2>
                <p className="text-xs text-slate-600 font-semibold">
                  Contém pelo menos 50 modelos por eixo pedagógico da BNCC.
                </p>
              </div>

              <button
                onClick={() => setShowGeneratorModal(true)}
                className="px-5 py-2.5 bg-emerald-400 hover:bg-emerald-300 font-black text-slate-950 border border-emerald-500 text-xs rounded-xl transition shadow-md flex items-center space-x-2 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-slate-950" />
                <span>Criar / Gerar Nova Ficha</span>
              </button>
            </div>

            {/* BARRA DE PESQUISA E EIXOS */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center bg-slate-100 rounded-xl px-3 py-2 border border-slate-200">
                <Search className="w-4 h-4 text-slate-500 mr-2" />
                <input
                  type="text"
                  placeholder="Buscar ficha por título, descrição ou código BNCC..."
                  value={bankSearchQuery}
                  onChange={(e) => setBankSearchQuery(e.target.value)}
                  className="bg-transparent w-full text-xs font-bold text-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs font-bold">
                <span className="text-slate-500 shrink-0">Filtrar Eixo:</span>
                {['Todos', 'Sintaxe', 'Coesão', 'Letramento', 'Estrutura', 'Pontuação', 'Ortografia', 'Gênero'].map((axis) => (
                  <button
                    key={axis}
                    onClick={() => setBankAxisFilter(axis)}
                    className={`px-3 py-1.5 rounded-xl transition shrink-0 cursor-pointer ${
                      bankAxisFilter === axis
                        ? 'bg-logoNavy text-white font-extrabold shadow-xs'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {axis}
                  </button>
                ))}
              </div>
            </div>

            {/* GRID DE FICHAS DO BANCO */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBankActivities.map((act) => (
                <div key={act.id} className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 bg-purple-100 text-logoPurple rounded-lg border border-purple-200">
                        {act.axis} • {act.level}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500">BNCC: {act.bncc}</span>
                    </div>
                    <h4 className="font-bold text-base text-logoNavy">{act.title}</h4>
                    <p className="text-xs text-slate-600 font-semibold leading-relaxed line-clamp-3">{act.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => addActivityToStudentTrail(act.id)}
                      className="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-logoPurple text-xs font-extrabold rounded-xl border border-purple-200 transition flex items-center space-x-1 cursor-pointer"
                      title={`Adicionar à trilha de ${activeStudent?.name}`}
                    >
                      <Plus className="w-3.5 h-3.5 text-logoPurple" />
                      <span>+ Na Trilha</span>
                    </button>

                    <button
                      onClick={() => handleOpenPrintPreview(act.id)}
                      className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-extrabold rounded-xl transition flex items-center space-x-1 shadow-xs active:scale-95 cursor-pointer border border-emerald-300"
                    >
                      <Printer className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Imprimir A4</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: TEMAS DE REDAÇÃO / PRODUÇÃO DE TEXTO */}
        {currentTab === 'themes' && (
          <TextThemeGeneratorView
            classes={[
              { id: 'c1', name: '3º Ano B - Profa. Cláudia', grade: '3º ano', year: '2026', schoolName: 'Escola Municipal Monteiro Lobato' },
              { id: 'c2', name: '4º Ano A - Profa. Fernanda', grade: '4º ano', year: '2026', schoolName: 'Escola Municipal Monteiro Lobato' },
              { id: 'c3', name: '5º Ano C - Prof. Marcos', grade: '5º ano', year: '2026', schoolName: 'Escola Municipal Monteiro Lobato' }
            ]}
            students={students.map((s) => ({
              id: s.id,
              name: s.name,
              grade: s.grade as any,
              classId: 'c1',
              axisLevels: {
                letramento: { current: 4, target: 5 },
                sintaxe: { current: 2, target: 4 },
                coesao: { current: 1, target: 3 },
                estrutura: { current: 2, target: 4 },
                pontuacao: { current: 2, target: 4 },
                vocabulario: { current: 3, target: 5 },
                genero: { current: 2, target: 4 }
              },
              trail: s.trail.map((t, idx) => ({
                id: `t_${idx}`,
                activityId: t.activityId,
                order: idx,
                status: t.status === 'approved' ? 'aprovada' : t.status === 'reprovado' ? 'reprovada' : 'desbloqueada',
                attempts: []
              })),
              currentStepIndex: 0
            }))}
            onAttachToStudentProgress={handleAttachToStudentProgress}
          />
        )}

      </main>

      {/* MODAL: GERADOR DE FICHAS */}
      {showGeneratorModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto no-print">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 my-8">
            
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <PlusCircle className="w-6 h-6 text-emerald-700" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-emerald-600 tracking-wider">Criação Pedagógica</span>
                  <h3 className="font-display text-xl font-black text-logoNavy">Gerador de Novas Fichas</h3>
                </div>
              </div>
              <button onClick={() => setShowGeneratorModal(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* MODELOS DE PREENCHIMENTO RÁPIDO */}
            <div className="space-y-2">
              <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                 Modelos Prontos (Preenchimento em 1-Clique)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRESET_TEMPLATES.map((preset, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    onClick={() => applyPresetToGenForm(preset)}
                    className="p-2 text-left bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-xl transition space-y-1 cursor-pointer"
                  >
                    <span className="text-[9px] font-black uppercase text-emerald-700 block">{preset.axis}</span>
                    <p className="text-xs font-bold text-slate-800 line-clamp-1">{preset.name}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* FORMULÁRIO COMPLETO DA FICHA */}
            <form onSubmit={handleCreateCustomActivity} className="space-y-4 pt-2">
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
                    <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Nível de Dificuldade</span>
                  </label>
                  <select
                    value={genForm.level}
                    onChange={(e) => {
                      const newLevel = e.target.value;
                      const newLines = generateExerciseList(genForm.axis, newLevel, genForm.exerciseCount);
                      setGenForm({ ...genForm, level: newLevel, exerciseLines: newLines });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-indigo-200 text-xs font-bold text-indigo-950 bg-indigo-50/50 focus:ring-2 focus:ring-indigo-500"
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
              <div className="space-y-3 pt-2 border-t border-slate-100">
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
                    className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 transition flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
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
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex flex-wrap justify-end gap-2.5 border-t">
                <button
                  type="button"
                  onClick={() => setShowGeneratorModal(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-extrabold rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={(e) => handleCreateCustomActivity(e, true)}
                  className="px-5 py-2 bg-white hover:bg-emerald-50 text-emerald-800 border-2 border-emerald-400 text-xs font-black rounded-xl shadow-xs transition active:scale-95 flex items-center space-x-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-emerald-600" />
                  <span>Imprimir Ficha A4</span>
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 border border-emerald-500 text-xs font-black rounded-xl shadow-md transition active:scale-95 flex items-center space-x-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4 text-slate-950" />
                  <span>Salvar & Gerar Ficha</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* MODAL: IMPRESSÃO A4 */}
      {showPrintModal && printActivity && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-6">
            
            <div className="flex flex-wrap items-center justify-between border-b pb-4 gap-3">
              <div>
                <span className="text-[10px] font-black uppercase text-logoCyan">Visualização para Impressão A4</span>
                <h3 className="font-display text-xl font-black text-logoNavy">
                  Ficha Pedagógica: {printActivity.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {/* Font Case Selector */}
                <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-xl text-xs font-bold text-white border border-slate-700">
                  <Type className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-[10px] uppercase text-slate-300 font-extrabold hidden sm:inline">Fonte:</span>
                  <select
                    value={fontCase}
                    onChange={(e) => setFontCase(e.target.value as 'default' | 'uppercase' | 'lowercase')}
                    className="bg-transparent text-amber-300 font-bold text-xs border-none focus:outline-none cursor-pointer"
                  >
                    <option value="default" className="bg-slate-900 text-white">Padrão da Língua Portuguesa</option>
                    <option value="uppercase" className="bg-slate-900 text-white">Apenas Maiúsculas (Caixa Alta)</option>
                    <option value="lowercase" className="bg-slate-900 text-white">Somente Minúsculas</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => handleReplaceActivity(printActivity.id)}
                  className="px-3.5 py-1.5 bg-amber-300 hover:bg-amber-200 text-slate-950 font-black border border-amber-400 text-xs rounded-xl shadow-xs transition flex items-center space-x-1.5 cursor-pointer shrink-0"
                  title="Trocar esta atividade por outra proposta do mesmo eixo pedagógico"
                >
                  <RotateCcw className="w-4 h-4 text-slate-950 shrink-0" />
                  <span className="hidden sm:inline">Trocar Atividade</span>
                </button>

                <button onClick={() => setShowPrintModal(false)} className="p-2 text-emerald-700 hover:text-emerald-800 bg-white hover:bg-emerald-50 rounded-xl border border-emerald-300 cursor-pointer">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* CARTA DE EXERCÍCIO COM ESTILO A4 REFORÇADO */}
            <div id="printable-a4-sheet" className={`p-6 sm:p-8 bg-white border-2 border-slate-900 rounded-2xl space-y-5 text-slate-900 shadow-inner max-w-3xl mx-auto print:max-w-none print:border-none print:shadow-none print:p-0 ${
              fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'normal-case'
            }`}>
              <div className="border-b-2 border-slate-900 pb-3 space-y-2">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 border-b border-slate-900 pb-1 w-full">
                      <span className="font-display font-black text-sm sm:text-base text-slate-900 shrink-0">ESCOLA:</span>
                      <span className="flex-1 border-b border-slate-400 border-dashed"></span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-slate-700 mt-2">
                      <span>ALUNO(A): {activeStudent ? activeStudent.name : '___________________________'}</span>
                      <span>TURMA: {activeStudent ? activeStudent.grade : '3º Ano EF'}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-black uppercase text-slate-500">Escreva+</span>
                    <p className="text-xs font-bold text-slate-800">DATA: ____/____/2026</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 bg-slate-100 text-xs font-black border border-slate-300 rounded text-slate-800">
                    Eixo: {printActivity.axis} • Nível: {printActivity.level}
                  </span>
                </div>
                <h3 className="font-display font-black text-lg text-slate-900">
                  {printActivity.title}
                </h3>
                <p className="text-xs text-slate-700 font-semibold italic">
                  Instrução: {printActivity.instruction || printActivity.description}
                </p>
              </div>

              {/* CONTEÚDO DOS EXERCÍCIOS */}
              <div className="space-y-6 py-2">
                {printActivity.sampleContent && printActivity.sampleContent.map((line, idx) => (
                  <div key={idx} className="space-y-2">
                    <p className="text-sm font-bold text-slate-900">{line}</p>
                    <div className="h-10 border-b-2 border-dashed border-slate-400"></div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-300 pt-4 flex justify-between text-[10px] text-slate-500 font-bold">
                <span>Plataforma Escreva+ • BNCC: {printActivity.bncc}</span>
                <span>Página 1 de 1</span>
              </div>
            </div>

            {/* AÇÕES DE IMPRESSÃO E EXPORTAÇÃO */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t">
              <button
                type="button"
                onClick={copySheetTextToClipboard}
                className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-extrabold rounded-xl transition flex items-center space-x-1.5 cursor-pointer border border-emerald-300"
              >
                <Copy className="w-4 h-4 text-emerald-600" />
                <span>Copiar Texto</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={executeExportDoc}
                  className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-300 text-xs font-extrabold rounded-xl transition flex items-center space-x-1.5 cursor-pointer"
                  title="Baixar arquivo Word (.doc)"
                >
                  <FileCode className="w-4 h-4 text-blue-600" />
                  <span>Exportar .DOC</span>
                </button>

                <button
                  type="button"
                  onClick={executeExportPDF}
                  className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-300 text-xs font-extrabold rounded-xl transition flex items-center space-x-1.5 cursor-pointer"
                  title="Baixar arquivo PDF (.pdf)"
                >
                  <FileText className="w-4 h-4 text-indigo-600" />
                  <span>Exportar .PDF</span>
                </button>

                <button
                  type="button"
                  onClick={executeDirectPrint}
                  className="px-5 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black border border-emerald-500 text-xs rounded-xl shadow-md transition hover:opacity-95 active:scale-95 flex items-center space-x-1.5 cursor-pointer"
                  title="Imprimir folha A4"
                >
                  <Printer className="w-4 h-4 text-slate-950" />
                  <span>Imprimir Ficha A4</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPrintModal(false)}
                  className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-600 border border-slate-300 text-xs font-extrabold rounded-xl cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODAL: AVALIAÇÃO */}
      {evaluationModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] uppercase font-extrabold text-logoPurple">Avaliação Pedagógica</span>
                <h3 className="font-display text-lg font-extrabold text-logoNavy">{evaluationModal.title}</h3>
              </div>
              <button onClick={() => setEvaluationModal(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 font-semibold">
              Responda aos critérios observando o desempenho do aluno na folha impressa:
            </p>

            <div className="space-y-3">
              {evaluationModal.rubric.map((criterion, cIdx) => (
                <div key={cIdx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <p className="text-xs font-bold text-logoNavy">{cIdx + 1}. {criterion}</p>
                  <div className="flex space-x-2">
                    {['Sim', 'Parcial', 'Não'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setEvalAnswers((prev) => ({ ...prev, [cIdx]: opt }))}
                        className={`flex-1 py-1.5 text-xs font-extrabold rounded-lg border transition cursor-pointer ${
                          evalAnswers[cIdx] === opt
                            ? opt === 'Sim'
                              ? 'bg-emerald-500 text-white border-emerald-500'
                              : opt === 'Parcial'
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-rose-500 text-white border-rose-500'
                            : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end space-x-3">
              <button
                onClick={() => setEvaluationModal(null)}
                className="px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs font-extrabold rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={submitEvaluation}
                disabled={Object.keys(evalAnswers).length < evaluationModal.rubric.length}
                className="px-5 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 border border-emerald-500 font-black text-xs rounded-xl disabled:opacity-50 transition shadow-md active:scale-95 cursor-pointer"
              >
                Salvar Avaliação
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RELATÓRIO OFICIAL PARA PAIS E DIREÇÃO */}
      <ParentReportModal
        isOpen={showParentReportModal}
        onClose={() => setShowParentReportModal(false)}
        student={activeStudent}
        allActivities={allActivities}
      />

      {/* MODAL: TUTORIAL */}
      {showTutorialModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6">
            
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                  <HelpCircle className="w-6 h-6 text-amber-800" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-amber-700 tracking-wider">Guia Rápido</span>
                  <h3 className="font-display text-xl font-black text-logoNavy">Como Usar o Escreva+</h3>
                </div>
              </div>
              <button onClick={() => setShowTutorialModal(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {[
                { title: '1. Selecionar Ficha', desc: 'Escolha uma ficha no banco de 50 modelos por eixo.', color: 'from-emerald-500 to-teal-600' },
                { title: '2. Imprimir A4', desc: 'Abra a visualização e imprima a folha limpa para o aluno.', color: 'from-logoPurple to-purple-600' },
                { title: '3. Avaliar', desc: 'Responda aos critérios para registrar o aproveitamento.', color: 'from-logoPink to-rose-500' },
                { title: '4. Relatório', desc: 'Emita o relatório de evolução para os pais e direção com 1-clique!', color: 'from-logoGreen to-emerald-600' }
              ].map((step, sIdx) => (
                <div 
                  key={sIdx}
                  onClick={() => setActiveTutorialStep(sIdx)}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                    activeTutorialStep === sIdx 
                      ? 'border-logoPurple bg-purple-50/50 shadow-md ring-2 ring-purple-200' 
                      : 'border-slate-200 bg-slate-50 hover:bg-white'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full bg-gradient-to-r ${step.color} text-white font-extrabold text-xs flex items-center justify-center mb-2`}>
                    {sIdx + 1}
                  </div>
                  <h4 className="font-bold text-xs text-logoNavy">{step.title}</h4>
                  <p className="text-[11px] text-slate-600 font-semibold mt-1 leading-tight">{step.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                onClick={() => setShowTutorialModal(false)}
                className="px-5 py-2.5 bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-xs rounded-xl border border-amber-400 shadow-md transition flex items-center space-x-1.5 active:scale-95 cursor-pointer"
              >
                <span>Entendi! Começar</span>
                <ChevronRight className="w-4 h-4 text-slate-950" />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR EXCLUSÃO DE ALUNO */}
      {deleteConfirmStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-rose-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-600">Confirmação de Exclusão</span>
                <h3 className="font-display text-xl font-black text-slate-900">Excluir Aluno</h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 font-bold leading-relaxed">
              Tem certeza de que deseja excluir o aluno <span className="text-slate-900 font-extrabold">"{deleteConfirmStudent.name}"</span>?
              <br />
              <span className="text-rose-600 font-semibold block mt-1">Todos os dados de progresso e trilha pedagógica serão permanentemente removidos.</span>
            </p>

            <div className="pt-2 flex items-center justify-end space-x-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmStudent(null)}
                className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-extrabold rounded-xl border border-slate-300 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteStudent}
                className="px-5 py-2.5 bg-rose-300 hover:bg-rose-200 text-rose-950 font-black text-xs rounded-xl border border-rose-400 shadow-md transition cursor-pointer flex items-center space-x-1.5 active:scale-95"
              >
                <Trash2 className="w-4 h-4 text-rose-950" />
                <span>Sim, Excluir Aluno</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RAIO-X DIAGNÓSTICO E CADASTRO COMPLETO DE ALUNO */}
      <StudentDiagnosticModal
        isOpen={showDiagnosticModal}
        onClose={() => setShowDiagnosticModal(false)}
        selectedClassId="c1"
        onSaveStudent={(newSt) => {
          const formattedStudent: StudentData = {
            id: newSt.id,
            name: newSt.name,
            grade: newSt.grade,
            classId: newSt.classId,
            targetLevel: newSt.writingHypothesis || 'Frases Completas e Coesão',
            writingHypothesis: newSt.writingHypothesis,
            targetWritingHypothesis: newSt.targetWritingHypothesis,
            psychogenesisSubHypothesis: newSt.psychogenesisSubHypothesis,
            notes: newSt.notes,
            axisLevels: newSt.axisLevels || { 'Letramento': 'Alfabético Consolidado', 'Sintaxe': 'Bloqueado (Palavras Soltas)' },
            trail: newSt.trail as any[] || []
          };
          setStudents((prev) => [formattedStudent, ...prev]);
          if (authUser) saveStudentToFirestore(authUser.uid, formattedStudent);
          setSelectedStudentId(formattedStudent.id);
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
        />
      )}

    </div>
  );
}

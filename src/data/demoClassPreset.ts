import { ClassRoom, Student } from '../types';

export const DEMO_CLASS_ID = 'demo_turma_2ano_b';
export const DEMO_STUDENT_ID = 'demo_aluno_lucas';

export const DEMO_SCHOOL_CLASS: ClassRoom = {
  id: DEMO_CLASS_ID,
  name: '2º Ano B [DEMONSTRAÇÃO]',
  grade: '2º ano',
  year: '2026',
  schoolName: 'Escola Exemplo Escreva+ [DEMONSTRAÇÃO]',
  isDemo: true,
};

export const DEMO_STUDENT: Student = {
  id: DEMO_STUDENT_ID,
  name: 'Lucas Ferreira [DEMONSTRAÇÃO]',
  grade: '2º ano',
  classId: DEMO_CLASS_ID,
  isDemo: true,
  diagnosticDate: new Date().toISOString().split('T')[0],
  diagnosticType: 'Raio-X',
  writingHypothesis: 'Silábica-Alfabética',
  psychogenesisSubHypothesis: 'sa_transicao',
  targetWritingHypothesis: 'Alfabética com Algumas Convenções',
  writingSample: 'BIHDRO (Brigadeiro) / PIPOK (Pipoca) / O GATO BEBEU LITE',
  notes:
    'Registro fictício de demonstração para conhecer o Raio-X, a trilha adaptativa e a impressão A4 em 1 clique.',
  axisLevels: {
    letramento: { current: 4, target: 5 },
    sintaxe: { current: 2, target: 4 },
    coesao: { current: 2, target: 3 },
    estrutura: { current: 2, target: 3 },
    pontuacao: { current: 1, target: 3 },
    vocabulario: { current: 2, target: 3 },
    genero: { current: 2, target: 3 },
  },
  currentStepIndex: 1,
  trail: [
    {
      id: 'demo_trail_1',
      activityId: 'act_let_2',
      order: 1,
      status: 'aprovada',
      attempts: [
        {
          id: 'demo_attempt_1',
          activityId: 'act_let_2',
          date: new Date().toISOString().split('T')[0],
          status: 'Aprovada',
          teacherNotes: 'Completou as sílabas com apoio das figuras [DEMONSTRAÇÃO].',
          evaluations: [
            { criterionId: 'crit_1', answer: 'Sim' },
            { criterionId: 'crit_2', answer: 'Sim' },
          ],
        },
      ],
    },
    {
      id: 'demo_trail_2',
      activityId: 'act_sintaxe_1',
      order: 2,
      status: 'desbloqueada',
      attempts: [],
    },
    {
      id: 'demo_trail_3',
      activityId: 'act_sintaxe_2',
      order: 3,
      status: 'bloqueada',
      attempts: [],
    },
    {
      id: 'demo_trail_4',
      activityId: 'act_coe_1',
      order: 4,
      status: 'bloqueada',
      attempts: [],
    },
  ],
};

import React, { useMemo, useState } from 'react';
import {
  Play,
  Printer,
  Volume2,
  VolumeX,
  CheckCircle2,
  Circle,
  Sparkles,
  UserPlus,
  BookOpen,
  Gamepad2,
  AlertTriangle,
  ArrowRight,
  MessageCircle,
  Users,
} from 'lucide-react';
import { Activity, ClassRoom, CompetenceAxisId, GradeLevel, Student } from '../types';
import { COMPETENCE_AXES } from '../data/initialData';
import { getSimpleRaioXExplanation } from '../data/psychogenesisData';
import { EscrevaMascot } from './EscrevaMascot';
import { speakText, stopSpeech, isSpeechSupported } from '../utils/speechUtils';
import { QuickFeedbackWidget, FeedbackRating } from './QuickFeedbackWidget';

export type RecommendedGameKey =
  | 'bingo'
  | 'crossword'
  | 'stop'
  | 'story'
  | 'detective'
  | 'roulette'
  | 'rhyme_domino'
  | 'rhyme_battle';

export interface OnboardingProgress {
  mappedStudent: boolean;
  playedGame: boolean;
  printedSheet: boolean;
}

interface TodayLessonViewProps {
  classes: ClassRoom[];
  students: Student[];
  activities: Activity[];
  selectedClassId: string;
  onSelectClassId: (classId: string) => void;
  onboarding: OnboardingProgress;
  onCreateFirstClass: () => void;
  onLoadDemoClass: () => void;
  onOpenStudentDiagnostic: () => void;
  onOpenGame: (gameKey: RecommendedGameKey) => void;
  onOpenSheet: (activity: Activity) => void;
  onOpenParentReport: (student: Student) => void;
  onSaveFeedback?: (entry: {
    contextType: 'game' | 'sheet' | 'lesson';
    contextId: string;
    contextTitle: string;
    rating: FeedbackRating;
    createdAt: string;
  }) => void;
}

const GAME_CATALOG: Record<
  RecommendedGameKey,
  { title: string; subtitle: string; focus: string }
> = {
  rhyme_domino: {
    title: 'Dominó das Rimas',
    subtitle: 'Consciência fonológica e sons finais em equipe',
    focus: 'Ótimo para turmas em fase Pré-Silábica e Silábica (1º e 2º ano)',
  },
  roulette: {
    title: 'Roleta das Sílabas',
    subtitle: 'Sorteio na lousa para montar palavras ao vivo',
    focus: 'Ideal para destravar sílabas simples e complexas (1º ao 3º ano)',
  },
  bingo: {
    title: 'Bingo das Sílabas',
    subtitle: 'Cartelas A4 prontas para toda a sala jogar junto',
    focus: 'Perfeito para consolidar correspondência som-letra (1º ao 3º ano)',
  },
  rhyme_battle: {
    title: 'Batalha de Rimas',
    subtitle: 'Duelo cooperativo de versos e vocabulário',
    focus: 'Engaja turmas Silábico-Alfabéticas e Alfabéticas (2º ao 5º ano)',
  },
  detective: {
    title: 'Detetive Ortográfico',
    subtitle: 'Investigação em grupo para corrigir pistas no texto',
    focus: 'Recomendado para revisar ortografia e escrita alfabética (3º ao 5º ano)',
  },
  crossword: {
    title: 'Cruzadinha Pedagógica',
    subtitle: 'Pistas visuais e escrita palavra por palavra',
    focus: 'Excelente para atenção às letras e ortografia regular (2º ao 4º ano)',
  },
  stop: {
    title: 'Stop / Adedonha da Sala',
    subtitle: 'Agilidade vocabular com cartela A4 para a turma',
    focus: 'Trabalha vocabulário, leitura e escrita rápida (3º ao 5º ano)',
  },
  story: {
    title: 'Continue a História',
    subtitle: 'Produção textual coletiva por rodadas na lousa',
    focus: 'Desenvolve coesão, frases completas e gênero narrativo (3º ao 5º ano)',
  },
};

export const TodayLessonView: React.FC<TodayLessonViewProps> = ({
  classes,
  students,
  activities,
  selectedClassId,
  onSelectClassId,
  onboarding,
  onCreateFirstClass,
  onLoadDemoClass,
  onOpenStudentDiagnostic,
  onOpenGame,
  onOpenSheet,
  onOpenParentReport,
  onSaveFeedback,
}) => {
  const activeClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) || classes[0] || null,
    [classes, selectedClassId]
  );

  const [gradeOverride, setGradeOverride] = useState<GradeLevel | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const effectiveGrade: GradeLevel = gradeOverride || activeClass?.grade || '2º ano';

  const classStudents = useMemo(() => {
    if (!activeClass) return [];
    return students.filter((s) => s.classId === activeClass.id);
  }, [students, activeClass]);

  const focusedStudent = useMemo(() => {
    if (classStudents.length === 0) return null;
    return classStudents.find((s) => s.id === selectedStudentId) || classStudents[0];
  }, [classStudents, selectedStudentId]);

  // Calcula eixo com maior necessidade de reforço na turma
  const weakestAxis = useMemo(() => {
    const baseStudents = classStudents.length > 0 ? classStudents : students;
    if (baseStudents.length === 0) {
      return COMPETENCE_AXES[0];
    }
    let worstAxisId: CompetenceAxisId = 'letramento';
    let highestGap = -1;
    COMPETENCE_AXES.forEach((axis) => {
      const avgGap =
        baseStudents.reduce((acc, st) => {
          const lvl = st.axisLevels?.[axis.id];
          if (!lvl) return acc;
          return acc + Math.max(0, (lvl.target || 3) - (lvl.current || 1));
        }, 0) / baseStudents.length;
      if (avgGap > highestGap) {
        highestGap = avgGap;
        worstAxisId = axis.id;
      }
    });
    return COMPETENCE_AXES.find((a) => a.id === worstAxisId) || COMPETENCE_AXES[0];
  }, [classStudents, students]);

  // Recomenda automaticamente 1 Jogo + 1 Ficha para o ano/perfil da turma
  const recommendation = useMemo(() => {
    const hyp = (
      focusedStudent?.psychogenesisSubHypothesis ||
      focusedStudent?.writingHypothesis ||
      ''
    ).toLowerCase();

    let gameKey: RecommendedGameKey = 'roulette';
    if (hyp.includes('ps_') || hyp.includes('pré') || effectiveGrade === '1º ano') {
      gameKey = 'rhyme_domino';
    } else if (hyp.includes('s_') || hyp.includes('silábica') && !hyp.includes('alfab')) {
      gameKey = 'bingo';
    } else if (hyp.includes('sa_') || hyp.includes('transi') || effectiveGrade === '2º ano') {
      gameKey = 'rhyme_battle';
    } else if (effectiveGrade === '3º ano') {
      gameKey = 'crossword';
    } else if (weakestAxis.id === 'vocabulario') {
      gameKey = 'detective';
    } else if (weakestAxis.id === 'coesao' || weakestAxis.id === 'estrutura') {
      gameKey = 'story';
    } else {
      gameKey = 'stop';
    }

    // Tenta primeiro ficha desbloqueada da trilha do aluno selecionado
    let sheet: Activity | undefined;
    if (focusedStudent?.trail?.length) {
      const nextStep =
        focusedStudent.trail.find((t) => t.status === 'desbloqueada') ||
        focusedStudent.trail[0];
      if (nextStep) {
        sheet = activities.find((a) => a.id === nextStep.activityId);
      }
    }

    // Fallback: busca no banco de 355 fichas pelo ano escolar + eixo de reforço
    if (!sheet) {
      sheet =
        activities.find(
          (a) =>
            a.axisId === weakestAxis.id &&
            a.gradeLevels.includes(effectiveGrade) &&
            !a.isReinforcement
        ) ||
        activities.find((a) => a.gradeLevels.includes(effectiveGrade) && !a.isReinforcement) ||
        activities[0];
    }

    return {
      gameKey,
      gameInfo: GAME_CATALOG[gameKey],
      sheet,
    };
  }, [focusedStudent, effectiveGrade, weakestAxis, activities]);

  const completedOnboardingCount =
    (students.length > 0 || onboarding.mappedStudent ? 1 : 0) +
    (onboarding.playedGame ? 1 : 0) +
    (onboarding.printedSheet ? 1 : 0);

  const simpleExplanation = getSimpleRaioXExplanation(
    focusedStudent?.psychogenesisSubHypothesis || focusedStudent?.writingHypothesis || 'sa_transicao',
    focusedStudent?.name ? focusedStudent.name.split(' ')[0] : 'a turma'
  );

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const textToSpeak = recommendation.sheet
      ? `Aula de hoje para o ${effectiveGrade}. Jogo sugerido: ${recommendation.gameInfo.title}. Ficha sugerida: ${recommendation.sheet.title}. Instrução para a turma: ${recommendation.sheet.teacherInstructions}`
      : `Aula de hoje para o ${effectiveGrade}. Jogo sugerido: ${recommendation.gameInfo.title}.`;
    speakText(textToSpeak, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const isEmptyState = classes.length === 0 && students.length === 0;

  return (
    <div className="space-y-6">
      {/* Comece por aqui: 3 passos curtos com progresso em tempo real */}
      <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <EscrevaMascot size={44} />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Comece por aqui • 3 passos simples
              </h2>
              <p className="text-xs text-slate-600">
                Em menos de 5 minutos sua aula já está pronta para a lousa e para impressão.
              </p>
            </div>
          </div>

          <div className="text-xs font-extrabold text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl tabular-nums">
            {completedOnboardingCount} de 3 concluídos
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Passo 1 */}
          <button
            type="button"
            onClick={onOpenStudentDiagnostic}
            className={`min-h-[56px] p-3.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
              students.length > 0 || onboarding.mappedStudent
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-slate-50 border-slate-200 hover:border-emerald-400 text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {students.length > 0 || onboarding.mappedStudent ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">1. Mapear 1 aluno</div>
                <div className="text-xs text-slate-600 truncate">Modo Rápido em 30s</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0" />
          </button>

          {/* Passo 2 */}
          <button
            type="button"
            onClick={() => onOpenGame(recommendation.gameKey)}
            className={`min-h-[56px] p-3.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
              onboarding.playedGame
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-slate-50 border-slate-200 hover:border-emerald-400 text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {onboarding.playedGame ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">2. Jogar 1 jogo</div>
                <div className="text-xs text-slate-600 truncate">Abrir na lousa coletiva</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0" />
          </button>

          {/* Passo 3 */}
          <button
            type="button"
            onClick={() => recommendation.sheet && onOpenSheet(recommendation.sheet)}
            disabled={!recommendation.sheet}
            className={`min-h-[56px] p-3.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-50 ${
              onboarding.printedSheet
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-slate-50 border-slate-200 hover:border-emerald-400 text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {onboarding.printedSheet ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">3. Imprimir 1 ficha</div>
                <div className="text-xs text-slate-600 truncate">Folha A4 econômica</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0" />
          </button>
        </div>
      </section>

      {/* Estado Vazio Hierárquico: apenas 1 botão primário + 1 secundário */}
      {isEmptyState ? (
        <section className="rounded-3xl border border-emerald-200 bg-white p-8 md:p-10 text-center max-w-3xl mx-auto shadow-xs space-y-6">
          <div className="flex justify-center">
            <div className="w-24 h-24 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <EscrevaMascot size={76} />
            </div>
          </div>

          <div className="space-y-2 max-w-xl mx-auto">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Prepare sua aula de hoje em 1 clique
            </h1>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Você ainda não cadastrou nenhuma turma real. Crie sua primeira turma ou explore uma{' '}
              <strong>turma de exemplo</strong> já com aluno mapeado, Raio-X pronto e ficha A4 para imprimir.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onCreateFirstClass}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4" />
              Criar minha primeira turma
            </button>

            <button
              type="button"
              onClick={onLoadDemoClass}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-300 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-emerald-700" />
              Ver turma de exemplo (Demonstração)
            </button>
          </div>
        </section>
      ) : (
        /* Fluxo Diário: Aula de Hoje */
        <div className="space-y-6">
          {/* Cabeçalho de seleção rápida da aula */}
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Aula de Hoje
                  </h1>
                  {activeClass?.isDemo && (
                    <span className="text-xs font-extrabold text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-lg">
                      DEMONSTRAÇÃO
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-700 mt-0.5">
                  Escolha a turma e o ano escolar. O Escreva+ já separou 1 jogo coletivo e 1 ficha da trilha prontos para agora.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isSpeechSupported() && (
                  <button
                    type="button"
                    onClick={handleToggleSpeech}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-4 h-4 text-rose-700" />
                        Parar áudio
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-emerald-700" />
                        Ouvir roteiro
                      </>
                    )}
                  </button>
                )}

                {activeClass?.isDemo && (
                  <button
                    type="button"
                    onClick={onCreateFirstClass}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Users className="w-4 h-4" />
                    Criar turma real
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Turma</label>
                <select
                  value={activeClass?.id || ''}
                  onChange={(e) => {
                    onSelectClassId(e.target.value);
                    setGradeOverride(null);
                    setSelectedStudentId('');
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm font-bold text-slate-900"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.grade})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Ano Escolar</label>
                <select
                  value={effectiveGrade}
                  onChange={(e) => setGradeOverride(e.target.value as GradeLevel)}
                  className="w-full min-h-[44px] rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm font-bold text-slate-900"
                >
                  <option value="1º ano">1º ano (Fundamental I)</option>
                  <option value="2º ano">2º ano (Fundamental I)</option>
                  <option value="3º ano">3º ano (Fundamental I)</option>
                  <option value="4º ano">4º ano (Fundamental I)</option>
                  <option value="5º ano">5º ano (Fundamental I)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Aluno em Foco (opcional)
                </label>
                {classStudents.length > 0 ? (
                  <select
                    value={focusedStudent?.id || ''}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm font-bold text-slate-900"
                  >
                    {classStudents.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} • {st.writingHypothesis || 'Mapeado'}
                      </option>
                    ))}
                  </select>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenStudentDiagnostic}
                    className="w-full min-h-[44px] rounded-xl border border-dashed border-emerald-400 bg-white hover:bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-900 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    Mapear 1º aluno da turma
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Duas colunas principais: 1 Jogo Coletivo + 1 Ficha da Trilha */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Cartão 1: Jogo sugerido para a Lousa */}
            <article className="rounded-2xl border border-emerald-200 bg-white p-6 flex flex-col justify-between gap-5 shadow-2xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-900 bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg">
                    <Gamepad2 className="w-4 h-4 text-emerald-700" />
                    Parte 1 • Jogo na Lousa (15 min)
                  </span>
                  <span className="text-xs font-semibold text-slate-600">{effectiveGrade}</span>
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {recommendation.gameInfo.title}
                  </h2>
                  <p className="text-sm text-slate-700 mt-1">
                    {recommendation.gameInfo.subtitle}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-800 leading-relaxed">
                  <strong>Por que escolhemos este jogo hoje:</strong>{' '}
                  {recommendation.gameInfo.focus}.
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenGame(recommendation.gameKey)}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Abrir jogo pronto na lousa
              </button>
            </article>

            {/* Cartão 2: Ficha da Trilha para Impressão */}
            <article className="rounded-2xl border border-emerald-200 bg-white p-6 flex flex-col justify-between gap-5 shadow-2xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                    <BookOpen className="w-4 h-4 text-emerald-700" />
                    Parte 2 • Ficha Impressa (15 min)
                  </span>
                  {recommendation.sheet?.bnccSkillCode && (
                    <span className="text-xs font-bold text-emerald-800">
                      {recommendation.sheet.bnccSkillCode}
                    </span>
                  )}
                </div>

                {recommendation.sheet ? (
                  <>
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        {recommendation.sheet.title}
                      </h2>
                      <p className="text-sm text-slate-700 mt-1">
                        {recommendation.sheet.description}
                      </p>
                    </div>

                    <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-3.5 text-xs text-slate-800 space-y-1">
                      <div>
                        <strong>Eixo BNCC:</strong>{' '}
                        {COMPETENCE_AXES.find((a) => a.id === recommendation.sheet?.axisId)?.name ||
                          weakestAxis.name}{' '}
                        · Nível: {recommendation.sheet.difficulty}
                      </div>
                      <div>
                        <strong>Como aplicar:</strong>{' '}
                        {recommendation.sheet.teacherInstructions}
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-slate-700">
                    Selecione um aluno ou turma para gerar a próxima ficha da trilha.
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={!recommendation.sheet}
                onClick={() => recommendation.sheet && onOpenSheet(recommendation.sheet)}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Printer className="w-4 h-4" />
                Abrir e imprimir ficha A4
              </button>
            </article>
          </div>

          {/* Destaque Pedagógico + Raio-X em Linguagem Simples */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Eixo que precisa de reforço na semana */}
            <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 uppercase tracking-wide">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                Reforço prioritário da semana
              </div>
              <h3 className="text-base font-extrabold text-slate-900">{weakestAxis.name}</h3>
              <p className="text-xs text-slate-800 leading-relaxed">{weakestAxis.description}</p>
            </section>

            {/* Raio-X em linguagem simples */}
            <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Raio-X em Linguagem Simples{' '}
                  {focusedStudent ? `— ${focusedStudent.name}` : `— ${effectiveGrade}`}
                </h3>

                {focusedStudent && (
                  <button
                    type="button"
                    onClick={() => onOpenParentReport(focusedStudent)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                    Resumo p/ WhatsApp / Família
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3">
                  <div className="font-extrabold text-emerald-900 mb-1">O que já faz</div>
                  <p className="text-slate-800 leading-relaxed">{simpleExplanation.whatStudentDoes}</p>
                </div>
                <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3">
                  <div className="font-extrabold text-amber-900 mb-1">O que ainda confunde</div>
                  <p className="text-slate-800 leading-relaxed">{simpleExplanation.whatStillConfuses}</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="font-extrabold text-slate-900 mb-1">Próximo passo</div>
                  <p className="text-slate-800 leading-relaxed">{simpleExplanation.nextStep}</p>
                </div>
              </div>
            </section>
          </div>

          {/* Feedback rápido opcional sem atrapalhar a aula */}
          <QuickFeedbackWidget
            contextType="lesson"
            contextId={`lesson_${effectiveGrade}_${recommendation.gameKey}`}
            contextTitle={`Aula de Hoje (${effectiveGrade}): ${recommendation.gameInfo.title}`}
            onSaveFeedback={onSaveFeedback}
          />
        </div>
      )}
    </div>
  );
};

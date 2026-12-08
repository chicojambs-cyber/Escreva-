import React from 'react';
import { 
  Student, 
  Activity, 
  TrailItem 
} from '../types';
import { 
  INITIAL_ACTIVITIES 
} from '../data/initialData';
import { 
  getGamifiedMotivationalPhrase, 
  getPsychogenesisSubHypothesisById,
  calculateEvolutionInterval 
} from '../data/psychogenesisData';
import { 
  Route, 
  CheckCircle2, 
  Lock, 
  Play, 
  Printer, 
  FileCheck, 
  AlertCircle, 
  RefreshCw, 
  ArrowRight,
  Sparkles,
  HelpCircle,
  Award,
  RotateCcw,
  Trash2,
  Zap,
  Trophy,
  Flame,
  Check,
  Download
} from 'lucide-react';

interface ActivityTrailViewProps {
  student: Student;
  allActivities: Activity[];
  onOpenPrintModal: (activity: Activity) => void;
  onOpenEvaluationModal: (trailItem: TrailItem, activity: Activity) => void;
  onOpenDiagnosticModal: () => void;
  onReplaceActivity: (trailItemId: string) => void;
  onDeleteStudent?: (studentId: string, studentName: string) => void;
  onOpenParentReport?: () => void;
}

export const ActivityTrailView: React.FC<ActivityTrailViewProps> = ({
  student,
  allActivities,
  onOpenPrintModal,
  onOpenEvaluationModal,
  onOpenDiagnosticModal,
  onReplaceActivity,
  onDeleteStudent,
  onOpenParentReport,
}) => {
  const approvedCount = student.trail.filter((t) => t.status === 'aprovada' || (t.status as string) === 'approved').length;
  const totalSteps = student.trail.length;
  const progressPercent = Math.round((approvedCount / (totalSteps || 1)) * 100);
  const earnedXp = approvedCount * 100 + (approvedCount >= totalSteps && totalSteps > 0 ? 300 : 0);

  const currentPsycho = getPsychogenesisSubHypothesisById(student.psychogenesisSubHypothesis || student.writingHypothesis || 's_sem_valor');
  const targetPsycho = getPsychogenesisSubHypothesisById(student.targetWritingHypothesis || 'a_ortografica_plena');
  const interval = calculateEvolutionInterval(currentPsycho.id, targetPsycho.id);

  const activeMotivationalPhrase = getGamifiedMotivationalPhrase(currentPsycho.macroLevel, currentPsycho.subTitle, student.name);

  return (
    <div className="space-y-6">
      
      {/* Gamified Console Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-2 border-indigo-500/50 text-white rounded-none p-5 sm:p-7 shadow-2xl relative overflow-hidden font-mono">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-yellow-400/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-yellow-400 text-slate-950 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-none flex items-center gap-1 shadow-xs">
                <Trophy className="w-3 h-3 text-slate-950" />
                <span>Trilha Gamificada de Evolução</span>
              </span>
              <span className="text-indigo-300 text-xs font-bold">• {student.name} ({student.grade})</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-1.5 uppercase italic tracking-tight flex items-center gap-2">
              <span>{student.writingHypothesis || 'Pré-Silábica'}</span>
              <ArrowRight className="w-5 h-5 text-amber-400" />
              <span className="text-amber-300">{student.targetWritingHypothesis || 'Alfabética'}</span>
            </h1>
            <p className="text-xs text-indigo-200 mt-1 max-w-2xl font-sans">
              Intervalo de <strong className="text-amber-300">{interval.levelsToEvolve} nível(is)</strong> psicogenéticos calculado. Atividades e medalhas geradas para cada degrau de aprendizagem.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {onOpenParentReport && (
              <button
                onClick={onOpenParentReport}
                className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-none border border-emerald-500 flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                title="Baixar histórico completo de atividades e relatório em PDF"
              >
                <Download className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                <span>Baixar Histórico (PDF)</span>
              </button>
            )}

            <button
              onClick={onOpenDiagnosticModal}
              className="flex-1 sm:flex-initial justify-center bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-none border border-indigo-400 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-950 shrink-0" />
              <span>Editar Ponto B / Diagnóstico</span>
            </button>

            {onDeleteStudent && (
              <button
                onClick={() => onDeleteStudent(student.id, student.name)}
                className="bg-rose-950/60 hover:bg-rose-900 text-rose-200 font-bold text-xs uppercase tracking-wider px-3 py-2.5 rounded-none border border-rose-700 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                title="Excluir este aluno"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              </button>
            )}
          </div>
        </div>

        {/* Gamification Stats Dashboard Bar */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-indigo-800/60 font-mono">
          <div className="bg-slate-900/90 border border-indigo-500/40 p-2.5 rounded-none flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-400/20 text-amber-300 border border-amber-400/40 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <span className="text-[10px] text-indigo-300 uppercase block font-bold">XP Acumulado</span>
              <span className="text-sm font-black text-amber-300">{earnedXp} XP</span>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-indigo-500/40 p-2.5 rounded-none flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="text-[10px] text-indigo-300 uppercase block font-bold">Progresso no Intervalo</span>
              <span className="text-sm font-black text-emerald-300">{approvedCount} / {totalSteps} ({progressPercent}%)</span>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-indigo-500/40 p-2.5 rounded-none flex items-center gap-3">
            <div className="w-9 h-9 bg-orange-500/20 text-orange-300 border border-orange-400/40 flex items-center justify-center font-bold">
              <Flame className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <span className="text-[10px] text-indigo-300 uppercase block font-bold">Ofensiva de Treino</span>
              <span className="text-sm font-black text-orange-300">{approvedCount + 2} Dias 🔥</span>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-indigo-500/40 p-2.5 rounded-none flex items-center gap-3">
            <div className="w-9 h-9 bg-purple-500/20 text-purple-300 border border-purple-400/40 flex items-center justify-center font-bold">
              <Award className="w-5 h-5 text-purple-300" />
            </div>
            <div>
              <span className="text-[10px] text-indigo-300 uppercase block font-bold">Medalhas</span>
              <span className="text-sm font-black text-purple-200">{approvedCount} Conquistadas 🏅</span>
            </div>
          </div>
        </div>

        {/* Motivational Banner Box */}
        <div className="mt-4 bg-amber-400/10 border border-amber-400/40 p-3 rounded-none flex items-center gap-3 text-xs text-amber-200 font-sans italic">
          <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
          <p className="leading-snug">
            <strong>Mensagem Motivacional:</strong> "{activeMotivationalPhrase}"
          </p>
        </div>

        {/* Trail Progress Stepper Bar */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between overflow-x-auto gap-2 pb-1 scrollbar-none font-mono">
          {student.trail.map((item, idx) => {
            const isCompleted = item.status === 'aprovada' || (item.status as string) === 'approved';
            const isUnlocked = item.status === 'desbloqueada' || (item.status as string) === 'active';

            return (
              <div key={item.id} className="flex items-center gap-2 shrink-0">
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-none border text-[11px] font-bold uppercase tracking-wider transition-all ${
                    isCompleted
                      ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                      : isUnlocked
                      ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200 ring-1 ring-indigo-400/40'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : isUnlocked ? (
                    <Play className="w-3.5 h-3.5 text-indigo-300 fill-indigo-300 shrink-0" />
                  ) : (
                    <Lock className="w-3 h-3 text-slate-600 shrink-0" />
                  )}

                  <span>
                    {(item as any).levelTitle ? `Nível ${idx + 1}: ${(item as any).levelTitle}` : `Etapa ${item.order}`}
                  </span>
                </div>

                {idx < student.trail.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-slate-700 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Trail Activities List (Light Clean Canvas Cards) */}
      <div className="space-y-4">
        {student.trail.map((item) => {
          // Find matching activity definition from bank or custom created
          const activity =
            allActivities.find((a) => a.id === item.activityId) ||
            INITIAL_ACTIVITIES.find((a) => a.id === item.activityId) ||
            INITIAL_ACTIVITIES[0];

          const isCompleted = item.status === 'aprovada';
          const isUnlocked = item.status === 'desbloqueada';
          const isLocked = item.status === 'bloqueada';
          const isReinforcement = item.isReinforcement || activity.isReinforcement;

          return (
            <div
              key={item.id}
              className={`bg-white border rounded-none p-3.5 sm:p-6 transition-all shadow-xs relative ${
                isCompleted
                  ? 'border-emerald-300'
                  : isUnlocked
                  ? 'border-2 border-indigo-600 shadow-md'
                  : 'border-slate-200 opacity-80 bg-slate-50'
              }`}
            >
              {/* Card Top Row */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pb-3 sm:pb-4 border-b border-slate-100">
                <div className="flex items-start sm:items-center gap-2.5">
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-none flex items-center justify-center font-black text-xs font-mono border shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : isUnlocked
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : 'bg-slate-200 text-slate-600 border-slate-300'
                    }`}
                  >
                    {isReinforcement ? 'R' : item.order}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">{activity.title}</h3>
                      {isReinforcement && (
                        <span className="bg-purple-100 text-purple-800 border border-purple-300 text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-none">
                          Reforço
                        </span>
                      )}
                      {(item as any).levelTitle && (
                        <span className="bg-indigo-100 text-indigo-900 border border-indigo-300 text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-none font-mono">
                          🎯 {(item as any).levelTitle}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                      Dificuldade: <strong className="text-slate-800">{activity.difficulty}</strong> • Gênero: {activity.genre} • <span className="text-amber-600 font-bold">+100 XP</span>
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <div>
                  {isCompleted ? (
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] sm:text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-none flex items-center gap-1 font-mono shadow-2xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      Aprovada (+100 XP)
                    </span>
                  ) : isUnlocked ? (
                    <span className="bg-indigo-100 text-indigo-800 border border-indigo-300 text-[10px] sm:text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-none flex items-center gap-1 animate-pulse font-mono">
                      <Play className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600 shrink-0" />
                      Pronta p/ Aplicação
                    </span>
                  ) : (
                    <span className="bg-slate-100 text-slate-500 border border-slate-300 text-[10px] sm:text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-none flex items-center gap-1 font-mono">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      Aguardando
                    </span>
                  )}
                </div>
              </div>

              {/* Activity Body */}
              <div className="py-3 space-y-3">
                {(item as any).motivationalPhrase && (
                  <div className="bg-purple-50 border-l-4 border-purple-600 p-2.5 text-xs text-purple-900 font-sans italic font-medium flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                    <span><strong>Frase do Nível:</strong> "{(item as any).motivationalPhrase}"</span>
                  </div>
                )}

                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {activity.description}
                </p>

                {/* Student Task Box Preview */}
                <div className="bg-slate-50 border border-slate-200 rounded-none p-3 sm:p-4 space-y-1.5">
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block">
                    Ficha do Aluno (A4 Pronta para Impressão):
                  </span>
                  <p className="text-xs text-slate-800 whitespace-pre-line font-mono bg-white p-2.5 sm:p-3 rounded-none border border-slate-200 max-h-48 overflow-y-auto">
                    {activity.studentTask}
                  </p>
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{activity.criteria?.length || 3} critérios de aprovação</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Trocar Atividade Button */}
                  <button
                    onClick={() => onReplaceActivity(item.id)}
                    className="flex-1 sm:flex-initial justify-center bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-none border border-amber-400 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                    title="Trocar por outra atividade pedagógica do mesmo nível"
                  >
                    <RotateCcw className="w-4 h-4 text-amber-800 shrink-0" />
                    <span>Trocar Atividade</span>
                  </button>

                  {/* Print Button */}
                  <button
                    onClick={() => onOpenPrintModal(activity)}
                    className="flex-1 sm:flex-initial justify-center bg-white hover:bg-emerald-50 text-emerald-800 font-bold text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-none border border-emerald-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                  >
                    <Printer className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Imprimir A4</span>
                  </button>

                  {/* Corrigir Atividade Button */}
                  <button
                    onClick={() => onOpenEvaluationModal(item, activity)}
                    className="w-full sm:w-auto justify-center bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-none flex items-center gap-2 shadow-md cursor-pointer transition-all active:scale-95"
                    title="Abre o questionário pedagógico para corrigir e registrar o progresso do aluno"
                  >
                    <FileCheck className="w-4 h-4 text-slate-950 shrink-0" />
                    <span>{isCompleted ? 'Reavaliar / Corrigir Atividade' : 'Corrigir Atividade'}</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};


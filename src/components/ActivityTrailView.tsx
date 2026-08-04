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
  Trash2
} from 'lucide-react';

interface ActivityTrailViewProps {
  student: Student;
  allActivities: Activity[];
  onOpenPrintModal: (activity: Activity) => void;
  onOpenEvaluationModal: (trailItem: TrailItem, activity: Activity) => void;
  onOpenDiagnosticModal: () => void;
  onReplaceActivity: (trailItemId: string) => void;
  onDeleteStudent?: (studentId: string, studentName: string) => void;
}

export const ActivityTrailView: React.FC<ActivityTrailViewProps> = ({
  student,
  allActivities,
  onOpenPrintModal,
  onOpenEvaluationModal,
  onOpenDiagnosticModal,
  onReplaceActivity,
  onDeleteStudent,
}) => {
  return (
    <div className="space-y-6">
      
      {/* Trail Console Header Banner */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-none p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-none">
                Intervenção Pedagógica
              </span>
              <span className="text-slate-400 text-xs font-mono">• {student.name} ({student.grade})</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-1 uppercase italic tracking-tight">
              Trilha Adaptativa de Intervenção
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Atividades progressivas liberadas pílula a pílula para destravar a escrita de frases e estruturação lógica.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onOpenDiagnosticModal}
              className="flex-1 sm:flex-initial justify-center bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-none border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>Ajustar Mapeamento</span>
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

        {/* Trail Progress Stepper Bar */}
        <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800 flex items-center justify-between overflow-x-auto gap-2 pb-2 scrollbar-none">
          {student.trail.map((item, idx) => {
            const isCompleted = item.status === 'aprovada';
            const isUnlocked = item.status === 'desbloqueada';
            const isLocked = item.status === 'bloqueada';
            const isReinforcement = item.isReinforcement;

            return (
              <div key={item.id} className="flex items-center gap-2 shrink-0">
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-none border text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all font-mono ${
                    isCompleted
                      ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                      : isUnlocked
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 ring-1 ring-indigo-500/30'
                      : isReinforcement
                      ? 'bg-purple-950/80 border-purple-500 text-purple-300'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
                  ) : isUnlocked ? (
                    <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-400 fill-indigo-400 shrink-0" />
                  ) : (
                    <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-600 shrink-0" />
                  )}

                  <span>
                    {isReinforcement ? 'Reforço' : `Etapa ${item.order}`}
                  </span>
                </div>

                {idx < student.trail.length - 1 && (
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-700 shrink-0" />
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
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                      Dificuldade: <strong className="text-slate-800">{activity.difficulty}</strong> • Gênero: {activity.genre}
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <div>
                  {isCompleted ? (
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] sm:text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-none flex items-center gap-1 font-mono">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      Aprovada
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
                  {/* Replace Activity Button */}
                  {(!isCompleted || isUnlocked) && (
                    <button
                      onClick={() => onReplaceActivity(item.id)}
                      className="flex-1 sm:flex-initial justify-center bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-none flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Substitui esta atividade por outra do banco pedagógico"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>Substituir</span>
                    </button>
                  )}

                  {/* Print Button */}
                  <button
                    onClick={() => onOpenPrintModal(activity)}
                    className="flex-1 sm:flex-initial justify-center bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-none border border-emerald-300 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Imprimir A4</span>
                  </button>

                  {/* Evaluate Button */}
                  {isUnlocked && (
                    <button
                      onClick={() => onOpenEvaluationModal(item, activity)}
                      className="w-full sm:w-auto justify-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 rounded-none flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <FileCheck className="w-4 h-4 shrink-0" />
                      <span>Avaliar no Questionário</span>
                    </button>
                  )}

                  {isCompleted && (
                    <button
                      onClick={() => onOpenEvaluationModal(item, activity)}
                      className="flex-1 sm:flex-initial justify-center bg-slate-100 hover:bg-slate-200 text-emerald-800 text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-none border border-slate-300 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Ver Avaliação</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};


import React from 'react';
import { 
  Student, 
  CompetenceAxis 
} from '../types';
import { 
  COMPETENCE_AXES 
} from '../data/initialData';
import { 
  User, 
  Route, 
  TrendingUp, 
  Award, 
  Calendar, 
  FileText, 
  Printer, 
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Trash2,
  Download
} from 'lucide-react';

interface StudentProfileDashboardProps {
  student: Student;
  onOpenDiagnosticModal: () => void;
  onGoToTrail: () => void;
  onOpenParentReport: () => void;
  onDeleteStudent?: (studentId: string, studentName: string) => void;
}

export const StudentProfileDashboard: React.FC<StudentProfileDashboardProps> = ({
  student,
  onOpenDiagnosticModal,
  onGoToTrail,
  onOpenParentReport,
  onDeleteStudent,
}) => {
  const completedCount = student.trail.filter((t) => t.status === 'aprovada').length;
  const totalCount = student.trail.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      
      {/* Student Profile Console Card Header */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-none p-4 sm:p-6 shadow-xl relative overflow-hidden">
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
          
          {/* Avatar & Geometric Profile Info */}
          <div className="flex items-center gap-3 sm:gap-4">
            <img
              src={student.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
              alt={student.name}
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-none object-cover border-2 border-indigo-500 shadow-md shrink-0"
            />
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-black text-white uppercase italic tracking-tight">{student.name}</h1>
                <span className="bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 text-[9px] sm:text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-none">
                  {student.grade}
                </span>
                <span className="bg-slate-800 text-slate-300 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none border border-slate-700">
                  {student.diagnosticType || 'Diagnóstico Mapeado'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-1.5 font-mono">
                <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Mapeado em {student.diagnosticDate || '2026-07-20'}</span>
                {student.notes && (
                  <>
                    <span className="hidden sm:inline">•</span>
                    <span className="text-slate-300 italic truncate max-w-xs">{student.notes}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Quick Stats & Geometric Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onGoToTrail}
              className="flex-1 sm:flex-initial justify-center bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-none border border-indigo-400 flex items-center gap-1.5 shadow-lg active:translate-y-0.5 transition-all cursor-pointer"
            >
              <Route className="w-4 h-4 text-slate-950 shrink-0" />
              <span>Ver Trilha ({completedCount}/{totalCount})</span>
              <ArrowRight className="w-4 h-4 text-slate-950 shrink-0" />
            </button>

            <button
              onClick={onOpenParentReport}
              className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-none border border-emerald-500 flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
              title="Baixar histórico completo de atividades e relatório em PDF"
            >
              <Download className="w-4 h-4 text-slate-950 shrink-0" />
              <span>Baixar Histórico (PDF)</span>
            </button>

            <button
              onClick={onOpenParentReport}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider px-3 py-2.5 rounded-none border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="hidden sm:inline">Relatório Pais</span>
            </button>

            <button
              onClick={onOpenDiagnosticModal}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold p-2.5 rounded-none border border-slate-700 transition-all cursor-pointer"
              title="Reavaliar ou alterar nível"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {onDeleteStudent && (
              <button
                onClick={() => onDeleteStudent(student.id, student.name)}
                className="bg-rose-950/60 hover:bg-rose-900 text-rose-200 font-bold text-xs uppercase tracking-wider px-3 py-2.5 rounded-none border border-rose-700 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                title="Excluir este aluno"
              >
                <Trash2 className="w-4 h-4 text-rose-400" />
              </button>
            )}
          </div>

        </div>

        {/* Global Trail Progress Bar */}
        <div className="mt-6 pt-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-none flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Posição na Trilha</p>
              <p className="text-sm font-bold text-white mt-0.5 font-mono">Atividade {student.currentStepIndex + 1} de {totalCount}</p>
            </div>
            <div className="w-10 h-10 rounded-none bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-black text-sm font-mono">
              {progressPct}%
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-none flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Bloqueio Principal</p>
              <p className="text-sm font-bold text-amber-300 mt-0.5">
                Sintaxe Nível {student.axisLevels?.sintaxe?.current ?? 1} (Palavras Soltas)
              </p>
            </div>
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          </div>

          <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-none flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Evolução Estimada</p>
              <p className="text-sm font-bold text-emerald-400 mt-0.5">Destrava em 4 a 6 semanas</p>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-400 shrink-0" />
          </div>
        </div>

      </div>

      {/* Visual Profile of the 7 Competence Axes (Clean Light Panel) */}
      <div className="bg-white border border-slate-200 rounded-none p-6 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block">Análise BNCC</span>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Perfil Pedagógico nos 7 Eixos da BNCC
            </h2>
            <p className="text-xs text-slate-500">
              Mapeamento do nível atual (Ponto A) versus a meta adaptativa (Ponto B)
            </p>
          </div>

          <button
            onClick={onOpenDiagnosticModal}
            className="text-xs text-indigo-600 hover:underline flex items-center gap-1 font-bold uppercase tracking-wider"
          >
            Ajustar Mapeamento
          </button>
        </div>

        {/* Axis Cards List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {COMPETENCE_AXES.map((axis) => {
            const currentLvl = student.axisLevels[axis.id]?.current || 1;
            const targetLvl = student.axisLevels[axis.id]?.target || 2;
            const currentTitle = axis.levels.find((l) => l.level === currentLvl)?.title || 'Nível 1';
            const targetTitle = axis.levels.find((l) => l.level === targetLvl)?.title || 'Nível 2';
            const isBlocked = currentLvl === 1;

            return (
              <div
                key={axis.id}
                className="bg-slate-50 border border-slate-200 p-4 rounded-none space-y-3 hover:border-slate-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-none bg-indigo-600"></div>
                    <span className="font-bold text-sm text-slate-900">{axis.name}</span>
                  </div>

                  {isBlocked ? (
                    <span className="bg-rose-100 text-rose-700 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-none border border-rose-300">
                      Bloqueado (Nível 1)
                    </span>
                  ) : currentLvl >= targetLvl ? (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-none border border-emerald-300 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Meta Alcançada
                    </span>
                  ) : (
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-none border border-amber-300">
                      Em Evolução
                    </span>
                  )}
                </div>

                {/* Progress Bar Visual (1 to 5) */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-600 font-mono">
                    <span>Nível Atual: {currentLvl}/5 ({currentTitle})</span>
                    <span>Meta: {targetLvl}/5 ({targetTitle})</span>
                  </div>

                  <div className="h-2 w-full bg-slate-200 rounded-none overflow-hidden flex relative">
                    {/* Current Level Fill */}
                    <div
                      className="h-full bg-indigo-600 transition-all duration-500"
                      style={{ width: `${(currentLvl / 5) * 100}%` }}
                    ></div>
                    {/* Target Level Gap Indicator */}
                    {targetLvl > currentLvl && (
                      <div
                        className="h-full bg-indigo-300 border-l border-indigo-500 animate-pulse"
                        style={{
                          width: `${((targetLvl - currentLvl) / 5) * 100}%`,
                        }}
                      ></div>
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {axis.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};


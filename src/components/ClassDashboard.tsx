import React, { useState } from 'react';
import { 
  Student, 
  ClassRoom 
} from '../types';
import { 
  Users, 
  Route, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Plus, 
  ChevronRight, 
  Award,
  Sparkles,
  BarChart3,
  UserCheck,
  Trash2,
  UserPlus
} from 'lucide-react';

interface ClassDashboardProps {
  currentClass: ClassRoom;
  students: Student[];
  onSelectStudent: (studentId: string) => void;
  onOpenNewStudentModal: () => void;
  onOpenTrailForStudent: (studentId: string) => void;
  onDeleteStudent?: (studentId: string, studentName: string) => void;
}

export const ClassDashboard: React.FC<ClassDashboardProps> = ({
  currentClass,
  students,
  onSelectStudent,
  onOpenNewStudentModal,
  onOpenTrailForStudent,
  onDeleteStudent,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const classStudents = students.filter((s) => s.classId === currentClass.id);
  const filteredStudents = classStudents.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Students needing immediate attention (syntax level 1 or pending reinforcement)
  const attentionStudents = classStudents.filter(
    (s) => (s.axisLevels?.sintaxe?.current ?? 1) === 1 || (s.axisLevels?.letramento?.current ?? 1) <= 2
  );

  return (
    <div className="space-y-6">
      
      {/* Class Console Header Banner */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-none p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-indigo-600/20 text-indigo-300 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-none border border-indigo-500/40">
                {currentClass.schoolName}
              </span>
              <span className="text-slate-400 text-xs font-mono">• Ano Letivo {currentClass.year}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-1 uppercase italic tracking-tight">
              Visão Geral da Turma: {currentClass.name}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Console executivo de diagnóstico contínuo e liberação de pílulas adaptativas de escrita.
            </p>
          </div>

          <button
            onClick={onOpenNewStudentModal}
            className="w-full sm:w-auto justify-center bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-none border border-indigo-400 flex items-center gap-2 shadow-lg active:translate-y-0.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>Adicionar Novo Aluno</span>
          </button>
        </div>

        {/* Quick Geometric Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mt-4 sm:mt-6 pt-4 border-t border-slate-800">
          <div className="bg-slate-950 p-2.5 sm:p-4 rounded-none border border-slate-800 flex flex-col justify-between">
            <span className="text-[9px] sm:text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1">
              <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-indigo-400" />
              Total Alunos
            </span>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl sm:text-3xl font-light text-white font-mono">{classStudents.length}</span>
              <span className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase">Ativos</span>
            </div>
          </div>

          <div className="bg-slate-950 p-2.5 sm:p-4 rounded-none border border-slate-800 flex flex-col justify-between">
            <span className="text-[9px] sm:text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
              Atenção
            </span>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl sm:text-3xl font-light text-amber-300 font-mono">{attentionStudents.length}</span>
              <span className="text-[9px] sm:text-[10px] text-amber-400/80 font-bold uppercase">Bloqueados</span>
            </div>
          </div>

          <div className="bg-slate-950 p-2.5 sm:p-4 rounded-none border border-slate-800 flex flex-col justify-between">
            <span className="text-[9px] sm:text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1">
              <Route className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
              Trilhas
            </span>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl sm:text-3xl font-light text-emerald-400 font-mono">{classStudents.length}</span>
              <span className="text-[9px] sm:text-[10px] text-emerald-500 font-bold uppercase">Online</span>
            </div>
          </div>

          <div className="bg-slate-950 p-2.5 sm:p-4 rounded-none border border-slate-800 flex flex-col justify-between">
            <span className="text-[9px] sm:text-[10px] font-black text-purple-400 uppercase tracking-widest flex items-center gap-1">
              <Award className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-400" />
              Aprovadas
            </span>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl sm:text-3xl font-light text-purple-300 font-mono">
                {classStudents.reduce(
                  (acc, s) => acc + s.trail.filter((t) => t.status === 'aprovada').length,
                  0
                )}
              </span>
              <span className="text-[9px] sm:text-[10px] text-purple-400 font-bold uppercase">Fichas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Attention Alert Banner if any */}
      {attentionStudents.length > 0 && (
        <div className="bg-amber-500/10 border-l-4 border-amber-500 p-3 sm:p-4 rounded-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 bg-amber-50">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-none bg-amber-500 text-slate-950 font-bold flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-amber-950">
                {attentionStudents.length} {attentionStudents.length === 1 ? 'aluno requer' : 'alunos requerem'} atenção pedagógica prioritária
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                Alunos com bloqueio sintático severo ou atraso em letramento (ex: {attentionStudents.map((s) => s.name).join(', ')}).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Student List Section (Light Clean Canvas Card) */}
      <div className="bg-white border border-slate-200 rounded-none p-3.5 sm:p-6 shadow-sm space-y-4">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block">Matriz de Aprendizagem</span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-600" />
              Alunos Mapeados na Turma
            </h2>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="BUSCAR ALUNO..."
              className="w-full bg-slate-50 border border-slate-200 rounded-none pl-9 pr-3 py-1.5 text-xs text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Student Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-2">
          {filteredStudents.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-500 bg-slate-50 border border-dashed border-slate-300 p-6 space-y-3">
              <UserPlus className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700">Nenhum aluno cadastrado na turma.</p>
              <p className="text-xs text-slate-500">Mapeie ou adicione um aluno para visualizar a matriz de aprendizagem.</p>
              <button
                onClick={onOpenNewStudentModal}
                className="bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-none border border-indigo-400 inline-flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4 text-slate-950" />
                <span>Adicionar Novo Aluno</span>
              </button>
            </div>
          ) : (
            filteredStudents.map((student) => {
            const completedCount = student.trail?.filter((t) => t.status === 'aprovada').length || 0;
            const totalCount = student.trail?.length || 0;
            const sintaxeLvl = student.axisLevels?.sintaxe?.current ?? 1;
            const letramentoLvl = student.axisLevels?.letramento?.current ?? 1;

            return (
              <div
                key={student.id}
                className="bg-white border border-slate-200 hover:border-indigo-400 p-3.5 sm:p-5 space-y-3 sm:space-y-4 transition-all shadow-xs rounded-none"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={student.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                      alt={student.name}
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-none object-cover border border-slate-300 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">{student.name}</h3>
                      <p className="text-[11px] sm:text-xs text-slate-500 truncate">{student.grade} • {student.diagnosticType}</p>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] sm:text-[10px] font-black uppercase tracking-wider rounded-none border border-indigo-200 font-mono shrink-0">
                    {completedCount}/{totalCount} Concluídas
                  </span>
                </div>

                {/* Psychogenesis Writing Hypothesis Badge */}
                {student.writingHypothesis && (
                  <div className="bg-purple-950/20 border border-purple-500/30 p-2 sm:p-2.5 rounded-none text-xs font-mono">
                    <div className="text-[9px] font-black uppercase tracking-wider text-purple-700 flex items-center justify-between">
                      <span>Psicogênese (Ferreiro)</span>
                      {student.targetWritingHypothesis && (
                        <span className="text-emerald-700 font-bold">➔ Meta: {student.targetWritingHypothesis}</span>
                      )}
                    </div>
                    <div className="font-extrabold text-purple-900 text-xs mt-0.5">
                      Ponto A: {student.writingHypothesis}
                    </div>
                  </div>
                )}

                {/* Progress Mini Grid (BNCC) */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="bg-slate-50 p-2 sm:p-2.5 rounded-none border border-slate-200">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 block truncate">BNCC Sintaxe</span>
                    <span className="font-bold text-slate-800 text-xs">
                      Nível {sintaxeLvl}/5 {sintaxeLvl === 1 ? '(Bloq.)' : ''}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2 sm:p-2.5 rounded-none border border-slate-200">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 block truncate">BNCC Letramento</span>
                    <span className="font-bold text-slate-800 text-xs">
                      Nível {letramentoLvl}/5
                    </span>
                  </div>
                </div>

                {/* Notes Snippet */}
                {student.notes && (
                  <p className="text-xs text-slate-600 italic bg-slate-50 p-2 sm:p-2.5 rounded-none border border-slate-200 truncate">
                    "{student.notes}"
                  </p>
                )}

                {/* Actions */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      onSelectStudent(student.id);
                      onOpenTrailForStudent(student.id);
                    }}
                    className="flex-1 min-w-[130px] bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black text-xs uppercase tracking-wider py-2 rounded-none flex items-center justify-center gap-1 border border-indigo-400 transition-all cursor-pointer shadow-xs"
                  >
                    <Route className="w-3.5 h-3.5 shrink-0 text-slate-950" />
                    <span>Trilha Ativa</span>
                  </button>

                  <button
                    onClick={() => onSelectStudent(student.id)}
                    className="bg-white hover:bg-emerald-50 text-emerald-700 font-bold text-xs uppercase tracking-wider px-3 py-2 rounded-none border border-emerald-300 transition-all cursor-pointer"
                  >
                    Perfil
                  </button>

                  {onDeleteStudent && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteStudent(student.id, student.name);
                      }}
                      className="bg-white hover:bg-rose-50 text-rose-700 font-bold text-xs uppercase tracking-wider px-2.5 py-2 rounded-none border border-rose-300 transition-all cursor-pointer flex items-center gap-1"
                      title="Excluir aluno"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    </button>
                  )}
                </div>
              </div>
            );
          }))}
        </div>

      </div>

    </div>
  );
};


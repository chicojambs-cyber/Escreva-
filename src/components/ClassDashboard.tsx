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
  Trash2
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
    (s) => s.axisLevels.sintaxe.current === 1 || s.axisLevels.letramento.current <= 2
  );

  return (
    <div className="space-y-6">
      
      {/* Class Console Header Banner */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-none p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-indigo-600/20 text-indigo-300 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-none border border-indigo-500/40">
                {currentClass.schoolName}
              </span>
              <span className="text-slate-400 text-xs font-mono">• Ano Letivo {currentClass.year}</span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1 uppercase italic tracking-tight">
              Visão Geral da Turma: {currentClass.name}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Console executivo de diagnóstico contínuo e liberação de pílulas adaptativas de escrita.
            </p>
          </div>

          <button
            onClick={onOpenNewStudentModal}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-none border border-indigo-400/40 flex items-center gap-2 shadow-lg shadow-indigo-600/20 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-indigo-200" />
            <span>Adicionar Novo Aluno</span>
          </button>
        </div>

        {/* Quick Geometric Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-4 border-t border-slate-800">
          <div className="bg-slate-950 p-4 rounded-none border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              Total Alunos
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-light text-white font-mono">{classStudents.length}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Ativos</span>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-none border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              Atenção
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-light text-amber-300 font-mono">{attentionStudents.length}</span>
              <span className="text-[10px] text-amber-400/80 font-bold uppercase">Bloqueados</span>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-none border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
              <Route className="w-3.5 h-3.5 text-emerald-400" />
              Trilhas
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-light text-emerald-400 font-mono">{classStudents.length}</span>
              <span className="text-[10px] text-emerald-500 font-bold uppercase">Online</span>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-none border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-purple-400" />
              Aprovadas
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-light text-purple-300 font-mono">
                {classStudents.reduce(
                  (acc, s) => acc + s.trail.filter((t) => t.status === 'aprovada').length,
                  0
                )}
              </span>
              <span className="text-[10px] text-purple-400 font-bold uppercase">Fichas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Attention Alert Banner if any */}
      {attentionStudents.length > 0 && (
        <div className="bg-amber-500/10 border-l-4 border-amber-500 p-4 rounded-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 bg-amber-50">
          <div className="flex items-center gap-3">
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
      <div className="bg-white border border-slate-200 rounded-none p-6 shadow-sm space-y-4">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block">Matriz de Aprendizagem</span>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {filteredStudents.map((student) => {
            const completedCount = student.trail.filter((t) => t.status === 'aprovada').length;
            const totalCount = student.trail.length;
            const sintaxeLvl = student.axisLevels.sintaxe.current;
            const letramentoLvl = student.axisLevels.letramento.current;

            return (
              <div
                key={student.id}
                className="bg-white border border-slate-200 hover:border-indigo-400 p-5 space-y-4 transition-all shadow-xs rounded-none"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={student.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                      alt={student.name}
                      className="w-12 h-12 rounded-none object-cover border border-slate-300"
                    />
                    <div>
                      <h3 className="font-bold text-base text-slate-900">{student.name}</h3>
                      <p className="text-xs text-slate-500">{student.grade} • Mapeado por {student.diagnosticType}</p>
                    </div>
                  </div>

                  <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-wider rounded-none border border-indigo-200 font-mono">
                    {completedCount}/{totalCount} Concluídas
                  </span>
                </div>

                {/* Progress Mini Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 p-2.5 rounded-none border border-slate-200">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Sintaxe &amp; Frase</span>
                    <span className="font-bold text-slate-800">
                      Nível {sintaxeLvl}/5 {sintaxeLvl === 1 ? '(Bloqueada)' : ''}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-none border border-slate-200">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Letramento</span>
                    <span className="font-bold text-slate-800">
                      Nível {letramentoLvl}/5
                    </span>
                  </div>
                </div>

                {/* Notes Snippet */}
                {student.notes && (
                  <p className="text-xs text-slate-600 italic bg-slate-50 p-2.5 rounded-none border border-slate-200 truncate">
                    "{student.notes}"
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      onSelectStudent(student.id);
                      onOpenTrailForStudent(student.id);
                    }}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider py-2.5 rounded-none flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <Route className="w-3.5 h-3.5" />
                    <span>Abrir Trilha Ativa</span>
                  </button>

                  <button
                    onClick={() => onSelectStudent(student.id)}
                    className="bg-white hover:bg-emerald-50 text-emerald-700 font-bold text-xs uppercase tracking-wider px-3 py-2.5 rounded-none border border-emerald-300 transition-all cursor-pointer"
                  >
                    Ver Perfil
                  </button>

                  {onDeleteStudent && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteStudent(student.id, student.name);
                      }}
                      className="bg-white hover:bg-rose-50 text-rose-700 font-bold text-xs uppercase tracking-wider px-3 py-2.5 rounded-none border border-rose-300 transition-all cursor-pointer flex items-center gap-1"
                      title="Excluir aluno"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                      <span className="hidden sm:inline">Excluir</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};


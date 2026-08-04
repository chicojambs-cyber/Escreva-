import React from 'react';
import { 
  BookOpen, 
  Users, 
  Route, 
  Library, 
  Sparkles, 
  Award, 
  PlusCircle, 
  Play, 
  ChevronRight,
  GraduationCap,
  PenTool,
  Trash2,
  Palette
} from 'lucide-react';
import { ClassRoom, Student } from '../types';

interface NavbarProps {
  activeTab: 'turmas' | 'trilha' | 'alfabetizacao' | 'banco' | 'simulacao' | 'ia' | 'temas' | 'precos';
  setActiveTab: (tab: 'turmas' | 'trilha' | 'alfabetizacao' | 'banco' | 'simulacao' | 'ia' | 'temas' | 'precos') => void;
  classes: ClassRoom[];
  selectedClassId: string;
  setSelectedClassId: (id: string) => void;
  students: Student[];
  selectedStudentId: string;
  setSelectedStudentId: (id: string) => void;
  onOpenNewStudentModal: () => void;
  onOpenTutorial: () => void;
  onDeleteStudent?: (studentId: string, studentName: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  classes,
  selectedClassId,
  setSelectedClassId,
  students,
  selectedStudentId,
  setSelectedStudentId,
  onOpenNewStudentModal,
  onOpenTutorial,
  onDeleteStudent,
}) => {
  const selectedStudent = students.find((s) => s.id === selectedStudentId);
  const selectedClass = classes.find((c) => c.id === selectedClassId);
  const classStudents = students.filter((s) => s.classId === selectedClassId);

  return (
    <header className="bg-white text-slate-900 border-b-2 border-slate-300 sticky top-0 z-40 shadow-sm">
      {/* Top Console Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Geometric Branding */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('turmas')}>
            <div className="w-8 h-8 bg-indigo-600 rounded-none flex items-center justify-center text-white font-black text-xs shrink-0 border border-indigo-700 shadow-xs">
              <span className="font-black text-xs tracking-tighter">E+</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tight uppercase italic text-slate-900">
                  Escreva+
                </span>
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-none border border-indigo-300">
                  Intervenção Textual
                </span>
              </div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500 hidden sm:block">
                Diagnóstico &amp; Trilha Adaptativa de Escrita (1º ao 5º ano)
              </p>
            </div>
          </div>

          {/* Navigation Items (Geometric Light Console Style) */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('turmas')}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all rounded-none cursor-pointer ${
                activeTab === 'turmas'
                  ? 'bg-indigo-600 text-slate-950 font-black shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-indigo-600'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Turma &amp; Alunos</span>
            </button>

            <button
              onClick={() => setActiveTab('trilha')}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all rounded-none cursor-pointer ${
                activeTab === 'trilha'
                  ? 'bg-indigo-600 text-slate-950 font-black shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-indigo-600'
              }`}
            >
              <Route className="w-3.5 h-3.5" />
              <span>Trilha do Aluno</span>
              {selectedStudent && (
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono px-1.5 py-0.5 border border-emerald-300 font-bold">
                  {selectedStudent.name.split(' ')[0]}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('alfabetizacao')}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all rounded-none cursor-pointer ${
                activeTab === 'alfabetizacao'
                  ? 'bg-purple-600 text-white font-black shadow-xs'
                  : 'text-purple-800 hover:bg-purple-50 border border-purple-200'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-yellow-300" />
              <span>Alfabetização (BNCC)</span>
            </button>

            <button
              onClick={() => setActiveTab('banco')}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all rounded-none cursor-pointer ${
                activeTab === 'banco'
                  ? 'bg-indigo-600 text-slate-950 font-black shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-indigo-600'
              }`}
            >
              <Library className="w-3.5 h-3.5" />
              <span>Banco (50+)</span>
            </button>

            <button
              onClick={() => setActiveTab('simulacao')}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all rounded-none cursor-pointer ${
                activeTab === 'simulacao'
                  ? 'bg-amber-500 text-slate-950 font-extrabold shadow-xs'
                  : 'text-amber-800 hover:bg-amber-50 border border-amber-200'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Caso Pedro (Demo)</span>
            </button>

            <button
              onClick={() => setActiveTab('temas')}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all rounded-none cursor-pointer ${
                activeTab === 'temas'
                  ? 'bg-emerald-600 text-slate-950 font-black shadow-xs'
                  : 'text-emerald-800 hover:bg-emerald-50 border border-emerald-200'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Temas de Redação</span>
            </button>

            <button
              onClick={() => setActiveTab('ia')}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all rounded-none cursor-pointer ${
                activeTab === 'ia'
                  ? 'bg-purple-600 text-slate-950 font-black shadow-xs'
                  : 'text-purple-800 hover:bg-purple-50 border border-purple-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gerador IA</span>
            </button>
          </nav>

          {/* Action Buttons: Tutorial + New Student */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenTutorial}
              className="bg-slate-100 hover:bg-slate-200 text-indigo-900 border border-indigo-300 font-bold text-xs uppercase tracking-wider px-3 py-2 rounded-none flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Tutorial / Guia</span>
            </button>

            <button
              onClick={onOpenNewStudentModal}
              className="bg-indigo-600 hover:bg-indigo-700 text-slate-950 font-black text-xs uppercase tracking-wider px-3 py-2 rounded-none border border-indigo-700 flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-slate-950" />
              <span className="hidden sm:inline">Novo Aluno</span>
              <span className="sm:hidden">+ Aluno</span>
            </button>
          </div>
        </div>
      </div>

      {/* Secondary Bar: Class & Student Context Switcher */}
      <div className="bg-slate-50 border-t border-slate-200 py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-800 font-mono">
          
          <div className="flex items-center gap-3 flex-wrap">
            {/* Class Selector */}
            <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-none border border-slate-300">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-500">Turma:</span>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="bg-transparent text-slate-900 font-bold focus:outline-none cursor-pointer text-xs"
              >
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id} className="bg-white text-slate-900">
                    {cls.name} ({cls.schoolName})
                  </option>
                ))}
              </select>
            </div>

            <ChevronRight className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />

            {/* Student Selector */}
            <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-none border border-slate-300">
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-500">Foco:</span>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="bg-transparent text-slate-900 font-bold focus:outline-none cursor-pointer text-xs"
              >
                {classStudents.map((st) => (
                  <option key={st.id} value={st.id} className="bg-white text-slate-900">
                    {st.name} ({st.grade})
                  </option>
                ))}
              </select>
              {selectedStudent && onDeleteStudent && (
                <button
                  type="button"
                  onClick={() => onDeleteStudent(selectedStudent.id, selectedStudent.name)}
                  className="ml-1 p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-200 transition cursor-pointer flex items-center justify-center"
                  title={`Excluir aluno ${selectedStudent.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Context Indicator */}
          {selectedStudent && (
            <div className="flex items-center gap-2 bg-indigo-50 text-indigo-900 px-3 py-1 rounded-none border border-indigo-200">
              <div className="w-2 h-2 bg-indigo-600"></div>
              <span className="text-[11px]">
                <strong>{selectedStudent.name}</strong> • Sintaxe: Nível {selectedStudent.axisLevels.sintaxe.current} ➔ Meta: Nível {selectedStudent.axisLevels.sintaxe.target}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Nav Tabs */}
      <div className="md:hidden flex items-center justify-around bg-slate-100 border-t border-slate-300 py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider">
        <button
          onClick={() => setActiveTab('turmas')}
          className={`flex flex-col items-center py-1 px-2 ${activeTab === 'turmas' ? 'text-indigo-700 font-extrabold border-b-2 border-indigo-600' : 'text-slate-600'}`}
        >
          <Users className="w-4 h-4" />
          <span>Turma</span>
        </button>
        <button
          onClick={() => setActiveTab('trilha')}
          className={`flex flex-col items-center py-1 px-2 ${activeTab === 'trilha' ? 'text-indigo-700 font-extrabold border-b-2 border-indigo-600' : 'text-slate-600'}`}
        >
          <Route className="w-4 h-4" />
          <span>Trilha</span>
        </button>
        <button
          onClick={() => setActiveTab('alfabetizacao')}
          className={`flex flex-col items-center py-1 px-2 ${activeTab === 'alfabetizacao' ? 'text-purple-700 font-extrabold border-b-2 border-purple-600' : 'text-slate-600'}`}
        >
          <Palette className="w-4 h-4 text-purple-600" />
          <span>Alfabetização</span>
        </button>
        <button
          onClick={() => setActiveTab('banco')}
          className={`flex flex-col items-center py-1 px-2 ${activeTab === 'banco' ? 'text-indigo-700 font-extrabold border-b-2 border-indigo-600' : 'text-slate-600'}`}
        >
          <Library className="w-4 h-4" />
          <span>Banco</span>
        </button>
        <button
          onClick={() => setActiveTab('simulacao')}
          className={`flex flex-col items-center py-1 px-2 ${activeTab === 'simulacao' ? 'text-amber-800 font-extrabold border-b-2 border-amber-600' : 'text-amber-700'}`}
        >
          <Play className="w-4 h-4" />
          <span>Demo</span>
        </button>
        <button
          onClick={() => setActiveTab('temas')}
          className={`flex flex-col items-center py-1 px-2 ${activeTab === 'temas' ? 'text-emerald-700 font-extrabold border-b-2 border-emerald-600' : 'text-emerald-700'}`}
        >
          <PenTool className="w-4 h-4" />
          <span>Redação</span>
        </button>
        <button
          onClick={() => setActiveTab('ia')}
          className={`flex flex-col items-center py-1 px-2 ${activeTab === 'ia' ? 'text-purple-800 font-extrabold border-b-2 border-purple-600' : 'text-purple-700'}`}
        >
          <Sparkles className="w-4 h-4" />
          <span>IA</span>
        </button>
      </div>
    </header>
  );
};


import React, { useState } from 'react';
import { Activity, CompetenceAxisId, GradeLevel, Student, ActivityDifficulty } from '../types';
import { COMPETENCE_AXES, INITIAL_ACTIVITIES } from '../data/initialData';
import { Library, Search, Filter, Printer, Plus, Sparkles, CheckCircle2, UserPlus, RefreshCw, Sliders, Hash, ChevronDown, ChevronUp, Target, Table } from 'lucide-react';
import { generateInfiniteInterventionActivity, generateSimilarActivity, generatePsychogenesisInterventionActivity } from '../utils/proceduralGenerators';
import { PSYCHOGENESIS_SUB_HYPOTHESES, getPsychogenesisSubHypothesisById } from '../data/psychogenesisData';

interface ActivityBankViewProps {
  allActivities: Activity[];
  students: Student[];
  onOpenPrintModal: (activity: Activity) => void;
  onAssignToStudent: (activity: Activity, studentId: string) => void;
}

export const ActivityBankView: React.FC<ActivityBankViewProps> = ({
  allActivities,
  students,
  onOpenPrintModal,
  onAssignToStudent,
}) => {
  const [selectedAxis, setSelectedAxis] = useState<CompetenceAxisId | 'todos'>('todos');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('todos');
  const [selectedGrade, setSelectedGrade] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [assigningActivity, setAssigningActivity] = useState<Activity | null>(null);

  // New Activity Creation Parameters
  const [genMode, setGenMode] = useState<'bncc' | 'psychogenesis'>('psychogenesis');
  const [genPsychogenesisId, setGenPsychogenesisId] = useState<string>('s_sem_valor');
  const [genAxis, setGenAxis] = useState<CompetenceAxisId>('sintaxe');
  const [genDifficulty, setGenDifficulty] = useState<ActivityDifficulty>('Intermediário');
  const [genExerciseCount, setGenExerciseCount] = useState<number>(5);
  const [genGrade, setGenGrade] = useState<GradeLevel>('1º ano');
  const [showGenPanel, setShowGenPanel] = useState<boolean>(true);
  
  // Local list allowing procedural infinite generation and replacement
  const [customList, setCustomList] = useState<Activity[]>([]);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  const baseActivities = allActivities.length > 0 ? allActivities : INITIAL_ACTIVITIES;
  const activitiesToDisplay = [...customList, ...baseActivities];

  const handleGenerateInfiniteNew = () => {
    let newAct: Activity;
    if (genMode === 'psychogenesis') {
      newAct = generatePsychogenesisInterventionActivity(genPsychogenesisId, genGrade, genExerciseCount);
    } else {
      newAct = generateInfiniteInterventionActivity(genAxis, genDifficulty, genGrade, genExerciseCount);
    }
    setCustomList((prev) => [newAct, ...prev]);
    setNotificationMsg(`✨ Nova ficha "${newAct.title}" gerada com sucesso (${genExerciseCount} exercícios)!`);
    setTimeout(() => setNotificationMsg(null), 4000);
  };

  const handleGenerateAndPrint = () => {
    let newAct: Activity;
    if (genMode === 'psychogenesis') {
      newAct = generatePsychogenesisInterventionActivity(genPsychogenesisId, genGrade, genExerciseCount);
    } else {
      newAct = generateInfiniteInterventionActivity(genAxis, genDifficulty, genGrade, genExerciseCount);
    }
    setCustomList((prev) => [newAct, ...prev]);
    onOpenPrintModal(newAct);
  };

  const handleSwapActivity = (act: Activity) => {
    const similar = generateSimilarActivity(act);
    setCustomList((prev) => [similar, ...prev.filter((item) => item.id !== act.id)]);
    setNotificationMsg(`🔄 Atividade trocada por nova proposta de ${act.axisId.toUpperCase()}!`);
    setTimeout(() => setNotificationMsg(null), 4000);
  };

  const filtered = activitiesToDisplay.filter((act) => {
    if (selectedAxis !== 'todos' && act.axisId !== selectedAxis) return false;
    if (selectedDifficulty !== 'todos' && act.difficulty !== selectedDifficulty) return false;
    if (selectedGrade !== 'todos' && !act.gradeLevels.includes(selectedGrade as GradeLevel)) return false;
    if (searchQuery && !act.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Bank Header Console */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-none p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-none">
                Banco de Atividades
              </span>
              <span className="text-slate-400 text-xs font-mono">• 100% Papel &amp; Caneta</span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1 uppercase italic tracking-tight">
              Fichas de Intervenção Textual Progressivas
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Atividades desenhadas para a realidade da escola pública brasileira. Cada ficha inclui o seu próprio questionário de sucesso.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowGenPanel(!showGenPanel)}
            className="bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-none border border-indigo-400 flex items-center gap-2 shadow-md cursor-pointer transition-all shrink-0"
          >
            <Sparkles className="w-4 h-4 text-amber-900" />
            <span>{showGenPanel ? 'Ocultar Criador de Fichas' : 'Criar Nova Ficha de Atividade'}</span>
            {showGenPanel ? <ChevronUp className="w-4 h-4 ml-1 text-slate-950" /> : <ChevronDown className="w-4 h-4 ml-1 text-slate-950" />}
          </button>
        </div>

        {/* Dedicated Sheet Creation Builder Panel */}
        {showGenPanel && (
          <div className="mt-6 p-4 bg-slate-950 border border-indigo-500/30 rounded-none space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Gerador de Novas Fichas de Intervenção
                </h3>
              </div>
              
              {/* Generation Mode Switcher */}
              <div className="flex items-center gap-1.5 bg-slate-900 p-1 border border-slate-700 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setGenMode('psychogenesis')}
                  className={`px-3 py-1 font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    genMode === 'psychogenesis'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>Psicogênese da Escrita (Ferreiro)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGenMode('bncc')}
                  className={`px-3 py-1 font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    genMode === 'bncc'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Eixos da BNCC</span>
                </button>
              </div>
            </div>

            {genMode === 'psychogenesis' ? (
              /* PSYCHOGENESIS MODE CONTROLS */
              <div className="space-y-3 font-mono">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-300 mb-1 flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-purple-400" />
                      <span>1. Selecione o Nível de Escrita Atual (Ponto A):</span>
                    </label>
                    <select
                      value={genPsychogenesisId}
                      onChange={(e) => setGenPsychogenesisId(e.target.value)}
                      className="w-full bg-slate-900 border border-purple-500/60 text-purple-100 text-xs font-bold rounded-none px-3 py-2 focus:outline-none focus:border-purple-300"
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

                  {/* Quantidade & Ano */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1 flex items-center gap-1">
                        <Hash className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Qtd. Questões</span>
                      </label>
                      <select
                        value={genExerciseCount}
                        onChange={(e) => setGenExerciseCount(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-emerald-500/40 text-emerald-200 text-xs font-bold rounded-none px-2.5 py-2 focus:outline-none focus:border-emerald-400"
                      >
                        <option value={3}>3 Exercícios</option>
                        <option value={5}>5 Exercícios</option>
                        <option value={8}>8 Exercícios</option>
                        <option value={10}>10 Exercícios</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Ano Escolar
                      </label>
                      <select
                        value={genGrade}
                        onChange={(e) => setGenGrade(e.target.value as GradeLevel)}
                        className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-none px-2.5 py-2 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="1º ano">1º ano</option>
                        <option value="2º ano">2º ano</option>
                        <option value="3º ano">3º ano</option>
                        <option value="4º ano">4º ano</option>
                        <option value="5º ano">5º ano</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Target Point B Preview Card */}
                {(() => {
                  const sub = getPsychogenesisSubHypothesisById(genPsychogenesisId);
                  return (
                    <div className="bg-purple-950/40 border border-purple-800/60 p-3 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-purple-200">
                      <div>
                        <div className="flex items-center gap-2 text-yellow-300 font-bold text-xs mb-0.5">
                          <span>Ponto A ({sub.subTitle})</span>
                          <span>➔</span>
                          <span className="text-emerald-300">Ponto B Esperado: {sub.expectedPointBName}</span>
                        </div>
                        <p className="text-[11px] text-purple-200">{sub.pedagogicalObjective}</p>
                      </div>
                      <div className="shrink-0 bg-slate-900 px-2.5 py-1 border border-purple-600/50 text-[10px] text-purple-300 font-mono">
                        Exemplo: <code className="text-yellow-200 font-bold">{sub.practicalExample}</code>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              /* BNCC MODE CONTROLS */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {/* Eixo BNCC */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1 font-mono">
                    1. Eixo da BNCC
                  </label>
                  <select
                    value={genAxis}
                    onChange={(e) => setGenAxis(e.target.value as CompetenceAxisId)}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-none px-3 py-2 font-mono focus:outline-none focus:border-indigo-500"
                  >
                    {COMPETENCE_AXES.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Nível de Dificuldade */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1 font-mono flex items-center gap-1">
                    <Sliders className="w-3.5 h-3.5 text-amber-400" />
                    <span>2. Nível de Dificuldade</span>
                  </label>
                  <select
                    value={genDifficulty}
                    onChange={(e) => setGenDifficulty(e.target.value as ActivityDifficulty)}
                    className="w-full bg-slate-900 border border-amber-500/40 text-amber-200 text-xs font-bold rounded-none px-3 py-2 font-mono focus:outline-none focus:border-amber-400"
                  >
                    <option value="Aquecimento">Aquecimento (Iniciante)</option>
                    <option value="Básico">Básico (Essencial)</option>
                    <option value="Intermediário">Intermediário (Padrão)</option>
                    <option value="Avançado">Avançado (Desafio)</option>
                    <option value="Reforço">Reforço Pedagógico</option>
                  </select>
                </div>

                {/* Quantidade de Exercícios */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1 font-mono flex items-center gap-1">
                    <Hash className="w-3.5 h-3.5 text-emerald-400" />
                    <span>3. Qtd. de Exercícios</span>
                  </label>
                  <select
                    value={genExerciseCount}
                    onChange={(e) => setGenExerciseCount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-emerald-500/40 text-emerald-200 text-xs font-bold rounded-none px-3 py-2 font-mono focus:outline-none focus:border-emerald-400"
                  >
                    <option value={2}>2 Exercícios (Curto / Rápido)</option>
                    <option value={3}>3 Exercícios (Padrão Pílula)</option>
                    <option value={5}>5 Exercícios (Ficha Completa)</option>
                    <option value={8}>8 Exercícios (Treino Intensivo)</option>
                    <option value={10}>10 Exercícios (Avaliativo)</option>
                    <option value={12}>12 Exercícios (Desafio Máximo)</option>
                  </select>
                </div>

                {/* Ano Escolar */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1 font-mono">
                    4. Ano Escolar
                  </label>
                  <select
                    value={genGrade}
                    onChange={(e) => setGenGrade(e.target.value as GradeLevel)}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-none px-3 py-2 font-mono focus:outline-none focus:border-indigo-500"
                  >
                    <option value="1º ano">1º ano</option>
                    <option value="2º ano">2º ano</option>
                    <option value="3º ano">3º ano</option>
                    <option value="4º ano">4º ano</option>
                    <option value="5º ano">5º ano</option>
                  </select>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleGenerateAndPrint}
                className="bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-none border border-slate-600 flex items-center gap-2 shadow-md cursor-pointer transition-all"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>Imprimir Ficha A4 Directamente</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateInfiniteNew}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider px-5 py-2.5 rounded-none border border-emerald-500 flex items-center gap-2 shadow-lg cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4 text-white" />
                <span>Gerar Ficha com {genExerciseCount} Exercícios ({genDifficulty})</span>
              </button>
            </div>
          </div>
        )}

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-4 border-t border-slate-800">
          
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar atividade..."
              className="w-full bg-slate-950 border border-slate-800 rounded-none pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Filter Axis */}
          <select
            value={selectedAxis}
            onChange={(e) => setSelectedAxis(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 text-white text-xs rounded-none px-3 py-1.5 focus:outline-none focus:border-indigo-500 font-mono"
          >
            <option value="todos">Todos os 7 Eixos da BNCC</option>
            {COMPETENCE_AXES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          {/* Filter Difficulty */}
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-white text-xs rounded-none px-3 py-1.5 focus:outline-none focus:border-indigo-500 font-mono"
          >
            <option value="todos">Todas as Dificuldades</option>
            <option value="Aquecimento">Aquecimento</option>
            <option value="Básico">Básico</option>
            <option value="Intermediário">Intermediário</option>
            <option value="Avançado">Avançado</option>
            <option value="Final">Final</option>
            <option value="Reforço">Reforço</option>
          </select>

          {/* Filter Grade */}
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-white text-xs rounded-none px-3 py-1.5 focus:outline-none focus:border-indigo-500 font-mono"
          >
            <option value="todos">Todos os Anos (1º ao 5º)</option>
            <option value="1º ano">1º ano</option>
            <option value="2º ano">2º ano</option>
            <option value="3º ano">3º ano</option>
            <option value="4º ano">4º ano</option>
            <option value="5º ano">5º ano</option>
          </select>

        </div>
      </div>

      {notificationMsg && (
        <div className="p-3 bg-indigo-900 border border-indigo-700 text-indigo-100 text-xs font-bold font-mono flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300 animate-bounce" />
            <span>{notificationMsg}</span>
          </div>
          <button
            onClick={() => setNotificationMsg(null)}
            className="text-slate-400 hover:text-white uppercase font-black text-[10px]"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Activity Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((act) => {
          const axisObj = COMPETENCE_AXES.find((a) => a.id === act.axisId);

          return (
            <div
              key={act.id}
              className="bg-white border border-slate-200 hover:border-indigo-400 rounded-none p-5 space-y-4 shadow-xs flex flex-col justify-between transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-none border border-indigo-200 font-mono">
                    {axisObj?.name || act.axisId}
                  </span>

                  <span className="bg-slate-100 text-slate-700 text-[11px] px-2 py-0.5 rounded-none font-mono border border-slate-300 font-bold uppercase tracking-wider">
                    {act.difficulty}
                  </span>
                </div>

                <h3 className="font-bold text-base text-slate-900">{act.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{act.description}</p>

                <div className="bg-slate-50 border border-slate-200 rounded-none p-3 text-xs text-slate-800 font-mono">
                  <span className="text-[10px] text-indigo-600 block font-black mb-1 uppercase tracking-wider">
                    Mapeamento BNCC / Objetivo:
                  </span>
                  {act.targetLevel}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onOpenPrintModal(act)}
                    className="bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-none border border-emerald-300 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Imprimir A4</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwapActivity(act)}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold uppercase tracking-wider px-2.5 py-2 rounded-none flex items-center gap-1 transition-all cursor-pointer"
                    title="Trocar por outra atividade similar (Geração Infinita)"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
                    <span>Trocar</span>
                  </button>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setAssigningActivity(assigningActivity?.id === act.id ? null : act)}
                    className="bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black text-xs uppercase tracking-wider px-3.5 py-2 rounded-none border border-indigo-400 flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-slate-950" />
                    <span>Atribuir a Aluno</span>
                  </button>

                  {/* Assign Dropdown Popover */}
                  {assigningActivity?.id === act.id && (
                    <div className="absolute right-0 bottom-11 w-60 bg-white border border-slate-300 rounded-none p-2 shadow-xl z-30 space-y-1">
                      <p className="text-[10px] font-black text-indigo-600 px-2 py-1 uppercase tracking-widest border-b border-slate-100">
                        Selecione o aluno:
                      </p>
                      {students.map((st) => (
                        <button
                          key={st.id}
                          onClick={() => {
                            onAssignToStudent(act, st.id);
                            setAssigningActivity(null);
                          }}
                          className="w-full text-left text-xs px-2.5 py-1.5 rounded-none hover:bg-indigo-50 text-slate-900 flex items-center justify-between font-medium cursor-pointer"
                        >
                          <span>{st.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono">{st.grade}</span>
                        </button>
                      ))}
                    </div>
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

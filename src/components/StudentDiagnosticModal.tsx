import React, { useState } from 'react';
import { X, Activity as ActivityIcon, Zap, CheckCircle2, AlertCircle, Sparkles, ArrowRight, BookOpen, Table, Target, HelpCircle } from 'lucide-react';
import { COMPETENCE_AXES, DIAGNOSTIC_QUESTIONS } from '../data/initialData';
import { CompetenceAxisId, GradeLevel, Student } from '../types';
import { PsychogenesisTableModal } from './PsychogenesisTableModal';
import { 
  PSYCHOGENESIS_SUB_HYPOTHESES, 
  getPsychogenesisSubHypothesisById, 
  calculateEvolutionInterval, 
  generateGamifiedActivitiesForInterval 
} from '../data/psychogenesisData';

interface StudentDiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedClassId: string;
  onSaveStudent: (newStudent: Student) => void;
  existingStudent?: Student | null;
}

export const StudentDiagnosticModal: React.FC<StudentDiagnosticModalProps> = ({
  isOpen,
  onClose,
  selectedClassId,
  onSaveStudent,
  existingStudent,
}) => {
  if (!isOpen) return null;

  const [showPsychoTable, setShowPsychoTable] = useState(false);
  const [mode, setMode] = useState<'Raio-X' | 'Modo Rápido'>('Modo Rápido');
  const [name, setName] = useState(existingStudent?.name || '');
  const [grade, setGrade] = useState<GradeLevel>(existingStudent?.grade || '4º ano');
  const [notes, setNotes] = useState(existingStudent?.notes || '');
  const [selectedPsychogenesisId, setSelectedPsychogenesisId] = useState<string>(
    existingStudent?.psychogenesisSubHypothesis || 's_sem_valor'
  );

  const initialPsycho = getPsychogenesisSubHypothesisById(
    existingStudent?.psychogenesisSubHypothesis || 's_sem_valor'
  );
  const [selectedTargetPsychogenesisId, setSelectedTargetPsychogenesisId] = useState<string>(
    existingStudent?.targetWritingHypothesis || initialPsycho.expectedPointBId || 's_com_valor'
  );

  // When Point A changes, auto-recommend Point B if teacher hasn't manually selected one
  const handlePointAChange = (newPointAId: string) => {
    setSelectedPsychogenesisId(newPointAId);
    const newPsycho = getPsychogenesisSubHypothesisById(newPointAId);
    setSelectedTargetPsychogenesisId(newPsycho.expectedPointBId);
  };

  // Raio-X Answers State: Record<QuestionId, SelectedLevelNumber>
  const [raioXAnswers, setRaioXAnswers] = useState<Record<string, number>>({
    dq_letramento: 4,
    dq_sintaxe: 1, // Bloqueada por padrão
    dq_coesao: 1,
    dq_estrutura: 1,
    dq_pontuacao: 1,
    dq_vocabulario: 2,
    dq_genero: 1,
  });

  // Modo Rápido Manual Axis Selection State
  const [manualAxisLevels, setManualAxisLevels] = useState<
    Record<CompetenceAxisId, { current: number; target: number }>
  >(
    existingStudent?.axisLevels || {
      letramento: { current: 4, target: 5 },
      sintaxe: { current: 1, target: 3 }, // Default Pedro scenario: Bloqueada -> Frases completas
      coesao: { current: 1, target: 2 },
      estrutura: { current: 1, target: 2 },
      pontuacao: { current: 1, target: 2 },
      vocabulario: { current: 2, target: 3 },
      genero: { current: 1, target: 2 },
    }
  );

  const handleRaioXSelect = (questionId: string, level: number) => {
    setRaioXAnswers((prev) => ({ ...prev, [questionId]: level }));
  };

  const handleManualCurrentChange = (axisId: CompetenceAxisId, level: number) => {
    setManualAxisLevels((prev) => {
      const currentTarget = prev[axisId]?.target || Math.min(level + 1, 5);
      return {
        ...prev,
        [axisId]: {
          current: level,
          target: Math.max(currentTarget, level),
        },
      };
    });
  };

  const handleManualTargetChange = (axisId: CompetenceAxisId, level: number) => {
    setManualAxisLevels((prev) => {
      const currentVal = prev[axisId]?.current || 1;
      return {
        ...prev,
        [axisId]: {
          current: currentVal,
          target: Math.max(level, currentVal),
        },
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    let finalAxisLevels = { ...manualAxisLevels };

    if (mode === 'Raio-X') {
      // Calculate levels based on answers
      finalAxisLevels = {
        letramento: { current: raioXAnswers.dq_letramento || 3, target: Math.min((raioXAnswers.dq_letramento || 3) + 1, 5) },
        sintaxe: { current: raioXAnswers.dq_sintaxe || 1, target: Math.min((raioXAnswers.dq_sintaxe || 1) + 2, 5) },
        coesao: { current: raioXAnswers.dq_coesao || 1, target: Math.min((raioXAnswers.dq_coesao || 1) + 1, 5) },
        estrutura: { current: raioXAnswers.dq_estrutura || 1, target: Math.min((raioXAnswers.dq_estrutura || 1) + 1, 5) },
        pontuacao: { current: raioXAnswers.dq_pontuacao || 1, target: Math.min((raioXAnswers.dq_pontuacao || 1) + 1, 5) },
        vocabulario: { current: raioXAnswers.dq_vocabulario || 2, target: Math.min((raioXAnswers.dq_vocabulario || 2) + 1, 5) },
        genero: { current: raioXAnswers.dq_genero || 1, target: Math.min((raioXAnswers.dq_genero || 1) + 1, 5) },
      };
    }

    // Build adaptive trail items
    const defaultTrail = [
      {
        id: `tr_${Date.now()}_1`,
        activityId: 'act_sintaxe_1',
        order: 1,
        status: 'aprovada' as const,
        attempts: [],
      },
      {
        id: `tr_${Date.now()}_2`,
        activityId: 'act_sintaxe_2',
        order: 2,
        status: 'aprovada' as const,
        attempts: [],
      },
      {
        id: `tr_${Date.now()}_3`,
        activityId: 'act_sintaxe_3',
        order: 3,
        status: 'desbloqueada' as const,
        attempts: [],
      },
      {
        id: `tr_${Date.now()}_4`,
        activityId: 'act_sintaxe_4',
        order: 4,
        status: 'bloqueada' as const,
        attempts: [],
      },
      {
        id: `tr_${Date.now()}_5`,
        activityId: 'act_sintaxe_5',
        order: 5,
        status: 'bloqueada' as const,
        attempts: [],
      },
    ];

    const selectedPsychoSub = getPsychogenesisSubHypothesisById(selectedPsychogenesisId);
    const targetPsychoSub = getPsychogenesisSubHypothesisById(selectedTargetPsychogenesisId);

    // Generate adaptive gamified trail for all levels in interval [Point A ... Point B]
    const { trailItems: intervalTrail, levelsToEvolve } = generateGamifiedActivitiesForInterval(
      selectedPsychogenesisId,
      selectedTargetPsychogenesisId,
      name.trim()
    );

    const studentToSave: Student = {
      id: existingStudent?.id || `st_${Date.now()}`,
      name: name.trim(),
      grade,
      classId: selectedClassId,
      axisLevels: finalAxisLevels,
      currentStepIndex: existingStudent ? existingStudent.currentStepIndex : 1,
      diagnosticType: mode,
      diagnosticDate: new Date().toISOString().split('T')[0],
      notes,
      writingHypothesis: selectedPsychoSub.subTitle,
      targetWritingHypothesis: targetPsychoSub.subTitle,
      psychogenesisSubHypothesis: selectedPsychoSub.id,
      trail: intervalTrail.length > 0 ? intervalTrail : existingStudent?.trail || [],
      avatarUrl: existingStudent?.avatarUrl || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
    };

    onSaveStudent(studentToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-none w-full max-w-3xl text-white shadow-2xl my-8 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-none bg-indigo-600/20 text-indigo-400 border border-indigo-500/40 flex items-center justify-center">
              <ActivityIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase italic tracking-tight">
                {existingStudent ? `Editar Aluno / Reavaliar: ${existingStudent.name}` : 'Novo Aluno & Diagnóstico de Escrita'}
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Defina o Ponto A (Nível Atual) e Ponto B (Nível Alvo) para gerar a Trilha Adaptativa
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPsychoTable(true)}
              className="px-3 py-1.5 bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-500/50 text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              title="Ver tabela de evolução da escrita da Psicogênese (Ferreiro & Teberosky)"
            >
              <Table className="w-4 h-4 text-purple-300" />
              <span className="hidden sm:inline">Tabela Psicogênese</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-none hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Basic Info Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-none border border-slate-800 font-mono">
            <div>
              <label className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-1">
                Nome do Aluno *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Pedro Silva"
                className="w-full bg-slate-900 border border-slate-700 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-1">
                Ano Escolar *
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeLevel)}
                className="w-full bg-slate-900 border border-slate-700 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              >
                <option value="1º ano">1º ano (Anos Iniciais)</option>
                <option value="2º ano">2º ano (Anos Iniciais)</option>
                <option value="3º ano">3º ano (Anos Iniciais)</option>
                <option value="4º ano">4º ano (Anos Iniciais)</option>
                <option value="5º ano">5º ano (Anos Iniciais)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-1">
                Observações Pedagógicas (O que trava a escrita do aluno?)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Aluno escreve apenas palavras soltas na folha, recusa formar orações completas."
                className="w-full bg-slate-900 border border-slate-700 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Psychogenesis Writing Hypothesis Classification & Editable Point B Target */}
          {(() => {
            const currentPsycho = getPsychogenesisSubHypothesisById(selectedPsychogenesisId);
            const targetPsycho = getPsychogenesisSubHypothesisById(selectedTargetPsychogenesisId);
            const intervalInfo = calculateEvolutionInterval(selectedPsychogenesisId, selectedTargetPsychogenesisId);

            return (
              <div className="bg-gradient-to-r from-purple-950/80 via-indigo-950 to-slate-950 border-2 border-purple-500/80 p-4 font-mono space-y-3.5 shadow-lg">
                <div className="flex items-center justify-between border-b border-purple-800/80 pb-2">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-purple-300" />
                    <span className="font-bold text-xs uppercase tracking-wider text-purple-200">
                      Classificação por Hipótese de Escrita (Psicogênese - Ferreiro)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPsychoTable(true)}
                    className="text-[11px] text-purple-300 underline hover:text-purple-100 flex items-center gap-1 cursor-pointer"
                  >
                    <Table className="w-3.5 h-3.5" />
                    <span>Ver Tabela Completa</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Point A Selector */}
                  <div>
                    <label className="block text-purple-200 font-bold mb-1.5 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      Ponto A: Hipótese Atual do Aluno:
                    </label>
                    <select
                      value={selectedPsychogenesisId}
                      onChange={(e) => handlePointAChange(e.target.value)}
                      className="w-full bg-slate-900 border-2 border-purple-500/80 rounded-none p-2.5 text-purple-100 focus:outline-none focus:border-amber-400 font-mono text-xs font-bold"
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

                  {/* Point B Selector (Editable Target!) */}
                  <div>
                    <label className="block text-amber-300 font-bold mb-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      Ponto B: Objetivo Desejado (Meta Alvo):
                    </label>
                    <select
                      value={selectedTargetPsychogenesisId}
                      onChange={(e) => setSelectedTargetPsychogenesisId(e.target.value)}
                      className="w-full bg-slate-900 border-2 border-amber-400/80 rounded-none p-2.5 text-amber-200 focus:outline-none focus:border-emerald-400 font-mono text-xs font-bold"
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

                {/* Gamified Interval Evolution Banner */}
                <div className="bg-indigo-950/80 border border-indigo-500/50 p-3 rounded-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-300 font-black">
                      <Zap className="w-4 h-4 text-yellow-300" />
                      <span>Cálculo Automático do Intervalo de Evolução</span>
                    </div>
                    <p className="text-[11px] text-purple-200">
                      O aluno precisará evoluir <strong className="text-amber-300">{intervalInfo.levelsToEvolve} nível(is)</strong> psicogenéticos de <em>{currentPsycho.subTitle}</em> até <em>{targetPsycho.subTitle}</em>.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 bg-slate-900 border border-indigo-500/40 px-3 py-1.5 font-bold text-[11px] text-amber-300">
                    <span>🎮 Recompensa Total:</span>
                    <span className="text-emerald-400 font-extrabold">{intervalInfo.totalXp} XP</span>
                  </div>
                </div>

                <div className="bg-purple-950/40 border border-purple-800/40 p-2.5 text-[11px] text-purple-200 space-y-1">
                  <div>
                    <span className="font-bold text-purple-300">Caracterização Atual:</span> {currentPsycho.characterization}
                  </div>
                  <div>
                    <span className="font-bold text-yellow-300">Exemplo Prático:</span> <code className="bg-slate-950 px-1.5 py-0.5 border border-purple-700/50 text-yellow-200 font-mono">{currentPsycho.practicalExample}</code>
                  </div>
                  <div>
                    <span className="font-bold text-emerald-300">Objetivo Pedagógico do Intervalo:</span> {currentPsycho.pedagogicalObjective}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Diagnostic Mode Switcher */}
          <div className="font-mono">
            <label className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-2">
              Selecione o Método de Entrada de Nível:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('Modo Rápido')}
                className={`p-3.5 rounded-none border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  mode === 'Modo Rápido'
                    ? 'bg-indigo-600/30 border-indigo-500 text-white font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Zap className={`w-5 h-5 mt-0.5 ${mode === 'Modo Rápido' ? 'text-indigo-400' : 'text-slate-500'}`} />
                <div>
                  <div className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 text-white">
                    Modo Rápido
                    <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[9px] px-1.5 py-0.2 rounded-none uppercase">Recomendado</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 font-sans">
                    Para o professor que já conhece o aluno. Selecione direto Ponto A (Atual) e Ponto B (Alvo).
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode('Raio-X')}
                className={`p-3.5 rounded-none border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  mode === 'Raio-X'
                    ? 'bg-indigo-600/30 border-indigo-500 text-white font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Sparkles className={`w-5 h-5 mt-0.5 ${mode === 'Raio-X' ? 'text-indigo-400' : 'text-slate-500'}`} />
                <div>
                  <div className="font-bold text-xs uppercase tracking-wider text-white">
                    Diagnóstico Automático (Raio-X)
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 font-sans">
                    Checklist de observação baseado em Emília Ferreiro e eixos da BNCC.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Mode 1: Modo Rápido (Manual Direct Select) */}
          {mode === 'Modo Rápido' && (
            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-none flex items-center gap-3 text-xs text-slate-300 font-mono">
                <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>
                  Selecione o nível de bloqueio atual (<strong>Ponto A</strong>) e a meta de aprendizado desejada (<strong>Ponto B</strong>) para cada eixo pedagógico.
                </span>
              </div>

              <div className="space-y-3">
                {COMPETENCE_AXES.map((axis) => {
                  const currentLvl = manualAxisLevels[axis.id]?.current || 1;
                  const targetLvl = manualAxisLevels[axis.id]?.target || 2;

                  return (
                    <div
                      key={axis.id}
                      className="bg-slate-950 border border-slate-800 p-4 rounded-none space-y-3 font-mono"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-none ${axis.color.split(' ')[0]}`}></span>
                          <span className="font-bold text-xs uppercase tracking-wider text-white">{axis.name}</span>
                        </div>
                        <span className="text-xs text-slate-400 font-mono">
                          Nível {currentLvl} ➔ Nível {targetLvl}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {/* Current Level Dropdown */}
                        <div>
                          <label className="block text-slate-400 font-medium mb-1">
                            Ponto A (Nível Atual):
                          </label>
                          <select
                            value={currentLvl}
                            onChange={(e) => handleManualCurrentChange(axis.id, Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-none p-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                          >
                            {axis.levels.map((lvl) => (
                              <option key={lvl.level} value={lvl.level}>
                                Nível {lvl.level}: {lvl.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Target Level Dropdown */}
                        <div>
                          <label className="block text-slate-400 font-medium mb-1">
                            Ponto B (Meta Alvo):
                          </label>
                          <select
                            value={targetLvl}
                            onChange={(e) => handleManualTargetChange(axis.id, Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-none p-2 text-indigo-300 focus:outline-none focus:border-indigo-500 font-mono font-bold"
                          >
                            {axis.levels.map((lvl) => (
                              <option key={lvl.level} value={lvl.level} disabled={lvl.level < currentLvl}>
                                Nível {lvl.level}: {lvl.title} {lvl.level < currentLvl ? '(Abaixo do atual)' : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mode 2: Raio-X Diagnóstico Automático */}
          {mode === 'Raio-X' && (
            <div className="space-y-4 font-mono">
              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-none flex items-center gap-3 text-xs text-indigo-300">
                <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>
                  Responda ao checklist de observação pedagógica abaixo. O sistema calculará o nível de psicogênese da escrita e gerará o perfil de competência do aluno.
                </span>
              </div>

              <div className="space-y-4">
                {DIAGNOSTIC_QUESTIONS.map((q) => {
                  const axis = COMPETENCE_AXES.find((a) => a.id === q.axisId);
                  const selectedVal = raioXAnswers[q.id] || 1;

                  return (
                    <div key={q.id} className="bg-slate-950 border border-slate-800 p-4 rounded-none space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                          [{axis?.name}]
                        </span>
                        <p className="text-xs font-bold text-white">{q.question}</p>
                      </div>

                      <div className="space-y-2 pl-2">
                        {q.options.map((opt) => (
                          <label
                            key={opt.level}
                            className={`flex items-start gap-3 p-2.5 rounded-none border cursor-pointer text-xs transition-all ${
                              selectedVal === opt.level
                                ? 'bg-indigo-600/30 border-indigo-500 text-white font-bold'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={selectedVal === opt.level}
                              onChange={() => handleRaioXSelect(q.id, opt.level)}
                              className="mt-0.5 text-indigo-500 focus:ring-indigo-500"
                            />
                            <span>
                              <strong>Nível {opt.level}:</strong> {opt.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </form>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between font-mono">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-none text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleSubmit}
            className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-5 py-2.5 rounded-none text-xs uppercase tracking-wider flex items-center gap-2 shadow-xs transition-all cursor-pointer border border-emerald-500"
          >
            <span>Gerar Trilha Adaptativa</span>
            <ArrowRight className="w-4 h-4 text-slate-950" />
          </button>
        </div>

        <PsychogenesisTableModal
          isOpen={showPsychoTable}
          onClose={() => setShowPsychoTable(false)}
        />
      </div>
    </div>
  );
};

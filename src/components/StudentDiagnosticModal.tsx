import React, { useState, useEffect } from 'react';
import { X, Activity as ActivityIcon, Zap, CheckCircle2, AlertCircle, Sparkles, ArrowRight, BookOpen, Table, Target, HelpCircle } from 'lucide-react';
import { COMPETENCE_AXES, DIAGNOSTIC_QUESTIONS } from '../data/initialData';
import { ClassRoom, CompetenceAxisId, GradeLevel, Student } from '../types';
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
  classes?: ClassRoom[];
  onSaveStudent: (newStudent: Student) => void;
  existingStudent?: Student | null;
}

const DEFAULT_MANUAL_AXIS_LEVELS: Record<CompetenceAxisId, { current: number; target: number }> = {
  letramento: { current: 4, target: 5 },
  sintaxe: { current: 1, target: 3 },
  coesao: { current: 1, target: 2 },
  estrutura: { current: 1, target: 2 },
  pontuacao: { current: 1, target: 2 },
  vocabulario: { current: 2, target: 3 },
  genero: { current: 1, target: 2 },
};

export const StudentDiagnosticModal: React.FC<StudentDiagnosticModalProps> = ({
  isOpen,
  onClose,
  selectedClassId,
  classes = [],
  onSaveStudent,
  existingStudent,
}) => {
  const [showPsychoTable, setShowPsychoTable] = useState(false);
  const [mode, setMode] = useState<'Raio-X' | 'Modo Rápido'>('Modo Rápido');
  const [name, setName] = useState(existingStudent?.name || '');
  const [grade, setGrade] = useState<GradeLevel>(existingStudent?.grade || '4º ano');
  const [targetClassId, setTargetClassId] = useState<string>(existingStudent?.classId || selectedClassId);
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

  const [raioXAnswers, setRaioXAnswers] = useState<Record<string, number>>({
    dq_letramento: 4,
    dq_sintaxe: 1,
    dq_coesao: 1,
    dq_estrutura: 1,
    dq_pontuacao: 1,
    dq_vocabulario: 2,
    dq_genero: 1,
  });

  const [manualAxisLevels, setManualAxisLevels] = useState<
    Record<CompetenceAxisId, { current: number; target: number }>
  >(existingStudent?.axisLevels || DEFAULT_MANUAL_AXIS_LEVELS);

  useEffect(() => {
    if (isOpen) {
      const subId = existingStudent?.psychogenesisSubHypothesis || 's_sem_valor';
      const subObj = getPsychogenesisSubHypothesisById(subId);
      setName(existingStudent?.name || '');
      setGrade(existingStudent?.grade || '4º ano');
      setTargetClassId(existingStudent?.classId || selectedClassId);
      setNotes(existingStudent?.notes || '');
      setSelectedPsychogenesisId(subId);
      setSelectedTargetPsychogenesisId(existingStudent?.targetWritingHypothesis || subObj.expectedPointBId || 's_com_valor');
      setManualAxisLevels(existingStudent?.axisLevels || DEFAULT_MANUAL_AXIS_LEVELS);
    }
  }, [isOpen, existingStudent, selectedClassId]);

  if (!isOpen) return null;

  const handlePointAChange = (newPointAId: string) => {
    setSelectedPsychogenesisId(newPointAId);
    const newPsycho = getPsychogenesisSubHypothesisById(newPointAId);
    setSelectedTargetPsychogenesisId(newPsycho.expectedPointBId);
  };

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
      classId: targetClassId || selectedClassId,
      axisLevels: finalAxisLevels,
      currentStepIndex: existingStudent ? existingStudent.currentStepIndex : 1,
      diagnosticType: mode,
      diagnosticDate: new Date().toISOString().split('T')[0],
      notes,
      writingHypothesis: selectedPsychoSub.subTitle,
      targetWritingHypothesis: targetPsychoSub.subTitle,
      psychogenesisSubHypothesis: selectedPsychoSub.id,
      trail: intervalTrail.length > 0 ? intervalTrail : existingStudent?.trail || [],
    };

    onSaveStudent(studentToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-emerald-200 rounded-3xl w-full max-w-3xl text-slate-900 shadow-2xl my-8 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-emerald-100 flex items-center justify-between bg-emerald-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <ActivityIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-emerald-950 tracking-tight">
                {existingStudent ? `Editar Aluno / Reavaliar: ${existingStudent.name}` : 'Raio-X Diagnóstico & Novo Aluno'}
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Defina o Ponto A (Nível Atual) e Ponto B (Meta Alvo) para gerar a Trilha Adaptativa
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPsychoTable(true)}
              className="px-3 py-1.5 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              title="Ver tabela de evolução da escrita da Psicogênese (Ferreiro & Teberosky)"
            >
              <Table className="w-4 h-4 text-emerald-700" />
              <span className="hidden sm:inline">Tabela Psicogênese</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-slate-800 p-1.5 rounded-xl hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Basic Info Section (LGPD: apenas apelido/iniciais e turma) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-emerald-50/40 p-4 rounded-2xl border border-emerald-200/80">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Apelido ou Iniciais do Aluno *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Biel / G.A.S. (não use nome completo)"
                className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Ano Escolar *
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeLevel)}
                className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="1º ano">1º ano (Anos Iniciais)</option>
                <option value="2º ano">2º ano (Anos Iniciais)</option>
                <option value="3º ano">3º ano (Anos Iniciais)</option>
                <option value="4º ano">4º ano (Anos Iniciais)</option>
                <option value="5º ano">5º ano (Anos Iniciais)</option>
              </select>
            </div>

            {classes.length > 0 && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Turma Vinculada
                </label>
                <select
                  value={targetClassId}
                  onChange={(e) => setTargetClassId(e.target.value)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.grade})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Observações Pedagógicas (O que trava a escrita do aluno?)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Escreve apenas palavras soltas na folha, precisa avançar na segmentação de frases."
                className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Psychogenesis Writing Hypothesis Classification & Editable Point B Target */}
          {(() => {
            const currentPsycho = getPsychogenesisSubHypothesisById(selectedPsychogenesisId);
            const targetPsycho = getPsychogenesisSubHypothesisById(selectedTargetPsychogenesisId);
            const intervalInfo = calculateEvolutionInterval(selectedPsychogenesisId, selectedTargetPsychogenesisId);

            return (
              <div className="bg-emerald-50/60 border border-emerald-300 rounded-2xl p-4 space-y-3.5 shadow-2xs">
                <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-emerald-700" />
                    <span className="font-bold text-xs uppercase tracking-wider text-emerald-950">
                      Classificação por Hipótese de Escrita (Psicogênese - Ferreiro)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPsychoTable(true)}
                    className="text-xs font-bold text-emerald-800 underline hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
                  >
                    <Table className="w-3.5 h-3.5" />
                    <span>Ver Tabela Completa</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Point A Selector */}
                  <div>
                    <label className="block text-emerald-950 font-bold mb-1.5 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                      Ponto A: Hipótese Atual do Aluno
                    </label>
                    <select
                      value={selectedPsychogenesisId}
                      onChange={(e) => handlePointAChange(e.target.value)}
                      className="w-full bg-white border border-emerald-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold"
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
                    <label className="block text-emerald-950 font-bold mb-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                      Ponto B: Objetivo Desejado (Meta Alvo)
                    </label>
                    <select
                      value={selectedTargetPsychogenesisId}
                      onChange={(e) => setSelectedTargetPsychogenesisId(e.target.value)}
                      className="w-full bg-white border border-emerald-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold"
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
                <div className="bg-white border border-emerald-200 p-3 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-900 font-black">
                      <Zap className="w-4 h-4 text-emerald-600" />
                      <span>Cálculo Automático do Intervalo de Evolução</span>
                    </div>
                    <p className="text-[11px] text-slate-700">
                      O aluno precisará evoluir <strong className="text-emerald-800">{intervalInfo.levelsToEvolve} nível(is)</strong> psicogenéticos de <em>{currentPsycho.subTitle}</em> até <em>{targetPsycho.subTitle}</em>.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 bg-emerald-100 border border-emerald-300 rounded-xl px-3 py-1.5 font-bold text-xs text-emerald-950">
                    <span>Meta:</span>
                    <span className="text-emerald-800 font-black">{intervalInfo.totalXp} XP</span>
                  </div>
                </div>

                <div className="bg-white/80 border border-emerald-200 rounded-xl p-3 text-xs text-slate-700 space-y-1">
                  <div>
                    <span className="font-bold text-emerald-950">Caracterização Atual:</span> {currentPsycho.characterization}
                  </div>
                  <div>
                    <span className="font-bold text-emerald-950">Exemplo Prático:</span> <code className="bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200 text-emerald-900 font-mono">{currentPsycho.practicalExample}</code>
                  </div>
                  <div>
                    <span className="font-bold text-emerald-950">Objetivo Pedagógico do Intervalo:</span> {currentPsycho.pedagogicalObjective}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Diagnostic Mode Switcher */}
          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
              Selecione o Método de Entrada de Nível:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('Modo Rápido')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  mode === 'Modo Rápido'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-1 ring-emerald-300'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                }`}
              >
                <Zap className={`w-5 h-5 mt-0.5 shrink-0 ${mode === 'Modo Rápido' ? 'text-emerald-700' : 'text-slate-400'}`} />
                <div>
                  <div className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 text-slate-900">
                    Modo Rápido
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[11px] px-1.5 py-0.5 rounded-md">Recomendado</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Para o professor que já conhece o aluno. Selecione direto Ponto A (Atual) e Ponto B (Alvo).
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode('Raio-X')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  mode === 'Raio-X'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-1 ring-emerald-300'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                }`}
              >
                <Sparkles className={`w-5 h-5 mt-0.5 shrink-0 ${mode === 'Raio-X' ? 'text-emerald-700' : 'text-slate-400'}`} />
                <div>
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-900">
                    Diagnóstico Automático (Raio-X)
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Checklist de observação baseado em Emília Ferreiro e eixos da BNCC.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Mode 1: Modo Rápido (Manual Direct Select) */}
          {mode === 'Modo Rápido' && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex items-center gap-3 text-xs text-emerald-950">
                <AlertCircle className="w-4 h-4 text-emerald-700 shrink-0" />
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
                      className="bg-slate-50/70 border border-slate-200 p-4 rounded-2xl space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${axis.color.split(' ')[0]}`}></span>
                          <span className="font-bold text-xs uppercase tracking-wider text-slate-900">{axis.name}</span>
                        </div>
                        <span className="text-xs text-emerald-800 font-bold">
                          Nível {currentLvl} ➔ Nível {targetLvl}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">
                            Ponto A (Nível Atual):
                          </label>
                          <select
                            value={currentLvl}
                            onChange={(e) => handleManualCurrentChange(axis.id, Number(e.target.value))}
                            className="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                          >
                            {axis.levels.map((lvl) => (
                              <option key={lvl.level} value={lvl.level}>
                                Nível {lvl.level}: {lvl.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">
                            Ponto B (Meta Alvo):
                          </label>
                          <select
                            value={targetLvl}
                            onChange={(e) => handleManualTargetChange(axis.id, Number(e.target.value))}
                            className="w-full bg-white border border-emerald-300 rounded-xl p-2 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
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
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex items-center gap-3 text-xs text-emerald-950">
                <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Responda ao checklist de observação pedagógica abaixo. O sistema calculará o nível de psicogênese da escrita e gerará o perfil de competência do aluno.
                </span>
              </div>

              <div className="space-y-4">
                {DIAGNOSTIC_QUESTIONS.map((q) => {
                  const axis = COMPETENCE_AXES.find((a) => a.id === q.axisId);
                  const selectedVal = raioXAnswers[q.id] || 1;

                  return (
                    <div key={q.id} className="bg-slate-50/70 border border-slate-200 p-4 rounded-2xl space-y-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md uppercase">
                          {axis?.name}
                        </span>
                        <p className="text-xs font-bold text-slate-900">{q.question}</p>
                      </div>

                      <div className="space-y-2 pl-1">
                        {q.options.map((opt) => (
                          <label
                            key={opt.level}
                            className={`flex items-start gap-3 p-2.5 rounded-xl border cursor-pointer text-xs transition-all ${
                              selectedVal === opt.level
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={selectedVal === opt.level}
                              onChange={() => handleRaioXSelect(q.id, opt.level)}
                              className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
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
        <div className="p-4 border-t border-emerald-100 bg-emerald-50/50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleSubmit}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <span>Gerar Trilha Adaptativa</span>
            <ArrowRight className="w-4 h-4 text-white" />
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

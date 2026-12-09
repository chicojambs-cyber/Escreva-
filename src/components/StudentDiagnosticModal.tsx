import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Activity as ActivityIcon,
  Zap,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  BookOpen,
  Table,
  Target,
  Clock,
  ChevronDown,
  ChevronUp,
  FileEdit,
} from 'lucide-react';
import { COMPETENCE_AXES, DIAGNOSTIC_QUESTIONS } from '../data/initialData';
import { ClassRoom, CompetenceAxisId, GradeLevel, Student } from '../types';
import { PsychogenesisTableModal } from './PsychogenesisTableModal';
import {
  PSYCHOGENESIS_SUB_HYPOTHESES,
  getPsychogenesisSubHypothesisById,
  calculateEvolutionInterval,
  generateGamifiedActivitiesForInterval,
  getSimpleRaioXExplanation,
} from '../data/psychogenesisData';

export interface DiagnosticDraftPayload {
  mode: 'Raio-X' | 'Modo Rápido';
  name: string;
  grade: GradeLevel;
  targetClassId: string;
  notes: string;
  writingSample: string;
  selectedPsychogenesisId: string;
  selectedTargetPsychogenesisId: string;
  raioXAnswers: Record<string, number>;
  manualAxisLevels: Record<CompetenceAxisId, { current: number; target: number }>;
  updatedAt: string;
}

export const DIAGNOSTIC_DRAFT_STORAGE_KEY = 'escreva_plus_diagnostic_draft_v1';

interface StudentDiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedClassId: string;
  classes?: ClassRoom[];
  onSaveStudent: (newStudent: Student) => void;
  existingStudent?: Student | null;
  onAutoSaveDraft?: (draft: DiagnosticDraftPayload) => Promise<void> | void;
  onClearDraft?: () => void;
}

export function inferAxisLevelsFromHypothesis(
  subId: string
): Record<CompetenceAxisId, { current: number; target: number }> {
  const psycho = getPsychogenesisSubHypothesisById(subId);
  if (psycho.macroLevel === 'Pré-Silábica') {
    return {
      letramento: { current: 1, target: 3 },
      sintaxe: { current: 1, target: 2 },
      coesao: { current: 1, target: 2 },
      estrutura: { current: 1, target: 2 },
      pontuacao: { current: 1, target: 2 },
      vocabulario: { current: 1, target: 2 },
      genero: { current: 1, target: 2 },
    };
  }
  if (psycho.macroLevel === 'Silábica') {
    return {
      letramento: { current: 2, target: 4 },
      sintaxe: { current: 1, target: 3 },
      coesao: { current: 1, target: 2 },
      estrutura: { current: 1, target: 2 },
      pontuacao: { current: 1, target: 2 },
      vocabulario: { current: 2, target: 3 },
      genero: { current: 1, target: 2 },
    };
  }
  if (psycho.macroLevel === 'Silábica-Alfabética') {
    return {
      letramento: { current: 4, target: 5 },
      sintaxe: { current: 2, target: 3 },
      coesao: { current: 2, target: 3 },
      estrutura: { current: 2, target: 3 },
      pontuacao: { current: 1, target: 3 },
      vocabulario: { current: 2, target: 3 },
      genero: { current: 2, target: 3 },
    };
  }
  return {
    letramento: { current: 5, target: 5 },
    sintaxe: { current: 3, target: 4 },
    coesao: { current: 2, target: 4 },
    estrutura: { current: 3, target: 4 },
    pontuacao: { current: 2, target: 4 },
    vocabulario: { current: 3, target: 4 },
    genero: { current: 3, target: 4 },
  };
}

const DEFAULT_MANUAL_AXIS_LEVELS: Record<CompetenceAxisId, { current: number; target: number }> =
  inferAxisLevelsFromHypothesis('s_sem_valor');

export const StudentDiagnosticModal: React.FC<StudentDiagnosticModalProps> = ({
  isOpen,
  onClose,
  selectedClassId,
  classes = [],
  onSaveStudent,
  existingStudent,
  onAutoSaveDraft,
  onClearDraft,
}) => {
  const [showPsychoTable, setShowPsychoTable] = useState(false);
  const [showManualAxesInQuickMode, setShowManualAxesInQuickMode] = useState(false);
  const [mode, setMode] = useState<'Raio-X' | 'Modo Rápido'>('Modo Rápido');
  const [name, setName] = useState(existingStudent?.name || '');
  const [grade, setGrade] = useState<GradeLevel>(existingStudent?.grade || '2º ano');
  const [targetClassId, setTargetClassId] = useState<string>(existingStudent?.classId || selectedClassId);
  const [notes, setNotes] = useState(existingStudent?.notes || '');
  const [writingSample, setWritingSample] = useState(existingStudent?.writingSample || '');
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
    dq_letramento: 3,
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

  const [savedTimeLabel, setSavedTimeLabel] = useState<string | null>(null);
  const [draftRestoredNotice, setDraftRestoredNotice] = useState(false);
  const isInitializedRef = useRef(false);
  const cloudDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isOpen) {
      isInitializedRef.current = false;
      setDraftRestoredNotice(false);
      return;
    }

    if (existingStudent) {
      const subId = existingStudent.psychogenesisSubHypothesis || 's_sem_valor';
      const subObj = getPsychogenesisSubHypothesisById(subId);
      setMode(existingStudent.diagnosticType === 'Raio-X' ? 'Raio-X' : 'Modo Rápido');
      setName(existingStudent.name || '');
      setGrade(existingStudent.grade || '2º ano');
      setTargetClassId(existingStudent.classId || selectedClassId);
      setNotes(existingStudent.notes || '');
      setWritingSample(existingStudent.writingSample || '');
      setSelectedPsychogenesisId(subId);
      setSelectedTargetPsychogenesisId(
        existingStudent.targetWritingHypothesis || subObj.expectedPointBId || 's_com_valor'
      );
      setManualAxisLevels(existingStudent.axisLevels || inferAxisLevelsFromHypothesis(subId));
      setSavedTimeLabel(null);
      isInitializedRef.current = true;
      return;
    }

    // Novo aluno: tenta restaurar rascunho salvo automaticamente
    try {
      const rawDraft = localStorage.getItem(DIAGNOSTIC_DRAFT_STORAGE_KEY);
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft) as DiagnosticDraftPayload;
        if (parsed && (parsed.name || parsed.writingSample || parsed.notes)) {
          setMode(parsed.mode || 'Modo Rápido');
          setName(parsed.name || '');
          setGrade(parsed.grade || '2º ano');
          setTargetClassId(parsed.targetClassId || selectedClassId);
          setNotes(parsed.notes || '');
          setWritingSample(parsed.writingSample || '');
          setSelectedPsychogenesisId(parsed.selectedPsychogenesisId || 's_sem_valor');
          setSelectedTargetPsychogenesisId(
            parsed.selectedTargetPsychogenesisId || 's_iniciando_correspondencia'
          );
          if (parsed.raioXAnswers) setRaioXAnswers(parsed.raioXAnswers);
          if (parsed.manualAxisLevels) setManualAxisLevels(parsed.manualAxisLevels);
          const dt = parsed.updatedAt ? new Date(parsed.updatedAt) : new Date();
          setSavedTimeLabel(
            dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
          );
          setDraftRestoredNotice(true);
          isInitializedRef.current = true;
          return;
        }
      }
    } catch {
      // ignora erro de leitura do rascunho
    }

    setMode('Modo Rápido');
    setName('');
    setGrade('2º ano');
    setTargetClassId(selectedClassId);
    setNotes('');
    setWritingSample('');
    setSelectedPsychogenesisId('s_sem_valor');
    setSelectedTargetPsychogenesisId('s_iniciando_correspondencia');
    setManualAxisLevels(inferAxisLevelsFromHypothesis('s_sem_valor'));
    setSavedTimeLabel(null);
    isInitializedRef.current = true;
  }, [isOpen, existingStudent, selectedClassId]);

  // Salvamento automático contínuo (imediato em localStorage + debounced na nuvem)
  useEffect(() => {
    if (!isOpen || !isInitializedRef.current || existingStudent) return;
    const hasAnyContent = Boolean(name.trim() || writingSample.trim() || notes.trim());
    if (!hasAnyContent) return;

    const now = new Date();
    const payload: DiagnosticDraftPayload = {
      mode,
      name,
      grade,
      targetClassId,
      notes,
      writingSample,
      selectedPsychogenesisId,
      selectedTargetPsychogenesisId,
      raioXAnswers,
      manualAxisLevels,
      updatedAt: now.toISOString(),
    };

    try {
      localStorage.setItem(DIAGNOSTIC_DRAFT_STORAGE_KEY, JSON.stringify(payload));
      setSavedTimeLabel(
        now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      );
    } catch {
      // ignora erro de quota local
    }

    if (onAutoSaveDraft) {
      if (cloudDebounceRef.current) clearTimeout(cloudDebounceRef.current);
      cloudDebounceRef.current = setTimeout(() => {
        onAutoSaveDraft(payload);
      }, 1500);
    }

    return () => {
      if (cloudDebounceRef.current) clearTimeout(cloudDebounceRef.current);
    };
  }, [
    isOpen,
    existingStudent,
    mode,
    name,
    grade,
    targetClassId,
    notes,
    writingSample,
    selectedPsychogenesisId,
    selectedTargetPsychogenesisId,
    raioXAnswers,
    manualAxisLevels,
    onAutoSaveDraft,
  ]);

  if (!isOpen) return null;

  const handlePointAChange = (newPointAId: string) => {
    setSelectedPsychogenesisId(newPointAId);
    const newPsycho = getPsychogenesisSubHypothesisById(newPointAId);
    setSelectedTargetPsychogenesisId(newPsycho.expectedPointBId);
    if (mode === 'Modo Rápido') {
      setManualAxisLevels(inferAxisLevelsFromHypothesis(newPointAId));
    }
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

  const handleDiscardDraft = () => {
    try {
      localStorage.removeItem(DIAGNOSTIC_DRAFT_STORAGE_KEY);
    } catch {}
    onClearDraft?.();
    setName('');
    setWritingSample('');
    setNotes('');
    setSavedTimeLabel(null);
    setDraftRestoredNotice(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    let finalAxisLevels =
      mode === 'Modo Rápido' && !showManualAxesInQuickMode
        ? inferAxisLevelsFromHypothesis(selectedPsychogenesisId)
        : { ...manualAxisLevels };

    if (mode === 'Raio-X') {
      finalAxisLevels = {
        letramento: {
          current: raioXAnswers.dq_letramento || 3,
          target: Math.min((raioXAnswers.dq_letramento || 3) + 1, 5),
        },
        sintaxe: {
          current: raioXAnswers.dq_sintaxe || 1,
          target: Math.min((raioXAnswers.dq_sintaxe || 1) + 2, 5),
        },
        coesao: {
          current: raioXAnswers.dq_coesao || 1,
          target: Math.min((raioXAnswers.dq_coesao || 1) + 1, 5),
        },
        estrutura: {
          current: raioXAnswers.dq_estrutura || 1,
          target: Math.min((raioXAnswers.dq_estrutura || 1) + 1, 5),
        },
        pontuacao: {
          current: raioXAnswers.dq_pontuacao || 1,
          target: Math.min((raioXAnswers.dq_pontuacao || 1) + 1, 5),
        },
        vocabulario: {
          current: raioXAnswers.dq_vocabulario || 2,
          target: Math.min((raioXAnswers.dq_vocabulario || 2) + 1, 5),
        },
        genero: {
          current: raioXAnswers.dq_genero || 1,
          target: Math.min((raioXAnswers.dq_genero || 1) + 1, 5),
        },
      };
    }

    const selectedPsychoSub = getPsychogenesisSubHypothesisById(selectedPsychogenesisId);
    const targetPsychoSub = getPsychogenesisSubHypothesisById(selectedTargetPsychogenesisId);

    const { trailItems: intervalTrail } = generateGamifiedActivitiesForInterval(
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
      notes: notes.trim(),
      writingSample: writingSample.trim() || undefined,
      writingHypothesis: selectedPsychoSub.subTitle,
      targetWritingHypothesis: targetPsychoSub.subTitle,
      psychogenesisSubHypothesis: selectedPsychoSub.id,
      trail: intervalTrail.length > 0 ? intervalTrail : existingStudent?.trail || [],
    };

    try {
      localStorage.removeItem(DIAGNOSTIC_DRAFT_STORAGE_KEY);
    } catch {}
    onClearDraft?.();

    onSaveStudent(studentToSave);
    onClose();
  };

  const currentPsycho = getPsychogenesisSubHypothesisById(selectedPsychogenesisId);
  const targetPsycho = getPsychogenesisSubHypothesisById(selectedTargetPsychogenesisId);
  const intervalInfo = calculateEvolutionInterval(
    selectedPsychogenesisId,
    selectedTargetPsychogenesisId
  );
  const simpleExplanation = getSimpleRaioXExplanation(
    selectedPsychogenesisId,
    name.trim() || 'o aluno'
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-emerald-200 rounded-3xl w-full max-w-3xl text-slate-900 shadow-2xl my-8 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-3 bg-emerald-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <ActivityIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-emerald-950 tracking-tight">
                {existingStudent
                  ? `Editar Aluno / Reavaliar: ${existingStudent.name}`
                  : 'Mapear Aluno • Raio-X e Trilha Adaptativa'}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 font-medium">
                <span>Defina a hipótese atual (Ponto A) e gere a trilha</span>
                {savedTimeLabel && (
                  <span className="inline-flex items-center gap-1 text-emerald-800 font-bold bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-lg">
                    <Clock className="w-3 h-3" />
                    Salvo às {savedTimeLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPsychoTable(true)}
              className="min-h-[40px] px-3 py-1.5 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              title="Ver tabela de evolução da escrita da Psicogênese (Ferreiro & Teberosky)"
            >
              <Table className="w-4 h-4 text-emerald-700" />
              <span className="hidden sm:inline">Tabela Psicogênese</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-xl hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {draftRestoredNotice && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-950">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Rascunho recuperado automaticamente para você continuar de onde parou.</span>
              </div>
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="text-xs font-bold text-emerald-800 underline hover:text-emerald-950 cursor-pointer"
              >
                Limpar rascunho
              </button>
            </div>
          )}

          {/* Seletor de Modo: Rápido (30 segundos) vs Completo (Raio-X BNCC) */}
          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
              Como deseja fazer este mapeamento?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('Modo Rápido')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  mode === 'Modo Rápido'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold ring-1 ring-emerald-400'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                }`}
              >
                <Zap
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    mode === 'Modo Rápido' ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                />
                <div>
                  <div className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 text-slate-900">
                    Modo Rápido (30s)
                    <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] px-1.5 py-0.5 rounded-md">
                      Recomendado
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1 font-normal">
                    Marque só a hipótese de escrita e cole 1 exemplo do aluno. O app preenche o restante.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode('Raio-X')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  mode === 'Raio-X'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold ring-1 ring-emerald-400'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                }`}
              >
                <Sparkles
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    mode === 'Raio-X' ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                />
                <div>
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-900">
                    Modo Completo (Raio-X)
                  </div>
                  <p className="text-xs text-slate-700 mt-1 font-normal">
                    Checklist completo de Ferreiro + todos os 7 eixos da BNCC detalhados.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Dados básicos + Amostra de escrita */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-emerald-50/40 p-4 rounded-2xl border border-emerald-200">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Apelido ou Iniciais do Aluno (LGPD) *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Biel / G.A.S. (evite nome completo)"
                className="w-full min-h-[42px] bg-white border border-emerald-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Ano Escolar *
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeLevel)}
                className="w-full min-h-[42px] bg-white border border-emerald-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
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
                  className="w-full min-h-[42px] bg-white border border-emerald-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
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
              <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                <FileEdit className="w-3.5 h-3.5 text-emerald-700" />
                Exemplo de Escrita do Aluno (ditado ou frase espontânea)
              </label>
              <textarea
                rows={2}
                value={writingSample}
                onChange={(e) => setWritingSample(e.target.value)}
                placeholder='Ex: "PIPOK" (pipoca), "IOA" (pipoca) ou "O GATO BEBEU LITE"'
                className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-sm font-reading text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Observação Rápida da Professora (opcional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Precisa de apoio visual para separar sílabas."
                className="w-full min-h-[42px] bg-white border border-emerald-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Hipótese de Escrita + Explicação em Linguagem Simples */}
          <div className="bg-emerald-50/60 border border-emerald-300 rounded-2xl p-4 space-y-3.5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-700" />
                <span className="font-bold text-xs uppercase tracking-wider text-emerald-950">
                  Hipótese de Escrita (Ferreiro) • Ponto A e Ponto B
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
              <div>
                <label className="block text-emerald-950 font-bold mb-1.5">
                  Ponto A: Como escreve hoje
                </label>
                <select
                  value={selectedPsychogenesisId}
                  onChange={(e) => handlePointAChange(e.target.value)}
                  className="w-full min-h-[42px] bg-white border border-emerald-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-xs font-bold"
                >
                  <optgroup label="1. PRÉ-SILÁBICA">
                    {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Pré-Silábica').map(
                      (s) => (
                        <option key={s.id} value={s.id}>
                          Pré-Silábica: {s.subTitle}
                        </option>
                      )
                    )}
                  </optgroup>
                  <optgroup label="2. SILÁBICA">
                    {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Silábica').map(
                      (s) => (
                        <option key={s.id} value={s.id}>
                          Silábica: {s.subTitle}
                        </option>
                      )
                    )}
                  </optgroup>
                  <optgroup label="3. SILÁBICA-ALFABÉTICA">
                    {PSYCHOGENESIS_SUB_HYPOTHESES.filter(
                      (s) => s.macroLevel === 'Silábica-Alfabética'
                    ).map((s) => (
                      <option key={s.id} value={s.id}>
                        Silábico-Alfabética: {s.subTitle}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="4. ALFABÉTICA">
                    {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Alfabética').map(
                      (s) => (
                        <option key={s.id} value={s.id}>
                          Alfabética: {s.subTitle}
                        </option>
                      )
                    )}
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-emerald-950 font-bold mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                  Ponto B: Meta (preenchido automaticamente)
                </label>
                <select
                  value={selectedTargetPsychogenesisId}
                  onChange={(e) => setSelectedTargetPsychogenesisId(e.target.value)}
                  className="w-full min-h-[42px] bg-white border border-emerald-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-xs font-bold"
                >
                  <optgroup label="1. PRÉ-SILÁBICA">
                    {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Pré-Silábica').map(
                      (s) => (
                        <option key={s.id} value={s.id}>
                          Pré-Silábica: {s.subTitle}
                        </option>
                      )
                    )}
                  </optgroup>
                  <optgroup label="2. SILÁBICA">
                    {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Silábica').map(
                      (s) => (
                        <option key={s.id} value={s.id}>
                          Silábica: {s.subTitle}
                        </option>
                      )
                    )}
                  </optgroup>
                  <optgroup label="3. SILÁBICA-ALFABÉTICA">
                    {PSYCHOGENESIS_SUB_HYPOTHESES.filter(
                      (s) => s.macroLevel === 'Silábica-Alfabética'
                    ).map((s) => (
                      <option key={s.id} value={s.id}>
                        Silábico-Alfabética: {s.subTitle}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="4. ALFABÉTICA">
                    {PSYCHOGENESIS_SUB_HYPOTHESES.filter((s) => s.macroLevel === 'Alfabética').map(
                      (s) => (
                        <option key={s.id} value={s.id}>
                          Alfabética: {s.subTitle}
                        </option>
                      )
                    )}
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Resumo em Linguagem Simples (Raio-X acessível para Professora e Família) */}
            <div className="bg-white border border-emerald-200 rounded-2xl p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-2">
                <span className="font-extrabold text-emerald-950 text-sm">
                  Leitura em Linguagem Simples
                </span>
                <span className="text-xs font-bold text-emerald-800">
                  Evolução prevista: {intervalInfo.levelsToEvolve} etapa(s) ({currentPsycho.subTitle} → {targetPsycho.subTitle})
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-emerald-50/70 rounded-xl p-3 border border-emerald-100">
                  <div className="font-extrabold text-emerald-900 mb-1">O que já faz</div>
                  <p className="text-slate-800 leading-relaxed">{simpleExplanation.whatStudentDoes}</p>
                </div>
                <div className="bg-amber-50/70 rounded-xl p-3 border border-amber-200">
                  <div className="font-extrabold text-amber-900 mb-1">O que ainda confunde</div>
                  <p className="text-slate-800 leading-relaxed">{simpleExplanation.whatStillConfuses}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <div className="font-extrabold text-slate-900 mb-1">Próximo passo</div>
                  <p className="text-slate-800 leading-relaxed">{simpleExplanation.nextStep}</p>
                </div>
              </div>
            </div>
          </div>

          {/* No Modo Rápido: ajuste fino dos 7 eixos BNCC é opcional e recolhido */}
          {mode === 'Modo Rápido' && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <button
                type="button"
                onClick={() => setShowManualAxesInQuickMode((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-800 cursor-pointer"
              >
                <span>
                  Os 7 eixos da BNCC já foram pré-preenchidos para você. Deseja ajustar manualmente?
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-800 font-extrabold shrink-0 ml-2">
                  {showManualAxesInQuickMode ? 'Ocultar' : 'Ajustar 7 eixos'}
                  {showManualAxesInQuickMode ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>

              {showManualAxesInQuickMode && (
                <div className="space-y-3 mt-4 pt-3 border-t border-slate-200">
                  {COMPETENCE_AXES.map((axis) => {
                    const currentLvl = manualAxisLevels[axis.id]?.current || 1;
                    const targetLvl = manualAxisLevels[axis.id]?.target || 2;
                    return (
                      <div
                        key={axis.id}
                        className="bg-white border border-slate-200 p-3.5 rounded-xl space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs uppercase tracking-wider text-slate-900">
                            {axis.name}
                          </span>
                          <span className="text-xs text-emerald-800 font-bold">
                            Nível {currentLvl} → Nível {targetLvl}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <select
                            value={currentLvl}
                            onChange={(e) => handleManualCurrentChange(axis.id, Number(e.target.value))}
                            className="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900 font-medium"
                          >
                            {axis.levels.map((lvl) => (
                              <option key={lvl.level} value={lvl.level}>
                                Atual • Nível {lvl.level}: {lvl.title}
                              </option>
                            ))}
                          </select>
                          <select
                            value={targetLvl}
                            onChange={(e) => handleManualTargetChange(axis.id, Number(e.target.value))}
                            className="w-full bg-white border border-emerald-300 rounded-xl p-2 text-emerald-950 font-bold"
                          >
                            {axis.levels.map((lvl) => (
                              <option
                                key={lvl.level}
                                value={lvl.level}
                                disabled={lvl.level < currentLvl}
                              >
                                Meta • Nível {lvl.level}: {lvl.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Modo Completo: Raio-X Checklist dos 7 Eixos BNCC */}
          {mode === 'Raio-X' && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex items-center gap-3 text-xs text-emerald-950">
                <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Checklist completo: marque a observação que melhor descreve cada eixo da BNCC para gerar o Raio-X detalhado.
                </span>
              </div>

              <div className="space-y-4">
                {DIAGNOSTIC_QUESTIONS.map((q) => {
                  const axis = COMPETENCE_AXES.find((a) => a.id === q.axisId);
                  const selectedVal = raioXAnswers[q.id] || 1;

                  return (
                    <div
                      key={q.id}
                      className="bg-slate-50/70 border border-slate-200 p-4 rounded-2xl space-y-3"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-black text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md uppercase">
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
                                ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold'
                                : 'bg-white border-slate-200 text-slate-800 hover:border-emerald-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={selectedVal === opt.level}
                              onChange={() => handleRaioXSelect(q.id, opt.level)}
                              className="mt-0.5 text-emerald-700 focus:ring-emerald-600"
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
        <div className="p-4 border-t border-emerald-100 bg-emerald-50/50 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="min-h-[44px] bg-emerald-600 hover:bg-emerald-700 text-white font-black px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 shadow-xs transition-all cursor-pointer"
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


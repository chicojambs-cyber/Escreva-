import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { X, CheckCircle2, AlertTriangle, FileCheck, Sparkles, ArrowRight } from 'lucide-react';
import { Activity, TrailItem, Student } from '../types';

interface ActivityEvaluationModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailItem: TrailItem | null;
  activity: Activity | null;
  student: Student;
  onEvaluateResult: (
    studentId: string,
    trailItemId: string,
    isApproved: boolean,
    isPartial: boolean,
    evaluations: Record<string, 'Sim' | 'Não' | 'Parcial'>
  ) => void;
  onReplaceActivity?: (trailItemId: string) => void;
}

export const ActivityEvaluationModal: React.FC<ActivityEvaluationModalProps> = ({
  isOpen,
  onClose,
  trailItem,
  activity,
  student,
  onEvaluateResult,
  onReplaceActivity,
}) => {
  if (!isOpen || !activity || !trailItem) return null;

  // Criteria evaluation state: Record<CriterionId, 'Sim' | 'Não' | 'Parcial'>
  const [answers, setAnswers] = useState<Record<string, 'Sim' | 'Não' | 'Parcial'>>(() => {
    const defaultAnswers: Record<string, 'Sim' | 'Não' | 'Parcial'> = {};
    activity.criteria?.forEach((c) => {
      defaultAnswers[c.id] = 'Sim';
    });
    return defaultAnswers;
  });

  const [teacherNotes, setTeacherNotes] = useState('');

  const handleOptionChange = (criterionId: string, val: 'Sim' | 'Não' | 'Parcial') => {
    setAnswers((prev) => ({ ...prev, [criterionId]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Determine result
    let hasCriticalFailed = false;
    let simCount = 0;
    let naoCount = 0;
    let parcialCount = 0;

    activity.criteria?.forEach((c) => {
      const ans = answers[c.id];
      if (ans === 'Sim') simCount++;
      if (ans === 'Não') {
        naoCount++;
        if (c.isCritical) hasCriticalFailed = true;
      }
      if (ans === 'Parcial') parcialCount++;
    });

    const isApproved = !hasCriticalFailed && simCount >= (activity.criteria?.length || 1) / 2 && naoCount === 0;
    const isPartial = !isApproved && (parcialCount > 0 || naoCount > 0);

    if (isApproved) {
      // Fire celebration confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#3b82f6', '#f59e0b'],
      });
    }

    onEvaluateResult(student.id, trailItem.id, isApproved, isPartial, answers);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border-2 border-slate-300 w-full max-w-2xl text-slate-900 shadow-2xl my-8 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600/20 text-indigo-700 border border-indigo-300 flex items-center justify-center font-bold">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 uppercase tracking-tight italic">
                Questionário de Avaliação: {activity.title}
              </h2>
              <p className="text-xs text-slate-600 font-mono">
                Aluno: <strong>{student.name}</strong> • Turma: <strong>{student.grade}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 p-1.5 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 bg-white">
          
          <div className="bg-slate-50 border border-slate-200 p-4 space-y-2 font-mono">
            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block">
              Regra de Liberação Condicional:
            </span>
            <p className="text-xs text-slate-700 leading-relaxed">
              - Se o aluno for aprovado: O sistema avança o nível e desbloqueia a próxima etapa.<br />
              - Se for mal avaliado (Reprovado): O sistema gera automaticamente uma <strong>nova atividade de reforço</strong> para o aluno tentar novamente até ser aprovado.
            </p>
          </div>

          {/* Criteria Checklist */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest font-mono">
                Checklist de Observação do Professor:
              </h3>
              {onReplaceActivity && (
                <button
                  type="button"
                  onClick={() => {
                    onReplaceActivity(trailItem.id);
                    onClose();
                  }}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 flex items-center gap-1 cursor-pointer font-mono"
                >
                  <span>Trocar Atividade</span>
                </button>
              )}
            </div>

            {activity.criteria?.map((crit, idx) => {
              const currentAns = answers[crit.id] || 'Sim';

              return (
                <div
                  key={crit.id}
                  className={`p-4 border transition-all ${
                    crit.isCritical
                      ? 'bg-amber-50/60 border-amber-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                      <span className="text-indigo-600 font-mono">{idx + 1}.</span>
                      {crit.question}
                    </p>
                    {crit.isCritical && (
                      <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black px-2 py-0.5 font-mono uppercase tracking-wider shrink-0">
                        Critério Crítico
                      </span>
                    )}
                  </div>

                  {/* Choice Buttons */}
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                    <button
                      type="button"
                      onClick={() => handleOptionChange(crit.id, 'Sim')}
                      className={`py-2 px-3 border text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        currentAns === 'Sim'
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                          : 'bg-white border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Sim</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOptionChange(crit.id, 'Parcial')}
                      className={`py-2 px-3 border text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        currentAns === 'Parcial'
                          ? 'bg-amber-500 text-slate-950 font-extrabold border-amber-600 shadow-xs'
                          : 'bg-white border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Parcial</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOptionChange(crit.id, 'Não')}
                      className={`py-2 px-3 border text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        currentAns === 'Não'
                          ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                          : 'bg-white border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Não (Gera Reforço)</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-1 font-mono">
              Observações do Professor:
            </label>
            <textarea
              rows={2}
              value={teacherNotes}
              onChange={(e) => setTeacherNotes(e.target.value)}
              placeholder="Ex: Aluno fez a atividade em 15 minutos na aula. Apresentou dúvida na formação da segunda frase."
              className="w-full bg-white border border-slate-300 p-3 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-mono"
            />
          </div>

        </form>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between font-mono">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-white hover:bg-emerald-50 border border-emerald-300 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleSubmit}
            className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-5 py-2.5 text-xs uppercase tracking-wider flex items-center gap-2 shadow-xs transition-all cursor-pointer border border-emerald-500"
          >
            <span>Salvar Avaliação &amp; Atualizar Trilha</span>
            <ArrowRight className="w-4 h-4 text-slate-950" />
          </button>
        </div>

      </div>
    </div>
  );
};

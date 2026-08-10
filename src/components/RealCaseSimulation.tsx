import React, { useState } from 'react';
import { Play, CheckCircle2, AlertTriangle, ArrowRight, RotateCcw, Calendar, User, Sparkles, Printer, FileCheck } from 'lucide-react';
import { PEDRO_REAL_SIMULATION } from '../data/simulations';

interface RealCaseSimulationProps {
  onRunPedroSimulationInApp: () => void;
}

export const RealCaseSimulation: React.FC<RealCaseSimulationProps> = ({
  onRunPedroSimulationInApp,
}) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const currentStep = PEDRO_REAL_SIMULATION[activeStepIndex];

  return (
    <div className="space-y-6">
      
      {/* Simulation Console Header */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-none p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-none bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center shrink-0">
              <Play className="w-6 h-6 text-amber-400 fill-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-none font-mono">
                  Caso Prático (5 Dias)
                </span>
              </div>
              <h1 className="text-2xl font-black text-white mt-1 uppercase italic tracking-tight">
                O Caso do Aluno Pedro (4º Ano)
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Veja como a professora Maria destrava a escrita do aluno Pedro em 5 dias na escola pública usando o Escreva+.
              </p>
            </div>
          </div>

          <button
            onClick={onRunPedroSimulationInApp}
            className="bg-amber-300 hover:bg-amber-200 text-slate-950 font-black px-4 py-2.5 rounded-none text-xs uppercase tracking-wider flex items-center gap-2 shadow-xs cursor-pointer shrink-0 border border-amber-400"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Aplicar Estado do Pedro na App</span>
          </button>
        </div>

        {/* Stepper Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-6 pt-4 border-t border-slate-800">
          {PEDRO_REAL_SIMULATION.map((s, idx) => (
            <button
              key={s.stepIndex}
              onClick={() => setActiveStepIndex(idx)}
              className={`p-3 rounded-none border text-left transition-all cursor-pointer ${
                activeStepIndex === idx
                  ? 'bg-indigo-600 text-white font-bold border-indigo-500'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="text-[10px] uppercase opacity-80 font-mono tracking-widest">
                {s.dayLabel}
              </div>
              <div className="text-xs font-bold uppercase tracking-wider truncate mt-0.5 font-mono">
                Passo {s.stepIndex}: {s.title.split(' ')[0]}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Active Step Detailed Card (Clean Light Canvas) */}
      <div className="bg-white border border-slate-200 rounded-none p-6 shadow-xs space-y-6">
        
        {/* Step Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-none bg-slate-900 text-white flex items-center justify-center font-black text-xs font-mono">
              {currentStep.stepIndex}
            </span>
            <div>
              <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-black px-2 py-0.5 rounded-none uppercase font-mono tracking-wider">
                {currentStep.dayLabel}
              </span>
              <h2 className="text-base font-bold text-slate-900 mt-1">{currentStep.title}</h2>
            </div>
          </div>

          <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs px-3 py-1 rounded-none font-bold font-mono uppercase tracking-wider">
            {currentStep.badge}
          </span>
        </div>

        {/* Narrative & Action Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          
          <div className="bg-slate-50 p-4 rounded-none border border-slate-200 space-y-2">
            <span className="text-[10px] text-indigo-600 font-black uppercase tracking-widest block font-mono">
              👩‍🏫 Ação da Professora Maria:
            </span>
            <p className="text-slate-800 leading-relaxed font-medium">
              {currentStep.description}
            </p>
            <div className="bg-white p-2.5 rounded-none border border-slate-200 text-slate-900 mt-2 font-mono">
              <strong>Resultado no Papel:</strong> {currentStep.teacherAction}
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-none border border-slate-200 space-y-2">
            <span className="text-[10px] text-emerald-700 font-black uppercase tracking-widest block font-mono">
              ⚡ Reação Automática do Escreva+:
            </span>
            <p className="text-slate-800 leading-relaxed font-medium">
              {currentStep.systemReaction}
            </p>
            <div className="bg-white p-2.5 rounded-none border border-slate-200 text-slate-800 mt-2 font-mono">
              <strong>Atividade do Momento:</strong> {currentStep.activityTitle} ({currentStep.activityDifficulty})
            </div>
          </div>

        </div>

        {/* Preset Evaluation Questionnaire Preview if present */}
        {currentStep.evaluationsPreset && (
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-none space-y-3">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block font-mono">
              Questionário de Avaliação Embutido na Plataforma (Respostas da Maria):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
              {Object.entries(currentStep.evaluationsPreset).map(([key, val]) => (
                <div key={key} className="bg-white p-2.5 rounded-none border border-slate-200 flex justify-between items-center">
                  <span className="text-slate-700 text-[11px] font-bold">{key}:</span>
                  <span
                    className={`font-black px-2 py-0.5 rounded-none text-[10px] uppercase ${
                      val === 'Sim'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : val === 'Parcial'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stepper Navigation Controls */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={() => setActiveStepIndex((prev) => Math.max(prev - 1, 0))}
            disabled={activeStepIndex === 0}
            className="px-4 py-2 rounded-none text-xs font-bold uppercase tracking-wider text-emerald-700 bg-white border border-emerald-300 hover:bg-emerald-50 disabled:opacity-40 transition-all cursor-pointer font-mono"
          >
            Anterior
          </button>

          <span className="text-xs text-slate-600 font-mono font-bold">
            Passo {activeStepIndex + 1} de {PEDRO_REAL_SIMULATION.length}
          </span>

          <button
            onClick={() =>
              setActiveStepIndex((prev) =>
                Math.min(prev + 1, PEDRO_REAL_SIMULATION.length - 1)
              )
            }
            disabled={activeStepIndex === PEDRO_REAL_SIMULATION.length - 1}
            className="bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black px-4 py-2 rounded-none text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xs disabled:opacity-40 transition-all cursor-pointer font-mono border border-indigo-400"
          >
            <span>Próximo Dia</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-950" />
          </button>
        </div>

      </div>

    </div>
  );
};

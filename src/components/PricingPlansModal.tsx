import React, { useState } from 'react';
import { PRICING_PLANS, ORDER_BUMPS } from '../data/initialData';
import { Award, Check, Sparkles, ShoppingBag, ArrowRight, ShieldCheck, HeartHandshake } from 'lucide-react';

export const PricingPlansModal: React.FC = () => {
  const [selectedPlanId, setSelectedPlanId] = useState('profissional');

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header Banner Console */}
      <div className="text-center max-w-3xl mx-auto space-y-3 bg-slate-900 border border-slate-800 text-white p-6 shadow-xl rounded-none">
        <span className="bg-indigo-600/20 text-indigo-300 text-[10px] px-3 py-1 rounded-none font-black uppercase tracking-widest border border-indigo-500/40 font-mono">
          Modelo de Negócio &amp; Assinaturas
        </span>
        <h1 className="text-2xl font-black text-white uppercase italic tracking-tight">
          Planos Acessíveis para Professores
        </h1>
        <p className="text-slate-400 text-xs leading-relaxed">
          O ticket de entrada (Starter a R$ 37/mês) custa menos de R$ 2 por aluno ao mês. Transforme sua turma inteira com precisão pedagógica.
        </p>
      </div>

      {/* Plans Grid (Clean Light Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {PRICING_PLANS.map((plan) => {
          const isSelected = selectedPlanId === plan.id;

          return (
            <div
              key={plan.id}
              onClick={() => setSelectedPlanId(plan.id)}
              className={`rounded-none p-6 border transition-all cursor-pointer flex flex-col justify-between relative shadow-xs ${
                plan.isPopular
                  ? 'bg-white border-2 border-indigo-600 shadow-md ring-1 ring-indigo-600/30'
                  : 'bg-white border-slate-200 hover:border-indigo-400'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white font-black text-[10px] px-3 py-0.5 rounded-none uppercase tracking-widest font-mono">
                  Mais Escolhido
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{plan.tagline}</p>
                </div>

                <div className="flex items-baseline gap-1 font-mono">
                  <span className="text-3xl font-black text-slate-900">{plan.priceMonthly}</span>
                  <span className="text-xs text-slate-500 font-bold">/mês</span>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-slate-100 text-xs text-slate-700">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6">
                <button
                  className={`w-full py-2.5 rounded-none font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    plan.isPopular
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs font-mono'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-mono'
                  }`}
                >
                  <span>Assinar {plan.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Bumps & Upsells Section */}
      <div className="max-w-6xl mx-auto bg-slate-900 border border-slate-800 text-white rounded-none p-6 shadow-xl space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-black text-white uppercase italic tracking-tight">
              Order Bumps e Ofertas de Expansão (Upsells)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Recursos adicionais estratégicos para reforçar a biblioteca pedagógica do professor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ORDER_BUMPS.map((bump) => (
            <div
              key={bump.id}
              className="bg-slate-950 border border-slate-800 rounded-none p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white">{bump.title}</h3>
                  <span className="text-emerald-400 font-mono text-xs font-bold">{bump.price}</span>
                </div>
                <p className="text-xs text-slate-400">{bump.description}</p>
              </div>

              <button className="w-full bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs uppercase tracking-wider py-2 rounded-none border border-slate-700 font-mono cursor-pointer transition-all">
                + Adicionar ao Pedido
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Cold Traffic Hook Copywriting */}
      <div className="max-w-6xl mx-auto bg-slate-900 border border-slate-800 text-white rounded-none p-6 space-y-3 shadow-xl">
        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block font-mono">
          📣 Hook Principal de Anúncios (Tráfego Frio - Anúncios Meta/Google):
        </span>
        <p className="text-xs text-slate-300 italic leading-relaxed font-mono">
          "Você tem um aluno que não evolui na escrita e não sabe por onde começar? Não é culpa sua. É porque você não tem um diagnóstico preciso. Veja em 2 minutos exatamente onde seu aluno travou e receba uma trilha de atividades que destrava a escrita em 4 semanas."
        </p>
      </div>

    </div>
  );
};

import React from 'react';
import {
  Check,
  Building2,
  User,
  Award,
  Landmark,
  ExternalLink,
  MessageSquare,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { HOTMART_MONTHLY_URL, HOTMART_ANNUAL_URL } from './GlobalTrialGate';

interface PricingPlansModalProps {
  onRequestPilot?: (plan: 'escola_piloto' | 'escola' | 'rede_secretaria') => void;
  onOpenSupport?: () => void;
}

export const PricingPlansModal: React.FC<PricingPlansModalProps> = ({
  onRequestPilot,
  onOpenSupport
}) => {
  return (
    <div className="space-y-8 pb-8">
      {/* Cabeçalho Claro B2C vs B2B */}
      <div className="text-center max-w-3xl mx-auto space-y-3 bg-emerald-50 border border-emerald-200 text-slate-900 p-6 sm:p-8 rounded-3xl shadow-xs">
        <span className="bg-emerald-100 text-emerald-900 text-[10px] px-3 py-1 rounded-xl font-black uppercase tracking-widest border border-emerald-300 font-mono inline-block">
          Planos &amp; Contratação • B2C &amp; B2B 2027
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-emerald-950 tracking-tight">
          Escolha o Plano Ideal para Você ou Sua Escola
        </h2>
        <p className="text-emerald-900 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto font-medium">
          Modalidades transparentes para <strong>uso individual da professora (Hotmart)</strong> ou para{' '}
          <strong>escolas particulares e secretarias municipais</strong> com piloto gratuito de 7 dias e proposta institucional.
        </p>
      </div>

      {/* Grid dos 4 Planos Oficiais */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 max-w-7xl mx-auto items-stretch">
        {/* 1. PROFESSOR (B2C via Hotmart) */}
        <div className="rounded-3xl p-6 bg-white border-2 border-emerald-200 hover:border-emerald-400 transition flex flex-col justify-between shadow-xs space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase tracking-wider">
                <User className="w-3.5 h-3.5 text-emerald-700" />
                <span>B2C • Uso Individual</span>
              </span>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Hotmart</span>
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900 uppercase">PROFESSOR</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-medium">
                Para professoras que querem usar com suas turmas, sem depender da escola.
              </p>
            </div>

            <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 space-y-1">
              <div className="flex items-baseline gap-1 font-mono">
                <span className="text-2xl font-black text-emerald-950">R$ 29,90</span>
                <span className="text-xs font-bold text-emerald-800">por mês</span>
              </div>
              <p className="text-xs font-extrabold text-emerald-800 font-mono">
                ou R$ 250 por ano
              </p>
              <p className="text-[11px] text-slate-600 pt-1">
                Acesso individual para 1 professora, com suas turmas.
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Diagnóstico de Ferreiro + Raio-X e Trilha Adaptativa</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>355 fichas em 7 eixos BNCC + gerador de redação A4</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>8 jogos coletivos prontos para lousa e impressão</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Compra direta e liberação via Hotmart</span>
              </li>
            </ul>
          </div>

          <div className="pt-2 space-y-2">
            <a
              href={HOTMART_MONTHLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 bg-white hover:bg-emerald-50 text-emerald-950 border-2 border-emerald-600 font-black text-xs tracking-wide rounded-xl transition flex items-center justify-center gap-2 shadow-2xs"
            >
              <span>Assinar mensal — R$ 29,90/mês</span>
              <ExternalLink className="w-4 h-4 text-emerald-700 shrink-0" />
            </a>
            <a
              href={HOTMART_ANNUAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs tracking-wide rounded-xl transition flex items-center justify-center gap-2 shadow-xs"
            >
              <span>Assinar anual — R$ 250/ano</span>
              <ExternalLink className="w-4 h-4 text-emerald-100 shrink-0" />
            </a>
          </div>
        </div>

        {/* 2. ESCOLA PILOTO FUNDADORA (B2B, só 3 vagas — SEM Hotmart) */}
        <div className="rounded-3xl p-6 bg-emerald-50/70 border-2 border-emerald-600 transition flex flex-col justify-between shadow-md relative space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-[10px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                <span>B2B • Só 3 vagas</span>
              </span>
              <span className="text-[10px] font-black text-emerald-800 uppercase">Lançamento 2027</span>
            </div>

            <div>
              <h3 className="text-lg font-black text-emerald-950 uppercase">ESCOLA PILOTO FUNDADORA</h3>
              <p className="text-xs text-slate-700 mt-1.5 leading-relaxed font-medium">
                Preço de lançamento para as 3 primeiras escolas. Após o piloto, o valor passa para o plano Escola.
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-emerald-300 space-y-1 shadow-2xs">
              <div className="flex items-baseline gap-1 font-mono">
                <span className="text-2xl font-black text-emerald-950">R$ 297</span>
                <span className="text-xs font-bold text-emerald-800">por mês</span>
              </div>
              <p className="text-[11px] font-extrabold text-emerald-800">
                por escola, no plano anual • até 5 turmas de Fundamental I
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-800 pt-2 border-t border-emerald-200">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Até 5 turmas de Ensino Fundamental I (1º ao 5º ano)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Inclui implantação e treinamento ao vivo de 1 hora</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Suporte dedicado por WhatsApp</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>White label da escola (logo, cabeçalho A4, PDF e .DOC)</span>
              </li>
            </ul>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onRequestPilot?.('escola_piloto')}
              className="w-full py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>Solicitar proposta e piloto de 7 dias</span>
            </button>
          </div>
        </div>

        {/* 3. ESCOLA (B2B padrão após piloto — SEM Hotmart) */}
        <div className="rounded-3xl p-6 bg-white border-2 border-emerald-200 hover:border-emerald-400 transition flex flex-col justify-between shadow-xs space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase tracking-wider">
                <Award className="w-3.5 h-3.5 text-emerald-700" />
                <span>B2B Padrão</span>
              </span>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Após o piloto</span>
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900 uppercase">ESCOLA</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-medium">
                Plano institucional padrão para escolas particulares após o encerramento das 3 vagas de piloto fundador.
              </p>
            </div>

            <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 space-y-1">
              <div className="flex items-baseline gap-1 font-mono">
                <span className="text-2xl font-black text-emerald-950">R$ 497</span>
                <span className="text-xs font-bold text-emerald-800">por mês</span>
              </div>
              <p className="text-[11px] font-extrabold text-emerald-800">
                por escola, no plano anual • até 5 turmas de Fundamental I
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Até 5 turmas de Fundamental I (turmas extras sob consulta)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Inclui implantação, treinamento e suporte</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Painel da Coordenação com Raio-X e cobertura BNCC</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Dados isolados por escola + identidade visual nas fichas</span>
              </li>
            </ul>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onRequestPilot?.('escola')}
              className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>Solicitar proposta e piloto de 7 dias</span>
            </button>
          </div>
        </div>

        {/* 4. REDE / SECRETARIA (Sob consulta — SEM preço e SEM Hotmart) */}
        <div className="rounded-3xl p-6 bg-white border-2 border-emerald-200 hover:border-emerald-400 transition flex flex-col justify-between shadow-xs space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase tracking-wider">
                <Landmark className="w-3.5 h-3.5 text-emerald-700" />
                <span>Redes &amp; Municípios</span>
              </span>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Sob medida</span>
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900 uppercase">REDE / SECRETARIA</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-medium">
                Implantação padronizada para redes de escolas privadas ou secretarias municipais de educação (1º ao 5º ano).
              </p>
            </div>

            <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 space-y-1">
              <div className="font-mono text-2xl font-black text-emerald-950">
                Sob consulta
              </div>
              <p className="text-[11px] font-bold text-emerald-800">
                Proposta personalizada por número de escolas e turmas
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Múltiplas unidades escolares com dados isolados</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>White label completo por unidade da rede</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Capacitação da equipe técnica e coordenação pedagógica</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Adequação documental para contratação institucional e LGPD</span>
              </li>
            </ul>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onRequestPilot?.('rede_secretaria')}
              className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Falar com a coordenação comercial</span>
            </button>
          </div>
        </div>
      </div>

      {/* Nota clara separando quem já é cliente vs nova escola piloto */}
      <div className="max-w-7xl mx-auto bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-700 space-y-0.5">
            <p className="font-black text-emerald-950">
              Escolas e Secretarias não contratam pelo checkout da Hotmart
            </p>
            <p>
              Todo atendimento institucional segue com Termo de Teste de 7 Dias, demonstração com Raio-X de turma real e proposta formal para fevereiro de 2027.
            </p>
          </div>
        </div>

        {onOpenSupport && (
          <button
            type="button"
            onClick={onOpenSupport}
            className="px-4 py-2 bg-white hover:bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-extrabold rounded-xl shrink-0 cursor-pointer"
          >
            Já comprei ou estou no piloto • Falar com o Administrador
          </button>
        )}
      </div>
    </div>
  );
};

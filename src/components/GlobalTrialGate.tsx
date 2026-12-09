import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  LogIn,
  HelpCircle,
  ShieldCheck,
  Lock,
  Sparkles,
  LogOut,
  Building2
} from 'lucide-react';
import { BuyerSupportModal } from './BuyerSupportModal';
import { PilotRequestModal } from './LgpdModals';
import { sendPilotRequest } from '../lib/firebase';
import { PilotRequest } from '../types';

export const HOTMART_MONTHLY_URL = 'https://go.hotmart.com/V106919347A?off=x31sxd77';
export const HOTMART_ANNUAL_URL =
  'https://hotmart.com/pt-br/marketplace/produtos/escreva/V106919347A?off=wb0jqjrj';
export const HOTMART_CHECKOUT_URL = HOTMART_ANNUAL_URL;
export const TRIAL_DURATION_DAYS = 7;
export const TRIAL_DURATION_MS = TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000;
export const STORAGE_TRIAL_START_KEY = 'escreva_plus_enterprise_trial_start';

export interface TrialTimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  totalMs: number;
}

export function calculateTrialTimeLeft(trialStart: number): TrialTimeLeft {
  const elapsed = Date.now() - trialStart;
  const remaining = TRIAL_DURATION_MS - elapsed;

  if (remaining <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
      totalMs: 0
    };
  }

  return {
    days: Math.floor(remaining / (1000 * 60 * 60 * 24)),
    hours: Math.floor((remaining / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((remaining / (1000 * 60)) % 60),
    seconds: Math.floor((remaining / 1000) % 60),
    isExpired: false,
    totalMs: remaining
  };
}

interface GlobalTrialBarProps {
  trialStart: number;
  timeLeft: TrialTimeLeft;
  isMasterAdmin: boolean;
  onSimulateExpired: () => void;
  onResetTrial: () => void;
}

export const GlobalTrialBar: React.FC<GlobalTrialBarProps> = ({
  trialStart,
  timeLeft,
  isMasterAdmin,
  onSimulateExpired,
  onResetTrial
}) => {
  const endDateStr = new Date(trialStart + TRIAL_DURATION_MS).toLocaleDateString('pt-BR');

  return (
    <div className="w-full bg-emerald-100/90 border-b border-emerald-200 text-emerald-950 no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[11px] font-black shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-emerald-100" />
            <span>Piloto / Avaliação (7 dias)</span>
          </span>

          <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-emerald-200 font-mono text-xs font-black text-emerald-950 shadow-2xs">
            <span>{String(timeLeft.days).padStart(2, '0')}d</span>
            <span className="text-emerald-500">:</span>
            <span>{String(timeLeft.hours).padStart(2, '0')}h</span>
            <span className="text-emerald-500">:</span>
            <span>{String(timeLeft.minutes).padStart(2, '0')}m</span>
            <span className="text-emerald-500">:</span>
            <span>{String(timeLeft.seconds).padStart(2, '0')}s</span>
          </div>

          <span className="text-[11px] font-semibold text-emerald-900 hidden md:inline">
            Válido até <strong>{endDateStr}</strong>
          </span>
        </div>

        {isMasterAdmin && (
          <div className="flex items-center gap-1.5 bg-white/90 px-2 py-1 rounded-xl border border-emerald-300">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1 pr-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              ADM Master
            </span>
            <button
              type="button"
              onClick={onSimulateExpired}
              className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-950 text-[11px] font-bold rounded-lg border border-amber-300 transition cursor-pointer"
              title="Visualizar a tela inteira de bloqueio após os 7 dias"
            >
              Simular expiração (7d)
            </button>
            <button
              type="button"
              onClick={onResetTrial}
              className="px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 text-[11px] font-bold rounded-lg border border-emerald-300 transition flex items-center gap-1 cursor-pointer"
              title="Reiniciar contagem de 7 dias corridos"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reiniciar teste</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface TrialExpiredFullscreenProps {
  trialStart: number;
  isBlockedByLicense?: boolean;
  userEmail?: string | null;
  isLoggedIn: boolean;
  isMasterAdmin: boolean;
  onSwitchAccount: () => void;
  onLogout?: () => void;
  onResetTrial: () => void;
  onExitSimulation?: () => void;
  notify?: (msg: string) => void;
}

export const TrialExpiredFullscreen: React.FC<TrialExpiredFullscreenProps> = ({
  trialStart,
  isBlockedByLicense = false,
  userEmail,
  isLoggedIn,
  isMasterAdmin,
  onSwitchAccount,
  onLogout,
  onResetTrial,
  onExitSimulation,
  notify = () => {}
}) => {
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isPilotModalOpen, setIsPilotModalOpen] = useState(false);

  const startDateStr = new Date(trialStart).toLocaleDateString('pt-BR');
  const endDateStr = new Date(trialStart + TRIAL_DURATION_MS).toLocaleDateString('pt-BR');

  const handlePilotSubmit = async (req: PilotRequest) => {
    try {
      await sendPilotRequest(req);
    } catch {
      // fallback local
    }
    notify('Solicitação de piloto B2B registrada com sucesso!');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-emerald-50 via-white to-emerald-100 flex flex-col justify-between text-slate-900 font-sans">
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-xs border border-emerald-700">
            E+
          </div>
          <div>
            <span className="font-black text-lg text-emerald-950 tracking-tight block leading-tight">
              Escreva+
            </span>
            <span className="text-[11px] font-bold text-slate-600">
              Plataforma Pedagógica de Intervenção Textual
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isLoggedIn && userEmail && (
            <span className="text-xs font-bold text-emerald-950 bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-xl">
              {userEmail}
            </span>
          )}
          <button
            type="button"
            onClick={isLoggedIn && onLogout ? onLogout : onSwitchAccount}
            className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 text-xs font-extrabold rounded-xl border border-emerald-200 shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
          >
            {isLoggedIn ? <LogOut className="w-3.5 h-3.5 text-emerald-700" /> : <LogIn className="w-3.5 h-3.5 text-emerald-700" />}
            <span>{isLoggedIn ? 'Trocar Conta / Sair' : 'Já sou cliente • Entrar'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="max-w-4xl w-full bg-white rounded-3xl border-2 border-emerald-200 shadow-xl p-6 sm:p-10 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-emerald-100 text-emerald-800 mx-auto border border-emerald-200 shadow-inner">
            {isBlockedByLicense ? (
              <Lock className="w-10 h-10 text-emerald-700" />
            ) : (
              <Clock className="w-10 h-10 text-emerald-700" />
            )}
          </div>

          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-xl text-xs font-black uppercase tracking-wider bg-amber-100 text-amber-950 border border-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              {isBlockedByLicense ? 'Acesso Aguardando Liberação de Licença' : 'Período de Piloto (7 Dias) Finalizado'}
            </span>

            <h1 className="text-3xl sm:text-4xl font-display font-black text-slate-900">
              {isBlockedByLicense ? 'Licença necessária para continuar' : 'O período de teste acabou'}
            </h1>

            <p className="text-sm sm:text-base text-slate-700 max-w-2xl mx-auto font-medium leading-relaxed">
              {isBlockedByLicense ? (
                <>
                  Sua conta está sem licença ativa. Se você é escola ou secretaria, solicite sua proposta institucional para 2027. Se é professora individual, contrate o plano Professor na Hotmart.
                </>
              ) : (
                <>
                  Os <strong>7 dias corridos</strong> de teste gratuito ({startDateStr} a {endDateStr}) foram concluídos. Todos os dados seguem preservados com segurança. Escolha como deseja continuar:
                </>
              )}
            </p>
          </div>

          {isMasterAdmin && (
            <div className="max-w-md mx-auto bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 block">
                Temporizador de Avaliação (Visão ADM Master)
              </span>
              <div className="grid grid-cols-4 gap-2 font-mono">
                {[
                  { label: 'Dias', val: '00' },
                  { label: 'Horas', val: '00' },
                  { label: 'Min', val: '00' },
                  { label: 'Seg', val: '00' }
                ].map((item) => (
                  <div
                    key={item.label}
                    className="bg-white border border-emerald-200 rounded-xl py-2 px-1 shadow-2xs"
                  >
                    <span className="text-xl sm:text-2xl font-black text-slate-900 block leading-none">
                      {item.val}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-emerald-700 mt-1 block">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SEPARAÇÃO CLARA B2B (ESCOLA) VS B2C (PROFESSOR HOTMART) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left pt-2">
            <div className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-200 text-emerald-950 px-2.5 py-0.5 rounded-lg inline-block">
                  Para Escolas e Redes (B2B 2027)
                </span>
                <h3 className="text-base font-black text-emerald-950">
                  Escola Piloto Fundadora (R$ 297/mês anual) ou Escola (R$ 497/mês)
                </h3>
                <p className="text-xs text-slate-700">
                  Escolas não contratam pela Hotmart. Solicite sua proposta para 2027 com implantação, treinamento de 1h e suporte por WhatsApp.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPilotModalOpen(true)}
                className="w-full py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>Quero ser escola piloto / Pedir proposta</span>
              </button>
            </div>

            <div className="bg-white border border-emerald-200 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-lg inline-block">
                  Para Professora Individual (B2C • Hotmart)
                </span>
                <h3 className="text-base font-black text-slate-900">
                  Plano Professor — R$ 29,90 por mês ou R$ 250 por ano
                </h3>
                <p className="text-xs text-slate-600">
                  Para professoras que querem usar com suas turmas, sem depender da escola.
                </p>
              </div>
              <div className="space-y-2">
                <a
                  href={HOTMART_MONTHLY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 bg-white hover:bg-emerald-50 text-emerald-950 border-2 border-emerald-600 font-black text-xs rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <span>Assinar mensal — R$ 29,90/mês</span>
                  <ExternalLink className="w-4 h-4 text-emerald-700 shrink-0" />
                </a>
                <a
                  href={HOTMART_ANNUAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <span>Assinar anual — R$ 250/ano</span>
                  <ExternalLink className="w-4 h-4 text-emerald-100 shrink-0" />
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-emerald-100 pt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onSwitchAccount}
              className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 text-xs font-extrabold rounded-xl border border-emerald-200 transition flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>Já comprei! Entrar com minha conta</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSupportOpen(true)}
              className="px-4 py-2.5 bg-white hover:bg-emerald-50 text-slate-800 text-xs font-extrabold rounded-xl border border-slate-300 transition flex items-center gap-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-emerald-700" />
              <span>Falar com o Administrador (para quem já comprou ou está no piloto)</span>
            </button>
          </div>
        </div>
      </main>

      {isMasterAdmin && (
        <footer className="w-full max-w-4xl mx-auto px-4 pb-6">
          <div className="bg-emerald-100 border-2 border-emerald-400 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-black text-emerald-950">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
              <span>Painel Exclusivo do ADM Master (visível somente para o administrador)</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onResetTrial}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reiniciar teste (7 dias)</span>
              </button>

              {onExitSimulation && (
                <button
                  type="button"
                  onClick={onExitSimulation}
                  className="px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-extrabold rounded-xl border border-emerald-300 transition cursor-pointer"
                >
                  Sair da simulação
                </button>
              )}
            </div>
          </div>
        </footer>
      )}

      <BuyerSupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
        initialEmail={userEmail || ''}
      />

      <PilotRequestModal
        isOpen={isPilotModalOpen}
        initialPlan="escola_piloto"
        onClose={() => setIsPilotModalOpen(false)}
        onSubmitRequest={handlePilotSubmit}
      />
    </div>
  );
};

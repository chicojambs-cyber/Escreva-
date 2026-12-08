import React from 'react';
import { 
  LogIn, 
  ShieldCheck, 
  Cloud, 
  Sparkles, 
  AlertTriangle, 
  ExternalLink, 
  RotateCw, 
  CheckCircle2, 
  X, 
  Database,
  Smartphone,
  Info
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: () => Promise<void>;
  isLoading: boolean;
  errorInfo: {
    title: string;
    message: string;
    code?: string;
    isPopupBlocked?: boolean;
  } | null;
  onClearError: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLogin,
  isLoading,
  errorInfo,
  onClearError,
}) => {
  if (!isOpen) return null;

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-emerald-100 overflow-hidden flex flex-col">
        
        {/* Header com identidade Escreva+ */}
        <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 p-5 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            title="Fechar janela"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center border border-white/30 backdrop-blur-xs shadow-inner">
              <ShieldCheck className="w-6 h-6 text-emerald-200" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-200 block">
                Área do Professor
              </span>
              <h2 className="font-display text-xl font-black tracking-tight text-white">
                Autenticação &amp; Banco Privado
              </h2>
            </div>
          </div>
        </div>

        {/* Conteúdo Principal */}
        <div className="p-6 space-y-5 bg-emerald-50/20">
          
          {/* Mensagem de Erro (Se houver) */}
          {errorInfo && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 space-y-2.5 animate-in fade-in zoom-in-95">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <h4 className="font-extrabold text-rose-950 text-sm">{errorInfo.title}</h4>
                  <p className="leading-relaxed text-rose-800">{errorInfo.message}</p>
                  {errorInfo.code && (
                    <span className="inline-block font-mono text-[10px] bg-rose-100/80 px-2 py-0.5 rounded border border-rose-200 text-rose-700">
                      Código: {errorInfo.code}
                    </span>
                  )}
                </div>
              </div>

              {/* Dica para Pop-up Bloqueado ou iFrame */}
              {(errorInfo.isPopupBlocked || isInIframe) && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-[11px] text-amber-900 space-y-2 mt-2">
                  <div className="flex items-center space-x-1.5 font-bold text-amber-950">
                    <Info className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Dica para navegação em tela embutida (Preview):</span>
                  </div>
                  <p className="leading-relaxed">
                    Navegadores com proteção estrita podem bloquear pop-ups de login dentro de janelas embutidas. 
                    Abrir o aplicativo em uma <strong>nova aba</strong> resolve esse bloqueio instantaneamente.
                  </p>
                  <button
                    type="button"
                    onClick={() => window.open(window.location.href, '_blank')}
                    className="w-full py-2 px-3 bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold rounded-lg border border-amber-300 flex items-center justify-center space-x-1.5 transition cursor-pointer shadow-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir Escreva+ em Nova Aba</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Vantagens do Banco de Dados Privado */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-950 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Vantagens do Acesso Seguro:</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 bg-white rounded-xl border border-emerald-100 shadow-2xs space-y-1">
                <div className="flex items-center space-x-1.5 text-emerald-800 font-bold text-xs">
                  <Database className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Espaço Exclusivo</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Seus alunos e trilhas salvos em uma coleção isolada do Firestore protegida por regras estritas.
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-100 shadow-2xs space-y-1">
                <div className="flex items-center space-x-1.5 text-emerald-800 font-bold text-xs">
                  <Cloud className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Sincronização Nuvem</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Atualizações em tempo real sincronizadas automaticamente entre computadores e tablets.
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-100 shadow-2xs space-y-1">
                <div className="flex items-center space-x-1.5 text-emerald-800 font-bold text-xs">
                  <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Acesso em Qualquer Lugar</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Entre na escola ou em casa sem perder nenhum diagnóstico ou ficha personalizada.
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-100 shadow-2xs space-y-1">
                <div className="flex items-center space-x-1.5 text-emerald-800 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>100% Compatível Offline</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Mesmo sem internet, cópias locais (IndexedDB) mantêm suas atividades salvas.
                </p>
              </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2.5 border-t border-emerald-100">
            <button
              type="button"
              onClick={() => {
                onClearError();
                onClose();
              }}
              className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer order-2 sm:order-1"
            >
              Continuar no Modo Local
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={onLogin}
              className={`w-full sm:w-auto px-6 py-3 bg-emerald-700 hover:bg-emerald-600 active:scale-98 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md border border-emerald-800 flex items-center justify-center space-x-2 transition cursor-pointer order-1 sm:order-2 ${
                isLoading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin text-emerald-200" />
                  <span>Conectando ao Google...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 text-amber-300" />
                  <span>Entrar com Conta Google</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

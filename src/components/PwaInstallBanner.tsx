import React, { useState, useEffect } from 'react';
import { Download, Monitor, Smartphone, CheckCircle, Cloud, RefreshCw, X, Sparkles, ShieldCheck } from 'lucide-react';

export const PwaInstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    // Check if running in standalone PWA mode
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowModal(true);
    }
  };

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
    }, 1200);
  };

  return (
    <>
      <div className="flex items-center gap-2 flex-wrap text-xs">
        {/* Sync Indicator */}
        <div 
          onClick={handleManualSync}
          title="Todos os dados são atualizados em tempo real em todos os computadores e celulares conectados"
          className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-3 py-1.5 rounded-full flex items-center gap-1.5 font-bold cursor-pointer hover:bg-emerald-500/20 transition"
        >
          <Cloud className={`w-3.5 h-3.5 text-emerald-400 ${isSyncing ? 'animate-spin' : ''}`} />
          <span className="text-[11px] font-extrabold uppercase tracking-wider">Nuvem Sincronizada</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-0.5"></span>
        </div>

        {/* PWA Download / Installed Button */}
        {!isInstalled ? (
          <button
            onClick={handleInstallClick}
            className="bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95 transition cursor-pointer border border-yellow-300"
          >
            <Download className="w-3.5 h-3.5 text-slate-950" />
            <span className="uppercase tracking-tight">Baixar App Desktop (PWA)</span>
          </button>
        ) : (
          <div className="bg-indigo-900/60 border border-indigo-400/40 text-indigo-200 px-3 py-1.5 rounded-full flex items-center gap-1.5 font-bold">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider">App Desktop Instalado</span>
          </div>
        )}
      </div>

      {/* Instructional Modal for Manual PWA Installation */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl text-slate-900 space-y-6 relative border-2 border-indigo-600">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <img 
                src="/logo.png" 
                alt="Escreva+ Logo" 
                className="w-20 h-20 mx-auto rounded-2xl shadow-lg border-2 border-indigo-100 object-contain p-1 bg-white" 
              />
              <h3 className="font-display text-2xl font-black text-slate-900">
                Instalar Escreva+ no Desktop
              </h3>
              <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                Acesse a plataforma instantaneamente da sua área de trabalho sem precisar abrir o navegador!
              </p>
            </div>

            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
              <div className="flex items-start gap-3">
                <span className="bg-indigo-600 text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0">1</span>
                <div>
                  <p className="font-bold text-slate-800">No Chrome ou Edge (PC / Mac):</p>
                  <p className="text-slate-600 text-[11px]">Clique no ícone de <strong>Instalar Aplicativo</strong> na barra de endereços (ao lado da URL) ou no menu de 3 pontos &gt; <i>Salvar e Compartilhar</i> &gt; <i>Instalar Escreva+</i>.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-200 pt-3">
                <span className="bg-indigo-600 text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0">2</span>
                <div>
                  <p className="font-bold text-slate-800">No Celular ou Tablet:</p>
                  <p className="text-slate-600 text-[11px]">Abra o menu do navegador e escolha <strong>"Adicionar à Tela de Início"</strong> ou <strong>"Instalar App"</strong>.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-200 pt-3">
                <span className="bg-emerald-600 text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
                <div>
                  <p className="font-bold text-slate-800">Sincronização Automática em Nuvem:</p>
                  <p className="text-slate-600 text-[11px]">Todas as alterações em alunos e fichas são salvas e sincronizadas automaticamente no Firebase em tempo real.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="w-full bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black py-3 rounded-xl text-xs uppercase tracking-wider border border-indigo-400 transition cursor-pointer shadow-md"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

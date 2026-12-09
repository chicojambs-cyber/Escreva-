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
      {!isInstalled && (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-[11px] px-2.5 py-1 rounded-xl items-center gap-1 shadow-2xs transition cursor-pointer border border-emerald-300 shrink-0"
          title="Instalar aplicativo no computador ou celular para acesso rápido"
        >
          <Download className="w-3 h-3 text-emerald-700 shrink-0" />
          <span className="tracking-tight whitespace-nowrap">Instalar App</span>
        </button>
      )}

      {/* Instructional Modal for Manual PWA Installation */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl text-slate-900 space-y-6 relative border border-emerald-200">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl cursor-pointer transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <img 
                src="/logo.png" 
                alt="Escreva+ Logo" 
                className="w-20 h-20 mx-auto rounded-2xl shadow-md border border-emerald-200 object-contain p-1 bg-white" 
              />
              <h3 className="font-display text-2xl font-black text-emerald-950">
                Instalar Escreva+ no Desktop
              </h3>
              <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                Acesse a plataforma instantaneamente da sua área de trabalho sem precisar abrir o navegador!
              </p>
            </div>

            <div className="space-y-3 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200 text-xs">
              <div className="flex items-start gap-3">
                <span className="bg-emerald-600 text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0">1</span>
                <div>
                  <p className="font-bold text-slate-800">No Chrome ou Edge (PC / Mac):</p>
                  <p className="text-slate-600 text-[11px]">Clique no ícone de <strong>Instalar Aplicativo</strong> na barra de endereços (ao lado da URL) ou no menu de 3 pontos &gt; <i>Salvar e Compartilhar</i> &gt; <i>Instalar Escreva+</i>.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-emerald-200/80 pt-3">
                <span className="bg-emerald-600 text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0">2</span>
                <div>
                  <p className="font-bold text-slate-800">No Celular ou Tablet:</p>
                  <p className="text-slate-600 text-[11px]">Abra o menu do navegador e escolha <strong>"Adicionar à Tela de Início"</strong> ou <strong>"Instalar App"</strong>.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-emerald-200/80 pt-3">
                <span className="bg-emerald-700 text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0">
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
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-xl text-xs uppercase tracking-wider transition cursor-pointer shadow-sm"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Printer,
  Star,
  RotateCcw,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  Flag,
  Type,
  Check,
} from 'lucide-react';
import { speakText, stopSpeech, isSpeechSupported } from '../../utils/speechUtils';
import { QuickFeedbackWidget, FeedbackRating } from '../QuickFeedbackWidget';
import { GamePrintFontCase, formatTokenCase } from './GamePrintFontSelector';

export type GameTextScale = 'normal' | 'large' | 'xlarge';

export function getGameScaleClasses(scale: GameTextScale): {
  prompt: string;
  token: string;
  body: string;
} {
  if (scale === 'xlarge') {
    return {
      prompt: 'text-2xl sm:text-3xl leading-snug',
      token: 'text-3xl sm:text-5xl',
      body: 'text-base sm:text-lg leading-relaxed',
    };
  }
  if (scale === 'large') {
    return {
      prompt: 'text-xl sm:text-2xl leading-snug',
      token: 'text-2xl sm:text-4xl',
      body: 'text-sm sm:text-base leading-relaxed',
    };
  }
  return {
    prompt: 'text-lg sm:text-xl leading-snug',
    token: 'text-xl sm:text-3xl',
    body: 'text-xs sm:text-sm leading-relaxed',
  };
}

interface GameTopUxBarProps {
  gameTitle: string;
  instructionText: string;
  textScale: GameTextScale;
  onChangeTextScale: (scale: GameTextScale) => void;
  printBw: boolean;
  onTogglePrintBw: () => void;
  onOpenWhiteboard: () => void;
  onFinishRound: () => void;
}

export const GameTopUxBar: React.FC<GameTopUxBarProps> = ({
  gameTitle,
  instructionText,
  textScale,
  onChangeTextScale,
  printBw,
  onTogglePrintBw,
  onOpenWhiteboard,
  onFinishRound,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    speakText(`${gameTitle}. ${instructionText}`, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  return (
    <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5 no-print">
      <div className="flex flex-wrap items-center gap-2">
        {isSpeechSupported() && (
          <button
            type="button"
            onClick={handleToggleSpeech}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4 text-rose-700" />
                Parar voz
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-700" />
                Ouvir instrução
              </>
            )}
          </button>
        )}

        {/* 3 Tamanhos de Texto */}
        <div
          className="inline-flex items-center gap-1 bg-white border border-emerald-200 rounded-xl p-1"
          role="group"
          aria-label="Tamanho do texto na tela"
        >
          <span className="px-2 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1">
            <Type className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden sm:inline">Texto:</span>
          </span>
          {(
            [
              { id: 'normal', label: 'Normal' },
              { id: 'large', label: 'Grande' },
              { id: 'xlarge', label: 'Extra' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTextScale(item.id)}
              aria-pressed={textScale === item.id}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer ${
                textScale === item.id
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Economia P&B para A4 */}
        <button
          type="button"
          onClick={onTogglePrintBw}
          aria-pressed={printBw}
          className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            printBw
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
          }`}
          title="Alterna a folha A4 para Preto e Branco limpo sem gastar tinta colorida"
        >
          {printBw ? <Check className="w-4 h-4" /> : <Printer className="w-4 h-4" />}
          <span>Economia P&amp;B</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenWhiteboard}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
          <span>Modo Lousa (Tela Cheia)</span>
        </button>

        <button
          type="button"
          onClick={onFinishRound}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Flag className="w-4 h-4" />
          <span>Encerrar Rodada</span>
        </button>
      </div>
    </div>
  );
};

interface GameWhiteboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameTitle: string;
  mainDisplay: string;
  subDisplay?: string;
  badgeText?: string;
  extraItems?: string[];
  fontCase?: GamePrintFontCase;
  nextLabel?: string;
  onNext: () => void;
  onPrev?: () => void;
  canPrev?: boolean;
  onFinish: () => void;
}

export const GameWhiteboardModal: React.FC<GameWhiteboardModalProps> = ({
  isOpen,
  onClose,
  gameTitle,
  mainDisplay,
  subDisplay,
  badgeText,
  extraItems = [],
  fontCase = 'uppercase',
  nextLabel = 'Sortear / Próximo',
  onNext,
  onPrev,
  canPrev = false,
  onFinish,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft' && onPrev && canPrev) {
        e.preventDefault();
        onPrev();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, onNext, onPrev, canPrev]);

  useEffect(() => {
    if (!isOpen) {
      stopSpeech();
      setIsSpeaking(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const formattedMain =
    mainDisplay.length <= 28 ? formatTokenCase(mainDisplay, fontCase) : mainDisplay;

  const handleReadCurrent = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const text = `${mainDisplay}. ${subDisplay || ''}`;
    speakText(text, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-white text-slate-900 flex flex-col justify-between overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`Modo Lousa: ${gameTitle}`}
    >
      {/* Topo limpo com alto contraste */}
      <div className="px-6 py-4 border-b-2 border-slate-200 bg-emerald-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-base sm:text-lg font-extrabold text-slate-900">
            {gameTitle}
          </span>
          {badgeText && (
            <span className="text-xs sm:text-sm font-extrabold text-emerald-950 bg-emerald-200 px-3 py-1 rounded-xl border border-emerald-300">
              {badgeText}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[48px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-900 border-2 border-slate-300 text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
        >
          <Minimize2 className="w-5 h-5" />
          <span>Sair da Lousa</span>
        </button>
      </div>

      {/* Palco Gigante da Lousa (>= 72pt no elemento principal, zero texto cinza claro) */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 text-center overflow-y-auto bg-white">
        <div
          className="font-reading font-bold text-slate-900 tracking-wide select-none max-w-5xl break-words"
          style={{
            fontSize:
              formattedMain.length <= 14
                ? 'clamp(4.75rem, 12vw, 9.5rem)'
                : formattedMain.length <= 45
                  ? 'clamp(3.25rem, 7vw, 6rem)'
                  : 'clamp(2.25rem, 4.5vw, 4rem)',
            lineHeight: 1.12,
          }}
        >
          {formattedMain}
        </div>

        {subDisplay && (
          <p className="mt-6 text-xl sm:text-3xl font-bold text-slate-900 max-w-4xl leading-snug">
            {subDisplay}
          </p>
        )}

        {extraItems.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 max-w-4xl">
            {extraItems.slice(-8).map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="font-reading text-xl sm:text-2xl font-bold text-slate-900 bg-emerald-50 border-2 border-emerald-600 px-4 py-2 rounded-xl"
              >
                {formatTokenCase(item, fontCase)}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Mesa do Professor: controles gigantes sempre visíveis */}
      <div className="px-4 sm:px-8 py-4 border-t-2 border-slate-300 bg-slate-100 shrink-0">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wide">
            Mesa do Professor
          </div>

          <div className="flex flex-wrap items-center gap-3 flex-1 justify-end">
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                disabled={!canPrev}
                className="min-h-[56px] px-5 py-3 rounded-2xl bg-white hover:bg-slate-200 disabled:opacity-40 text-slate-900 border-2 border-slate-400 text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Voltar</span>
              </button>
            )}

            {isSpeechSupported() && (
              <button
                type="button"
                onClick={handleReadCurrent}
                className="min-h-[56px] px-5 py-3 rounded-2xl bg-white hover:bg-emerald-100 text-slate-900 border-2 border-emerald-600 text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                {isSpeaking ? <VolumeX className="w-5 h-5 text-rose-700" /> : <Volume2 className="w-5 h-5 text-emerald-700" />}
                <span>{isSpeaking ? 'Parar Voz' : 'Ouvir'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onNext}
              className="min-h-[56px] px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-base sm:text-lg font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <span>{nextLabel}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onFinish}
              className="min-h-[56px] px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Flag className="w-5 h-5" />
              <span>Encerrar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface GameEndSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: string;
  gameTitle: string;
  starsEarned?: number;
  skillWorked: string;
  homeSheetTitle: string;
  onRepeat: () => void;
  onGoToSheet: () => void;
  onSaveFeedback?: (entry: {
    contextType: 'game' | 'sheet' | 'lesson';
    contextId: string;
    contextTitle: string;
    rating: FeedbackRating;
    createdAt: string;
  }) => void;
}

export const GameEndSummaryModal: React.FC<GameEndSummaryModalProps> = ({
  isOpen,
  onClose,
  gameId,
  gameTitle,
  starsEarned = 3,
  skillWorked,
  homeSheetTitle,
  onRepeat,
  onGoToSheet,
  onSaveFeedback,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[95] bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Resumo do Jogo"
    >
      <div className="bg-white border-2 border-emerald-300 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl bg-amber-50 border border-amber-300">
            {[1, 2, 3].map((idx) => (
              <Star
                key={idx}
                className={`w-7 h-7 ${
                  idx <= starsEarned
                    ? 'text-amber-500 fill-amber-400'
                    : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Parabéns, turma! ({starsEarned} de 3 estrelas)
          </h2>
          <p className="text-sm font-semibold text-slate-700">{gameTitle}</p>
        </div>

        <div className="space-y-3 text-sm">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
            <div className="text-xs font-extrabold uppercase tracking-wide text-emerald-900 mb-1">
              O que a turma trabalhou agora
            </div>
            <p className="text-slate-900 font-semibold">{skillWorked}</p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-xs font-extrabold uppercase tracking-wide text-slate-800 mb-1">
              Ficha sugerida para casa / fixação
            </div>
            <p className="text-slate-900 font-bold">{homeSheetTitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRepeat();
            }}
            className="min-h-[48px] px-4 py-3 rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Repetir jogo
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToSheet();
            }}
            className="min-h-[48px] px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Ir para a ficha
          </button>
        </div>

        <QuickFeedbackWidget
          contextType="game"
          contextId={gameId}
          contextTitle={gameTitle}
          onSaveFeedback={onSaveFeedback}
          compact
        />
      </div>
    </div>
  );
};

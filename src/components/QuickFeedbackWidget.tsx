import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Smile, Meh, Frown } from 'lucide-react';

export type FeedbackRating = 'worked' | 'partial' | 'hard';

interface QuickFeedbackWidgetProps {
  contextType: 'game' | 'sheet' | 'lesson';
  contextId: string;
  contextTitle: string;
  onSaveFeedback?: (entry: {
    contextType: 'game' | 'sheet' | 'lesson';
    contextId: string;
    contextTitle: string;
    rating: FeedbackRating;
    createdAt: string;
  }) => void;
  compact?: boolean;
}

const STORAGE_KEY = 'escreva_plus_quick_feedback_v1';

export const QuickFeedbackWidget: React.FC<QuickFeedbackWidgetProps> = ({
  contextType,
  contextId,
  contextTitle,
  onSaveFeedback,
  compact = false,
}) => {
  const [selected, setSelected] = useState<FeedbackRating | null>(null);

  const handleSelect = (rating: FeedbackRating) => {
    setSelected(rating);
    const entry = {
      contextType,
      contextId,
      contextTitle,
      rating,
      createdAt: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const next = [entry, ...(Array.isArray(list) ? list : [])].slice(0, 60);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignora erro de armazenamento local
    }

    onSaveFeedback?.(entry);
  };

  if (selected) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 no-print">
        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
        <span>Obrigada pelo retorno! Registramos para melhorar suas próximas aulas.</span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white no-print ${
        compact ? 'px-3 py-2 flex flex-wrap items-center gap-2' : 'px-4 py-3 flex flex-wrap items-center justify-between gap-3'
      }`}
    >
      <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
        <HelpCircle className="w-4 h-4 text-emerald-700 shrink-0" />
        <span>Deu certo com a turma?</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleSelect('worked')}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-900 transition-colors cursor-pointer"
        >
          <Smile className="w-4 h-4 text-emerald-700" />
          Funcionou bem
        </button>
        <button
          type="button"
          onClick={() => handleSelect('partial')}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-bold text-amber-900 transition-colors cursor-pointer"
        >
          <Meh className="w-4 h-4 text-amber-700" />
          Mais ou menos
        </button>
        <button
          type="button"
          onClick={() => handleSelect('hard')}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-900 transition-colors cursor-pointer"
        >
          <Frown className="w-4 h-4 text-rose-700" />
          Com dificuldade
        </button>
      </div>
    </div>
  );
};

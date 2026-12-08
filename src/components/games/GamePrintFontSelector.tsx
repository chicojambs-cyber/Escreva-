import React from 'react';
import { Type } from 'lucide-react';

export type GamePrintFontCase = 'mixed' | 'uppercase';

export function formatTokenCase(text: string, fontCase: GamePrintFontCase): string {
  if (!text) return '';
  if (fontCase === 'uppercase') {
    return text.toLocaleUpperCase('pt-BR');
  }
  const lower = text.toLocaleLowerCase('pt-BR');
  return lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1);
}

interface GamePrintFontSelectorProps {
  value: GamePrintFontCase;
  onChange: (value: GamePrintFontCase) => void;
}

export const GamePrintFontSelector: React.FC<GamePrintFontSelectorProps> = ({
  value,
  onChange
}) => {
  return (
    <div
      className="inline-flex flex-wrap items-center gap-1.5 bg-white/95 border border-emerald-200 rounded-xl p-1 shadow-2xs"
      role="group"
      aria-label="Estilo de fonte para impressão"
    >
      <span className="text-[11px] font-bold text-emerald-950 flex items-center gap-1 px-2">
        <Type className="w-3.5 h-3.5 text-emerald-700" />
        <span>Fonte para impressão:</span>
      </span>

      <button
        type="button"
        onClick={() => onChange('mixed')}
        aria-pressed={value === 'mixed'}
        className={`px-2.5 py-1 text-[11px] font-extrabold rounded-lg transition cursor-pointer ${
          value === 'mixed'
            ? 'bg-emerald-700 text-white shadow-2xs'
            : 'bg-emerald-50/80 text-emerald-900 hover:bg-emerald-100'
        }`}
      >
        Maiúsculas e Minúsculas
      </button>

      <button
        type="button"
        onClick={() => onChange('uppercase')}
        aria-pressed={value === 'uppercase'}
        className={`px-2.5 py-1 text-[11px] font-extrabold rounded-lg transition cursor-pointer ${
          value === 'uppercase'
            ? 'bg-emerald-700 text-white shadow-2xs'
            : 'bg-emerald-50/80 text-emerald-900 hover:bg-emerald-100'
        }`}
      >
        Apenas Maiúsculas
      </button>
    </div>
  );
};

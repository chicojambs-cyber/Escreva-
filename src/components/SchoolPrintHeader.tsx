import React from 'react';
import { SchoolBranding } from '../types';

interface SchoolPrintHeaderProps {
  school?: SchoolBranding | null;
  documentTitle?: string;
  rightMetaTop?: string;
  rightMetaBottom?: string;
  className?: string;
}

/**
 * Cabeçalho institucional White Label compatível com Impressão A4, html2canvas (.PDF) e Word (.DOC).
 * Usa cores HEX explícitas para evitar oklch() na exportação em PDF.
 */
export const SchoolPrintHeader: React.FC<SchoolPrintHeaderProps> = ({
  school,
  documentTitle = 'ATIVIDADE PEDAGÓGICA',
  rightMetaTop,
  rightMetaBottom,
  className = ''
}) => {
  const primary = school?.primaryColor || '#047857';
  const secondary = school?.secondaryColor || '#0f766e';
  const schoolName = school?.name?.trim() || '';
  const slogan = school?.slogan?.trim() || '';
  const hasLogo = Boolean(school?.logoDataUrl);

  return (
    <div
      className={`border-b-2 pb-2.5 mb-2 ${className}`}
      style={{ borderColor: primary }}
    >
      <div
        className="h-1.5 w-full rounded-full mb-2.5"
        style={{
          background: `linear-gradient(90deg, ${primary} 0%, ${secondary} 100%)`
        }}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {hasLogo ? (
            <img
              src={school!.logoDataUrl}
              alt={schoolName || 'Logo da Escola'}
              className="w-12 h-12 object-contain rounded-lg border bg-white p-0.5 shrink-0"
              style={{ borderColor: primary }}
            />
          ) : (
            <div
              className="w-10 h-10 rounded-lg font-black text-sm flex items-center justify-center shrink-0 border-2"
              style={{
                backgroundColor: primary,
                color: '#ffffff',
                borderColor: '#0f172a'
              }}
            >
              {schoolName ? schoolName.slice(0, 2).toUpperCase() : 'E+'}
            </div>
          )}

          <div className="min-w-0 flex-1">
            {schoolName ? (
              <>
                <div
                  className="text-sm sm:text-base font-black uppercase tracking-tight leading-tight truncate"
                  style={{ color: '#0f172a' }}
                >
                  {schoolName}
                </div>
                {slogan && (
                  <p className="text-[11px] font-semibold italic truncate" style={{ color: secondary }}>
                    {slogan}
                  </p>
                )}
                <span
                  className="text-[10px] font-extrabold uppercase tracking-wider block mt-0.5"
                  style={{ color: primary }}
                >
                  {documentTitle} • Escreva+
                </span>
              </>
            ) : (
              <>
                <span
                  className="text-[10px] font-black uppercase tracking-wider block"
                  style={{ color: primary }}
                >
                  PLATAFORMA ESCREVA+ • {documentTitle}
                </span>
                <div className="flex items-baseline gap-2 border-b border-slate-400 border-dashed pb-0.5 mt-1 w-full max-w-md">
                  <span className="font-black text-xs text-slate-900 shrink-0">ESCOLA:</span>
                  <span className="flex-1 text-xs text-slate-400">&nbsp;</span>
                </div>
              </>
            )}
          </div>
        </div>

        {(rightMetaTop || rightMetaBottom) && (
          <div className="text-right shrink-0 text-[11px] font-bold" style={{ color: '#334155' }}>
            {rightMetaTop && <p>{rightMetaTop}</p>}
            {rightMetaBottom && <p style={{ color: '#64748b' }}>{rightMetaBottom}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

interface SchoolPrintFooterProps {
  school?: SchoolBranding | null;
  rightText?: string;
}

export const SchoolPrintFooter: React.FC<SchoolPrintFooterProps> = ({
  school,
  rightText = 'Página 1 de 1'
}) => {
  const schoolName = school?.name?.trim();
  const primary = school?.primaryColor || '#047857';
  const slogan = school?.slogan?.trim();

  return (
    <div
      className="border-t pt-2.5 mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold"
      style={{ borderColor: '#cbd5e1', color: '#475569' }}
    >
      <div className="flex items-center gap-2 min-w-0">
        {school?.logoDataUrl && (
          <img
            src={school.logoDataUrl}
            alt={schoolName || 'Escola'}
            className="w-4 h-4 object-contain rounded-sm shrink-0"
          />
        )}
        <span className="truncate" style={{ color: schoolName ? primary : '#475569' }}>
          {schoolName
            ? `${schoolName}${slogan ? ` • ${slogan}` : ''} • Escreva+`
            : 'Plataforma Escreva+ • Intervenção Textual e Letramento'}
        </span>
      </div>
      <span className="shrink-0">{rightText}</span>
    </div>
  );
};

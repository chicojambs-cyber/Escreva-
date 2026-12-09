import React, { useState } from 'react';
import { Printer, Download, X, Sparkles, Award, Palette, Type, RefreshCw, Volume2, CopyCheck } from 'lucide-react';
import { LiteracyActivity } from '../data/literacyData';
import { SchoolBranding } from '../types';
import { SchoolPrintHeader, SchoolPrintFooter } from './SchoolPrintHeader';
import { printElement, exportToPDF } from '../utils/exportUtils';
import { isSpeechSupported, speakText } from '../utils/speechUtils';
import { QuickFeedbackWidget, FeedbackRating } from './QuickFeedbackWidget';

interface LiteracyPrintModalProps {
  activity: LiteracyActivity | null;
  studentName?: string;
  studentGrade?: string;
  onClose: () => void;
  onSwapActivity?: (activity: LiteracyActivity) => void;
  schoolBranding?: SchoolBranding | null;
  onMarkSheetPrinted?: () => void;
  onSaveFeedback?: (entry: {
    contextType: 'game' | 'sheet' | 'lesson';
    contextId: string;
    contextTitle: string;
    rating: FeedbackRating;
    createdAt: string;
  }) => void;
}

export const LiteracyPrintModal: React.FC<LiteracyPrintModalProps> = ({
  activity,
  studentName = '_______________________',
  studentGrade = '1º Ano EF / Alfabetização',
  onClose,
  onSwapActivity,
  schoolBranding = null,
  onMarkSheetPrinted,
  onSaveFeedback,
}) => {
  const [fontCase, setFontCase] = useState<'default' | 'uppercase' | 'lowercase'>('uppercase');
  const [printBw, setPrintBw] = useState<boolean>(false);
  const [perPage, setPerPage] = useState<1 | 2>(1);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  if (!activity) return null;

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('literacy-printable-sheet', 'portrait');
  };

  const handleDownloadPdf = async () => {
    onMarkSheetPrinted?.();
    setIsExporting(true);
    try {
      await exportToPDF(
        'literacy-printable-sheet',
        `Atividade_Alfabetizacao_${activity.id}_${activity.stage}`,
        'portrait'
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white border border-emerald-200 w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl rounded-3xl overflow-hidden print:rounded-none print:max-h-none print:shadow-none print:border-none print:w-full">
        
        {/* Modal Action Bar (Hidden when printing) */}
        <div className="bg-emerald-700 text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 print:hidden shrink-0 border-b border-emerald-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5 text-emerald-100" />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base tracking-tight flex items-center gap-2 flex-wrap">
                Ficha Lúdica de Alfabetização A4
                <span className="bg-white/20 text-white border border-white/30 text-[11px] px-2.5 py-0.5 rounded-full font-bold">
                  BNCC {activity.bnccCode}
                </span>
              </h3>
              <p className="text-[11px] text-emerald-100 font-medium">Pronta para impressão, com desenhos para colorir e caixas de escrita.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Font Case Selector */}
            <div className="flex items-center gap-1.5 bg-white/15 text-white px-2.5 py-1.5 rounded-xl border border-emerald-300/40 text-xs font-bold">
              <Type className="w-3.5 h-3.5 text-emerald-100 shrink-0" />
              <select
                value={fontCase}
                onChange={(e) => setFontCase(e.target.value as 'default' | 'uppercase' | 'lowercase')}
                aria-label="Estilo da letra para impressão"
                className="bg-transparent text-white font-bold text-xs border-none focus:outline-none cursor-pointer"
              >
                <option value="uppercase" className="bg-white text-slate-900">Caixa Alta (Bastão)</option>
                <option value="lowercase" className="bg-white text-slate-900">Minúsculas</option>
                <option value="default" className="bg-white text-slate-900">Padrão</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setPrintBw((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                printBw
                  ? 'bg-slate-900 text-white border-slate-700'
                  : 'bg-white/15 text-white border-emerald-300/40 hover:bg-white/25'
              }`}
              title="Economiza tinta colorida imprimindo em preto e branco limpo"
            >
              {printBw ? 'P&B Econômico: ON' : 'Modo P&B'}
            </button>

            <button
              type="button"
              onClick={() => setPerPage((p) => (p === 1 ? 2 : 1))}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1 ${
                perPage === 2
                  ? 'bg-amber-300 text-slate-950 border-amber-400'
                  : 'bg-white/15 text-white border-emerald-300/40 hover:bg-white/25'
              }`}
              title="Alternar entre 1 ou 2 atividades na mesma folha A4"
            >
              <CopyCheck className="w-3.5 h-3.5" />
              <span>{perPage} por A4</span>
            </button>

            {onSwapActivity && (
              <button
                onClick={() => onSwapActivity(activity)}
                className="bg-emerald-800/70 hover:bg-emerald-800 text-emerald-50 font-bold text-xs px-3 py-1.5 rounded-xl border border-emerald-400/40 shadow-xs flex items-center gap-1.5 cursor-pointer transition"
                title="Trocar por outra atividade com a mesma habilidade da BNCC"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-200" />
                <span className="hidden sm:inline">Trocar</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              className="bg-white hover:bg-emerald-50 text-emerald-950 font-black text-xs px-3 py-1.5 rounded-xl border border-white shadow-xs flex items-center gap-1.5 cursor-pointer transition"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline">Imprimir A4</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs px-3 py-1.5 rounded-xl border border-emerald-300/50 shadow-xs flex items-center gap-1.5 cursor-pointer transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isExporting ? 'Gerando...' : 'PDF'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-white/90 hover:text-white hover:bg-white/15 rounded-xl transition cursor-pointer"
              title="Fechar visualização"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Sheet Container */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-slate-50 print:p-0 print:bg-white flex-1 space-y-4">
          <div
            id="literacy-printable-sheet"
            data-printable="true"
            data-print-bw={printBw ? 'true' : 'false'}
            data-print-font-case={fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'mixed'}
            className={`font-reading bg-white border-2 border-slate-900 p-5 sm:p-8 max-w-[210mm] mx-auto space-y-4 print:border-none print:p-0 ${
              fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'normal-case'
            } ${printBw ? 'print-bw-economic' : ''}`}
          >
            {Array.from({ length: perPage }).map((_, copyIdx) => (
              <div
                key={copyIdx}
                className={`${perPage === 2 && copyIdx === 0 ? 'pb-4 border-b-2 border-dashed border-slate-400' : ''} space-y-4`}
              >
                {/* Header / School Branding White Label */}
                <div className="pb-2 space-y-2.5">
                  <SchoolPrintHeader
                    school={schoolBranding}
                    documentTitle={`ALFABETIZAÇÃO • ${activity.stage.toUpperCase()}`}
                    rightMetaTop={`BNCC ${activity.bnccCode}`}
                    rightMetaBottom={activity.bnccDescription}
                  />

                  {/* Faixa padronizada: Ano · Eixo · BNCC · Nível · Tempo */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 border border-slate-300 rounded-xl px-3 py-1.5 text-[11px] font-bold text-slate-800">
                    <span>Ano: {studentGrade} · Eixo: Alfabetização · BNCC: {activity.bnccCode}</span>
                    <span>Nível: {activity.stage} · Tempo: ~15 min</span>
                  </div>

                  {/* Student Info Box */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200 text-xs font-bold text-slate-800">
                    <div>
                      <span className="text-[10px] text-emerald-800 uppercase font-black block">Aluno(a):</span>
                      <p className="font-extrabold text-slate-900 underline decoration-emerald-400 underline-offset-4">{studentName}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-800 uppercase font-black block">Turma / Fase:</span>
                      <p className="font-extrabold text-slate-900">{studentGrade}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-800 uppercase font-black block">Data:</span>
                      <p className="font-extrabold text-slate-900">____ / ____ / 2027</p>
                    </div>
                  </div>
                </div>

            {/* Activity Main Title & Instructions */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-yellow-300 border border-slate-900 font-black text-xs text-slate-950 uppercase">
                  {activity.playfulType}
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
                  {activity.printableTask.title}
                </h2>
              </div>

              {/* Instruction Box in Large Clear Box */}
              <div className="bg-amber-50/80 border-2 border-amber-400 p-3.5 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-amber-900 font-black text-xs uppercase tracking-wider">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>INSTRUÇÃO PARA O(A) ALUNO(A):</span>
                  </span>
                  {isSpeechSupported() && (
                    <button
                      type="button"
                      onClick={() =>
                        speakText(`${activity.printableTask.title}. ${activity.printableTask.instructionText}`)
                      }
                      className="no-print px-2.5 py-1 bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 rounded-lg text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-amber-700" />
                      <span>Ouvir instrução</span>
                    </button>
                  )}
                </div>
                <p className="text-sm font-bold text-slate-900 whitespace-pre-line leading-relaxed font-reading">
                  {activity.printableTask.instructionText}
                </p>
                {activity.printableTask.items[0] && (
                  <div className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800">
                    <span className="text-emerald-800">Exemplo respondido:</span>{' '}
                    {activity.printableTask.items[0].iconEmoji} {activity.printableTask.items[0].label}
                    {activity.printableTask.items[0].missingPart
                      ? ` → Complete observando o som (${activity.printableTask.items[0].soundTip})`
                      : ` (${activity.printableTask.items[0].syllablesCount || 2} sílabas)`}
                  </div>
                )}
                <div className="pt-1 text-[11px] font-bold text-emerald-950 bg-emerald-100/80 p-2 rounded-lg border border-emerald-300 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>DICA DE COLORIR: {activity.printableTask.coloringGuide}</span>
                </div>
              </div>
            </div>

            {/* Word Hunt Grid if applicable */}
            {activity.printableTask.wordHuntGrid && (
              <div className="bg-white border-2 border-slate-900 rounded-xl p-4 space-y-3 text-center">
                <h3 className="font-black text-xs uppercase text-slate-900 tracking-wider">
                  🔍 CAÇA-PALAVRAS LÚDICO DE FIGURAS
                </h3>
                <div className="inline-block border-2 border-slate-900 rounded-lg bg-slate-100 p-2">
                  <div className="grid grid-cols-8 gap-1 font-mono font-black text-base sm:text-lg">
                    {activity.printableTask.wordHuntGrid.map((row, rIdx) =>
                      row.map((cell, cIdx) => (
                        <div
                          key={`cell_${rIdx}_${cIdx}`}
                          className="w-7 h-7 sm:w-9 sm:h-9 bg-white border border-slate-300 rounded-md flex items-center justify-center text-slate-900 font-bold hover:bg-emerald-100 transition"
                        >
                          {cell}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Items Grid / Printable Tasks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {activity.printableTask.items.map((item, index) => (
                <div
                  key={item.id}
                  className="border-2 border-slate-900 rounded-xl p-4 bg-white space-y-3 relative group hover:border-emerald-600 transition"
                >
                  {/* Number Badge */}
                  <div className="absolute top-2.5 right-2.5 w-6 h-6 bg-slate-900 text-white font-black text-xs flex items-center justify-center rounded-lg">
                    {index + 1}
                  </div>

                  {/* Icon & Label */}
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-emerald-50 border-2 border-slate-900 rounded-xl flex items-center justify-center text-3xl shrink-0 shadow-xs">
                      {item.iconEmoji}
                    </div>
                    <div>
                      <span className="text-[11px] font-black uppercase text-emerald-800 block tracking-widest">
                        {item.soundTip}
                      </span>
                      <h4 className="font-black text-base text-slate-900 uppercase tracking-tight">
                        {item.label}
                      </h4>
                    </div>
                  </div>

                  {/* Task Area depending on playful type */}
                  <div className="pt-2 border-t-2 border-dashed border-slate-300 space-y-2">
                    
                    {/* Syllable Missing Part / Tracing */}
                    {item.missingPart && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-500 uppercase">COMPLETE:</span>
                        <div className="font-mono font-black text-lg tracking-widest text-slate-900 bg-amber-50 px-3 py-1 border border-amber-400">
                          {item.missingPart}
                        </div>
                      </div>
                    )}

                    {/* Multiple Options or Syllables Boxes */}
                    {item.options && item.options.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap pt-1">
                        <span className="text-[10px] font-black text-slate-500 uppercase block">OPÇÕES:</span>
                        {item.options.map((opt, oIdx) => (
                          <span
                            key={oIdx}
                            className="w-8 h-8 border-2 border-slate-900 font-mono font-black text-sm flex items-center justify-center bg-white hover:bg-yellow-300 transition cursor-pointer"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Syllable Count Boxes / Color Blocks */}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">SÍLABAS (PALMAS):</span>
                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: item.syllablesCount || 2 }).map((_, sIdx) => (
                          <div
                            key={sIdx}
                            className="w-6 h-6 border-2 border-slate-900 bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400"
                          >
                            {sIdx + 1}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Coloring Box Indicator */}
                    <div className="flex items-center gap-2 text-[10px] font-extrabold text-slate-700 bg-slate-100 p-1.5 border border-slate-300">
                      <div className="w-3.5 h-3.5 border border-slate-900 bg-white shrink-0"></div>
                      <span>[  ] Pintei e falei o som em voz alta</span>
                    </div>

                  </div>
                </div>
              ))}
            </div>

            {/* Extra Creative Draw & Write Area */}
            <div className="border-2 border-slate-900 rounded-xl p-4 sm:p-6 bg-emerald-50/40 space-y-3">
              <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-slate-900 uppercase">
                <Palette className="w-5 h-5 text-emerald-700" />
                <span>DESAFIO DE DESENHO E ESCRITA ESPONTÂNEA</span>
              </div>
              <p className="text-xs font-bold text-slate-700">
                {activity.printableTask.extraDrawTask}
              </p>

              {/* Large Drawing Box with Grid / Dashed lines */}
              <div className="h-32 sm:h-40 bg-white border-2 border-slate-900 border-dashed rounded-xl relative flex items-center justify-center p-4">
                <span className="text-[11px] font-black text-slate-300 uppercase tracking-widest pointer-events-none select-none">
                  [ ESPAÇO PARA O ALUNO DESENHAR E COLORIR AQUI ]
                </span>
              </div>

              {/* Caligraphy Line */}
              <div className="pt-2 space-y-2">
                <span className="text-[11px] font-black text-slate-700 uppercase">ESCREVA O NOME DO SEU DESENHO EM CAIXA ALTA:</span>
                <div className="border-b-2 border-slate-900 h-8 flex items-end font-mono text-base font-black tracking-widest text-slate-900 px-2">
                  ____________________________________________________________________
                </div>
              </div>
            </div>

            {/* Pedagogical Evaluation Rubric for Teacher (Bottom) */}
            <div className="border-t-2 border-slate-900 pt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-700" />
                  AVALIAÇÃO FORMATIVA DOCENTE (RUBRICA BNCC)
                </span>
                <span className="text-[11px] font-bold text-slate-500 uppercase">Escreva+ • Intervenção Pedagógica</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {activity.evaluationCriteria.map((crit, idx) => (
                  <div key={crit.id} className="bg-white border border-slate-300 rounded-xl p-2.5 space-y-1 text-[11px]">
                    <span className="font-extrabold text-emerald-800 block">
                      {idx + 1}. [{crit.bnccRef}]
                    </span>
                    <p className="text-slate-700 leading-tight">{crit.question}</p>
                    <div className="flex items-center gap-3 pt-1 text-[11px] font-bold text-slate-600">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" className="rounded border-slate-400" /> Sim
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" className="rounded border-slate-400" /> Parcial
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" className="rounded border-slate-400" /> Não
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

                <SchoolPrintFooter
                  school={schoolBranding}
                  rightText={`BNCC ${activity.bnccCode} • ${perPage === 2 ? `Cópia ${copyIdx + 1}/2` : 'Página 1 de 1'}`}
                />
              </div>
            ))}
          </div>

          <div className="max-w-[210mm] mx-auto no-print">
            <QuickFeedbackWidget
              contextType="sheet"
              contextId={`literacy_${activity.id}`}
              contextTitle={activity.title}
              onSaveFeedback={onSaveFeedback}
              compact
            />
          </div>
        </div>

      </div>
    </div>
  );
};

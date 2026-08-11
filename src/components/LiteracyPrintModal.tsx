import React, { useRef, useState } from 'react';
import { Printer, Download, X, Sparkles, CheckCircle2, Award, Palette, Heart, Sun, Search, Smile, BookOpen, Type, RefreshCw } from 'lucide-react';
import { LiteracyActivity } from '../data/literacyData';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface LiteracyPrintModalProps {
  activity: LiteracyActivity | null;
  studentName?: string;
  studentGrade?: string;
  onClose: () => void;
  onSwapActivity?: (activity: LiteracyActivity) => void;
}

export const LiteracyPrintModal: React.FC<LiteracyPrintModalProps> = ({
  activity,
  studentName = '_______________________',
  studentGrade = '1º Ano EF / Alfabetização',
  onClose,
  onSwapActivity,
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [fontCase, setFontCase] = useState<'default' | 'uppercase' | 'lowercase'>('uppercase');

  if (!activity) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!printRef.current) return;
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, Math.min(imgHeight, pageHeight));
      pdf.save(`Atividade_Alfabetizacao_${activity.id}_${activity.stage}.pdf`);
    } catch (e) {
      console.error('Erro ao gerar PDF:', e);
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white border-2 border-slate-900 w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl rounded-none overflow-hidden print:max-h-none print:shadow-none print:border-none print:w-full">
        
        {/* Modal Action Bar (Hidden when printing) */}
        <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-pink-600 text-white p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-yellow-300 shrink-0" />
            <div>
              <h3 className="font-black text-sm sm:text-base uppercase tracking-tight flex items-center gap-2 flex-wrap">
                Ficha Lúdica de Alfabetização A4
                <span className="bg-yellow-300 text-slate-950 text-[10px] px-2 py-0.5 rounded-full font-black">
                  BNCC {activity.bnccCode}
                </span>
              </h3>
              <p className="text-[11px] text-purple-100 font-medium">Pronta para impressão, com desenhos para colorir e caixas de escrita.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Font Case Selector */}
            <div className="flex items-center gap-1 bg-slate-900/90 text-white px-2.5 py-1 border border-purple-300/40 text-xs font-bold">
              <Type className="w-4 h-4 text-yellow-300 shrink-0" />
              <span className="text-[10px] uppercase text-purple-200 font-extrabold hidden md:inline">Fonte:</span>
              <select
                value={fontCase}
                onChange={(e) => setFontCase(e.target.value as 'default' | 'uppercase' | 'lowercase')}
                className="bg-transparent text-yellow-300 font-black text-xs border-none focus:outline-none cursor-pointer"
              >
                <option value="uppercase" className="bg-slate-900 text-white">Apenas Maiúsculas (Caixa Alta / Bastão)</option>
                <option value="lowercase" className="bg-slate-900 text-white">Somente Minúsculas</option>
                <option value="default" className="bg-slate-900 text-white">Padrão (Língua Portuguesa)</option>
              </select>
            </div>

            {onSwapActivity && (
              <button
                onClick={() => onSwapActivity(activity)}
                className="bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-xs uppercase px-3 py-2 border border-slate-950 shadow-xs flex items-center gap-1.5 cursor-pointer"
                title="Trocar por outra atividade com a mesma habilidade da BNCC"
              >
                <RefreshCw className="w-4 h-4 text-slate-950" />
                <span className="hidden sm:inline">Trocar Atividade</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs uppercase px-3 py-2 border border-slate-950 shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Imprimir (A4)</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs uppercase px-3 py-2 border border-slate-950 shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-none transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Sheet Container */}
        <div className="p-4 sm:p-8 overflow-y-auto bg-slate-50 print:p-0 print:bg-white flex-1" ref={printRef}>
          <div className={`bg-white border-2 border-slate-900 p-6 sm:p-10 max-w-[210mm] mx-auto space-y-6 print:border-none print:p-0 ${
            fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'normal-case'
          }`}>
            
            {/* Header / School Branding */}
            <div className="border-b-2 border-slate-900 pb-4 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-600 text-white font-black flex items-center justify-center text-sm border-2 border-slate-900 shadow-xs">
                    E+
                  </div>
                  <div>
                    <h1 className="text-xl font-black uppercase tracking-tight text-slate-900 italic">
                      Escreva+ • Trilha Lúdica de Alfabetização
                    </h1>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                      Atividade de Apropriação da Escrita • {activity.stage}
                    </p>
                  </div>
                </div>

                <div className="text-right border-l-2 border-slate-900 pl-4 py-1">
                  <span className="bg-purple-100 text-purple-900 font-black text-xs px-2.5 py-1 border border-purple-400 inline-block uppercase">
                    BNCC {activity.bnccCode}
                  </span>
                  <p className="text-[9px] font-bold text-slate-500 mt-1 max-w-[160px]">
                    {activity.bnccDescription}
                  </p>
                </div>
              </div>

              {/* Student Info Box */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-purple-50/60 p-3 border border-purple-200 text-xs font-bold text-slate-800">
                <div>
                  <span className="text-[10px] text-purple-700 uppercase font-black block">Aluno(a):</span>
                  <p className="font-extrabold text-slate-900 underline decoration-purple-400 underline-offset-4">{studentName}</p>
                </div>
                <div>
                  <span className="text-[10px] text-purple-700 uppercase font-black block">Turma / Fase:</span>
                  <p className="font-extrabold text-slate-900">{studentGrade}</p>
                </div>
                <div>
                  <span className="text-[10px] text-purple-700 uppercase font-black block">Data &amp; Professor(a):</span>
                  <p className="font-extrabold text-slate-900">____ / ____ / 2026</p>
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
              <div className="bg-amber-50 border-2 border-amber-400 p-4 rounded-none space-y-1.5">
                <div className="flex items-center gap-2 text-amber-900 font-black text-xs uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>INSTRUÇÕES PARA O(A) ALUNO(A):</span>
                </div>
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 whitespace-pre-line leading-relaxed tracking-wide font-mono">
                  {activity.printableTask.instructionText}
                </p>
                <div className="pt-2 text-[11px] font-bold text-purple-900 bg-purple-100/80 p-2 border border-purple-300 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-purple-700 shrink-0" />
                  <span>DICA DE COLORIR: {activity.printableTask.coloringGuide}</span>
                </div>
              </div>
            </div>

            {/* Word Hunt Grid if applicable */}
            {activity.printableTask.wordHuntGrid && (
              <div className="bg-white border-2 border-slate-900 p-4 space-y-3 text-center">
                <h3 className="font-black text-xs uppercase text-slate-900 tracking-wider">
                  🔍 CAÇA-PALAVRAS LÚDICO DE FIGURAS
                </h3>
                <div className="inline-block border-2 border-slate-900 bg-slate-100 p-2">
                  <div className="grid grid-cols-8 gap-1 font-mono font-black text-base sm:text-lg">
                    {activity.printableTask.wordHuntGrid.map((row, rIdx) =>
                      row.map((cell, cIdx) => (
                        <div
                          key={`cell_${rIdx}_${cIdx}`}
                          className="w-7 h-7 sm:w-9 sm:h-9 bg-white border border-slate-300 flex items-center justify-center text-slate-900 font-bold hover:bg-yellow-200 transition"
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
                  className="border-2 border-slate-900 p-4 bg-white space-y-3 relative group hover:border-purple-600 transition"
                >
                  {/* Number Badge */}
                  <div className="absolute top-2 right-2 w-6 h-6 bg-slate-900 text-white font-black text-xs flex items-center justify-center rounded-none">
                    {index + 1}
                  </div>

                  {/* Icon & Label */}
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-purple-50 border-2 border-slate-900 flex items-center justify-center text-3xl shrink-0 shadow-xs">
                      {item.iconEmoji}
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-purple-700 block tracking-widest">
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
            <div className="border-2 border-slate-900 p-4 sm:p-6 bg-purple-50/40 space-y-3">
              <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-slate-900 uppercase">
                <Palette className="w-5 h-5 text-purple-700" />
                <span>DESAFIO DE DESENHO E ESCRITA ESPONTÂNEA</span>
              </div>
              <p className="text-xs font-bold text-slate-700">
                {activity.printableTask.extraDrawTask}
              </p>

              {/* Large Drawing Box with Grid / Dashed lines */}
              <div className="h-32 sm:h-40 bg-white border-2 border-slate-900 border-dashed relative flex items-center justify-center p-4">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest pointer-events-none select-none">
                  [ ESPAÇO PARA O ALUNO DESENHAR E COLORIR AQUI ]
                </span>
              </div>

              {/* Caligraphy Line */}
              <div className="pt-2 space-y-2">
                <span className="text-[10px] font-black text-slate-700 uppercase">ESCREVA O NOME DO SEU DESENHO EM CAIXA ALTA:</span>
                <div className="border-b-2 border-slate-900 h-8 flex items-end font-mono text-base font-black tracking-widest text-slate-900 px-2">
                  ____________________________________________________________________
                </div>
              </div>
            </div>

            {/* Pedagogical Evaluation Rubric for Teacher (Bottom) */}
            <div className="border-t-2 border-slate-900 pt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-purple-700" />
                  AVALIAÇÃO FORMATIVA DOCENTE (RUBRICA BNCC)
                </span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Escreva+ • Intervenção Pedagógica</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {activity.evaluationCriteria.map((crit, idx) => (
                  <div key={crit.id} className="bg-white border border-slate-300 p-2 space-y-1 text-[11px]">
                    <span className="font-extrabold text-purple-800 block">
                      {idx + 1}. [{crit.bnccRef}]
                    </span>
                    <p className="text-slate-700 leading-tight">{crit.question}</p>
                    <div className="flex items-center gap-3 pt-1 text-[10px] font-bold text-slate-600">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" className="rounded-none border-slate-400" /> Sim
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" className="rounded-none border-slate-400" /> Parcial
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" className="rounded-none border-slate-400" /> Não
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

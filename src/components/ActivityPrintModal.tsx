import React, { useState } from 'react';
import { X, Printer, Download, CheckSquare, FileText, FileCode, Type, RotateCcw, CheckCircle2 } from 'lucide-react';
import { Activity, Student } from '../types';
import { printElement, exportToPDF, exportToDoc } from '../utils/exportUtils';

interface ActivityPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  activity: Activity | null;
  student: Student | null;
  onReplaceActivity?: (activityId: string) => void;
}

export const ActivityPrintModal: React.FC<ActivityPrintModalProps> = ({
  isOpen,
  onClose,
  activity,
  student,
  onReplaceActivity,
}) => {
  const [fontCase, setFontCase] = useState<'default' | 'uppercase' | 'lowercase'>('default');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportPdfSuccess, setExportPdfSuccess] = useState(false);

  if (!isOpen || !activity) return null;

  const sanitizeFilename = (str: string) =>
    str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const filename = `ficha-${sanitizeFilename(activity.title || 'atividade')}`;

  const handlePrint = () => {
    printElement('printable-a4-sheet');
  };

  const handleExportPDF = async () => {
    try {
      setIsExportingPdf(true);
      const success = await exportToPDF('printable-a4-sheet', filename);
      if (success) {
        setExportPdfSuccess(true);
        setTimeout(() => setExportPdfSuccess(false), 5000);
      }
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportDoc = () => {
    exportToDoc('printable-a4-sheet', activity.title, filename);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-none w-full max-w-4xl text-slate-900 shadow-2xl my-8 overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Screen Header Controls (Hidden on Print) */}
        <div className="p-4 border-b border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3 text-white print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-indigo-400 shrink-0" />
            <div>
              <h2 className="text-base font-bold uppercase italic tracking-tight">Ficha de Atividade A4 Pronta para Impressão</h2>
              <p className="text-xs text-slate-400 font-mono">
                Imprima ou exporte esta folha única A4 para aplicação em sala de aula.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono">
            {/* Font Case Selector */}
            <div className="flex items-center gap-1 bg-slate-900 px-2.5 py-1.5 border border-slate-700 text-xs font-bold text-white">
              <Type className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="text-[10px] uppercase text-slate-400 font-extrabold hidden md:inline">Fonte:</span>
              <select
                value={fontCase}
                onChange={(e) => setFontCase(e.target.value as 'default' | 'uppercase' | 'lowercase')}
                className="bg-transparent text-amber-300 font-bold text-xs border-none focus:outline-none cursor-pointer"
              >
                <option value="default" className="bg-slate-900 text-white">Padrão da Língua Portuguesa</option>
                <option value="uppercase" className="bg-slate-900 text-white">Apenas Maiúsculas (Caixa Alta)</option>
                <option value="lowercase" className="bg-slate-900 text-white">Somente Minúsculas</option>
              </select>
            </div>

            {onReplaceActivity && (
              <button
                onClick={() => onReplaceActivity(activity.id)}
                className="bg-amber-300 hover:bg-amber-200 text-slate-950 font-black px-3.5 py-2 rounded-none text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xs cursor-pointer transition-all border border-amber-400"
                title="Trocar esta atividade por outra proposta pedagógica do mesmo eixo"
              >
                <RotateCcw className="w-4 h-4 text-slate-950" />
                <span>Trocar Atividade</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-3.5 py-2 rounded-none text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xs cursor-pointer transition-all border border-emerald-500"
              title="Imprimir diretamente no papel A4"
            >
              <Printer className="w-4 h-4 text-slate-950" />
              <span>Imprimir Ficha</span>
            </button>

            <button
              onClick={handleExportPDF}
              disabled={isExportingPdf}
              className="bg-indigo-300 hover:bg-indigo-200 disabled:opacity-50 text-slate-950 font-black px-3.5 py-2 rounded-none text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xs cursor-pointer transition-all border border-indigo-400"
              title="Baixar arquivo PDF (.pdf)"
              data-testid="btn-export-pdf"
            >
              <FileText className="w-4 h-4 text-slate-950" />
              <span>{isExportingPdf ? 'Gerando PDF...' : exportPdfSuccess ? '✓ PDF Exportado!' : 'Exportar .PDF'}</span>
            </button>

            <button
              onClick={handleExportDoc}
              className="bg-blue-300 hover:bg-blue-200 text-slate-950 font-black px-3.5 py-2 rounded-none text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xs cursor-pointer transition-all border border-blue-400"
              title="Baixar documento Word (.doc)"
            >
              <FileCode className="w-4 h-4 text-slate-950" />
              <span>Exportar .DOC</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-none hover:bg-slate-800 transition-colors cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {exportPdfSuccess && (
          <div
            className="bg-emerald-100 border-b-2 border-emerald-400 text-emerald-950 px-4 py-2.5 text-xs font-bold flex items-center gap-2 animate-fadeIn print:hidden shadow-xs"
            data-testid="pdf-export-success"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>✓ Arquivo PDF gerado e baixado com sucesso!</span>
          </div>
        )}

        {/* Formatted A4 Worksheet (Visually rendered in light sheet mode for print) */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-slate-100 text-slate-900 font-sans print:p-0 print:m-0 print:bg-white print:overflow-visible">
          <div id="printable-a4-sheet" className={`max-w-3xl mx-auto border-2 border-slate-900 p-6 space-y-5 rounded-none bg-white text-slate-900 shadow-sm print:shadow-none print:border-none print:p-0 print:w-full print:max-w-none ${
            fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'normal-case'
          }`}>
            
            {/* Header / Cabeçalho Escolar */}
            <div className="border-b-2 border-slate-900 pb-3 space-y-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-xl font-black uppercase tracking-tight text-slate-900 italic">
                    PLATAFORMA ESCREVA+
                  </h1>
                  <p className="text-[10px] font-bold text-slate-600 font-mono uppercase tracking-wider">
                    FICHA DE INTERVENÇÃO TEXTUAL • ANOS INICIAIS
                  </p>
                </div>
                <div className="text-right text-[11px] font-mono text-slate-700 shrink-0">
                  <p>Eixo: <strong className="uppercase">{activity.axisId}</strong></p>
                  <p>Nível: <strong>{activity.difficulty}</strong></p>
                </div>
              </div>

              {/* Student Header Lines */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs font-semibold pt-1 font-mono">
                <div className="border-b border-slate-400 pb-0.5 flex items-baseline gap-1">
                  <span className="shrink-0 font-bold">Escola:</span>
                  <span className="font-normal truncate">{student ? 'E.M. Prof. Paulo Freire' : '_______________________'}</span>
                </div>
                <div className="border-b border-slate-400 pb-0.5 flex items-baseline gap-1">
                  <span className="shrink-0 font-bold">Data:</span>
                  <span className="font-normal">____/____/2026</span>
                </div>
                <div className="border-b border-slate-400 pb-0.5 flex items-baseline gap-1">
                  <span className="shrink-0 font-bold">Aluno(a):</span>
                  <span className="font-normal truncate">{student?.name || '_______________________'}</span>
                </div>
                <div className="border-b border-slate-400 pb-0.5 flex items-baseline gap-1">
                  <span className="shrink-0 font-bold">Turma / Ano:</span>
                  <span className="font-normal">{student?.grade || '4º ano A'}</span>
                </div>
              </div>
            </div>

            {/* Section 1: Teacher Instructions & Objective */}
            <div className="bg-slate-50 border border-slate-300 p-3 rounded-none text-xs space-y-1 font-mono">
              <p className="font-bold text-slate-900">📌 ORIENTAÇÃO PARA A PROFESSORA:</p>
              <p className="text-slate-700 leading-relaxed">{activity.teacherInstructions}</p>
              <p className="text-slate-600 italic text-[11px]">Objetivo de aprendizagem: {activity.targetLevel}</p>
            </div>

            {/* Section 2: Student Activity Content */}
            <div className="space-y-3 pt-1">
              <div className="bg-white border-2 border-slate-800 p-4 rounded-none space-y-2.5">
                <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1 font-mono">
                  ✏️ ATIVIDADE: {activity.title}
                </h2>
                
                <p className="text-xs sm:text-sm font-medium text-slate-800 whitespace-pre-line leading-relaxed font-mono">
                  {activity.studentTask}
                </p>

                {activity.visualPrompt && (
                  <div className="p-2.5 bg-slate-50 border border-slate-300 rounded-none text-center text-xs text-slate-700 italic font-mono">
                    📷 [Área do Estímulo Visual]: {activity.visualPrompt}
                  </div>
                )}
              </div>

              {/* Lined Notebook Area for Student Writing */}
              <div className="space-y-2 pt-1">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                  Sua Resposta (Escreva no espaço abaixo):
                </p>

                <div className="space-y-3 pt-1">
                  <div className="border-b border-slate-300 h-7 flex items-end text-xs text-slate-400 font-mono">1.</div>
                  <div className="border-b border-slate-300 h-7 flex items-end text-xs text-slate-400 font-mono">2.</div>
                  <div className="border-b border-slate-300 h-7 flex items-end text-xs text-slate-400 font-mono">3.</div>
                  <div className="border-b border-slate-300 h-7 flex items-end text-xs text-slate-400 font-mono">4.</div>
                </div>
              </div>
            </div>

            {/* Section 3: Embedded Success Questionnaire (Footer Checklist) */}
            <div className="border-t-2 border-dashed border-slate-400 pt-3 mt-4 space-y-2">
              <div className="flex items-center justify-between font-mono">
                <h3 className="text-xs font-bold text-slate-900 uppercase flex items-center gap-1">
                  <CheckSquare className="w-3.5 h-3.5 text-slate-800" />
                  QUESTIONÁRIO DE AVALIAÇÃO DE SUCESSO (PARA A PROFESSORA)
                </h3>
                <span className="text-[10px] text-slate-500 font-bold">
                  Escreva+ ID: {activity.id}
                </span>
              </div>

              <div className="border border-slate-300 text-[11px] rounded-none overflow-hidden font-mono">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-200 text-slate-800 font-bold border-b border-slate-300">
                      <th className="p-1.5 border-r border-slate-300">Critério de Observação</th>
                      <th className="p-1.5 w-12 text-center border-r border-slate-300">SIM</th>
                      <th className="p-1.5 w-12 text-center border-r border-slate-300">NÃO</th>
                      <th className="p-1.5 w-16 text-center">PARCIAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activity.criteria?.map((crit) => (
                      <tr key={crit.id} className="border-b border-slate-200">
                        <td className="p-1.5 border-r border-slate-200 text-slate-800">
                          {crit.question}
                        </td>
                        <td className="p-1.5 border-r border-slate-200 text-center">[  ]</td>
                        <td className="p-1.5 border-r border-slate-200 text-center">[  ]</td>
                        <td className="p-1.5 text-center">[  ]</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-[10px] text-slate-600 font-mono pt-1">
                <span>Resultado: (  ) Aprovada ➔ Próxima Liberada | (  ) Reprovada ➔ Reforço Inserido</span>
                <span>Visto da Professora: _______________________</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

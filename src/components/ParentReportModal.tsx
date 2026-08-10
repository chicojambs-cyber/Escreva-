import React, { useState } from 'react';
import { X, Printer, FileText, FileCode, CheckCircle2, Award, Copy, HeartHandshake, Sparkles, User, School } from 'lucide-react';
import { StudentData, ActivityItem } from '../App';
import { printElement, exportToPDF, exportToDoc } from '../utils/exportUtils';

interface ParentReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentData | null;
  allActivities: ActivityItem[];
}

export const ParentReportModal: React.FC<ParentReportModalProps> = ({
  isOpen,
  onClose,
  student,
  allActivities
}) => {
  if (!isOpen || !student) return null;

  const [schoolName, setSchoolName] = useState('Escola Municipal de Ensino Fundamental');
  const [teacherName, setTeacherName] = useState('Profª. Ana Maria Silva');
  const [teacherComment, setTeacherComment] = useState(
    `${student.name} tem demonstrado excelente empenho e avanço consistente nas fichas de intervenção individualizadas. Superou a fase inicial de escritas isoladas e constrói orações estruturadas com autonomia, apresentando progresso visível nos eixos de Sintaxe, Coesão e Pontuação.`
  );
  const [copied, setCopied] = useState(false);

  const completedCount = student.trail.filter((t) => t.status === 'approved').length;
  const totalCount = student.trail.length;
  const scores = student.trail.filter((t) => t.score !== null).map((t) => t.score as number);
  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  const handlePrint = () => {
    printElement('printable-a4-sheet');
  };

  const handleExportPDF = () => {
    const filename = `relatorio-${student.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    exportToPDF('printable-a4-sheet', filename);
  };

  const handleExportDoc = () => {
    const filename = `relatorio-${student.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    exportToDoc('printable-a4-sheet', `Relatório Pedagógico - ${student.name}`, filename);
  };

  const copyReportText = () => {
    const textToCopy = `===========================================================
RELATÓRIO PEDAGÓGICO DE EVOLUÇÃO DA ESCRITA - PLATAFORMA ESCREVA+
===========================================================
ESCOLA: ${schoolName}
ALUNO(A): ${student.name} | TURMA: ${student.grade}
PROFESSOR(A): ${teacherName}
DATA DE EMISSÃO: ${new Date().toLocaleDateString('pt-BR')}
META PEDAGÓGICA: ${student.targetLevel}

-----------------------------------------------------------
RESUMO DE DESEMPENHO E APROVEITAMENTO:
-----------------------------------------------------------
- Fichas Concluídas / Aprovadas: ${completedCount} de ${totalCount}
- Média de Aproveitamento: ${avgScore}%
- Taxa de Sucesso na Trilha: ${Math.round((completedCount / (totalCount || 1)) * 100)}%

-----------------------------------------------------------
EVALUAÇÃO POR EIXOS DA BNCC:
-----------------------------------------------------------
${Object.entries(student.axisLevels || {})
  .map(([axis, level]) => `- ${axis}: ${typeof level === 'object' && level !== null ? ((level as any).current || JSON.stringify(level)) : level}`)
  .join('\n')}

-----------------------------------------------------------
PARECER PEDAGÓGICO DO PROFESSOR:
-----------------------------------------------------------
"${teacherComment}"

-----------------------------------------------------------
RECOMENDAÇÕES PARA A FAMÍLIA EM CASA:
-----------------------------------------------------------
1. Incentive a criança a contar histórias e escrever pequenos bilhetes em família.
2. Elogie a dedicação e valorize cada avanço na escrita.
3. Mantenha rotina de leitura diária de 10 minutos.

-----------------------------------------------------------
ASSINATURAS OFICIAIS:

________________________________________
${teacherName} - Professor(a) Responsável

________________________________________
Direção / Coordenação Pedagógica

________________________________________
Ciente dos Pais / Responsáveis
===========================================================`;

    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full text-slate-900 shadow-2xl my-6 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Screen Controls Header (Hidden on Print) */}
        <div className="p-4 bg-logoNavy text-white flex items-center justify-between border-b border-slate-800 no-print">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold border border-indigo-400/30">
              <FileText className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-lg text-white">Relatório de Evolução da Escrita</h2>
              <p className="text-xs text-slate-300">
                Documento Oficial para Pais, Responsáveis e Direção Escolar ({student.name})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={copyReportText}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition border border-slate-700 cursor-pointer"
            >
              <Copy className="w-4 h-4 text-amber-400" />
              <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
            </button>

            <button
              onClick={handleExportDoc}
              className="bg-blue-300 hover:bg-blue-200 text-slate-950 font-black px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition cursor-pointer active:scale-95 border border-blue-400"
              title="Exportar como documento Word (.doc)"
            >
              <FileCode className="w-4 h-4 text-slate-950" />
              <span>Exportar .DOC</span>
            </button>

            <button
              onClick={handleExportPDF}
              className="bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition cursor-pointer active:scale-95 border border-indigo-400"
              title="Exportar como documento PDF (.pdf)"
            >
              <FileText className="w-4 h-4 text-slate-950" />
              <span>Exportar .PDF</span>
            </button>

            <button
              onClick={handlePrint}
              className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition cursor-pointer active:scale-95 border border-emerald-500"
              title="Imprimir relatório em A4"
            >
              <Printer className="w-4 h-4 text-slate-950" />
              <span>Imprimir A4</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Sheet Area */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-slate-50 font-sans">
          
          {/* Editable Parameters for Teacher before printing (Hidden on Print) */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 mb-6 space-y-3 no-print">
            <h4 className="text-xs font-black uppercase text-indigo-900 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Personalizar Dados do Relatório Oficial</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-bold">
              <div>
                <label className="block text-slate-700 mb-1">Nome da Escola:</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-700 mb-1">Professor(a) Responsável:</label>
                <input
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Parecer Pedagógico Personalizado:</label>
              <textarea
                rows={2}
                value={teacherComment}
                onChange={(e) => setTeacherComment(e.target.value)}
                className="w-full p-2.5 bg-white border border-indigo-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Formatted Sheet to Print (ID: printable-a4-sheet for print CSS) */}
          <div id="printable-a4-sheet" className="p-6 sm:p-8 bg-white border-2 border-slate-900 rounded-2xl space-y-5 text-slate-900 shadow-sm max-w-3xl mx-auto print:max-w-none print:border-none print:shadow-none print:p-0 print:w-full">
            
            {/* Header */}
            <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase text-logoCyan tracking-widest">
                  PLATAFORMA ESCREVA+ • INTERVENÇÃO TEXTUAL
                </span>
                <h1 className="font-display font-black text-xl text-slate-900 tracking-tight uppercase mt-0.5">
                  RELATÓRIO DE EVOLUÇÃO DA ESCRITA
                </h1>
                <p className="text-xs font-bold text-slate-600 mt-1">
                  {schoolName}
                </p>
              </div>
              <div className="text-right text-xs font-bold text-slate-700">
                <p>Data: {new Date().toLocaleDateString('pt-BR')}</p>
                <p className="text-slate-500">Ano Letivo: 2026</p>
              </div>
            </div>

            {/* Student Info Box */}
            <div className="bg-slate-100 p-4 rounded-xl border border-slate-300 text-xs font-bold grid grid-cols-2 gap-3 text-slate-800">
              <div>
                <span className="text-slate-500 block uppercase text-[10px]">Aluno(a):</span>
                <span className="text-sm font-black text-logoNavy">{student.name}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px]">Ano Escolar / Turma:</span>
                <span className="text-sm font-extrabold text-slate-900">{student.grade}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px]">Professor(a) Responsável:</span>
                <span className="text-slate-900">{teacherName}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px]">Meta de Aprendizagem:</span>
                <span className="text-logoPurple">{student.targetLevel}</span>
              </div>
            </div>

            {/* Performance Summary Metrics */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">Aproveitamento Média</span>
                <span className="text-xl font-black text-emerald-900">{avgScore}%</span>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl border border-purple-200">
                <span className="text-[10px] font-bold text-purple-800 uppercase block">Fichas Concluídas</span>
                <span className="text-xl font-black text-purple-900">{completedCount} / {totalCount}</span>
              </div>
              <div className="p-3 bg-cyan-50 rounded-xl border border-cyan-200">
                <span className="text-[10px] font-bold text-cyan-800 uppercase block">Taxa de Sucesso</span>
                <span className="text-xl font-black text-cyan-900">{Math.round((completedCount / (totalCount || 1)) * 100)}%</span>
              </div>
            </div>

            {/* Competence Axis Progress Table */}
            <div className="space-y-2">
              <h3 className="font-display font-black text-sm text-slate-900 uppercase tracking-wider border-b border-slate-300 pb-1">
                📊 Mapeamento de Evolução por Eixos da BNCC:
              </h3>

              <div className="border border-slate-300 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-200 font-extrabold text-slate-800 border-b border-slate-300">
                      <th className="p-2.5 border-r border-slate-300">Eixo Pedagógico</th>
                      <th className="p-2.5 text-center">Nível Diagnosticado e Diagnóstico de Aprendizagem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(student.axisLevels || {}).map(([axis, levelText], aIdx) => {
                      const levelStr = typeof levelText === 'object' && levelText !== null ? `Nível ${(levelText as any).current || 1}` : String(levelText || '');
                      return (
                        <tr key={aIdx} className="border-b border-slate-200 hover:bg-slate-50">
                          <td className="p-2.5 border-r border-slate-200 font-extrabold text-logoNavy">
                            {axis}
                          </td>
                          <td className="p-2.5 text-center font-bold">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs ${
                              levelStr.includes('Consolidado') || levelStr.includes('Regra Direta')
                                ? 'bg-emerald-100 text-emerald-900 font-extrabold border border-emerald-300'
                                : levelStr.includes('Bloqueado')
                                ? 'bg-rose-100 text-rose-900 font-extrabold border border-rose-300'
                                : 'bg-amber-100 text-amber-900 font-extrabold border border-amber-300'
                            }`}>
                              {levelStr}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Qualitative Teacher Comment */}
            <div className="space-y-1.5">
              <h3 className="font-display font-black text-sm text-slate-900 uppercase tracking-wider border-b border-slate-300 pb-1">
                💬 Parecer Pedagógico do Professor(a):
              </h3>
              <p className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 leading-relaxed italic">
                "{teacherComment}"
              </p>
            </div>

            {/* Recommendations for Family */}
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-xs space-y-1.5 text-amber-900">
              <p className="font-black flex items-center space-x-1">
                <span>💡 Como os Pais Podem Apoiar em Casa:</span>
              </p>
              <ul className="list-disc list-inside space-y-1 font-semibold text-slate-800">
                <li>Incentive a criança a contar histórias e escrever pequenos bilhetes ou listas em família.</li>
                <li>Elogie a dedicação e valorize cada avanço na escrita, promovendo a autoconfiança.</li>
                <li>Reserve 10 minutos diários para leitura conjunta de livros ou historinhas ilustradas.</li>
              </ul>
            </div>

            {/* Signatures Block */}
            <div className="pt-10 grid grid-cols-3 gap-6 text-center text-xs font-bold text-slate-800">
              <div className="border-t-2 border-slate-800 pt-2">
                <p className="font-black text-slate-900">{teacherName}</p>
                <p className="text-[10px] text-slate-500">Professor(a) Responsável</p>
              </div>
              <div className="border-t-2 border-slate-800 pt-2">
                <p className="font-black text-slate-900">Coordenação Pedagógica</p>
                <p className="text-[10px] text-slate-500">Direção da Escola</p>
              </div>
              <div className="border-t-2 border-slate-800 pt-2">
                <p className="font-black text-slate-900">Ciente da Família</p>
                <p className="text-[10px] text-slate-500">Assinatura dos Pais</p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-3 flex justify-between text-[10px] text-slate-500 font-bold">
              <span>Plataforma Escreva+ • Intervenção Textual</span>
              <span>Documento Oficial de Acompanhamento</span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

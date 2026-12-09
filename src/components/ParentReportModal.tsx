import React, { useState, useEffect } from 'react';
import { X, Printer, FileText, FileCode, CheckCircle2, Copy, Sparkles, MessageCircle } from 'lucide-react';
import { StudentData, ActivityItem } from '../App';
import { SchoolBranding } from '../types';
import { printElement, exportToPDF, exportToDoc } from '../utils/exportUtils';
import { SchoolPrintHeader, SchoolPrintFooter } from './SchoolPrintHeader';
import { getSimpleRaioXExplanation } from '../data/psychogenesisData';

interface ParentReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentData | null;
  students?: StudentData[];
  onSelectStudent?: (studentId: string) => void;
  allActivities: ActivityItem[];
  schoolBranding?: SchoolBranding | null;
}

const DEFAULT_FALLBACK_STUDENT: StudentData = {
  id: 'est-demo-relatorio',
  name: 'Aluno(a) de Referência',
  grade: '3º Ano EF',
  classId: 'c1',
  targetLevel: 'Frases Completas e Coesão',
  writingHypothesis: 'Silábico-Alfabética',
  targetWritingHypothesis: 'Alfabética Ortográfica Plena',
  psychogenesisSubHypothesis: 'sa_transicao',
  notes: 'Relatório Pedagógico Institucional de Acompanhamento da Escrita e Letramento',
  axisLevels: {
    'Letramento': 'Alfabético Consolidado',
    'Sintaxe': 'Frases Estruturadas',
    'Coesão': 'Conectivos Básicos (E, Mas)',
    'Estrutura': 'Em Desenvolvimento',
    'Pontuação': 'Básico',
    'Ortografia': 'Regra Direta',
    'Gênero': 'Bilhete e Narrativa'
  },
  trail: [
    { activityId: 'act-101', status: 'approved', score: 95 },
    { activityId: 'act-102', status: 'approved', score: 90 },
    { activityId: 'act-103', status: 'active', score: null }
  ]
};

/**
 * Retorna o nome pedagógico oficial e limpo da atividade,
 * eliminando extensões de arquivos (.pdf, .doc), códigos crus ou IDs técnicos.
 */
export function getActivityDisplayName(item: any, allActivities: ActivityItem[] = []): string {
  if (!item) return 'Atividade de Intervenção Pedagógica';

  // 1. Título explícito registrado no item
  if (item.title && typeof item.title === 'string' && item.title.trim().length > 0) {
    let clean = item.title.replace(/\.(pdf|docx?|txt|png|jpg)$/i, '').trim();
    if (clean.length > 0) return clean;
  }

  // 2. Busca no banco de atividades cadastradas
  const act = allActivities.find((a) => a.id === item.activityId || a.id === item.id);
  if (act && act.title) {
    return act.title.replace(/\.(pdf|docx?|txt|png|jpg)$/i, '').trim();
  }

  // 3. Padrões semânticos e hipóteses psicogênicas
  if (item.levelTitle && typeof item.levelTitle === 'string') {
    return `Etapa ${item.levelIndex || 1}: ${item.levelTitle}`;
  }

  const idStr = String(item.activityId || item.id || '');

  if (idStr.startsWith('act_psycho_') || idStr.includes('psycho')) {
    if (item.macroLevel) return `Ficha de Intervenção: ${item.macroLevel}`;
    return `Ficha de Treino e Consciência Fonêmica`;
  }

  if (idStr.startsWith('act-theme-')) {
    return `Produção Textual e Estruturação de Gênero`;
  }

  if (idStr.startsWith('act-ref-')) {
    return `Atividade de Reforço Pedagógico (${item.axis || 'Sintaxe'})`;
  }

  if (idStr.startsWith('lit-') || idStr.includes('alfabetizacao')) {
    return `Atividade Lúdica de Alfabetização`;
  }

  // 4. Limpeza de nome de arquivo ou identificador técnico
  let cleanId = idStr.replace(/\.(pdf|docx?|txt|png|jpg)$/i, '');
  cleanId = cleanId.replace(/^act[-_]/i, 'Ficha Pedagógica ');
  cleanId = cleanId.replace(/[-_]/g, ' ');
  cleanId = cleanId.trim();

  if (cleanId.length > 0) {
    return cleanId.charAt(0).toUpperCase() + cleanId.slice(1);
  }

  return 'Atividade de Escrita e Letramento';
}

export const ParentReportModal: React.FC<ParentReportModalProps> = ({
  isOpen,
  onClose,
  student,
  students = [],
  onSelectStudent,
  allActivities,
  schoolBranding = null
}) => {
  const currentStudent = student || (students.length > 0 ? students[0] : DEFAULT_FALLBACK_STUDENT);

  const [schoolName, setSchoolName] = useState(schoolBranding?.name || 'Nome da Unidade Escolar');
  const [teacherName, setTeacherName] = useState('Profª. Responsável');
  const [teacherComment, setTeacherComment] = useState(
    `${currentStudent.name} tem demonstrado empenho e avanço consistente nas fichas de intervenção individualizadas.`
  );
  const [copied, setCopied] = useState(false);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);
  const [reportMode, setReportMode] = useState<'compact' | 'detailed'>('compact');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportPdfSuccess, setExportPdfSuccess] = useState(false);

  const firstName = (currentStudent.name || 'Aluno(a)').split(' ')[0];
  const simpleSummary = getSimpleRaioXExplanation(
    currentStudent.psychogenesisSubHypothesis || currentStudent.writingHypothesis || 'silabico',
    firstName
  );

  useEffect(() => {
    if (schoolBranding?.name) {
      setSchoolName(schoolBranding.name);
    }
  }, [schoolBranding?.name]);

  useEffect(() => {
    if (isOpen) {
      setTeacherComment(
        `${currentStudent.name} tem demonstrado excelente empenho e avanço consistente nas fichas de intervenção individualizadas. Apresenta progresso contínuo nos eixos da BNCC trabalhados em sala.`
      );
    }
  }, [isOpen, currentStudent.id, currentStudent.name]);

  if (!isOpen) return null;

  const completedCount = currentStudent.trail ? currentStudent.trail.filter((t) => t.status === 'approved' || t.status === 'aprovada').length : 0;
  const totalCount = currentStudent.trail ? currentStudent.trail.length : 0;
  const scores = currentStudent.trail ? currentStudent.trail.filter((t) => t.score !== null && t.score !== undefined).map((t) => Number(t.score)) : [];
  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  const handlePrint = () => {
    printElement('parent-report-a4-sheet');
  };

  const handleExportPDF = async () => {
    try {
      setIsExportingPdf(true);
      const filename = `relatorio-${currentStudent.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const success = await exportToPDF('parent-report-a4-sheet', filename);
      if (success) {
        setExportPdfSuccess(true);
        setTimeout(() => setExportPdfSuccess(false), 5000);
      }
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportDoc = () => {
    const filename = `relatorio-${currentStudent.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    exportToDoc('parent-report-a4-sheet', `Relatório Pedagógico - ${currentStudent.name}`, filename);
  };

  const copyReportText = () => {
    const activitiesHistoryText = currentStudent.trail && currentStudent.trail.length > 0
      ? currentStudent.trail.map((item, idx) => {
          const actName = getActivityDisplayName(item, allActivities);
          const isApproved = item.status === 'approved' || item.status === 'aprovada';
          const isReprovado = item.status === 'reprovado' || item.status === 'reprovada';
          const statusStr = isApproved ? 'Aprovada' : isReprovado ? 'Reforço Aplicado' : 'Em Andamento';
          const scoreStr = item.score !== null && item.score !== undefined ? `${item.score}%` : 'Pendente';
          return `  ${idx + 1}. ${actName} | Status: ${statusStr} | Aproveitamento: ${scoreStr}`;
        }).join('\n')
      : '  Nenhuma atividade registrada na trilha.';

    const textToCopy = `===========================================================
RELATÓRIO PEDAGÓGICO DE EVOLUÇÃO DA ESCRITA - PLATAFORMA ESCREVA+
===========================================================
ESCOLA: ${schoolName}
ALUNO(A): ${currentStudent.name} | TURMA: ${currentStudent.grade}
PROFESSOR(A): ${teacherName}
DATA DE EMISSÃO: ${new Date().toLocaleDateString('pt-BR')}
META PEDAGÓGICA: ${currentStudent.targetLevel}

-----------------------------------------------------------
RESUMO DE DESEMPENHO E APROVEITAMENTO:
-----------------------------------------------------------
- Fichas Concluídas / Aprovadas: ${completedCount} de ${totalCount}
- Média de Aproveitamento: ${avgScore}%
- Taxa de Sucesso na Trilha: ${Math.round((completedCount / (totalCount || 1)) * 100)}%

-----------------------------------------------------------
EVALUAÇÃO POR EIXOS DA BNCC:
-----------------------------------------------------------
${Object.entries(currentStudent.axisLevels || {})
  .map(([axis, level]) => `- ${axis}: ${typeof level === 'object' && level !== null ? ((level as any).current || JSON.stringify(level)) : level}`)
  .join('\n')}

-----------------------------------------------------------
HISTÓRICO DETALHADO DE ATIVIDADES REALIZADAS:
-----------------------------------------------------------
${activitiesHistoryText}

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

  const copyWhatsAppSummary = () => {
    const waText = [
      `*${schoolName || 'Escreva+'} — Resumo da Evolução de ${currentStudent.name}*`,
      `Turma: ${currentStudent.grade} | Data: ${new Date().toLocaleDateString('pt-BR')}`,
      ``,
      `✅ *O que ${firstName} já faz:* ${simpleSummary.whatStudentDoes}`,
      `🌱 *O que ainda está praticando:* ${simpleSummary.whatStillConfuses}`,
      `🎯 *Próximo passo na escola:* ${simpleSummary.nextStep}`,
      ``,
      `📊 *Progresso:* ${completedCount} de ${totalCount} fichas concluídas (${avgScore}% de média).`,
      `💬 *Recado da professora:* "${teacherComment}"`,
      ``,
      `🏠 *Para fazer em casa (10 min):* ${simpleSummary.homeActivity}`,
    ].join('\n');

    navigator.clipboard.writeText(waText).then(() => {
      setCopiedWhatsapp(true);
      setTimeout(() => setCopiedWhatsapp(false), 3000);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 overflow-y-auto"
      data-testid="parent-report-modal"
      role="dialog"
      aria-label="Relatório Pais e Direção"
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full text-slate-900 shadow-2xl my-6 overflow-hidden flex flex-col max-h-[92vh]"
        data-testid="parent-report-area"
      >
        
        {/* Screen Controls Header (Hidden on Print) */}
        <div className="p-4 bg-logoNavy text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 no-print">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold border border-indigo-400/30 shrink-0">
              <FileText className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-extrabold text-lg text-white">Relatório Pais/Direção</h2>
                <span className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                  Oficial A4
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Documento Oficial para Pais, Responsáveis e Direção Escolar ({currentStudent.name})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            {students && students.length > 1 && onSelectStudent && (
              <select
                value={currentStudent.id}
                onChange={(e) => onSelectStudent(e.target.value)}
                className="bg-slate-800 text-white text-xs font-bold px-2.5 py-1.5 rounded-xl border border-slate-700 focus:outline-none"
                title="Trocar Aluno"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.grade})
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex bg-slate-800 p-1 rounded-xl border border-slate-700 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setReportMode('compact')}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                  reportMode === 'compact' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-300'
                }`}
              >
                Resumo 1 Página
              </button>
              <button
                type="button"
                onClick={() => setReportMode('detailed')}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                  reportMode === 'detailed' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-300'
                }`}
              >
                Histórico Completo
              </button>
            </div>

            <button
              onClick={copyWhatsAppSummary}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-black px-3 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition border border-emerald-400 cursor-pointer"
              title="Copiar resumo pronto em linguagem simples para enviar no WhatsApp da família"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{copiedWhatsapp ? 'Copiado p/ WhatsApp!' : 'Copiar p/ WhatsApp'}</span>
            </button>

            <button
              onClick={copyReportText}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition border border-slate-700 cursor-pointer"
            >
              <Copy className="w-4 h-4 text-amber-400" />
              <span>{copied ? 'Copiado!' : 'Texto'}</span>
            </button>

            <button
              onClick={handleExportDoc}
              className="bg-blue-300 hover:bg-blue-200 text-slate-950 font-black px-3 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition cursor-pointer active:scale-95 border border-blue-400"
              title="Exportar como documento Word (.doc)"
            >
              <FileCode className="w-4 h-4 text-slate-950" />
              <span>.DOC</span>
            </button>

            <button
              onClick={handleExportPDF}
              disabled={isExportingPdf}
              className="bg-indigo-300 hover:bg-indigo-200 disabled:opacity-50 text-slate-950 font-black px-3 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition cursor-pointer active:scale-95 border border-indigo-400"
              title="Exportar como documento PDF (.pdf)"
            >
              <FileText className="w-4 h-4 text-slate-950" />
              <span>{isExportingPdf ? 'Gerando...' : exportPdfSuccess ? '✓ PDF!' : 'Baixar PDF (1 pág.)'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-3 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition cursor-pointer active:scale-95 border border-emerald-500"
              title="Imprimir relatório em A4"
            >
              <Printer className="w-4 h-4 text-slate-950" />
              <span>Imprimir</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
              title="Fechar Relatório"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {exportPdfSuccess && (
          <div className="bg-emerald-100 border-b border-emerald-300 text-emerald-950 px-4 py-2 text-xs font-bold flex items-center gap-2 animate-fadeIn no-print" data-testid="parent-report-pdf-success">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>✓ Relatório em PDF gerado e baixado com sucesso!</span>
          </div>
        )}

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

          {/* Formatted Sheet to Print (ID único: parent-report-a4-sheet) */}
          <div id="parent-report-a4-sheet" className="p-6 sm:p-8 bg-white border-2 border-slate-900 rounded-2xl space-y-5 text-slate-900 shadow-sm max-w-3xl mx-auto print:max-w-none print:border-none print:shadow-none print:p-0 print:w-full">
            <SchoolPrintHeader
              school={
                schoolBranding
                  ? { ...schoolBranding, name: schoolName || schoolBranding.name }
                  : schoolName
                  ? ({
                      id: 'inline',
                      slug: 'unidade',
                      name: schoolName,
                      primaryColor: '#047857',
                      secondaryColor: '#0f766e',
                      slogan: '',
                      manifesto: '',
                      dpoContact: '[a preencher]',
                      createdAt: '',
                      updatedAt: ''
                    })
                  : null
              }
              documentTitle="RELATÓRIO DE EVOLUÇÃO DA ESCRITA"
              rightMetaTop={`Data: ${new Date().toLocaleDateString('pt-BR')}`}
              rightMetaBottom="Acompanhamento Pedagógico"
            />

            {/* Student Info Box */}
            <div className="bg-slate-100 p-4 rounded-xl border border-slate-300 text-xs font-bold grid grid-cols-2 gap-3 text-slate-800">
              <div>
                <span className="text-slate-500 block uppercase text-[10px]">Aluno(a):</span>
                <span className="text-sm font-black text-logoNavy">{currentStudent.name}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px]">Ano Escolar / Turma:</span>
                <span className="text-sm font-extrabold text-slate-900">{currentStudent.grade}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px]">Professor(a) Responsável:</span>
                <span className="text-slate-900">{teacherName}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px]">Classificação / Hipótese de Escrita:</span>
                <span className="text-logoPurple">{currentStudent.writingHypothesis || 'Silábico-Alfabético'} ➔ {currentStudent.targetWritingHypothesis || 'Alfabético Pleno'}</span>
              </div>
            </div>

            {/* Performance Summary Metrics */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">Aproveitamento</span>
                <span className="text-lg font-black text-emerald-900">{avgScore}%</span>
              </div>
              <div className="p-2.5 bg-purple-50 rounded-xl border border-purple-200">
                <span className="text-[10px] font-bold text-purple-800 uppercase block">Fichas Concluídas</span>
                <span className="text-lg font-black text-purple-900">{completedCount} / {totalCount}</span>
              </div>
              <div className="p-2.5 bg-cyan-50 rounded-xl border border-cyan-200">
                <span className="text-[10px] font-bold text-cyan-800 uppercase block">Taxa de Sucesso</span>
                <span className="text-lg font-black text-cyan-900">{Math.round((completedCount / (totalCount || 1)) * 100)}%</span>
              </div>
            </div>

            {/* Linguagem Simples para a Família (sempre no topo no modo 1 página) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                <span className="text-[10px] font-black uppercase text-emerald-800 block">
                  O que {firstName} já faz
                </span>
                <p className="text-xs font-semibold text-slate-800 leading-snug">
                  {simpleSummary.whatStudentDoes}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
                <span className="text-[10px] font-black uppercase text-amber-800 block">
                  O que ainda confunde
                </span>
                <p className="text-xs font-semibold text-slate-800 leading-snug">
                  {simpleSummary.whatStillConfuses}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-300 space-y-1">
                <span className="text-[10px] font-black uppercase text-slate-700 block">
                  Próximo passo na sala
                </span>
                <p className="text-xs font-semibold text-slate-800 leading-snug">
                  {simpleSummary.nextStep}
                </p>
              </div>
            </div>

            {reportMode === 'detailed' && (
              <>
                {/* Competence Axis Progress Table */}
                <div className="space-y-2">
                  <h3 className="font-display font-black text-sm text-slate-900 uppercase tracking-wider border-b border-slate-300 pb-1">
                    📊 Mapeamento de Evolução por Eixos da BNCC (Ponto A ➔ Ponto B):
                  </h3>

              <div className="border border-slate-300 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-200 font-extrabold text-slate-800 border-b border-slate-300">
                      <th className="p-2.5 border-r border-slate-300">Eixo Pedagógico</th>
                      <th className="p-2.5 text-center">Nível Diagnosticado e Evolução de Aprendizagem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(currentStudent.axisLevels || {}).map(([axis, levelText], aIdx) => {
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

            {/* Detailed History of Activities Executed in the Student Trail */}
            <div className="space-y-2 pt-2">
              <h3 className="font-display font-black text-sm text-slate-900 uppercase tracking-wider border-b border-slate-300 pb-1">
                📋 Histórico Detalhado de Atividades e Fichas Executadas:
              </h3>

              <div className="border border-slate-300 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-200 font-extrabold text-slate-800 border-b border-slate-300">
                      <th className="p-2 border-r border-slate-300 text-center">#</th>
                      <th className="p-2 border-r border-slate-300">Atividade / Ficha Pedagógica</th>
                      <th className="p-2 border-r border-slate-300">Eixo BNCC</th>
                      <th className="p-2 border-r border-slate-300 text-center">Status</th>
                      <th className="p-2 text-center">Aproveitamento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentStudent.trail && currentStudent.trail.length > 0 ? (
                      currentStudent.trail.map((item, idx) => {
                        const act = allActivities.find((a) => a.id === item.activityId || a.id === item.id);
                        const title = getActivityDisplayName(item, allActivities);
                        const axis = item.macroLevel || item.axis || act?.axis || 'Letramento / BNCC';
                        const isApproved = item.status === 'approved' || item.status === 'aprovada';
                        const isReprovado = item.status === 'reprovado' || item.status === 'reprovada';
                        const isActive = item.status === 'active' || item.status === 'desbloqueada';

                        return (
                          <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50">
                            <td className="p-2 border-r border-slate-200 font-bold text-slate-600 text-center">
                              {idx + 1}
                            </td>
                            <td className="p-2 border-r border-slate-200 font-bold text-slate-900">
                              {title}
                            </td>
                            <td className="p-2 border-r border-slate-200 font-semibold text-slate-700">
                              {axis}
                            </td>
                            <td className="p-2 border-r border-slate-200 text-center font-bold">
                              {isApproved ? (
                                <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-extrabold border border-emerald-300">
                                  Aprovada
                                </span>
                              ) : isReprovado ? (
                                <span className="bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full text-[10px] font-extrabold border border-rose-300">
                                  Reforço Aplicado
                                </span>
                              ) : isActive ? (
                                <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-[10px] font-extrabold border border-amber-300">
                                  Em Andamento
                                </span>
                              ) : (
                                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-slate-300">
                                  Bloqueada
                                </span>
                              )}
                            </td>
                            <td className="p-2 text-center font-extrabold text-slate-900">
                              {item.score !== null && item.score !== undefined ? `${item.score}%` : '—'}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5} className="p-3 text-center text-slate-500 font-medium italic">
                          Nenhuma atividade registrada na trilha até o momento.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                </div>
              </div>
              </>
            )}

            {/* Qualitative Teacher Comment */}
            <div className="space-y-1.5">
              <h3 className="font-display font-black text-sm text-slate-900 uppercase tracking-wider border-b border-slate-300 pb-1">
                💬 Parecer Pedagógico do Professor(a):
              </h3>
              <p className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 leading-relaxed italic">
                &quot;{teacherComment}&quot;
              </p>
            </div>

            {/* 1 Prática em Casa de 10 minutos (Linguagem simples) */}
            <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-xs space-y-1 text-amber-950">
              <p className="font-black">
                🏠 Sugestão prática de 10 minutos para fazer em casa:
              </p>
              <p className="font-semibold text-slate-800 leading-relaxed">
                {simpleSummary.homeActivity}
              </p>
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

            <SchoolPrintFooter
              school={
                schoolBranding
                  ? { ...schoolBranding, name: schoolName || schoolBranding.name }
                  : null
              }
              rightText="Documento Oficial de Acompanhamento"
            />

          </div>

        </div>

      </div>
    </div>
  );
};

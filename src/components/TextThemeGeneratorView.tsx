import React, { useState } from 'react';
import { 
  FileText, 
  Sparkles, 
  Printer, 
  Download, 
  FileCode, 
  CheckSquare, 
  Layers, 
  BookOpen, 
  UserCheck, 
  PenTool, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  Copy,
  PlusCircle,
  RefreshCw,
  Type,
  Volume2
} from 'lucide-react';
import { ClassRoom, Student, GradeLevel, SchoolBranding } from '../types';
import { printElement, exportToPDF, exportToDoc } from '../utils/exportUtils';
import { generateInfiniteEssayTheme, GeneratedThemeData } from '../utils/proceduralGenerators';
import { SchoolPrintHeader, SchoolPrintFooter } from './SchoolPrintHeader';
import { isSpeechSupported, speakText } from '../utils/speechUtils';
import { QuickFeedbackWidget, FeedbackRating } from './QuickFeedbackWidget';

interface TextThemeGeneratorViewProps {
  classes: ClassRoom[];
  students: Student[];
  onAttachToStudentProgress?: (studentId: string, themeTitle: string, genre: string) => void;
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

const PRESET_THEMES = [
  { title: 'O Mistério da Caixa Escondida na Sala', genre: 'Narrativo', category: 'Aventura' },
  { title: 'Se os Animais Falassem: A Reunião da Floresta', genre: 'Narrativo', category: 'Fantasia' },
  { title: 'Carta para o Eu do Futuro (2036)', genre: 'Carta', category: 'Reflexivo' },
  { title: 'Como Preservar a Água no Nosso Bairro', genre: 'Expositivo', category: 'Meio Ambiente' },
  { title: 'O Dia em que a Tecnologia Parou', genre: 'Narrativo', category: 'Ficção Científica' },
  { title: 'Notícia: A Grande Invenção da Escola Escreva+', genre: 'Notícia', category: 'Jornalístico' },
  { title: 'Um Herói sem Capa da Minha Comunidade', genre: 'Relato Pessoal', category: 'Cotidiano' },
  { title: 'Por que o Recreio Deveria Ter Mais Jogos?', genre: 'Argumentativo', category: 'Opinião' },
];

const BNCC_SKILLS_OPTIONS = [
  { code: 'EF15LP05', label: 'Planejamento e Estruturação de Texto' },
  { code: 'EF35LP07', label: 'Organização em Parágrafos e Coesão' },
  { code: 'EF15LP09', label: 'Uso Correto de Conectivos e Pontuação' },
  { code: 'EF35LP08', label: 'Ortografia, Acentuação e Caligrafia' },
  { code: 'EF15LP10', label: 'Riqueza Lexical e Vocabulário Contextual' },
  { code: 'EF35LP09', label: 'Concordância Verbal e Nominal' },
  { code: 'EF15LP14', label: 'Expressão de Opiniões e Argumentação' },
];

export const TextThemeGeneratorView: React.FC<TextThemeGeneratorViewProps> = ({
  classes,
  students,
  onAttachToStudentProgress,
  schoolBranding = null,
  onMarkSheetPrinted,
  onSaveFeedback,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>('3º ano');
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [genre, setGenre] = useState('Narrativo');
  const [themeTitle, setThemeTitle] = useState('O Mistério da Caixa Escondida na Sala');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'EF15LP05 - Planejamento e Estruturação de Texto',
    'EF35LP07 - Organização em Parágrafos e Coesão'
  ]);
  const [customInstructions, setCustomInstructions] = useState('Enfatizar parágrafos bem delimitados com início, meio e fim.');
  const [lineCount, setLineCount] = useState<number>(20);
  const [fontCase, setFontCase] = useState<'default' | 'uppercase' | 'lowercase'>('default');
  const [printBw, setPrintBw] = useState<boolean>(false);
  const [sheetsPerPage, setSheetsPerPage] = useState<1 | 2>(1);

  const [isLoading, setIsLoading] = useState(false);
  const [generatedTheme, setGeneratedTheme] = useState<GeneratedThemeData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [attachedSuccess, setAttachedSuccess] = useState(false);

  const toggleSkill = (skillText: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skillText)
        ? prev.filter((s) => s !== skillText)
        : [...prev, skillText]
    );
  };

  const handleGenerateTheme = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);
    setAttachedSuccess(false);

    const selectedClassObj = classes.find((c) => c.id === selectedClassId);

    try {
      const res = await fetch('/api/ai/generate-text-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: selectedGrade,
          className: selectedClassObj ? selectedClassObj.name : 'Geral',
          genre,
          skills: selectedSkills,
          themeTitle,
          customInstructions,
          lineCount,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Falha ao gerar o tema de redação.');
      }

      setGeneratedTheme(data.themeData);
    } catch (err: any) {
      console.warn('API backend indisponível, utilizando gerador procedural infinito local:', err);
      const infiniteTheme = generateInfiniteEssayTheme(
        genre,
        selectedGrade,
        themeTitle,
        selectedSkills,
        lineCount
      );
      setGeneratedTheme(infiniteTheme);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwapTheme = () => {
    setIsLoading(true);
    setAttachedSuccess(false);
    setTimeout(() => {
      const newInfiniteTheme = generateInfiniteEssayTheme(
        genre,
        selectedGrade,
        '', // Empty title so it generates a new random title for the genre
        selectedSkills,
        lineCount
      );
      setGeneratedTheme(newInfiniteTheme);
      setThemeTitle(newInfiniteTheme.title);
      setIsLoading(false);
    }, 300);
  };

  const selectedStudentObj = students.find((s) => s.id === selectedStudentId);
  const selectedClassObj = classes.find((c) => c.id === selectedClassId);

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('theme-printable-a4-sheet');
  };

  const handleExportPDF = () => {
    onMarkSheetPrinted?.();
    const filename = `tema-redacao-${(generatedTheme?.title || 'producao-texto').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    exportToPDF('theme-printable-a4-sheet', filename);
  };

  const handleExportDoc = () => {
    onMarkSheetPrinted?.();
    const filename = `tema-redacao-${(generatedTheme?.title || 'producao-texto').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    exportToDoc('theme-printable-a4-sheet', generatedTheme?.title || 'Ficha de Produção de Texto', filename);
  };

  const handleRegisterProgress = () => {
    if (!selectedStudentId) {
      setErrorMsg('Selecione um aluno da turma abaixo para vincular este tema ao seu Acompanhamento de Evolução.');
      return;
    }
    setErrorMsg(null);
    if (onAttachToStudentProgress && generatedTheme) {
      onAttachToStudentProgress(selectedStudentId, generatedTheme.title, generatedTheme.genre);
      setAttachedSuccess(true);
      setTimeout(() => setAttachedSuccess(false), 4000);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Console Header */}
      <div className="bg-emerald-100/90 border border-emerald-200/90 text-slate-900 p-6 rounded-2xl shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-emerald-600 text-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
              <PenTool className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-emerald-700 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full font-mono">
                  Gerador de Produção Textual
                </span>
                <span className="bg-emerald-200/90 text-emerald-950 border border-emerald-300 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  BNCC + Folha Pautada
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-emerald-950 mt-1 uppercase italic tracking-tight">
                Geração de Temas para Redação
              </h1>
              <p className="text-xs text-emerald-800 mt-0.5">
                Selecione o ano escolar, as habilidades desejadas e crie folhas de redação prontas para imprimir e entregar para os alunos.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Generator Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-5 space-y-5 bg-white border border-emerald-200/80 p-5 rounded-2xl shadow-xs">
          
          <form onSubmit={handleGenerateTheme} className="space-y-4">
            
            {/* Target Class / Grade */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                  Ano Escolar Target
                </label>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value as GradeLevel)}
                  className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white shadow-2xs"
                >
                  <option value="1º ano">1º ano EF</option>
                  <option value="2º ano">2º ano EF</option>
                  <option value="3º ano">3º ano EF</option>
                  <option value="4º ano">4º ano EF</option>
                  <option value="5º ano">5º ano EF</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                  Turma Cadastrada
                </label>
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white shadow-2xs"
                >
                  <option value="">Geral (Sem turma específica)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.grade})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Gênero Textual & Número de Linhas */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                  Gênero Textual
                </label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white shadow-2xs"
                >
                  <option value="Narrativo">Narrativo (Conto / História)</option>
                  <option value="Carta">Carta / E-mail do Leitor</option>
                  <option value="Notícia">Notícia Jornalística</option>
                  <option value="Poema">Poema / Versos</option>
                  <option value="Relato Pessoal">Relato de Experiência</option>
                  <option value="Argumentativo">Texto Opinativo / Artigo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                  Linhas da Folha Pautada
                </label>
                <select
                  value={lineCount}
                  onChange={(e) => setLineCount(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white shadow-2xs"
                >
                  <option value={15}>15 Linhas (Iniciante)</option>
                  <option value={20}>20 Linhas (Padrão A4)</option>
                  <option value={25}>25 Linhas (Avançado)</option>
                </select>
              </div>
            </div>

            {/* Sugestões Rápidas de Temas */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-mono">
                Tema Específico ou Sugestão Rápida:
              </label>
              <input
                type="text"
                value={themeTitle}
                onChange={(e) => setThemeTitle(e.target.value)}
                placeholder="Digite um tema específico para a redação"
                className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white mb-2 shadow-2xs"
              />

              <div className="flex flex-wrap gap-1.5">
                {PRESET_THEMES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setThemeTitle(preset.title);
                      setGenre(preset.genre);
                    }}
                    className={`text-[11px] font-medium px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                      themeTitle === preset.title
                        ? 'bg-emerald-600 text-white border-emerald-700 font-bold shadow-2xs'
                        : 'bg-emerald-50/70 text-emerald-950 border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Habilidades BNCC a Trabalhar */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-mono">
                Habilidades BNCC Trabalhadas:
              </label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 border border-emerald-200 p-2 bg-emerald-50/40 rounded-xl">
                {BNCC_SKILLS_OPTIONS.map((sk) => {
                  const fullText = `${sk.code} - ${sk.label}`;
                  const isChecked = selectedSkills.includes(fullText);
                  return (
                    <label
                      key={sk.code}
                      onClick={() => toggleSkill(fullText)}
                      className={`flex items-start gap-2 p-2 border text-xs rounded-lg cursor-pointer transition ${
                        isChecked
                          ? 'bg-emerald-100 border-emerald-300 text-emerald-950 font-bold shadow-2xs'
                          : 'bg-white border-emerald-200/80 text-slate-700 hover:bg-emerald-50/80'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="mt-0.5 rounded-md text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>
                        <strong className="font-mono text-emerald-700">{sk.code}</strong>: {sk.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Instructions */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                Instruções Pedagógicas Adicionais:
              </label>
              <textarea
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                rows={2}
                placeholder="Ex: Dar atenção especial para introdução com personagem e desfecho positivo."
                className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs text-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white resize-none shadow-2xs"
              />
            </div>

            {/* Action Submit & Infinite Swap Buttons */}
            <div className="space-y-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>GERANDO FOLHA DE REDAÇÃO A4...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>GERAR TEMA DE PRODUÇÃO TEXTUAL A4</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSwapTheme}
                disabled={isLoading}
                className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-bold text-xs uppercase tracking-wider py-2.5 rounded-xl flex items-center justify-center gap-2 border border-emerald-300 cursor-pointer disabled:opacity-50 transition-all shadow-2xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-emerald-700 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Trocar Atividade / Sortear Novo Tema Infinito</span>
              </button>
            </div>
          </form>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-center gap-2 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Vincular ao Acompanhamento de Evolução */}
          <div className="border border-emerald-200/90 pt-4 space-y-2.5 bg-emerald-50/60 p-4 rounded-xl">
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 block font-mono">
              Acompanhamento de Evolução do Aluno
            </span>
            <p className="text-xs text-slate-600">
              Vincule esta proposta de redação ao histórico individual de um aluno para registrar a aplicação e acompanhar seu progresso:
            </p>
            <div className="flex gap-2">
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="flex-1 bg-white border border-emerald-200 px-2.5 py-2 text-xs text-slate-900 font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Selecione um aluno da turma</option>
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.grade})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleRegisterProgress}
                disabled={!generatedTheme}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-3.5 py-2 text-xs uppercase tracking-wider rounded-lg shrink-0 disabled:opacity-40 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Registrar</span>
              </button>
            </div>

            {attachedSuccess && (
              <div className="p-2.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold rounded-lg flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Tema cadastrado no Acompanhamento do Aluno {selectedStudentObj?.name}!</span>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Sheet Preview and Export Panel */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Action Toolbar for Sheet */}
          <div className="bg-emerald-100/90 text-slate-900 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs border border-emerald-200 rounded-2xl">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-700 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-950">
                Folha A4 Pronta para Impressão e Entrega
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono">
              {/* Font Case Selector */}
              <div className="flex items-center gap-1 bg-white px-3 py-1.5 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 shadow-2xs">
                <Type className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="text-[10px] uppercase text-emerald-700 font-extrabold hidden md:inline">Fonte:</span>
                <select
                  value={fontCase}
                  onChange={(e) => setFontCase(e.target.value as 'default' | 'uppercase' | 'lowercase')}
                  className="bg-transparent text-emerald-900 font-bold text-xs border-none focus:outline-none cursor-pointer"
                >
                  <option value="default" className="bg-white text-slate-900">Padrão da Língua Portuguesa</option>
                  <option value="uppercase" className="bg-white text-slate-900">Apenas Maiúsculas (Caixa Alta)</option>
                  <option value="lowercase" className="bg-white text-slate-900">Somente Minúsculas</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setPrintBw((v) => !v)}
                className={`px-3 py-1.5 text-xs font-black rounded-xl border cursor-pointer transition ${
                  printBw
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white hover:bg-emerald-50 text-emerald-950 border-emerald-300'
                }`}
                title="Imprimir sem fundos coloridos para economizar tinta"
              >
                {printBw ? 'Modo P&B: ATIVO' : 'Modo P&B'}
              </button>

              <button
                type="button"
                onClick={() => setSheetsPerPage((p) => (p === 1 ? 2 : 1))}
                className={`px-3 py-1.5 text-xs font-black rounded-xl border cursor-pointer transition ${
                  sheetsPerPage === 2
                    ? 'bg-amber-300 text-slate-950 border-amber-400'
                    : 'bg-white hover:bg-emerald-50 text-emerald-950 border-emerald-300'
                }`}
                title="Alternar entre 1 ou 2 propostas na folha A4"
              >
                {sheetsPerPage} por A4
              </button>

              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      `${generatedTheme?.title || themeTitle}. ${
                        generatedTheme?.contextText || customInstructions
                      }`
                    )
                  }
                  className="bg-white hover:bg-emerald-50 text-emerald-950 border border-emerald-300 font-bold px-3 py-1.5 text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Ouvir</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSwapTheme}
                disabled={isLoading}
                className="bg-white hover:bg-emerald-50 text-emerald-950 font-bold px-3.5 py-1.5 text-xs uppercase tracking-wider rounded-xl border border-emerald-300 flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
                title="Trocar por outra proposta similar gerada infinitamente"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-emerald-700 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Trocar</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-3.5 py-1.5 text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                title="Imprimir folha A4"
              >
                <Printer className="w-3.5 h-3.5 text-white" />
                <span>Imprimir A4</span>
              </button>

              <button
                type="button"
                onClick={handleExportPDF}
                className="bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 font-black px-3.5 py-1.5 text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
                title="Exportar como arquivo PDF (.pdf)"
              >
                <Download className="w-3.5 h-3.5 text-emerald-700" />
                <span>.PDF</span>
              </button>

              <button
                type="button"
                onClick={handleExportDoc}
                className="bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 font-black px-3.5 py-1.5 text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
                title="Exportar como documento Word (.doc)"
              >
                <FileCode className="w-3.5 h-3.5 text-emerald-700" />
                <span>.DOC</span>
              </button>
            </div>
          </div>

          {/* Sheet Preview Container */}
          <div className="bg-emerald-50/40 p-2 sm:p-4 border border-emerald-200 rounded-2xl shadow-inner overflow-y-auto max-h-[850px] space-y-4">
            
            {/* The Actual Printable A4 Sheet */}
            <div
              id="theme-printable-a4-sheet"
              data-print-bw={printBw ? 'true' : 'false'}
              data-print-font-case={fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'mixed'}
              className={`p-6 sm:p-8 bg-white border-2 border-slate-900 space-y-4 text-slate-900 max-w-2xl mx-auto rounded-2xl shadow-md print:max-w-none print:border-none print:shadow-none print:p-0 print:w-full print:rounded-none font-reading ${
                fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'normal-case'
              } ${printBw ? 'print-bw-economic' : ''}`}
            >
              {/* Cabeçalho White Label da Escola */}
              <SchoolPrintHeader
                school={
                  schoolBranding ||
                  (selectedClassObj?.schoolName
                    ? {
                        id: 'cls-inline',
                        slug: 'unidade',
                        name: selectedClassObj.schoolName,
                        primaryColor: '#047857',
                        secondaryColor: '#0f766e',
                        slogan: '',
                        manifesto: '',
                        dpoContact: '[a preencher]',
                        createdAt: '',
                        updatedAt: ''
                      }
                    : null)
                }
                documentTitle="PROPOSTA DE PRODUÇÃO TEXTUAL"
                rightMetaTop="DATA: ____/____/2027"
                rightMetaBottom={`TURMA: ${selectedClassObj ? `${selectedClassObj.name}` : selectedGrade}`}
              />

              {/* Identificação do Aluno + Habilidades BNCC */}
              <div className="border-b-2 border-slate-900 pb-3 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-bold text-slate-800">
                  <div>
                    ALUNO(A): {selectedStudentObj ? selectedStudentObj.name : '___________________________'}
                  </div>
                  <div>
                    TURMA: {selectedClassObj ? `${selectedClassObj.name} (${selectedClassObj.grade})` : selectedGrade}
                  </div>
                </div>

                <div className="pt-1 text-[10px] text-slate-600 font-mono flex items-center gap-1 flex-wrap">
                  <strong className="text-slate-900 uppercase">Habilidades Trabalhadas:</strong>
                  {(generatedTheme?.skills || selectedSkills).map((s, i) => (
                    <span key={i} className="bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md font-bold text-emerald-950">
                      {s.split('-')[0].trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Title of Text Production Prompt */}
              <div className="bg-emerald-900 text-white p-3.5 text-center rounded-xl shadow-xs">
                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-200 block font-mono">
                  PROPOSTA DE PRODUÇÃO DE TEXTO ({generatedTheme?.genre || genre})
                </span>
                <h2 className="text-base sm:text-lg font-black uppercase italic tracking-tight text-white mt-0.5">
                  {generatedTheme?.title || themeTitle}
                </h2>
              </div>

              {/* Context Text & Trigger Questions */}
              <div className="border border-emerald-800 p-3.5 space-y-2 bg-emerald-50/40 rounded-xl">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-900 block font-mono border-b border-emerald-200 pb-1">
                  Texto Estímulo &amp; Orientações para a Escrita:
                </span>
                <p className="text-xs text-slate-900 font-medium leading-relaxed italic">
                  "{generatedTheme?.contextText || 'Analise o tema proposto e elabore sua história de forma criativa, respeitando os parágrafos e o encadeamento das ideias.'}"
                </p>

                {/* Trigger Questions List */}
                <div className="pt-1 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-700 block">
                    Perguntas para Ajudar no seu Pensamento:
                  </span>
                  <ul className="text-xs text-slate-800 space-y-0.5 list-disc pl-4 font-medium">
                    {(generatedTheme?.triggerQuestions || [
                      'O que aconteceu no início da história?',
                      'Qual foi o grande conflito ou surpresa?',
                      'Como a situação se resolveu no final?'
                    ]).map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Faixa padronizada: Ano · Eixo · BNCC · Nível · Tempo */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 border border-slate-300 rounded-xl px-3 py-1.5 text-[11px] font-bold text-slate-800">
                <span>Ano: {selectedGrade} · Eixo: Produção Textual ({generatedTheme?.genre || genre})</span>
                <span>Nível: {selectedGrade} · Tempo: ~20 min</span>
              </div>

              {/* Guia de Rascunho Rápido + Exemplo respondido */}
              <div className="border border-emerald-300 p-2.5 bg-emerald-50/60 text-xs space-y-1.5 rounded-xl">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-950 font-mono block">
                  Guia do Autor &amp; Exemplo de Início:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-800">
                  <div>• <strong>Título:</strong> Dê um nome curto</div>
                  <div>• <strong>Começo:</strong> Apresente quem e onde</div>
                  <div>• <strong>Fim:</strong> Conte como resolveu</div>
                </div>
                <p className="text-[11px] bg-white border border-emerald-200 rounded-lg px-2.5 py-1 text-slate-800">
                  <strong>Exemplo de 1ª frase:</strong> &quot;Naquela manhã na escola, algo inesperado aconteceu...&quot;
                </p>
              </div>

              {/* Line Title for Student Text */}
              <div className="pt-2">
                <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-1">
                  <span className="font-bold text-xs uppercase text-slate-900 font-mono">
                    TÍTULO DO SEU TEXTO:
                  </span>
                  <span className="flex-1 border-b border-slate-400 border-dashed"></span>
                </div>
              </div>

              {/* Lined Paper for Handwritten Student Text (espaçamento confortável para criança) */}
              <div className="space-y-2.5 pt-1">
                {Array.from({
                  length: sheetsPerPage === 2
                    ? Math.min(10, generatedTheme?.lineCount || lineCount)
                    : generatedTheme?.lineCount || lineCount
                }).map((_, i) => (
                  <div key={i} className="flex items-baseline gap-2">
                    <span className="text-[10px] font-mono text-slate-400 font-bold w-5 text-right shrink-0">
                      {(i + 1).toString().padStart(2, '0')}.
                    </span>
                    <div
                      className={`flex-1 border-b border-slate-400 ${
                        selectedGrade === '1º ano' || selectedGrade === '2º ano' ? 'h-7' : 'h-6'
                      }`}
                    ></div>
                  </div>
                ))}
              </div>

              {/* Student Self-Evaluation Checklist & Teacher Feedback */}
              <div className="border-t-2 border-slate-900 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                
                {/* Student Checklist */}
                <div className="border border-slate-300 p-2.5 bg-slate-50 space-y-1 rounded-xl">
                  <span className="text-[10px] font-black uppercase text-emerald-900 font-mono block">
                    Autoavaliação do Aluno (Marque [X]):
                  </span>
                  <div className="space-y-1 text-[11px] text-slate-800">
                    {(generatedTheme?.checklistItems || [
                      'Criei um título para o meu texto',
                      'Organizei minha história em parágrafos',
                      'Iniciei com letra maiúscula e usei pontuação',
                      'Revisou antes de entregar'
                    ]).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 border border-slate-800 bg-white inline-block rounded-xs"></span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Teacher Grade / Visto Box */}
                <div className="border border-slate-900 p-2.5 bg-white flex flex-col justify-between rounded-xl">
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-900 font-mono block">
                      Visto &amp; Avaliação da Professora:
                    </span>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      ( ) Excelente  ( ) Satisfatório  ( ) Precisa de Apoio
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-300 flex justify-between items-center text-[10px] font-bold text-slate-700 font-mono">
                    <span>ASSINATURA: _________________</span>
                    <span>NOTA/VISTO: _____</span>
                  </div>
                </div>

              </div>

              <SchoolPrintFooter
                school={schoolBranding}
                rightText="Produção Textual • Escreva+"
              />

              {sheetsPerPage === 2 && (
                <div className="pt-4 mt-4 border-t-2 border-dashed border-slate-400 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-slate-900">
                    <span>2ª VIA (MESMA FOLHA A4) • {generatedTheme?.title || themeTitle}</span>
                    <span>Aluno(a): _______________________</span>
                  </div>
                  <p className="text-[11px] text-slate-700 font-semibold">
                    {generatedTheme?.contextText || customInstructions}
                  </p>
                  <div className="space-y-2 pt-1">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="flex items-baseline gap-2">
                        <span className="text-[10px] font-mono text-slate-400 w-5 text-right">{i + 1}.</span>
                        <div className="flex-1 border-b border-slate-400 h-5" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            <div className="no-print">
              <QuickFeedbackWidget
                contextType="sheet"
                contextId={`theme_${genre}`}
                contextTitle={generatedTheme?.title || themeTitle}
                onSaveFeedback={onSaveFeedback}
                compact
              />
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

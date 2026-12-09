import React, { useState } from 'react';
import { 
  Printer, 
  Download, 
  Sparkles, 
  Shuffle, 
  Edit3, 
  BookOpen, 
  PenTool, 
  CheckCircle2, 
  Sliders,
  PlusCircle,
  Lightbulb,
  RotateCcw
} from 'lucide-react';
import { printElement, exportToPDF } from '../../utils/exportUtils';
import { GamePrintFontCase, GamePrintFontSelector } from './GamePrintFontSelector';
import {
  GameTopUxBar,
  GameWhiteboardModal,
  GameEndSummaryModal,
  GameTextScale,
  getGameScaleClasses,
} from './GameUxChrome';
import { FeedbackRating } from '../QuickFeedbackWidget';
import { SchoolBranding } from '../../types';
import { SchoolPrintHeader } from '../SchoolPrintHeader';

export interface StoryPromptPreset {
  genre: string;
  theme: string;
  title: string;
  startingParagraph: string;
  tips: string[];
}

const EXTENDED_STORY_PRESETS: StoryPromptPreset[] = [
  {
    genre: 'Aventura & Mistério',
    theme: 'A Chave Antiga no Pátio da Escola',
    title: 'O Mistério da Chave Dourada',
    startingParagraph: 'Durante o recreio de uma terça-feira comum, Lucas e Marina viram algo brilhando perto das raízes da grande mangueira da escola. Era uma chave de metal antigo, gravada com um desenho de coruja. Quando olharam para a portinha trancada do porão da biblioteca, perceberam que a fechadura tinha exatamente o mesmo formato...',
    tips: ['O que havia atrás da porta da biblioteca?', 'Quem os amigos encontraram lá dentro?', 'Como essa grande descoberta terminou?']
  },
  {
    genre: 'Fantasia & Animais',
    theme: 'O Pássaro que Sabia Falar Português',
    title: 'Um Amigo de Asas Azuis',
    startingParagraph: 'Ao abrir a janela do quarto bem cedo, Gabriel levou um susto enorme. Pousado no parapeito, um passarinho de penas azuis brilhantes limpou a garganta e disse com voz clara: "Bom dia, amigo! Preciso da sua ajuda urgente antes do meio-dia, pois perdi o mapa do jardim secreto!"...',
    tips: ['Como Gabriel reagiu ao ouvir o pássaro falar?', 'Qual era o segredo guardado no jardim?', 'Qual foi a solução encontrada por eles?']
  },
  {
    genre: 'Ficção Científica & Espaço',
    theme: 'A Nave Perdida no Recreio',
    title: 'Visitantes de Outra Galáxia',
    startingParagraph: 'O sinal do recreio acabara de tocar quando o céu da quadra começou a piscar em tons de verde e prateado. Sem nenhum barulho, um pequeno disco metálico flutuante desceu suavemente bem no meio do campinho. Uma portinhola redonda se abriu e uma criaturinha simpática com três olhinhos sorridentes acenou...',
    tips: ['O que a criatura extraterrestre queria?', 'Como os alunos se comunicaram com ela?', 'Como ela conseguiu voltar com segurança para o seu planeta?']
  },
  {
    genre: 'Humor & Cotidiano',
    theme: 'O Dia em que os Objetos Criaram Vida',
    title: 'A Rebelião da Mochila',
    startingParagraph: 'Na aula de ciências, a professora pediu para todos abrirem o caderno na página 20. Foi nesse instante que o estojo da Bia deu um salto, a borracha saiu quicando pelo corredor e a mochila começou a rir alto dizendo que estava cansada de carregar tanto livro pesado sem ganhar um lanche!...',
    tips: ['O que os outros materiais escolares fizeram?', 'Como a professora e a turma tentaram acalmar o estojo?', 'Como todos voltaram à paz na sala de aula?']
  },
  {
    genre: 'Fábula & Natureza',
    theme: 'O Rio que Parou de Cantar',
    title: 'O Canto Secreto da Água',
    startingParagraph: 'Os animais da floresta acordaram com um silêncio muito estranho. O riacho cristalino, que sempre cantava canções suaves ao passar pelas pedras, estava calado e com suas águas paradas. A sábia tartaruga reuniu os bichos e avisou: "Alguém bloqueou a nascente lá no alto da colina e precisamos agir juntos!"...',
    tips: ['Qual obstáculo estava tapando a nascente?', 'Como os animais de diferentes tamanhos colaboraram?', 'Qual ensinamento essa história trouxe para a floresta?']
  },
  {
    genre: 'Mistério & Enigma',
    theme: 'O Livro sem Fim da Sala de Leitura',
    title: 'A Página que se Escrevia Sozinha',
    startingParagraph: 'Na hora da leitura livre, Clara encontrou uma encadernação de veludo vermelho no fundo da prateleira. Quando abriu, as páginas estavam em branco, até que letras douradas começaram a surgir sozinhas, descrevendo exatamente o que Clara estava vestindo e fazendo naquele segundo!...',
    tips: ['Qual mensagem o livro misterioso revelou?', 'Quem mais na escola sabia da existência desse livro?', 'Como a história continuou?']
  },
  {
    genre: 'Aventura Ecológica',
    theme: 'A Árvore dos Desejos no Bosque',
    title: 'O Sussurro das Folhas Verdes',
    startingParagraph: 'No fundo do sítio da vovó existia um ipê gigantesco cujas flores mudavam de cor quando uma criança com boas intenções se aproximava. Naquela manhã ensolarada, Pedro encostou a mão no tronco e sentiu a casca tremer levemente, enquanto uma suave melodia parecia vir do centro dos galhos...',
    tips: ['Que pedido especial Pedro fez ao ipê?', 'Que desafio a natureza colocou para ser cumprido?', 'Como isso transformou a vida do lugar?']
  },
  {
    genre: 'Superpoderes & Cotidiano',
    theme: 'O Lápis que Tornava Desenhos Reais',
    title: 'O Traço Mágico',
    startingParagraph: 'Davi estava desenhando distraidamente no cantinho da folha: uma maçã bem vermelha e suculenta. Assim que tirou a ponta do papel, a fruta saltou da folha e rolou na mesa de madeira, espalhando um aroma delicioso pela sala toda...',
    tips: ['O que Davi resolveu desenhar a seguir?', 'Qual foi a confusão divertida que aconteceu?', 'Como ele usou o dom para ajudar alguém?']
  }
];

interface ContinueStoryGameProps {
  printFontCase?: GamePrintFontCase;
  onChangePrintFontCase?: (value: GamePrintFontCase) => void;
  schoolBranding?: SchoolBranding | null;
  textScale?: GameTextScale;
  onChangeTextScale?: (scale: GameTextScale) => void;
  printBw?: boolean;
  onTogglePrintBw?: () => void;
  onGoToSheet?: () => void;
  onMarkGamePlayed?: () => void;
  onMarkSheetPrinted?: () => void;
  onSaveFeedback?: (entry: {
    contextType: 'game' | 'sheet' | 'lesson';
    contextId: string;
    contextTitle: string;
    rating: FeedbackRating;
    createdAt: string;
  }) => void;
}

export const ContinueStoryGame: React.FC<ContinueStoryGameProps> = ({
  printFontCase,
  onChangePrintFontCase,
  schoolBranding = null,
  textScale,
  onChangeTextScale,
  printBw,
  onTogglePrintBw,
  onGoToSheet,
  onMarkGamePlayed,
  onMarkSheetPrinted,
  onSaveFeedback,
}) => {
  const [localPrintFontCase, setLocalPrintFontCase] = useState<GamePrintFontCase>('mixed');
  const activePrintFontCase = printFontCase ?? localPrintFontCase;
  const handlePrintFontCaseChange = onChangePrintFontCase ?? setLocalPrintFontCase;
  const isUppercase = activePrintFontCase === 'uppercase';

  const [localTextScale, setLocalTextScale] = useState<GameTextScale>('normal');
  const activeTextScale = textScale ?? localTextScale;
  const handleTextScaleChange = onChangeTextScale ?? setLocalTextScale;
  const scaleClasses = getGameScaleClasses(activeTextScale);

  const [localPrintBw, setLocalPrintBw] = useState(false);
  const activePrintBw = printBw ?? localPrintBw;
  const handleToggleBw = onTogglePrintBw ?? (() => setLocalPrintBw((v) => !v));

  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isEndSummaryOpen, setIsEndSummaryOpen] = useState(false);

  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [customTitle, setCustomTitle] = useState<string>(EXTENDED_STORY_PRESETS[0].title);
  const [customParagraph, setCustomParagraph] = useState<string>(EXTENDED_STORY_PRESETS[0].startingParagraph);
  const [customTips, setCustomTips] = useState<string[]>(EXTENDED_STORY_PRESETS[0].tips);
  const [customGenre, setCustomGenre] = useState<string>(EXTENDED_STORY_PRESETS[0].genre);
  
  const [lineCount, setLineCount] = useState<number>(14);
  const [includeDrawingBox, setIncludeDrawingBox] = useState<boolean>(true);
  const [isEditingStartingText, setIsEditingStartingText] = useState<boolean>(false);
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Função disparada pelo botão "Criar novo tema" para gerar uma nova sugestão dinâmica
  const handleGenerateNewTheme = () => {
    // Escolhe um tema diferente do atual aleatoriamente
    let nextIdx = Math.floor(Math.random() * EXTENDED_STORY_PRESETS.length);
    if (nextIdx === selectedPresetIndex && EXTENDED_STORY_PRESETS.length > 1) {
      nextIdx = (nextIdx + 1) % EXTENDED_STORY_PRESETS.length;
    }
    const chosen = EXTENDED_STORY_PRESETS[nextIdx];
    setSelectedPresetIndex(nextIdx);
    setCustomTitle(chosen.title);
    setCustomParagraph(chosen.startingParagraph);
    setCustomTips(chosen.tips);
    setCustomGenre(chosen.genre);

    setShowNotification(`Novo tema sugerido: "${chosen.title}"!`);
    setTimeout(() => setShowNotification(null), 3000);
  };

  const handleSelectPreset = (idx: number) => {
    setSelectedPresetIndex(idx);
    setCustomTitle(EXTENDED_STORY_PRESETS[idx].title);
    setCustomParagraph(EXTENDED_STORY_PRESETS[idx].startingParagraph);
    setCustomTips(EXTENDED_STORY_PRESETS[idx].tips);
    setCustomGenre(EXTENDED_STORY_PRESETS[idx].genre);
  };

  const handlePrevPreset = () => {
    const prevIdx =
      (selectedPresetIndex - 1 + EXTENDED_STORY_PRESETS.length) % EXTENDED_STORY_PRESETS.length;
    handleSelectPreset(prevIdx);
  };

  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('story-printable-sheet', 'portrait');
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      onMarkSheetPrinted?.();
      await exportToPDF('story-printable-sheet', `continue-a-historia-${customTitle}`, 'portrait');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <GameTopUxBar
        gameTitle="Continue a História"
        instructionText={`Leia o início da história "${customTitle}" em voz alta com a turma e construam juntos o meio e o final com pontuação e criatividade.`}
        textScale={activeTextScale}
        onChangeTextScale={handleTextScaleChange}
        printBw={activePrintBw}
        onTogglePrintBw={handleToggleBw}
        onOpenWhiteboard={() => {
          onMarkGamePlayed?.();
          setIsWhiteboardOpen(true);
        }}
        onFinishRound={() => setIsEndSummaryOpen(true)}
      />
      {/* CABEÇALHO */}
      <div className="bg-emerald-50/80 border border-emerald-200 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[11px] font-black uppercase tracking-wider">
            Produção de Texto &amp; Coesão Narrativa
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Continue a História (Início Provocativo)
          </h2>
          <p className="text-xs text-slate-700 font-medium max-w-2xl mt-0.5">
            Estimule a imaginação e a estruturação de parágrafos. Inicie um texto a partir de um tema aleatório ou definido pelo professor com botão de criar novo tema, imprimir e exportar em PDF.
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2">
          <GamePrintFontSelector
            value={activePrintFontCase}
            onChange={handlePrintFontCaseChange}
          />
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-700" />
              <span>Imprimir Atividade</span>
            </button>
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className={`px-3.5 py-2 font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer ${
                isExporting
                  ? 'bg-emerald-400 text-white cursor-wait'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isExporting ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>{isExporting ? 'Gerando PDF...' : 'Exportar PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* PAINEL DE CONTROLE DO PROFESSOR */}
      <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm font-black text-slate-900">Configuração do Ponto de Partida Narrativo</h3>
          </div>

          {/* BOTÃO EM DESTAQUE: CRIAR NOVO TEMA */}
          <button
            onClick={handleGenerateNewTheme}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-md shadow-emerald-200 transition flex items-center gap-2 cursor-pointer self-start sm:self-auto active:scale-98"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
            <span>Criar novo tema</span>
          </button>
        </div>

        {/* FEEDBACK DE NOTIFICAÇÃO SUAVE */}
        {showNotification && (
          <div className="bg-emerald-100 border border-emerald-300 text-emerald-950 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{showNotification}</span>
          </div>
        )}

        {/* SELETOR DE MODELOS E AJUSTES DE PARÂMETROS */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8 space-y-2">
            <label className="text-xs font-bold text-slate-700 block">
              Modelos Rápidos ou Edite o Tema Escolhido:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {EXTENDED_STORY_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectPreset(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                    selectedPresetIndex === idx
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-emerald-50/60 hover:bg-emerald-100 text-slate-800 border-emerald-200'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            {/* QUANTIDADE DE LINHAS */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                <span>Linhas de Continuação:</span>
                <span className="text-emerald-800 font-black">{lineCount} linhas</span>
              </div>
              <input
                type="range"
                min={8}
                max={20}
                value={lineCount}
                onChange={(e) => setLineCount(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            {/* CAIXA DE DESENHO */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="boxCheck"
                checked={includeDrawingBox}
                onChange={(e) => setIncludeDrawingBox(e.target.checked)}
                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
              />
              <label htmlFor="boxCheck" className="text-xs font-bold text-slate-700 cursor-pointer">
                Incluir espaço para ilustração
              </label>
            </div>
          </div>
        </div>

        {/* EDITOR DO TÍTULO E DO PARÁGRAFO INICIAL */}
        <div className="bg-emerald-50/40 border border-emerald-200 p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-emerald-700" />
              Editar Texto Inicial da Atividade (Personalizável pelo Docente):
            </span>
            <button
              onClick={() => setIsEditingStartingText(!isEditingStartingText)}
              className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
            >
              {isEditingStartingText ? 'Concluir Edição' : 'Editar Textos'}
            </button>
          </div>

          <div className="space-y-2">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-0.5">Título da História:</label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-0.5">
                Parágrafo Provocativo (Início da História):
              </label>
              <textarea
                rows={3}
                value={customParagraph}
                onChange={(e) => setCustomParagraph(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-600 leading-relaxed"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ÁREA DA FOLHA IMPRIMÍVEL (A4) */}
      <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 max-h-[850px] overflow-y-auto">
        <div
          id="story-printable-sheet"
          data-printable="true"
          data-print-font-case={activePrintFontCase}
          data-print-bw={activePrintBw ? 'true' : 'false'}
          className={`bg-white font-reading p-4 sm:p-5 rounded-2xl shadow-xs max-w-2xl mx-auto space-y-3 sm:space-y-3.5 border border-slate-200 ${isUppercase ? 'uppercase' : 'normal-case'} ${activePrintBw ? 'print-bw-economic' : ''}`}
        >
          
          {schoolBranding?.name && (
            <SchoolPrintHeader
              school={schoolBranding}
              documentTitle="CONTINUE A HISTÓRIA"
              rightMetaTop={customGenre}
            />
          )}

          {/* CABEÇALHO ESCOLAR COMPACTO */}
          <div className="border-b-2 border-emerald-600 pb-2 space-y-1">
            <div className="flex items-center justify-between">
              <div>
                <h1 className={`text-base sm:text-lg font-black text-slate-900 tracking-tight ${isUppercase ? 'uppercase' : ''}`}>
                  Escreva+ • Produção Textual Guiada
                </h1>
                <p className="text-[11px] font-extrabold text-emerald-800">
                  Gênero: {customGenre}
                </p>
              </div>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-black text-[10px] rounded-lg">
                Continue a História
              </span>
            </div>

            {/* DADOS DO ALUNO */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] font-bold text-slate-700">
              <div className="border-b border-slate-400 pb-0.5">Aluno(a):</div>
              <div className="border-b border-slate-400 pb-0.5">Turma:</div>
              <div className="border-b border-slate-400 pb-0.5">Data:</div>
            </div>
          </div>

          {/* INSTRUÇÕES E DICAS */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5 text-xs text-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 font-black text-emerald-950">
              <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
              <span>Desafio do Autor:</span>
            </div>
            <p className="text-[10px] text-slate-700 leading-relaxed">
              Leia com atenção o início da história abaixo. Em seguida, use sua criatividade para dar continuidade à narrativa, descrevendo o que aconteceu a seguir e criando um desfecho emocionante!
            </p>
            {customTips && customTips.length > 0 && (
              <div className="pt-0.5 border-t border-emerald-200/80 flex flex-wrap gap-1.5 text-[9px] font-bold text-emerald-900">
                <span className="text-slate-600">Perguntas para inspirar:</span>
                {customTips.map((tip, tIdx) => (
                  <span key={tIdx} className="bg-white/80 px-1.5 py-0.5 rounded border border-emerald-200">
                    💡 {tip}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* TÍTULO E PARÁGRAFO INICIAL PROVOCATIVO */}
          <div className="border-2 border-dashed border-emerald-300 rounded-xl p-3 bg-emerald-50/20 space-y-1.5">
            <h2 className={`text-center font-black text-slate-900 tracking-wide ${scaleClasses.prompt} ${isUppercase ? 'uppercase' : ''}`}>
              {customTitle}
            </h2>
            <p className={`text-slate-900 leading-relaxed indent-6 font-reading text-justify ${scaleClasses.body}`}>
              &quot;{customParagraph}&quot;
            </p>
          </div>

          {/* ESPAÇO PARA DESENHO SE HABILITADO */}
          {includeDrawingBox && (
            <div className="border border-slate-300 rounded-xl p-2 bg-slate-50/40 text-center space-y-1">
              <span className={`text-[9px] font-bold text-slate-500 tracking-wider block ${isUppercase ? 'uppercase' : ''}`}>
                Espaço para Ilustração da sua Cena:
              </span>
              <div className="h-16 sm:h-20 border border-dashed border-slate-300 rounded-lg bg-white flex items-center justify-center">
                <span className="text-[9px] text-slate-400 font-medium italic">
                  Faça aqui o desenho dos personagens e do cenário da história
                </span>
              </div>
            </div>
          )}

          {/* LINHAS PAUTADAS PARA A ESCRITA DO ALUNO */}
          <div className="space-y-0">
            <div className={`flex justify-between items-center pb-0.5 text-[9px] font-bold text-slate-600 ${isUppercase ? 'uppercase' : ''}`}>
              <span>Sua Continuação:</span>
              <span>Escreva com capricho e pontuação correta</span>
            </div>
            <div className={`pt-0.5 ${includeDrawingBox || lineCount > 12 ? 'space-y-2.5 sm:space-y-3' : 'space-y-3.5 sm:space-y-4'}`}>
              {Array.from({ length: lineCount }).map((_, lIdx) => (
                <div key={lIdx} className="border-b border-slate-400 flex items-end justify-between pb-0.5">
                  <span className="text-[8px] text-slate-400 font-mono select-none">
                    {lIdx + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RODAPÉ */}
          <div className="text-[8px] text-slate-400 font-medium border-t border-slate-100 pt-1.5 flex justify-between">
            <span>Escreva+ • Produção Textual Guiada</span>
            <span>www.escrevamais.com.br</span>
          </div>
        </div>
      </div>

      <GameWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        gameTitle={`Continue a História · ${customTitle}`}
        mainDisplay={customParagraph}
        subDisplay={customTips.length > 0 ? `Perguntas guia: ${customTips.join(' · ')}` : undefined}
        badgeText={customGenre}
        fontCase={activePrintFontCase}
        nextLabel="Próximo Tema"
        onNext={handleGenerateNewTheme}
        onPrev={handlePrevPreset}
        canPrev={true}
        onFinish={() => {
          setIsWhiteboardOpen(false);
          setIsEndSummaryOpen(true);
        }}
      />

      <GameEndSummaryModal
        isOpen={isEndSummaryOpen}
        onClose={() => setIsEndSummaryOpen(false)}
        gameId="continue_story"
        gameTitle={`Continue a História — ${customTitle}`}
        starsEarned={3}
        skillWorked="Coesão narrativa, sequência de acontecimentos (início, meio e fim) e uso de conectivos (EF12LP05)."
        homeSheetTitle="A Ponte dos Conectivos (Ficha Impressa)"
        onRepeat={() => {
          handleGenerateNewTheme();
          setIsWhiteboardOpen(true);
        }}
        onGoToSheet={() => onGoToSheet?.()}
        onSaveFeedback={onSaveFeedback}
      />
    </div>
  );
};

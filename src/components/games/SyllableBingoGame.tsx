import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Printer, 
  Download, 
  RotateCcw, 
  CheckCircle2, 
  Shuffle, 
  Grid,
  HelpCircle,
  FileText,
  Volume2,
  Scissors
} from 'lucide-react';
import { printElement, exportToPDF } from '../../utils/exportUtils';
import { GamePrintFontCase, GamePrintFontSelector, formatTokenCase } from './GamePrintFontSelector';
import {
  GameTopUxBar,
  GameWhiteboardModal,
  GameEndSummaryModal,
  GameTextScale,
  getGameScaleClasses,
} from './GameUxChrome';
import { FeedbackRating } from '../QuickFeedbackWidget';
import { SchoolBranding } from '../../types';
import confetti from 'canvas-confetti';

// Banco rico de sílabas para garantir diversidade nas cartelas de 25 sílabas
const SYLLABLES_SIMPLE = [
  'BA', 'BE', 'BI', 'BO', 'BU',
  'CA', 'CO', 'CU',
  'DA', 'DE', 'DI', 'DO', 'DU',
  'FA', 'FE', 'FI', 'FO', 'FU',
  'GA', 'GO', 'GU',
  'JA', 'JE', 'JI', 'JO', 'JU',
  'LA', 'LE', 'LI', 'LO', 'LU',
  'MA', 'ME', 'MI', 'MO', 'MU',
  'NA', 'NE', 'NI', 'NO', 'NU',
  'PA', 'PE', 'PI', 'PO', 'PU',
  'RA', 'RE', 'RI', 'RO', 'RU',
  'SA', 'SE', 'SI', 'SO', 'SU',
  'TA', 'TE', 'TI', 'TO', 'TU',
  'VA', 'VE', 'VI', 'VO', 'VU',
  'ZA', 'ZE', 'ZI', 'ZO', 'ZU'
];

const SYLLABLES_COMPLEX = [
  'BRA', 'BRE', 'BRI', 'BRO', 'BRU',
  'CRA', 'CRE', 'CRI', 'CRO', 'CRU',
  'DRA', 'DRE', 'DRI', 'DRO', 'DRU',
  'FRA', 'FRE', 'FRI', 'FRO', 'FRU',
  'GRA', 'GRE', 'GRI', 'GRO', 'GRU',
  'PRA', 'PRE', 'PRI', 'PRO', 'PRU',
  'TRA', 'TRE', 'TRI', 'TRO', 'TRU',
  'VRA', 'VRE',
  'BLA', 'BLE', 'BLI', 'BLO', 'BLU',
  'CLA', 'CLE', 'CLI', 'CLO', 'CLU',
  'FLA', 'FLE', 'FLI', 'FLO', 'FLU',
  'PLA', 'PLE', 'PLI', 'PLO', 'PLU',
  'GUA', 'GUE', 'GUI',
  'CHA', 'CHE', 'CHI', 'CHO', 'CHU',
  'LHA', 'LHE', 'LHI', 'LHO', 'LHU',
  'NHA', 'NHE', 'NHI', 'NHO', 'NHU'
];

export interface BingoCard25 {
  id: number;
  syllables: string[]; // Exatamente 25 sílabas (5x5)
}

interface SyllableBingoGameProps {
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

export const SyllableBingoGame: React.FC<SyllableBingoGameProps> = ({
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

  const [syllableType, setSyllableType] = useState<'simple' | 'complex' | 'mixed'>('simple');
  const [cardCount, setCardCount] = useState<number>(4);
  const [cards, setCards] = useState<BingoCard25[]>([]);
  const [cardsPerPage, setCardsPerPage] = useState<1 | 2>(1);
  
  // Estado do Sorteador do Professor
  const [drawnSyllables, setDrawnSyllables] = useState<string[]>([]);
  const [currentDrawn, setCurrentDrawn] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [availableSyllables, setAvailableSyllables] = useState<string[]>([]);

  // Inicialização e recarregamento de banco
  useEffect(() => {
    let pool = SYLLABLES_SIMPLE;
    if (syllableType === 'complex') pool = SYLLABLES_COMPLEX;
    if (syllableType === 'mixed') pool = [...SYLLABLES_SIMPLE, ...SYLLABLES_COMPLEX];
    
    setAvailableSyllables([...pool]);
    generateCards(pool, cardCount);
    resetDraw(pool);
  }, [syllableType]);

  const generateCards = (pool: string[], count: number) => {
    const newCards: BingoCard25[] = [];
    for (let i = 1; i <= count; i++) {
      // Embaralha o banco e escolhe exatamente 25 sílabas únicas para a cartela 5x5
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      const chosen = shuffled.slice(0, 25);
      newCards.push({
        id: i,
        syllables: chosen
      });
    }
    setCards(newCards);
  };

  const handleUpdateCardCount = (count: number) => {
    setCardCount(count);
    let pool = SYLLABLES_SIMPLE;
    if (syllableType === 'complex') pool = SYLLABLES_COMPLEX;
    if (syllableType === 'mixed') pool = [...SYLLABLES_SIMPLE, ...SYLLABLES_COMPLEX];
    generateCards(pool, count);
  };

  const resetDraw = (pool?: string[]) => {
    const p = pool || (syllableType === 'simple' ? SYLLABLES_SIMPLE : syllableType === 'complex' ? SYLLABLES_COMPLEX : [...SYLLABLES_SIMPLE, ...SYLLABLES_COMPLEX]);
    setAvailableSyllables([...p]);
    setDrawnSyllables([]);
    setCurrentDrawn(null);
  };

  const drawSyllable = () => {
    if (availableSyllables.length === 0 || isDrawing) return;
    onMarkGamePlayed?.();
    setIsDrawing(true);

    let counter = 0;
    const interval = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * availableSyllables.length);
      setCurrentDrawn(availableSyllables[randomIdx]);
      counter++;
      if (counter > 10) {
        clearInterval(interval);
        const finalIdx = Math.floor(Math.random() * availableSyllables.length);
        const chosen = availableSyllables[finalIdx];
        setCurrentDrawn(chosen);
        setDrawnSyllables((prev) => [chosen, ...prev]);
        setAvailableSyllables((prev) => prev.filter((_, idx) => idx !== finalIdx));
        setIsDrawing(false);

        // Som de sino suave
        try {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
          gain.gain.setValueAtTime(0.3, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.4);
        } catch (e) {}

        if (drawnSyllables.length + 1 >= 5) {
          confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
        }
      }
    }, 65);
  };

  const stepBackDrawn = () => {
    if (drawnSyllables.length <= 1) return;
    setCurrentDrawn(drawnSyllables[1]);
  };

  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('bingo-printable-sheet', 'portrait');
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      onMarkSheetPrinted?.();
      await exportToPDF('bingo-printable-sheet', 'bingo-silabico-25-escreva-mais', 'portrait');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <GameTopUxBar
        gameTitle="Bingo Silábico Coletivo"
        instructionText="Cada estudante marca a sílaba sorteada na cartela e escreve uma palavra válida abaixo dela. Quem completar com todas as palavras escritas vence!"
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
      {/* CABEÇALHO DO JOGO */}
      <div className="bg-emerald-50/80 border border-emerald-200 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[11px] font-black uppercase tracking-wider">
            Consciência Fonológica &amp; Escrita Ortográfica
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Bingo Silábico Coletivo (Cartelas de 25 Sílabas)
          </h2>
          <p className="text-xs text-slate-700 font-medium max-w-2xl mt-0.5 leading-relaxed">
            Cartelas 5×5 com 25 sílabas e pauta individual para escrita. 
            <strong className="text-emerald-950 font-bold ml-1">Regra de Ouro:</strong> O aluno só ganha se fizer bingo E se tiver uma palavra válida escrita no espaço abaixo de cada sílaba sorteada!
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
              title="Imprimir as cartelas geradas"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-700" />
              <span>Imprimir Cartelas</span>
            </button>
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className={`px-3.5 py-2 font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer ${
                isExporting
                  ? 'bg-emerald-400 text-white cursor-wait'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
              title="Baixar em PDF para impressão"
            >
              {isExporting ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>{isExporting ? 'Gerando PDF...' : 'Exportar PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ÁREA DE CONTROLE DO PROFESSOR (SORTEADOR NA TELA) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* PAINEL DO SORTEADOR NA LOUSA */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-sm">
                🎲
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Mesa do Professor: Sorteador</h3>
                <span className="text-[11px] text-slate-500 font-semibold">Projete esta área para toda a turma</span>
              </div>
            </div>
            <button
              onClick={() => resetDraw()}
              className="text-xs text-slate-600 hover:text-emerald-800 font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-emerald-50 transition cursor-pointer"
              title="Reiniciar rodada do sorteio"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>
          </div>

          {/* VISOR DA SÍLABA SORTEADA */}
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/70 border-2 border-emerald-300 rounded-2xl p-6 text-center space-y-3">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest block">
              Sílaba Sorteada da Vez
            </span>
            <div className="min-h-[90px] flex items-center justify-center">
              {currentDrawn ? (
                <span className={`font-reading font-black text-emerald-950 tracking-wider transition-transform duration-200 ${scaleClasses.token} ${
                  isDrawing ? 'scale-110 blur-[1px]' : 'scale-100 animate-in zoom-in-50'
                }`}>
                  {formatTokenCase(currentDrawn, activePrintFontCase)}
                </span>
              ) : (
                <div className="text-slate-600 font-bold text-sm flex flex-col items-center gap-1">
                  <Shuffle className="w-7 h-7 text-emerald-600 stroke-[1.5]" />
                  <span>Clique no botão &quot;Sortear Sílaba&quot;</span>
                </div>
              )}
            </div>

            <button
              onClick={drawSyllable}
              disabled={isDrawing || availableSyllables.length === 0}
              className={`w-full py-3 px-4 rounded-xl font-black text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer ${
                availableSyllables.length === 0
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-98 shadow-emerald-200'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{isDrawing ? 'Sorteando...' : 'Sortear Sílaba!'}</span>
            </button>

            <div className="flex justify-between items-center text-[11px] font-bold text-emerald-900 px-1">
              <span>Restantes no saco: {availableSyllables.length}</span>
              <span>Sorteadas: {drawnSyllables.length}</span>
            </div>
          </div>

          {/* HISTÓRICO DE SÍLABAS SORTEADAS */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Sílabas já sorteadas na rodada:</span>
              <span className="text-[11px] text-emerald-800 font-bold">({drawnSyllables.length})</span>
            </span>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 max-h-36 overflow-y-auto flex flex-wrap gap-1.5">
              {drawnSyllables.length === 0 ? (
                <span className="text-xs text-slate-400 font-medium italic">Nenhuma sílaba sorteada ainda.</span>
              ) : (
                drawnSyllables.map((syl, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 bg-white border border-emerald-300 text-emerald-950 font-black text-xs rounded-lg shadow-2xs font-mono"
                  >
                    {syl}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* REGRAS VISÍVEIS DO BINGO */}
          <div className="bg-amber-50/80 border border-amber-200 p-3.5 rounded-xl space-y-1.5 text-xs text-amber-950">
            <span className="font-black flex items-center gap-1.5 text-amber-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Critério de Vitória Obrigatório:
            </span>
            <p className="text-[11px] leading-relaxed font-semibold text-slate-800">
              Quando um aluno gritar <strong>BINGO!</strong> (seja linha, coluna ou cartela cheia), o professor deve conferir as sílabas e verificar se o aluno <strong>escreveu uma palavra válida</strong> no espaço correspondente abaixo de cada sílaba sorteada!
            </p>
          </div>
        </div>

        {/* CONFIGURAÇÃO E PRÉ-VISUALIZAÇÃO DAS CARTELAS (25 SÍLABAS 5x5) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-900">Configuração das Cartelas de 25 Sílabas</h3>
              <span className="text-[11px] text-slate-500 font-semibold">Grade 5×5 com campo delimitado para cada palavra</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={syllableType}
                onChange={(e) => setSyllableType(e.target.value as any)}
                className="px-2.5 py-1.5 bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold text-xs rounded-xl focus:outline-none"
              >
                <option value="simple">Sílabas Simples (BA, DE, FO...)</option>
                <option value="complex">Sílabas Complexas (BRA, TRA, LHA...)</option>
                <option value="mixed">Mistas (Simples + Complexas)</option>
              </select>

              <select
                value={cardCount}
                onChange={(e) => handleUpdateCardCount(Number(e.target.value))}
                className="px-2.5 py-1.5 bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold text-xs rounded-xl focus:outline-none"
              >
                <option value={2}>2 Cartelas (5x5)</option>
                <option value={4}>4 Cartelas (5x5)</option>
                <option value={8}>8 Cartelas (5x5)</option>
                <option value={15}>15 Cartelas (5x5)</option>
                <option value={30}>30 Cartelas (5x5)</option>
              </select>

              <select
                value={cardsPerPage}
                onChange={(e) => setCardsPerPage(Number(e.target.value) as 1 | 2)}
                className="px-2.5 py-1.5 bg-white border border-slate-300 text-slate-800 font-bold text-xs rounded-xl focus:outline-none"
              >
                <option value={1}>1 Cartela por Folha (Ampla)</option>
                <option value={2}>2 Cartelas por Folha (Econômico)</option>
              </select>
            </div>
          </div>

          {/* FOLHA IMPRIMÍVEL DAS CARTELAS */}
          <div className="border border-slate-200 rounded-2xl p-3 bg-slate-50 max-h-[620px] overflow-y-auto">
            <div
              id="bingo-printable-sheet"
              data-printable="true"
              data-print-font-case={activePrintFontCase}
              data-print-bw={activePrintBw ? 'true' : 'false'}
              className={`bg-white font-reading p-3 sm:p-4 rounded-xl shadow-xs space-y-3 max-w-2xl mx-auto ${isUppercase ? 'uppercase' : 'normal-case'} ${activePrintBw ? 'print-bw-economic' : ''}`}
            >
              {schoolBranding?.name && (
                <div className="border-b pb-1.5 flex items-center justify-between text-[11px] font-black text-slate-900" style={{ borderColor: schoolBranding.primaryColor || '#047857' }}>
                  <span>{schoolBranding.name}</span>
                  <span style={{ color: schoolBranding.primaryColor || '#047857' }}>Escreva+ • Bingo Silábico</span>
                </div>
              )}
              {(() => {
                const groupedPages: BingoCard25[][] = [];
                if (cardsPerPage === 1) {
                  cards.forEach((c) => groupedPages.push([c]));
                } else {
                  for (let i = 0; i < cards.length; i += 2) {
                    groupedPages.push(cards.slice(i, i + 2));
                  }
                }

                return groupedPages.map((pageCards, pageIdx) => (
                  <div
                    key={pageIdx}
                    className={`bingo-page-container bg-white space-y-2.5 ${
                      pageIdx < groupedPages.length - 1 ? 'break-after-page page-break-after pb-2' : ''
                    }`}
                  >
                    {pageCards.map((card, idxOnPage) => (
                      <React.Fragment key={card.id}>
                        <div 
                          className={`border-2 border-emerald-500 rounded-xl bg-white shadow-2xs flex flex-col justify-between ${
                            cardsPerPage === 2
                              ? 'p-2 sm:p-2.5 space-y-1'
                              : 'p-4 sm:p-5 space-y-3'
                          }`}
                        >
                          {/* CABEÇALHO DA CARTELA INDIVIDUAL */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b-2 border-emerald-500 pb-1">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-md bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                                #{card.id}
                              </span>
                              <div>
                                <h4 className={`text-xs font-black text-slate-900 ${isUppercase ? 'uppercase' : ''}`}>
                                  Escreva+ • Bingo Silábico (25 Sílabas)
                                </h4>
                                <span className="text-[9px] text-emerald-800 font-bold block">
                                  Regra: Escreva uma palavra para a sílaba sorteada para validar o ponto!
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600">
                              <span className="border-b border-slate-400 min-w-[110px] pb-0.5">Aluno(a):</span>
                              <span className="border-b border-slate-400 w-16 pb-0.5">Data:</span>
                            </div>
                          </div>

                          {/* GRADE 5x5 DE 25 SÍLABAS COM CAMPO DE ESCRITA DE PALAVRA */}
                          <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
                            {card.syllables.map((syl, sIdx) => {
                              const isDrawn = drawnSyllables.includes(syl);
                              return (
                                <div
                                  key={sIdx}
                                  className={`border rounded-lg text-left flex flex-col justify-between transition ${
                                    cardsPerPage === 2
                                      ? 'p-1 h-[44px] sm:h-[46px]'
                                      : 'p-1.5 min-h-[64px]'
                                  } ${
                                    isDrawn
                                      ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-400'
                                      : 'border-slate-300 bg-white'
                                  }`}
                                >
                                  {/* CANTO SUPERIOR: SÍLABA EM DESTAQUE NO CANTO ESQUERDO E ÍNDICE/STATUS NO CANTO DIREITO */}
                                  <div className="flex items-start justify-between leading-none">
                                    <span
                                      className={`font-black font-mono text-emerald-950 tracking-wider ${
                                        cardsPerPage === 2 ? 'text-xs sm:text-sm' : 'text-base sm:text-lg'
                                      }`}
                                    >
                                      {formatTokenCase(syl, activePrintFontCase)}
                                    </span>
                                    <div className="flex items-center gap-1">
                                      {isDrawn && (
                                        <span className="text-[7px] bg-emerald-600 text-white px-1 rounded font-bold leading-none">
                                          ✓
                                        </span>
                                      )}
                                      <span className="text-[7px] font-mono text-slate-400 font-semibold">
                                        #{sIdx + 1}
                                      </span>
                                    </div>
                                  </div>

                                  {/* LINHA DE ESCRITA: "PALAVRA" NO CANTO COM A LINHA NA FRENTE PARA O ALUNO ESCREVER */}
                                  <div className="flex items-end gap-1 mt-auto pt-0.5">
                                    <span className={`text-[7px] sm:text-[8px] font-bold text-slate-600 tracking-tight whitespace-nowrap leading-none select-none ${isUppercase ? 'uppercase' : ''}`}>
                                      Palavra:
                                    </span>
                                    <div className="flex-1 border-b border-slate-400 border-dashed mb-[1px]"></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* RODAPÉ DA CARTELA */}
                          <div className="text-[8px] text-slate-400 font-medium flex justify-between border-t border-slate-100 pt-1">
                            <span>Ganha quem fizer bingo com todas as palavras escritas.</span>
                            <span>Cartela {card.id} • {cardsPerPage === 2 ? '2 por folha A4' : '1 por folha A4'}</span>
                          </div>
                        </div>

                        {/* LINHA DE CORTE ENTRE AS 2 CARTELAS DA MESMA PÁGINA */}
                        {cardsPerPage === 2 && idxOnPage === 0 && pageCards.length > 1 && (
                          <div className="py-1 flex items-center gap-2 text-slate-400 select-none">
                            <div className="flex-1 border-b-2 border-dashed border-slate-400"></div>
                            <span className={`text-[9px] font-black tracking-wider text-slate-500 bg-white px-2 flex items-center gap-1 shrink-0 ${isUppercase ? 'uppercase' : ''}`}>
                              <Scissors className="w-3 h-3 text-slate-500" />
                              Corte aqui (2 cartelas por folha A4)
                            </span>
                            <div className="flex-1 border-b-2 border-dashed border-slate-400"></div>
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>
      </div>

      <GameWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        gameTitle="Bingo Silábico Coletivo"
        mainDisplay={currentDrawn || 'PRONTO?'}
        subDisplay={
          currentDrawn
            ? 'Encontre a sílaba na cartela e escreva uma palavra começando ou usando essa sílaba!'
            : 'Clique em Sortear para iniciar a primeira sílaba da rodada.'
        }
        badgeText={`${drawnSyllables.length} sorteadas · ${availableSyllables.length} restantes`}
        extraItems={drawnSyllables}
        fontCase={activePrintFontCase}
        nextLabel={isDrawing ? 'Sorteando...' : 'Sortear Sílaba'}
        onNext={drawSyllable}
        onPrev={stepBackDrawn}
        canPrev={drawnSyllables.length > 1}
        onFinish={() => {
          setIsWhiteboardOpen(false);
          setIsEndSummaryOpen(true);
        }}
      />

      <GameEndSummaryModal
        isOpen={isEndSummaryOpen}
        onClose={() => setIsEndSummaryOpen(false)}
        gameId="bingo"
        gameTitle="Bingo Silábico Coletivo"
        starsEarned={drawnSyllables.length >= 6 ? 3 : drawnSyllables.length >= 3 ? 2 : 1}
        skillWorked="Identificação silábica, correspondência som-letra e escrita autônoma de palavras (EF01LP07 / EF01LP08)."
        homeSheetTitle="Caça-Sons e Valor Sonoro das Vogais (Ficha Impressa)"
        onRepeat={() => {
          resetDraw();
          setIsWhiteboardOpen(true);
        }}
        onGoToSheet={() => onGoToSheet?.()}
        onSaveFeedback={onSaveFeedback}
      />
    </div>
  );
};

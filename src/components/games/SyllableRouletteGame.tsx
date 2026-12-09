import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  RotateCw, 
  Clock, 
  Plus, 
  Trash2, 
  Printer, 
  Download, 
  CheckCircle2, 
  HelpCircle,
  Award,
  Sliders,
  FileText,
  RotateCcw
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
import { SchoolPrintHeader } from '../SchoolPrintHeader';
import confetti from 'canvas-confetti';

const SYLLABLES_POOL_1 = ['BA', 'CA', 'DA', 'FA', 'GA', 'JA', 'LA', 'MA', 'PA', 'RA', 'SA', 'TA', 'VA', 'ZA'];
const SYLLABLES_POOL_2 = ['TO', 'TA', 'BO', 'LA', 'NA', 'CO', 'DA', 'DE', 'RA', 'LO', 'MA', 'PO', 'TE', 'VI'];
const SYLLABLES_POOL_3 = ['DO', 'TE', 'LE', 'RO', 'NHOS', 'CAO', 'NHA', 'RES', 'ZINHO', 'DOR', 'RIA'];
const SYLLABLES_POOL_4 = ['BRA', 'CRA', 'DRA', 'FRA', 'GRA', 'PRA', 'TRA', 'VRA', 'PLA', 'FLA', 'BLA'];

interface SyllableRouletteGameProps {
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

export const SyllableRouletteGame: React.FC<SyllableRouletteGameProps> = ({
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
  const [spinHistory, setSpinHistory] = useState<string[][]>([]);

  // Configurações do Professor
  const [rouletteCount, setRouletteCount] = useState<number>(2); // 2, 3 ou 4 roletas
  const [elaborationTimeSeconds, setElaborationTimeSeconds] = useState<number>(45); // 30, 45, 60, 90, 120
  const [totalRounds, setTotalRounds] = useState<number>(4); // Número de rodadas configurável pelo docente (2 a 6)
  
  // Estado das Roletas
  const [rouletteValues, setRouletteValues] = useState<string[]>(['BA', 'TO']);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [hasSpunAtLeastOnce, setHasSpunAtLeastOnce] = useState<boolean>(false);

  // Registro coletivo de palavras criadas pela turma na rodada
  const [formedWords, setFormedWords] = useState<string[]>([]);
  const [newWordInput, setNewWordInput] = useState<string>('');

  // Sincroniza tamanho dos valores com a quantidade de roletas selecionadas
  useEffect(() => {
    if (rouletteCount === 2) {
      setRouletteValues(['BA', 'TO']);
    } else if (rouletteCount === 3) {
      setRouletteValues(['CA', 'ME', 'LO']);
    } else {
      setRouletteValues(['BRA', 'CA', 'TE', 'LA']);
    }
    setTimerSecondsLeft(0);
    setIsTimerRunning(false);
  }, [rouletteCount]);

  // Cronômetro de elaboração de palavras
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSecondsLeft > 0) {
      interval = setInterval(() => {
        setTimerSecondsLeft((prev) => {
          if (prev <= 1) {
            triggerTimeUpSound();
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSecondsLeft]);

  const triggerTimeUpSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {}

    confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
  };

  // Giro simultâneo das roletas com animação e parada sincronizada
  const handleSpinRoulettes = () => {
    if (isSpinning) return;
    onMarkGamePlayed?.();
    setIsTimerRunning(false);
    setIsSpinning(true);
    setHasSpunAtLeastOnce(true);
    setFormedWords([]);

    // Som de giro
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.8);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {}

    let tickCount = 0;
    const interval = setInterval(() => {
      const newVals: string[] = [];
      for (let i = 0; i < rouletteCount; i++) {
        const pool = i === 0 ? SYLLABLES_POOL_1 : i === 1 ? SYLLABLES_POOL_2 : i === 2 ? SYLLABLES_POOL_3 : SYLLABLES_POOL_4;
        newVals.push(pool[Math.floor(Math.random() * pool.length)]);
      }
      setRouletteValues(newVals);
      tickCount++;

      if (tickCount > 12) {
        clearInterval(interval);

        const finalVals: string[] = [];
        for (let i = 0; i < rouletteCount; i++) {
          const pool = i === 0 ? SYLLABLES_POOL_1 : i === 1 ? SYLLABLES_POOL_2 : i === 2 ? SYLLABLES_POOL_3 : SYLLABLES_POOL_4;
          finalVals.push(pool[Math.floor(Math.random() * pool.length)]);
        }
        setRouletteValues(finalVals);
        setSpinHistory((prev) => [...prev, finalVals]);
        setIsSpinning(false);

        // Inicia contagem regressiva para elaboração
        setTimerSecondsLeft(elaborationTimeSeconds);
        setIsTimerRunning(true);
      }
    }, 65);
  };

  const handleStepBackSpin = () => {
    if (spinHistory.length <= 1) return;
    setRouletteValues(spinHistory[spinHistory.length - 2]);
  };

  const handleAddFormedWord = () => {
    if (!newWordInput.trim()) return;
    setFormedWords([...formedWords, newWordInput.trim().toUpperCase()]);
    setNewWordInput('');
  };

  const handleRemoveFormedWord = (index: number) => {
    setFormedWords(formedWords.filter((_, i) => i !== index));
  };

  // Configuração e quantidade de linhas pautadas contínuas para escrita livre por rodada
  const [linesConfig, setLinesConfig] = useState<'auto' | '3' | '4' | '5' | '6'>('auto');

  const getLinesCountPerRound = (rounds: number, config: string) => {
    if (config !== 'auto') return Number(config);
    if (rounds <= 2) return 6;
    if (rounds === 3) return 5;
    if (rounds === 4) return 4;
    if (rounds === 5) return 3;
    return 3; // 6 rodadas
  };

  const linesCount = getLinesCountPerRound(totalRounds, linesConfig);

  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('roulette-printable-sheet', 'portrait');
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      onMarkSheetPrinted?.();
      await exportToPDF('roulette-printable-sheet', `roleta-silabica-${totalRounds}-rodadas`, 'portrait');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <GameTopUxBar
        gameTitle="Roleta Silábica Coletiva"
        instructionText="Gire as roletas na lousa e peça para os alunos combinarem as sílabas sorteadas ou criarem palavras que usem esses pedacinhos!"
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
            Agilidade Fonológica &amp; Formação de Palavras
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Roleta Silábica Coletiva
          </h2>
          <p className="text-xs text-slate-700 font-medium max-w-2xl mt-0.5">
            O professor define a quantidade de roletas e o tempo. As roletas giram e param simultaneamente com o botão "Girar". A folha impressa em A4 retrato conta com <strong>linhas pautadas para a escrita livre das palavras</strong> em cada rodada.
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
              <span>Imprimir Folha A4</span>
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

      {/* ÁREA DE CONTROLE DO PROFESSOR (ROLETA INTERATIVA NA TELA) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* AS ROLETAS E O BOTÃO GIRAR */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-sm">
                🎡
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Mesa do Professor: Roletas</h3>
                <span className="text-[11px] text-slate-500 font-semibold">Projete esta tela durante a atividade</span>
              </div>
            </div>
            {isTimerRunning && (
              <span className="text-xs bg-rose-100 text-rose-800 px-2 py-0.5 rounded-lg font-black animate-pulse">
                Tempo correndo!
              </span>
            )}
          </div>

          {/* PALCO DAS ROLETAS COM GIRO SIMULTÂNEO */}
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/70 border-2 border-emerald-300 rounded-2xl p-6 text-center space-y-4">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest block">
              Sílabas da Rodada Atual ({rouletteCount} Roletas)
            </span>

            {/* TAMBORES DAS ROLETAS */}
            <div className="flex justify-center items-center gap-3 py-2">
              {rouletteValues.map((val, idx) => (
                <div
                  key={idx}
                  className={`flex-1 max-w-[90px] h-24 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-150 shadow-md ${
                    isSpinning
                      ? 'border-emerald-500 bg-white scale-105 shadow-emerald-200'
                      : 'border-emerald-600 bg-white'
                  }`}
                >
                  <span className="text-[9px] font-black text-emerald-700 uppercase tracking-wider mb-0.5">
                    Roleta {idx + 1}
                  </span>
                  <span className={`font-reading font-black text-emerald-950 ${scaleClasses.token} ${
                    isSpinning ? 'blur-[1px]' : 'animate-in zoom-in-75'
                  }`}>
                    {formatTokenCase(val, activePrintFontCase)}
                  </span>
                </div>
              ))}
            </div>

            {/* BOTÃO GIRAR E CRONÔMETRO */}
            <div className="space-y-2 pt-1">
              <button
                onClick={handleSpinRoulettes}
                disabled={isSpinning || isTimerRunning}
                className={`w-full py-3.5 px-4 rounded-xl font-black text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer ${
                  isSpinning || isTimerRunning
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-98 shadow-emerald-200'
                }`}
              >
                <RotateCw className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
                <span>{isSpinning ? 'Girando simultaneamente...' : isTimerRunning ? 'Tempo de Elaboração em Andamento' : 'Girar Roletas!'}</span>
              </button>

              {/* BARRA DE CRONÔMETRO DE ELABORAÇÃO */}
              <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-200 flex items-center justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-700" />
                  <span>Tempo para elaboração de palavras:</span>
                </span>
                <span className={`font-mono text-base font-black ${
                  timerSecondsLeft <= 10 && timerSecondsLeft > 0 ? 'text-rose-600 animate-bounce' : 'text-emerald-950'
                }`}>
                  {isTimerRunning ? `${timerSecondsLeft}s` : `${elaborationTimeSeconds}s configurado`}
                </span>
              </div>
            </div>
          </div>

          {/* PAINEL DE REGISTRO COLETIVO */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-700" />
                <span>Palavras validadas na rodada ({formedWords.length}):</span>
              </span>
              {formedWords.length > 0 && (
                <button
                  onClick={() => setFormedWords([])}
                  className="text-[10px] text-rose-600 hover:underline cursor-pointer font-bold"
                >
                  Limpar
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Digitar palavra formada pela turma..."
                value={newWordInput}
                onChange={(e) => setNewWordInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddFormedWord()}
                className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleAddFormedWord}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
              >
                Anotar
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 max-h-28 overflow-y-auto flex flex-wrap gap-1.5 content-start">
              {formedWords.length === 0 ? (
                <span className="text-xs text-slate-400 italic">Nenhuma palavra anotada nesta rodada.</span>
              ) : (
                formedWords.map((word, wIdx) => (
                  <span
                    key={wIdx}
                    className="px-2 py-0.5 bg-white border border-emerald-300 text-emerald-950 font-bold text-xs rounded-lg shadow-2xs flex items-center gap-1 font-mono"
                  >
                    <span>{word}</span>
                    <button
                      onClick={() => handleRemoveFormedWord(wIdx)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* CONFIGURAÇÃO DA FOLHA IMPRESSA E PRÉVIA A4 RETRATO */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-900">Configuração da Folha do Aluno (A4 Retrato)</h3>
              <span className="text-[11px] text-slate-500 font-semibold">Divisão proporcional por rodadas com linhas pautadas para escrita</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* QUANTIDADE DE ROLETAS */}
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <span>Roletas:</span>
                <select
                  value={rouletteCount}
                  onChange={(e) => setRouletteCount(Number(e.target.value))}
                  className="px-2 py-1 bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold rounded-lg text-xs"
                >
                  <option value={2}>2 Roletas</option>
                  <option value={3}>3 Roletas</option>
                  <option value={4}>4 Roletas</option>
                </select>
              </div>

              {/* NÚMERO DE RODADAS */}
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <span>Rodadas:</span>
                <select
                  value={totalRounds}
                  onChange={(e) => setTotalRounds(Number(e.target.value))}
                  className="px-2 py-1 bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold rounded-lg text-xs"
                >
                  <option value={2}>2 Rodadas (Amplas)</option>
                  <option value={3}>3 Rodadas</option>
                  <option value={4}>4 Rodadas (Padrão)</option>
                  <option value={5}>5 Rodadas</option>
                  <option value={6}>6 Rodadas</option>
                </select>
              </div>

              {/* LINHAS POR RODADA */}
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <span>Linhas:</span>
                <select
                  value={linesConfig}
                  onChange={(e) => setLinesConfig(e.target.value as any)}
                  className="px-2 py-1 bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold rounded-lg text-xs"
                >
                  <option value="auto">Auto (Ajustado)</option>
                  <option value="3">3 Linhas</option>
                  <option value="4">4 Linhas</option>
                  <option value="5">5 Linhas</option>
                  <option value="6">6 Linhas</option>
                </select>
              </div>

              {/* TEMPO DO CRONÔMETRO */}
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <span>Tempo:</span>
                <select
                  value={elaborationTimeSeconds}
                  onChange={(e) => setElaborationTimeSeconds(Number(e.target.value))}
                  className="px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                >
                  <option value={30}>30s</option>
                  <option value={45}>45s</option>
                  <option value={60}>60s</option>
                  <option value={90}>90s</option>
                </select>
              </div>
            </div>
          </div>

          {/* FOLHA DO ALUNO IMPRIMÍVEL A4 EM RETRATO COM LINHAS DE ESCRITA */}
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 max-h-[620px] overflow-y-auto">
            <div 
              id="roulette-printable-sheet" 
              data-printable="true"
              data-print-font-case={activePrintFontCase}
              data-print-bw={activePrintBw ? 'true' : 'false'}
              className={`bg-white font-reading p-4 sm:p-5 rounded-2xl shadow-xs space-y-2.5 sm:space-y-3 max-w-xl mx-auto border border-slate-200 ${isUppercase ? 'uppercase' : 'normal-case'} ${activePrintBw ? 'print-bw-economic' : ''}`}
            >
              {schoolBranding?.name && (
                <SchoolPrintHeader
                  school={schoolBranding}
                  documentTitle="ROLETA SILÁBICA COLETIVA"
                  rightMetaTop={`${totalRounds} Rodadas`}
                />
              )}
              {/* CABEÇALHO ESCOLAR A4 RETRATO COMPACTO */}
              <div className="border-b-2 border-emerald-600 pb-2 flex justify-between items-center">
                <div>
                  <h1 className={`text-base sm:text-lg font-black text-slate-900 tracking-tight ${isUppercase ? 'uppercase' : ''}`}>
                    Escreva+ • Ficha da Roleta Silábica
                  </h1>
                  <p className="text-[10px] font-bold text-slate-600">
                    Observe as sílabas sorteadas e anote livremente o maior número de palavras que conseguir formar!
                  </p>
                </div>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-black text-[10px] rounded-lg shrink-0">
                  {totalRounds} Rodadas • A4 Retrato
                </span>
              </div>

              {/* DADOS DO ALUNO / EQUIPE */}
              <div className="grid grid-cols-3 gap-2 text-[10px] font-bold text-slate-700 border-b border-slate-200 pb-1.5">
                <div className="border-b border-slate-400 pb-0.5">Aluno(a) / Equipe:</div>
                <div className="border-b border-slate-400 pb-0.5">Turma:</div>
                <div className="border-b border-slate-400 pb-0.5">Data:</div>
              </div>

              {/* BLOCOS PROPORCIONAIS DE CADA RODADA COM LINHAS DE ESCRITA LIVRE PARA DIVERSAS PALAVRAS */}
              <div className="space-y-2">
                {Array.from({ length: totalRounds }).map((_, rIdx) => (
                  <div 
                    key={rIdx} 
                    className="border border-slate-300 rounded-xl p-2 sm:p-2.5 bg-white space-y-1.5 shadow-2xs"
                  >
                    {/* CABEÇALHO DA RODADA */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-200 pb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center">
                          {rIdx + 1}
                        </span>
                        <span className={`text-xs font-black text-slate-800 tracking-tight ${isUppercase ? 'uppercase' : ''}`}>
                          {rIdx + 1}ª Rodada
                        </span>
                      </div>
                      
                      {/* CAIXA PARA O ALUNO ANOTAR AS SÍLABAS SORTEADAS */}
                      <div className="flex items-center gap-1 text-[9px] font-bold text-slate-700">
                        <span>Sílabas sorteadas:</span>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: rouletteCount }).map((_, rc) => (
                            <div 
                              key={rc}
                              className="w-8 h-5 border border-dashed border-emerald-400 rounded bg-emerald-50/50 flex items-center justify-center font-mono font-black text-[11px] text-slate-800"
                            >
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* CONTAGEM LIVRE: TOTAL DE PALAVRAS FORMADAS */}
                      <div className="text-[9px] font-bold text-slate-700 flex items-center gap-1.5">
                        <span>Total de palavras:</span>
                        <div className="w-9 h-5 border border-slate-400 rounded bg-slate-50 flex items-center justify-center font-mono font-black text-[10px] text-slate-800"></div>
                      </div>
                    </div>

                    {/* ÁREA DE ESCRITA LIVRE DE DIVERSAS PALAVRAS (SEM NÚMERO FIXO DE CAMPOS) */}
                    <div className="pt-0.5 space-y-1">
                      <div className="flex items-center justify-between text-[8px] sm:text-[9px] text-slate-500 font-semibold select-none">
                        <span>Linhas para escrita livre de palavras (escreva quantas conseguir formar):</span>
                        <span className="italic">Separe por hífen (-) ou vírgula</span>
                      </div>
                      <div className="space-y-1.5">
                        {Array.from({ length: linesCount }).map((_, lIdx) => (
                          <div 
                            key={lIdx} 
                            className="w-full border-b border-slate-400 border-dashed h-4 sm:h-5 flex items-end"
                          ></div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* RODAPÉ */}
              <div className="text-[8px] text-slate-400 font-medium border-t border-slate-100 pt-1.5 flex justify-between">
                <span>Escreva+ • Roleta Silábica Coletiva</span>
                <span>www.escrevamais.com.br</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GameWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        gameTitle="Roleta Silábica Coletiva"
        mainDisplay={rouletteValues.join('  ·  ')}
        subDisplay="Formem palavras juntando as sílabas sorteadas ou usando cada uma delas!"
        badgeText={isTimerRunning ? `Tempo: ${timerSecondsLeft}s` : `${rouletteCount} roletas ativas`}
        extraItems={formedWords}
        fontCase={activePrintFontCase}
        nextLabel={isSpinning ? 'Girando...' : 'Girar Roletas'}
        onNext={handleSpinRoulettes}
        onPrev={handleStepBackSpin}
        canPrev={spinHistory.length > 1}
        onFinish={() => {
          setIsWhiteboardOpen(false);
          setIsEndSummaryOpen(true);
        }}
      />

      <GameEndSummaryModal
        isOpen={isEndSummaryOpen}
        onClose={() => setIsEndSummaryOpen(false)}
        gameId="roulette"
        gameTitle="Roleta Silábica Coletiva"
        starsEarned={spinHistory.length >= 3 || hasSpunAtLeastOnce ? 3 : 2}
        skillWorked="Síntese silábica, segmentação e ampliação de repertório de palavras (EF01LP06 / EF01LP08)."
        homeSheetTitle="Completar Sílabas Omitidas (Ficha Impressa)"
        onRepeat={() => {
          setSpinHistory([]);
          handleSpinRoulettes();
          setIsWhiteboardOpen(true);
        }}
        onGoToSheet={() => onGoToSheet?.()}
        onSaveFeedback={onSaveFeedback}
      />
    </div>
  );
};

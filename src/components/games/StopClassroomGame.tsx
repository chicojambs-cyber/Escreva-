import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  Download, 
  Sparkles, 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Edit3, 
  Clock, 
  Shuffle, 
  CheckSquare,
  HelpCircle,
  Award,
  Scissors
} from 'lucide-react';
import { printElement, exportToPDF } from '../../utils/exportUtils';
import { GamePrintFontCase, GamePrintFontSelector } from './GamePrintFontSelector';
import {
  GameTopUxBar,
  GameWhiteboardModal,
  GameEndSummaryModal,
  GameTextScale,
} from './GameUxChrome';
import { FeedbackRating } from '../QuickFeedbackWidget';
import { SchoolBranding } from '../../types';
import confetti from 'canvas-confetti';

const DEFAULT_CATEGORIES = [
  'Nome de Pessoa',
  'Animal',
  'Comida / Fruta',
  'Objeto',
  'Cidade / Lugar'
];

const ALPHABET_ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ALPHABET_COMMON = 'ABCDEFGHIJLMNOPQRSTUVZ'.split(''); // sem K, W, Y

interface StopClassroomGameProps {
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

export const StopClassroomGame: React.FC<StopClassroomGameProps> = ({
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

  const [localPrintBw, setLocalPrintBw] = useState(false);
  const activePrintBw = printBw ?? localPrintBw;
  const handleToggleBw = onTogglePrintBw ?? (() => setLocalPrintBw((v) => !v));

  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isEndSummaryOpen, setIsEndSummaryOpen] = useState(false);

  // Configurações do Professor
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [newCatInput, setNewCatInput] = useState<string>('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');
  
  const [allowRareLetters, setAllowRareLetters] = useState<boolean>(false);
  const [roundTimeSeconds, setRoundTimeSeconds] = useState<number>(60);
  const [totalRounds, setTotalRounds] = useState<number>(10); // Até 10 rodadas configuráveis

  // Estado da Partida ao Vivo na Lousa
  const [currentLetter, setCurrentLetter] = useState<string | null>(null);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [usedLetters, setUsedLetters] = useState<string[]>([]);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Efeito do Cronômetro
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSecondsLeft > 0) {
      interval = setInterval(() => {
        setTimerSecondsLeft((prev) => {
          if (prev <= 1) {
            triggerStopSound();
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSecondsLeft]);

  const triggerStopSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2);
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.7);
    } catch (e) {}

    confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
  };

  const drawLetter = () => {
    onMarkGamePlayed?.();
    const pool = (allowRareLetters ? ALPHABET_ALL : ALPHABET_COMMON).filter(
      (l) => !usedLetters.includes(l)
    );

    if (pool.length === 0) {
      setUsedLetters([]);
      return;
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setCurrentLetter(chosen);
    setUsedLetters((prev) => [...prev, chosen]);
    setTimerSecondsLeft(roundTimeSeconds);
    setIsTimerRunning(true);
  };

  const stepBackLetter = () => {
    if (usedLetters.length <= 1) return;
    setCurrentLetter(usedLetters[usedLetters.length - 2]);
  };

  const handleManualStop = () => {
    setIsTimerRunning(false);
    triggerStopSound();
  };

  const handleAddCategory = () => {
    if (!newCatInput.trim()) return;
    setCategories([...categories, newCatInput.trim()]);
    setNewCatInput('');
  };

  const handleRemoveCategory = (index: number) => {
    if (categories.length <= 2) {
      return;
    }
    setCategories(categories.filter((_, i) => i !== index));
  };

  const handleSaveEditCategory = () => {
    if (editingIndex === null || !editingValue.trim()) return;
    const updated = [...categories];
    updated[editingIndex] = editingValue.trim();
    setCategories(updated);
    setEditingIndex(null);
  };

  const resetGame = () => {
    setIsTimerRunning(false);
    setCurrentLetter(null);
    setCurrentRound(1);
    setUsedLetters([]);
    setTimerSecondsLeft(roundTimeSeconds);
  };

  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('stop-printable-sheet', 'portrait');
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      onMarkSheetPrinted?.();
      await exportToPDF('stop-printable-sheet', 'stop-adedonha-a4-2-por-folha', 'portrait');
    } finally {
      setIsExporting(false);
    }
  };

  // Renderizador de uma única folha de atividade compacta (para compor 2 por folha A4 em retrato)
  const renderSingleStudentSheet = (sheetIndex: number) => (
    <div 
      key={sheetIndex}
      className="stop-student-slip bg-white p-2.5 sm:p-3 rounded-xl border-2 border-black space-y-1.5 flex flex-col justify-between"
      style={{ boxSizing: 'border-box', border: '2.5px solid #000000' }}
    >
      {/* CABEÇALHO COMPACTO */}
      <div className="border-b-2 border-emerald-700 pb-1 flex justify-between items-center gap-2">
        <div className="truncate">
          <div className="flex items-center gap-1.5">
            <h1 className={`text-xs sm:text-sm font-black text-slate-900 tracking-tight truncate ${isUppercase ? 'uppercase' : ''}`}>
              Escreva+ • Tabela Oficial de Stop / Adedonha
            </h1>
          </div>
          <p className="text-[8.5px] font-bold text-slate-600 mt-0.5">
            Regras: <strong>10 pts</strong> (única) • <strong>5 pts</strong> (repetida) • <strong>0 pt</strong> (branco)
          </p>
        </div>
        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-950 font-black text-[9px] rounded shrink-0 border border-emerald-300">
          {totalRounds} Rodadas • A4 Retrato
        </span>
      </div>

      {/* DADOS DO ALUNO EM 1 LINHA COMPACTA COM BORDAS DEFINIDAS */}
      <div className="grid grid-cols-4 gap-2 text-[9px] font-bold text-slate-900 border-b-2 border-black pb-1">
        <div className="border-b-2 border-black pb-0.5 truncate" style={{ borderColor: '#000000' }}>Aluno(a):</div>
        <div className="border-b-2 border-black pb-0.5 truncate" style={{ borderColor: '#000000' }}>Turma:</div>
        <div className="border-b-2 border-black pb-0.5 truncate" style={{ borderColor: '#000000' }}>Data:</div>
        <div className="border-b-2 border-black pb-0.5 truncate" style={{ borderColor: '#000000' }}>Prof:</div>
      </div>

      {/* TABELA DE RODADAS FORMATADA COM BORDAS UNIFORMES E ESPAÇO PARA ESCRITA MANUAL */}
      <div className="w-full">
        <table 
          border={2}
          className="w-full text-[9px] table-fixed border-collapse printable-table"
          style={{ 
            border: '2.5px solid #000000', 
            borderCollapse: 'collapse',
            width: '100%',
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact'
          }}
        >
          <thead>
            <tr className="bg-emerald-100 text-slate-900 h-5.5">
              <th 
                className="p-0.5 text-center font-black w-9 text-[8.5px]"
                style={{ 
                  border: '2px solid #000000', 
                  borderWidth: '2px',
                  borderStyle: 'solid',
                  borderColor: '#000000',
                  backgroundColor: '#d1fae5', 
                  color: '#064e3b',
                  WebkitPrintColorAdjust: 'exact',
                  printColorAdjust: 'exact'
                }}
              >
                Letra
              </th>
              {categories.map((c, i) => (
                <th 
                  key={i} 
                  className={`p-0.5 text-center font-black text-[8.5px] tracking-tight truncate ${isUppercase ? 'uppercase' : ''}`}
                  style={{ 
                    border: '2px solid #000000', 
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    borderColor: '#000000',
                    backgroundColor: '#d1fae5', 
                    color: '#064e3b',
                    WebkitPrintColorAdjust: 'exact',
                    printColorAdjust: 'exact'
                  }}
                >
                  {c}
                </th>
              ))}
              <th 
                className="p-0.5 text-center font-black w-10 text-[8.5px]"
                style={{ 
                  border: '2px solid #000000', 
                  borderWidth: '2px',
                  borderStyle: 'solid',
                  borderColor: '#000000',
                  backgroundColor: '#fef3c7', 
                  color: '#78350f',
                  WebkitPrintColorAdjust: 'exact',
                  printColorAdjust: 'exact'
                }}
              >
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: totalRounds }).map((_, rIdx) => (
              <tr key={rIdx} className={totalRounds > 7 ? 'h-5 sm:h-5.5' : 'h-6'}>
                {/* COLUNA DA LETRA COM BORDA DEFINIDA */}
                <td 
                  className="p-0 text-center font-black bg-slate-50 text-slate-900"
                  style={{ 
                    border: '2px solid #000000', 
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    borderColor: '#000000',
                    WebkitPrintColorAdjust: 'exact',
                    printColorAdjust: 'exact'
                  }}
                >
                  <div className="flex items-center justify-center gap-0.5">
                    <span className="text-[7.5px] text-slate-800 font-black">{rIdx + 1}ª</span>
                    <div 
                      className="w-3.5 h-3.5 rounded-xs bg-white"
                      style={{ border: '2px solid #000000' }}
                    ></div>
                  </div>
                </td>

                {/* CÉLULAS DAS CATEGORIAS COM TODAS AS BORDAS NÍTIDAS E LINHA GUIA DE ESCRITA */}
                {categories.map((_, cIdx) => (
                  <td 
                    key={cIdx} 
                    className="p-0.5 align-bottom relative bg-white"
                    style={{ 
                      border: '2px solid #000000', 
                      borderWidth: '2px',
                      borderStyle: 'solid',
                      borderColor: '#000000',
                      WebkitPrintColorAdjust: 'exact',
                      printColorAdjust: 'exact'
                    }}
                  >
                    <div className="w-full h-3 border-b border-dashed border-slate-500"></div>
                  </td>
                ))}

                {/* COLUNA DO TOTAL DA RODADA COM BORDA NÍTIDA */}
                <td 
                  className="p-0 text-center font-black bg-amber-50/50 align-middle"
                  style={{ 
                    border: '2px solid #000000', 
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    borderColor: '#000000',
                    WebkitPrintColorAdjust: 'exact',
                    printColorAdjust: 'exact'
                  }}
                >
                  <div 
                    className="w-6 h-3.5 mx-auto rounded-xs bg-white"
                    style={{ border: '1.5px solid #000000' }}
                  ></div>
                </td>
              </tr>
            ))}
            {/* LINHA FINAL DE PONTUAÇÃO COM TODAS AS BORDAS NÍTIDAS */}
            <tr className="h-5.5 bg-emerald-50 font-black">
              <td 
                colSpan={categories.length + 1} 
                className={`p-0.5 text-right pr-2 text-[8.5px] text-slate-900 ${isUppercase ? 'uppercase' : ''}`}
                style={{ 
                  border: '2px solid #000000', 
                  borderWidth: '2px',
                  borderStyle: 'solid',
                  borderColor: '#000000',
                  backgroundColor: '#ecfdf5',
                  WebkitPrintColorAdjust: 'exact',
                  printColorAdjust: 'exact'
                }}
              >
                🏆 Pontuação Final:
              </td>
              <td 
                className="p-0 text-center font-black text-[9px] text-emerald-950"
                style={{ 
                  border: '2px solid #000000', 
                  borderWidth: '2px',
                  borderStyle: 'solid',
                  borderColor: '#000000',
                  backgroundColor: '#fef3c7',
                  WebkitPrintColorAdjust: 'exact',
                  printColorAdjust: 'exact'
                }}
              >
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* RODAPÉ DA FOLHA INDIVIDUAL */}
      <div className="text-[7.5px] text-slate-500 font-bold border-t border-slate-200 pt-0.5 flex justify-between">
        <span>Escreva+ • Jogos Coletivos de Alfabetização</span>
        <span>Folha {sheetIndex} de 2 (A4 Econômico)</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* CABEÇALHO */}
      <div className="bg-emerald-50/80 border border-emerald-200 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[11px] font-black uppercase tracking-wider">
            Agilidade Léxica &amp; Ortografia Coletiva
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Stop Coletivo Pedagógico (Adedonha)
          </h2>
          <p className="text-xs text-slate-700 font-medium max-w-2xl mt-0.5">
            Folha formatada para <strong>impressão em modo retrato A4 com 2 folhas de atividade por página</strong> e suporte para <strong>até 10 rodadas</strong> com espaço confortável para escrita dos alunos.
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
              <span>Imprimir (2 por folha A4)</span>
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
              <span>{isExporting ? 'Gerando PDF...' : 'Exportar PDF (2 por folha)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* PAINEL DE CONTROLE DA PARTIDA (LOUSA DO PROFESSOR) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SORTEADOR DE LETRAS E CRONÔMETRO */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-sm">
                ⏱️
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Mesa do Professor: Stop ao Vivo</h3>
                <span className="text-[11px] text-slate-500 font-semibold">Projete o cronômetro para toda a sala</span>
              </div>
            </div>
            <button
              onClick={resetGame}
              className="text-xs text-slate-600 hover:text-emerald-800 font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-emerald-50 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Resetar</span>
            </button>
          </div>

          {/* VISOR DA LETRA E DO TEMPO */}
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/70 border-2 border-emerald-300 rounded-2xl p-5 text-center space-y-3">
            <div className="grid grid-cols-2 gap-3 items-center">
              {/* LETRA */}
              <div className="bg-white/80 p-3 rounded-xl border border-emerald-200">
                <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                  Letra da Rodada
                </span>
                <span className="text-5xl font-black text-emerald-950 font-mono block my-1">
                  {currentLetter || '—'}
                </span>
              </div>

              {/* CRONÔMETRO */}
              <div className="bg-white/80 p-3 rounded-xl border border-emerald-200">
                <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                  Tempo Restante
                </span>
                <span className={`text-4xl font-black font-mono block my-1 ${
                  timerSecondsLeft <= 10 && timerSecondsLeft > 0 ? 'text-rose-600 animate-pulse' : 'text-slate-900'
                }`}>
                  {timerSecondsLeft}s
                </span>
              </div>
            </div>

            {/* BOTÕES DE AÇÃO DO DOCENTE */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={drawLetter}
                className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-amber-300" />
                <span>Sortear Letra!</span>
              </button>

              <button
                onClick={handleManualStop}
                disabled={!isTimerRunning}
                className={`py-2.5 px-3 font-black text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  isTimerRunning
                    ? 'bg-rose-600 hover:bg-rose-700 text-white animate-bounce'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Gritar STOP!</span>
              </button>
            </div>
          </div>

          {/* HISTÓRICO DE LETRAS JÁ JOGADAS */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-700 flex justify-between">
              <span>Letras já sorteadas:</span>
              <span className="text-[11px] text-emerald-800 font-bold">({usedLetters.length})</span>
            </span>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 max-h-24 overflow-y-auto flex flex-wrap gap-1">
              {usedLetters.length === 0 ? (
                <span className="text-xs text-slate-400 italic">Nenhuma letra sorteada ainda.</span>
              ) : (
                usedLetters.map((l, i) => (
                  <span key={i} className="px-2 py-0.5 bg-white border border-emerald-300 text-emerald-950 font-black text-xs rounded-md font-mono">
                    {l}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* CONFIGURAÇÃO DAS CATEGORIAS E DA FOLHA */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-900">Categorias e Rodadas (Até 10)</h3>
              <span className="text-[11px] text-slate-500 font-semibold">2 folhas por página A4 (formato retrato)</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                <span>Tempo:</span>
                <select
                  value={roundTimeSeconds}
                  onChange={(e) => setRoundTimeSeconds(Number(e.target.value))}
                  className="px-2 py-1 bg-emerald-50 border border-emerald-300 rounded-lg text-xs font-bold"
                >
                  <option value={45}>45s</option>
                  <option value={60}>60s</option>
                  <option value={90}>90s</option>
                  <option value={120}>120s</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <span>Rodadas:</span>
                <select
                  value={totalRounds}
                  onChange={(e) => setTotalRounds(Number(e.target.value))}
                  className="px-2 py-1 bg-emerald-100 border border-emerald-400 text-emerald-950 rounded-lg text-xs font-black"
                >
                  <option value={5}>5 Rodadas</option>
                  <option value={6}>6 Rodadas</option>
                  <option value={7}>7 Rodadas</option>
                  <option value={8}>8 Rodadas</option>
                  <option value={9}>9 Rodadas</option>
                  <option value={10}>10 Rodadas (Completo)</option>
                </select>
              </div>
            </div>
          </div>

          {/* ADICIONAR NOVA CATEGORIA */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Adicionar categoria (ex: Cor, Personagem, Meio de Transporte...)"
              value={newCatInput}
              onChange={(e) => setNewCatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={handleAddCategory}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar</span>
            </button>
          </div>

          {/* LISTA DE CATEGORIAS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-1">
            {categories.map((cat, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-1.5 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800"
              >
                {editingIndex === idx ? (
                  <div className="flex items-center gap-1 w-full">
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      className="flex-1 px-2 py-0.5 bg-white border border-emerald-500 rounded text-xs"
                      autoFocus
                    />
                    <button
                      onClick={handleSaveEditCategory}
                      className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[10px] font-bold cursor-pointer"
                    >
                      Salvar
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="truncate flex-1">{idx + 1}. {cat}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingIndex(idx);
                          setEditingValue(cat);
                        }}
                        className="p-1 text-slate-500 hover:text-emerald-700 rounded hover:bg-white cursor-pointer"
                        title="Editar nome"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleRemoveCategory(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-white cursor-pointer"
                        title="Remover"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* DICA DE ECONOMIA PEDAGÓGICA */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-2.5 flex items-center gap-2 text-slate-700 text-xs">
            <Scissors className="w-4 h-4 text-emerald-700 shrink-0" />
            <p className="text-[11px] leading-relaxed">
              <strong>Economia de Papel:</strong> A impressão gera <strong>2 folhas completas por página A4</strong>. Basta imprimir e cortar na linha tracejada para entregar aos alunos.
            </p>
          </div>
        </div>
      </div>

      {/* FOLHA DE JOGO IMPRIMÍVEL A4 EM RETRATO (2 FOLHAS DE ATIVIDADE POR PÁGINA) */}
      <div className="space-y-4">
        <GameTopUxBar
          gameTitle="Stop! (Adedonha Pedagógica)"
          instructionText={`Sorteie a letra inicial na lousa e escreva palavras para cada categoria: ${categories.join(', ')}.`}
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
      </div>
      <div className="border border-slate-200 rounded-2xl p-4 bg-slate-100 max-h-[850px] overflow-y-auto">
        <div 
          id="stop-printable-sheet" 
          data-printable="true"
          data-print-font-case={activePrintFontCase}
          data-print-bw={activePrintBw ? 'true' : 'false'}
          className={`bg-white font-reading p-3 sm:p-4 rounded-2xl shadow-xs space-y-2 mx-auto border border-slate-300 max-w-2xl ${isUppercase ? 'uppercase' : 'normal-case'} ${activePrintBw ? 'print-bw-economic' : ''}`}
          style={{ boxSizing: 'border-box' }}
        >
          {schoolBranding?.name && (
            <div className="border-b pb-1 flex items-center justify-between text-[11px] font-black text-slate-900" style={{ borderColor: schoolBranding.primaryColor || '#047857' }}>
              <span>{schoolBranding.name}</span>
              <span style={{ color: schoolBranding.primaryColor || '#047857' }}>Escreva+ • Stop! (Adedonha)</span>
            </div>
          )}
          {/* FOLHA DO ALUNO 1 (METADE SUPERIOR) */}
          {renderSingleStudentSheet(1)}

          {/* LINHA DE CORTE PEDAGÓGICA (SEPARA AS 2 ATIVIDADES DA FOLHA A4) */}
          <div className="py-1 flex items-center gap-2 text-slate-400 select-none">
            <div className="flex-1 border-b-2 border-dashed border-slate-400"></div>
            <span className={`text-[9px] font-black tracking-wider text-slate-600 bg-white px-2 flex items-center gap-1.5 shrink-0 ${isUppercase ? 'uppercase' : ''}`}>
              <Scissors className="w-3 h-3 text-slate-500" />
              Corte aqui (2 atividades por folha A4)
            </span>
            <div className="flex-1 border-b-2 border-dashed border-slate-400"></div>
          </div>

          {/* FOLHA DO ALUNO 2 (METADE INFERIOR) */}
          {renderSingleStudentSheet(2)}
        </div>
      </div>

      <GameWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        gameTitle="Stop! (Adedonha Pedagógica)"
        mainDisplay={currentLetter ? `LETRA: ${currentLetter}` : 'SORTEAR LETRA'}
        subDisplay={`Categorias: ${categories.join(' · ')}`}
        badgeText={
          isTimerRunning
            ? `Tempo: ${timerSecondsLeft}s`
            : `${usedLetters.length} letra(s) sorteada(s)`
        }
        extraItems={usedLetters}
        fontCase={activePrintFontCase}
        nextLabel="Sortear Letra"
        onNext={drawLetter}
        onPrev={stepBackLetter}
        canPrev={usedLetters.length > 1}
        onFinish={() => {
          setIsWhiteboardOpen(false);
          setIsEndSummaryOpen(true);
        }}
      />

      <GameEndSummaryModal
        isOpen={isEndSummaryOpen}
        onClose={() => setIsEndSummaryOpen(false)}
        gameId="stop"
        gameTitle="Stop! (Adedonha Pedagógica)"
        starsEarned={usedLetters.length >= 4 ? 3 : usedLetters.length >= 2 ? 2 : 1}
        skillWorked="Fluência lexical, categorização semântica e escrita ortográfica rápida (EF03LP01 / EF04LP01)."
        homeSheetTitle="Ordenar palavras para formar frases (Ficha Impressa)"
        onRepeat={() => {
          resetGame();
          setIsWhiteboardOpen(true);
        }}
        onGoToSheet={() => onGoToSheet?.()}
        onSaveFeedback={onSaveFeedback}
      />
    </div>
  );
};

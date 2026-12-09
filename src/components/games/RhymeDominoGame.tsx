import React, { useState, useMemo, useEffect } from 'react';
import {
  Printer,
  Download,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  Lightbulb,
  Users,
  Scissors,
  Sliders,
  Sparkles,
  Trophy,
  ArrowRightLeft
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { printElement, exportToPDF } from '../../utils/exportUtils';
import { GamePrintFontCase, GamePrintFontSelector, formatTokenCase } from './GamePrintFontSelector';
import {
  GameTopUxBar,
  GameWhiteboardModal,
  GameEndSummaryModal,
  GameTextScale,
  getGameScaleClasses
} from './GameUxChrome';
import { SchoolBranding } from '../../types';
import { SchoolPrintHeader } from '../SchoolPrintHeader';
import { FeedbackRating } from '../QuickFeedbackWidget';

type DominoDifficulty = 'facil' | 'medio' | 'avancado';
type DominoTheme = 'todos' | 'animais' | 'escola_casa' | 'natureza_comidas';
type DominoPrintMode = 'recorte' | 'trilha_escrita';

interface RhymeFamily {
  id: string;
  label: string;
  difficulty: DominoDifficulty;
  theme: Exclude<DominoTheme, 'todos'>;
  words: string[];
}

export interface DominoTile {
  id: string;
  leftWord: string;
  leftFamilyId: string;
  leftFamilyLabel: string;
  rightWord: string;
  rightFamilyId: string;
  rightFamilyLabel: string;
}

interface PlacedDominoTile extends DominoTile {
  flipped?: boolean;
}

const DOMINO_RHYME_FAMILIES: RhymeFamily[] = [
  // FÁCIL
  {
    id: 'ato',
    label: '-ATO',
    difficulty: 'facil',
    theme: 'animais',
    words: ['GATO', 'PATO', 'RATO', 'MATO', 'PRATO', 'SAPATO']
  },
  {
    id: 'ao',
    label: '-ÃO',
    difficulty: 'facil',
    theme: 'animais',
    words: ['LEÃO', 'CÃO', 'MÃO', 'PÃO', 'BALÃO', 'AVIÃO']
  },
  {
    id: 'ola',
    label: '-OLA',
    difficulty: 'facil',
    theme: 'escola_casa',
    words: ['BOLA', 'COLA', 'ESCOLA', 'MOLA', 'VIOLA', 'SACOLA']
  },
  {
    id: 'ela',
    label: '-ELA',
    difficulty: 'facil',
    theme: 'escola_casa',
    words: ['VELA', 'JANELA', 'PANELA', 'TIGELA', 'ESTRELA']
  },
  {
    id: 'inho',
    label: '-INHO',
    difficulty: 'facil',
    theme: 'animais',
    words: ['NINHO', 'PASSARINHO', 'CAMINHO', 'CARINHO', 'VIZINHO']
  },
  {
    id: 'eca',
    label: '-ECA',
    difficulty: 'facil',
    theme: 'escola_casa',
    words: ['BONECA', 'CANECA', 'PETECA', 'SAPECA', 'CARECA']
  },
  {
    id: 'ada',
    label: '-ADA',
    difficulty: 'facil',
    theme: 'natureza_comidas',
    words: ['SALADA', 'GOIABADA', 'FADA', 'ESCADA', 'ESTRADA']
  },
  {
    id: 'ovo',
    label: '-OVO',
    difficulty: 'facil',
    theme: 'natureza_comidas',
    words: ['OVO', 'POVO', 'NOVO', 'RENOVO']
  },

  // MÉDIO
  {
    id: 'eiro',
    label: '-EIRO',
    difficulty: 'medio',
    theme: 'natureza_comidas',
    words: ['PADEIRO', 'BRIGADEIRO', 'CHUVEIRO', 'TRAVESSEIRO', 'CARTEIRO']
  },
  {
    id: 'ente',
    label: '-ENTE',
    difficulty: 'medio',
    theme: 'escola_casa',
    words: ['DENTE', 'PENTE', 'PRESENTE', 'QUENTE', 'SEMENTE']
  },
  {
    id: 'agem',
    label: '-AGEM',
    difficulty: 'medio',
    theme: 'natureza_comidas',
    words: ['VIAGEM', 'PAISAGEM', 'CORAGEM', 'GARAGEM', 'FOLHAGEM']
  },
  {
    id: 'inha',
    label: '-INHA',
    difficulty: 'medio',
    theme: 'animais',
    words: ['GALINHA', 'JOANINHA', 'COZINHA', 'FARINHA', 'RAINHA']
  },
  {
    id: 'im',
    label: '-IM',
    difficulty: 'medio',
    theme: 'natureza_comidas',
    words: ['JARDIM', 'PUDIM', 'CAPIM', 'CETIM', 'ALECRIM']
  },
  {
    id: 'eta',
    label: '-ETA',
    difficulty: 'medio',
    theme: 'animais',
    words: ['BORBOLETA', 'BICICLETA', 'CANETA', 'GAVETA', 'PLANETA']
  },
  {
    id: 'or',
    label: '-OR',
    difficulty: 'medio',
    theme: 'escola_casa',
    words: ['FLOR', 'PROFESSOR', 'TAMBOR', 'PINTOR', 'CALOR']
  },
  {
    id: 'ante',
    label: '-ANTE',
    difficulty: 'medio',
    theme: 'animais',
    words: ['ELEFANTE', 'ESTUDANTE', 'BRILHANTE', 'GIGANTE', 'DISTANTE']
  },

  // AVANÇADO
  {
    id: 'acao',
    label: '-AÇÃO',
    difficulty: 'avancado',
    theme: 'escola_casa',
    words: ['CORAÇÃO', 'CANÇÃO', 'LIÇÃO', 'ESTAÇÃO', 'EMOÇÃO']
  },
  {
    id: 'eza',
    label: '-EZA/-ESA',
    difficulty: 'avancado',
    theme: 'natureza_comidas',
    words: ['NATUREZA', 'BELEZA', 'CERTEZA', 'PRINCESA', 'SURPRESA']
  },
  {
    id: 'idade',
    label: '-DADE',
    difficulty: 'avancado',
    theme: 'escola_casa',
    words: ['AMIZADE', 'CIDADE', 'SAUDADE', 'VERDADE', 'LIBERDADE']
  },
  {
    id: 'elho',
    label: '-ELHO',
    difficulty: 'avancado',
    theme: 'animais',
    words: ['COELHO', 'ESPELHO', 'JOELHO', 'CONSELHO', 'VERMELHO']
  },
  {
    id: 'anca',
    label: '-ANÇA',
    difficulty: 'avancado',
    theme: 'escola_casa',
    words: ['CRIANÇA', 'ESPERANÇA', 'LEMBRANÇA', 'CONFIANÇA', 'MUDANÇA']
  },
  {
    id: 'ia',
    label: '-IA',
    difficulty: 'avancado',
    theme: 'natureza_comidas',
    words: ['ALEGRIA', 'POESIA', 'MELODIA', 'HARMONIA', 'PADARIA']
  },
  {
    id: 'avel',
    label: '-ÁVEL',
    difficulty: 'avancado',
    theme: 'natureza_comidas',
    words: ['SAUDÁVEL', 'AGRADÁVEL', 'AMÁVEL', 'CONFORTÁVEL', 'NOTÁVEL']
  },
  {
    id: 'mento',
    label: '-MENTO',
    difficulty: 'avancado',
    theme: 'escola_casa',
    words: ['PENSAMENTO', 'SENTIMENTO', 'MOVIMENTO', 'MOMENTO', 'CRESCIMENTO']
  }
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSolvableDominoDeck(
  difficulty: DominoDifficulty,
  theme: DominoTheme,
  pieceCount: number
): DominoTile[] {
  const byDifficulty = DOMINO_RHYME_FAMILIES.filter((f) => f.difficulty === difficulty);
  const matchingTheme =
    theme === 'todos' ? byDifficulty : byDifficulty.filter((f) => f.theme === theme);

  let pool = matchingTheme.length >= 4 ? matchingTheme : byDifficulty;
  if (pool.length < 5) {
    const extra = DOMINO_RHYME_FAMILIES.filter((f) => !pool.some((p) => p.id === f.id));
    pool = [...pool, ...shuffle(extra)];
  }

  const shuffledFamilies = shuffle(pool);
  const usedWords = new Set<string>();
  const tiles: DominoTile[] = [];

  const pickWord = (fam: RhymeFamily): string => {
    const available = fam.words.filter((w) => !usedWords.has(w));
    const chosen =
      available.length > 0
        ? available[Math.floor(Math.random() * available.length)]
        : fam.words[Math.floor(Math.random() * fam.words.length)];
    usedWords.add(chosen);
    return chosen;
  };

  let currentLeftFam = shuffledFamilies[0];
  let currentLeftWord = pickWord(currentLeftFam);

  for (let i = 0; i < pieceCount; i++) {
    const nextFamIndex = (i + 1) % shuffledFamilies.length;
    const rightFam =
      shuffledFamilies[nextFamIndex].id === currentLeftFam.id
        ? shuffledFamilies[(nextFamIndex + 1) % shuffledFamilies.length]
        : shuffledFamilies[nextFamIndex];
    const rightWord = pickWord(rightFam);

    tiles.push({
      id: `domino-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
      leftWord: currentLeftWord,
      leftFamilyId: currentLeftFam.id,
      leftFamilyLabel: currentLeftFam.label,
      rightWord,
      rightFamilyId: rightFam.id,
      rightFamilyLabel: rightFam.label
    });

    // Next piece's left word comes from rightFam so the entire deck forms a guaranteed chain
    currentLeftFam = rightFam;
    currentLeftWord = pickWord(rightFam);
  }

  return tiles;
}

function playDominoChime(type: 'match' | 'error' | 'win') {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(140, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
      return;
    }

    osc.type = 'sine';
    const startFreq = type === 'win' ? 523.25 : 587.33;
    const endFreq = type === 'win' ? 1046.5 : 880;
    osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + 0.22);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {}
}

interface RhymeDominoGameProps {
  printFontCase?: GamePrintFontCase;
  onChangePrintFontCase?: (value: GamePrintFontCase) => void;
  schoolBranding?: SchoolBranding | null;
  textScale?: GameTextScale;
  onChangeTextScale?: (value: GameTextScale) => void;
  printBw?: boolean;
  onTogglePrintBw?: (value: boolean) => void;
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

export const RhymeDominoGame: React.FC<RhymeDominoGameProps> = ({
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
  onSaveFeedback
}) => {
  const [localPrintFontCase, setLocalPrintFontCase] = useState<GamePrintFontCase>('mixed');
  const activePrintFontCase = printFontCase ?? localPrintFontCase;
  const handlePrintFontCaseChange = onChangePrintFontCase ?? setLocalPrintFontCase;
  const isUppercase = activePrintFontCase === 'uppercase';

  const [localTextScale, setLocalTextScale] = useState<GameTextScale>('normal');
  const activeTextScale = textScale ?? localTextScale;
  const handleTextScaleChange = onChangeTextScale ?? setLocalTextScale;
  const scaleClasses = getGameScaleClasses(activeTextScale);

  const [localPrintBw, setLocalPrintBw] = useState<boolean>(false);
  const activePrintBw = printBw ?? localPrintBw;
  const handleToggleBw = onTogglePrintBw ?? setLocalPrintBw;

  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isEndSummaryOpen, setIsEndSummaryOpen] = useState(false);

  // Configurações pedagógicas
  const [difficulty, setDifficulty] = useState<DominoDifficulty>('facil');
  const [theme, setTheme] = useState<DominoTheme>('todos');
  const [pieceCount, setPieceCount] = useState<number>(8);
  const [printMode, setPrintMode] = useState<DominoPrintMode>('recorte');
  const [teamMode, setTeamMode] = useState<'coletivo' | 'duplas'>('duplas');

  // Estado do jogo na lousa
  const [deck, setDeck] = useState<DominoTile[]>(() =>
    buildSolvableDominoDeck('facil', 'todos', 8)
  );
  const [chain, setChain] = useState<PlacedDominoTile[]>([]);
  const [tray, setTray] = useState<DominoTile[]>([]);
  const [activeTeam, setActiveTeam] = useState<1 | 2>(1);
  const [scores, setScores] = useState<{ 1: number; 2: number }>({ 1: 0, 2: 0 });
  const [hintTileId, setHintTileId] = useState<string | null>(null);
  const [pendingBothEndsTile, setPendingBothEndsTile] = useState<DominoTile | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err' | 'info'; message: string } | null>(
    null
  );
  const [isExporting, setIsExporting] = useState(false);

  const startNewGame = (
    nextDiff: DominoDifficulty = difficulty,
    nextTheme: DominoTheme = theme,
    nextCount: number = pieceCount
  ) => {
    const newDeck = buildSolvableDominoDeck(nextDiff, nextTheme, nextCount);
    setDeck(newDeck);
    setChain([{ ...newDeck[0], flipped: false }]);
    setTray(shuffle(newDeck.slice(1)));
    setActiveTeam(1);
    setScores({ 1: 0, 2: 0 });
    setHintTileId(null);
    setPendingBothEndsTile(null);
    setFeedback({
      type: 'info',
      message: 'Peça inicial colocada na mesa. Escolha uma peça da bandeja que rime com uma das pontas!'
    });
  };

  useEffect(() => {
    startNewGame(difficulty, theme, pieceCount);
  }, [difficulty, theme, pieceCount]);

  // Pontas livres da cadeia atual
  const leftEnd = useMemo(() => {
    if (chain.length === 0) return null;
    const first = chain[0];
    return first.flipped
      ? { word: first.rightWord, familyId: first.rightFamilyId, label: first.rightFamilyLabel }
      : { word: first.leftWord, familyId: first.leftFamilyId, label: first.leftFamilyLabel };
  }, [chain]);

  const rightEnd = useMemo(() => {
    if (chain.length === 0) return null;
    const last = chain[chain.length - 1];
    return last.flipped
      ? { word: last.leftWord, familyId: last.leftFamilyId, label: last.leftFamilyLabel }
      : { word: last.rightWord, familyId: last.rightFamilyId, label: last.rightFamilyLabel };
  }, [chain]);

  const getValidPlacements = (tile: DominoTile) => {
    if (!leftEnd || !rightEnd) return { leftFlip: false, rightFlip: false, canLeft: false, canRight: false };
    const canLeftNormal = tile.rightFamilyId === leftEnd.familyId;
    const canLeftFlipped = tile.leftFamilyId === leftEnd.familyId;
    const canRightNormal = tile.leftFamilyId === rightEnd.familyId;
    const canRightFlipped = tile.rightFamilyId === rightEnd.familyId;

    return {
      canLeft: canLeftNormal || canLeftFlipped,
      leftFlip: !canLeftNormal && canLeftFlipped,
      canRight: canRightNormal || canRightFlipped,
      rightFlip: !canRightNormal && canRightFlipped
    };
  };

  const applyTilePlacement = (tile: DominoTile, side: 'left' | 'right', flipped: boolean) => {
    onMarkGamePlayed?.();
    const placed: PlacedDominoTile = { ...tile, flipped };
    const nextChain = side === 'left' ? [placed, ...chain] : [...chain, placed];
    const nextTray = tray.filter((t) => t.id !== tile.id);

    setChain(nextChain);
    setTray(nextTray);
    setHintTileId(null);
    setPendingBothEndsTile(null);

    const matchedFamilyLabel =
      side === 'left' ? leftEnd?.label || '' : rightEnd?.label || '';
    const matchedEndWord =
      side === 'left' ? leftEnd?.word || '' : rightEnd?.word || '';
    const placedTouchWord =
      side === 'left'
        ? flipped
          ? tile.leftWord
          : tile.rightWord
        : flipped
        ? tile.rightWord
        : tile.leftWord;

    setScores((prev) => ({
      ...prev,
      [activeTeam]: prev[activeTeam] + 1
    }));

    if (nextTray.length === 0) {
      playDominoChime('win');
      confetti({ particleCount: 70, spread: 75, origin: { y: 0.65 } });
      setFeedback({
        type: 'ok',
        message: `Parabéns! Toda a cadeia de ${deck.length} peças foi fechada com rimas perfeitas!`
      });
    } else {
      playDominoChime('match');
      setFeedback({
        type: 'ok',
        message: `Rima confirmada (${matchedFamilyLabel}): ${formatTokenCase(placedTouchWord, 'mixed')} rima com ${formatTokenCase(matchedEndWord, 'mixed')}!`
      });
      if (teamMode === 'duplas') {
        setActiveTeam((prev) => (prev === 1 ? 2 : 1));
      }
    }
  };

  const handleClickTrayTile = (tile: DominoTile) => {
    const check = getValidPlacements(tile);

    if (!check.canLeft && !check.canRight) {
      playDominoChime('error');
      setFeedback({
        type: 'err',
        message: `A peça "${tile.leftWord} | ${tile.rightWord}" não rima com as pontas atuais (${leftEnd?.label} ou ${rightEnd?.label}).`
      });
      return;
    }

    if (check.canLeft && check.canRight) {
      setPendingBothEndsTile(tile);
      setFeedback({
        type: 'info',
        message: 'Esta peça encaixa nas duas pontas! Escolha abaixo em qual lado deseja encaixar.'
      });
      return;
    }

    if (check.canLeft) {
      applyTilePlacement(tile, 'left', check.leftFlip);
    } else {
      applyTilePlacement(tile, 'right', check.rightFlip);
    }
  };

  const handleShowHint = () => {
    const valid = tray.find((t) => {
      const p = getValidPlacements(t);
      return p.canLeft || p.canRight;
    });
    if (valid) {
      setHintTileId(valid.id);
      setFeedback({
        type: 'info',
        message: `Dica: Observe a peça destacada (${valid.leftWord} | ${valid.rightWord}) e compare o som final com as pontas.`
      });
    }
  };

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('domino-printable-sheet', 'portrait');
  };

  const handleExportPDF = async () => {
    onMarkSheetPrinted?.();
    setIsExporting(true);
    try {
      await exportToPDF('domino-printable-sheet', `domino-das-rimas-${difficulty}`, 'portrait');
    } finally {
      setIsExporting(false);
    }
  };

  const isCompleted = tray.length === 0 && chain.length > 0;
  const printableDeck = useMemo(() => shuffle(deck), [deck]);

  return (
    <div className="space-y-6">
      {/* CABEÇALHO DO JOGO */}
      <div className="bg-emerald-50/80 border border-emerald-200 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-200 text-emerald-950 text-[11px] font-black uppercase tracking-wider">
            Consciência Fonológica &amp; Rimas em Cadeia
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Dominó das Rimas (Encaixe Sonoro)
          </h2>
          <p className="text-xs text-slate-700 font-medium max-w-2xl mt-0.5 leading-relaxed">
            Conecte as peças pelas palavras que rimam nas pontas da mesa. Projete na lousa para disputa coletiva ou imprima a cartela recortável / trilha escrita em A4.
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2">
          <GamePrintFontSelector
            value={activePrintFontCase}
            onChange={handlePrintFontCaseChange}
          />
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-700" />
              <span>Imprimir Folha A4</span>
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              disabled={isExporting}
              className={`px-3.5 py-2 font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer ${
                isExporting
                  ? 'bg-emerald-400 text-white cursor-wait'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isExporting ? (
                <RotateCcw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{isExporting ? 'Gerando PDF...' : 'Exportar PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* PARÂMETROS DO PROFESSOR */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm font-black text-slate-900">Configurações da Partida e da Folha</h3>
          </div>

          <button
            type="button"
            onClick={() => startNewGame()}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Nova Partida / Sortear Peças</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Nível das Rimas:</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DominoDifficulty)}
              className="w-full px-3 py-2 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-950 focus:outline-none focus:border-emerald-600"
            >
              <option value="facil">Fácil (Rimas simples: -ATO, -OLA, -ÃO)</option>
              <option value="medio">Médio (Dígrafos e variadas: -EIRO, -AGEM)</option>
              <option value="avancado">Avançado (Complexas: -AÇÃO, -ELHO, -ÁVEL)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Tema Pedagógico:</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as DominoTheme)}
              className="w-full px-3 py-2 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-950 focus:outline-none focus:border-emerald-600"
            >
              <option value="todos">Todos os Temas (Misto)</option>
              <option value="animais">Animais &amp; Bichinhos</option>
              <option value="escola_casa">Escola, Casa &amp; Objetos</option>
              <option value="natureza_comidas">Natureza &amp; Alimentos</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Qtd. de Peças:</label>
            <select
              value={pieceCount}
              onChange={(e) => setPieceCount(Number(e.target.value))}
              className="w-full px-3 py-2 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-950 focus:outline-none focus:border-emerald-600"
            >
              <option value={6}>6 Peças (Rápido)</option>
              <option value={8}>8 Peças (Padrão)</option>
              <option value={10}>10 Peças (Estendido)</option>
              <option value={12}>12 Peças (Desafio Completo)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Dinâmica na Lousa:</label>
            <select
              value={teamMode}
              onChange={(e) => setTeamMode(e.target.value as 'coletivo' | 'duplas')}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value="duplas">2 Equipes (Alternando turnos)</option>
              <option value="coletivo">Turma Unida (Modo Coletivo)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Modelo da Folha A4:</label>
            <select
              value={printMode}
              onChange={(e) => setPrintMode(e.target.value as DominoPrintMode)}
              className="w-full px-3 py-2 bg-emerald-50/70 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-950 focus:outline-none focus:border-emerald-600"
            >
              <option value="recorte">Peças para Recortar + Escrita</option>
              <option value="trilha_escrita">Trilha de Ligar e Escrever Rimas</option>
            </select>
          </div>
        </div>
      </div>

      <GameTopUxBar
        gameTitle="Dominó das Rimas (Encaixe Sonoro)"
        instructionText={`Conecte as peças juntando palavras com a mesma rima final nas duas pontas da mesa.`}
        textScale={activeTextScale}
        onChangeTextScale={handleTextScaleChange}
        printBw={activePrintBw}
        onTogglePrintBw={() => handleToggleBw(!activePrintBw)}
        onOpenWhiteboard={() => {
          onMarkGamePlayed?.();
          setIsWhiteboardOpen(true);
        }}
        onFinishRound={() => setIsEndSummaryOpen(true)}
      />

      {/* ÁREA PRINCIPAL: MESA INTERATIVA + FOLHA A4 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* MESA INTERATIVA NA LOUSA */}
        <div className="xl:col-span-6 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            {/* HUD / Placar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-700" />
                <span className="text-sm font-black text-slate-900">Mesa Interativa na Lousa</span>
              </div>

              <div className="flex items-center gap-2 tabular-nums">
                {teamMode === 'duplas' ? (
                  <>
                    <div
                      className={`px-3 py-1 rounded-xl text-xs font-black border transition ${
                        activeTeam === 1
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-2xs'
                          : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      }`}
                    >
                      Equipe A: {scores[1]} pts
                    </div>
                    <div
                      className={`px-3 py-1 rounded-xl text-xs font-black border transition ${
                        activeTeam === 2
                          ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-2xs'
                          : 'bg-amber-50 text-amber-900 border-amber-200'
                      }`}
                    >
                      Equipe B: {scores[2]} pts
                    </div>
                  </>
                ) : (
                  <div className="px-3 py-1 rounded-xl text-xs font-black bg-emerald-100 text-emerald-950 border border-emerald-300">
                    Acertos da Turma: {scores[1]} / {deck.length - 1}
                  </div>
                )}
              </div>
            </div>

            {/* CADEIA DE PEÇAS NA MESA */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-emerald-950">
                  <span>Ponta Esquerda:</span>
                  <span className="px-2 py-0.5 bg-white border border-emerald-300 rounded-lg font-black">
                    {leftEnd ? `${leftEnd.word} (${leftEnd.label})` : '—'}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-bold text-emerald-950">
                  <span>Ponta Direita:</span>
                  <span className="px-2 py-0.5 bg-white border border-emerald-300 rounded-lg font-black">
                    {rightEnd ? `${rightEnd.word} (${rightEnd.label})` : '—'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 py-2">
                {chain.map((tile, idx) => {
                  const displayLeft = tile.flipped ? tile.rightWord : tile.leftWord;
                  const displayRight = tile.flipped ? tile.leftWord : tile.rightWord;
                  const leftFam = tile.flipped ? tile.rightFamilyLabel : tile.leftFamilyLabel;
                  const rightFam = tile.flipped ? tile.leftFamilyLabel : tile.rightFamilyLabel;

                  return (
                    <div
                      key={tile.id}
                      className="inline-flex items-stretch bg-white border-2 border-emerald-700 rounded-xl overflow-hidden shadow-xs"
                    >
                      <div className="px-2.5 py-2 text-center border-r-2 border-emerald-700 min-w-[74px]">
                        <span className="block text-[11px] font-black text-slate-900 leading-tight">
                          {displayLeft}
                        </span>
                        <span className="block text-[9px] font-bold text-emerald-700 mt-0.5">
                          {leftFam}
                        </span>
                      </div>
                      <div className="px-2.5 py-2 text-center min-w-[74px] bg-emerald-50/40">
                        <span className="block text-[11px] font-black text-slate-900 leading-tight">
                          {displayRight}
                        </span>
                        <span className="block text-[9px] font-bold text-emerald-700 mt-0.5">
                          {rightFam}
                        </span>
                      </div>
                      {idx < chain.length - 1 && (
                        <span className="sr-only">conectado</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Escolha de lado se a peça encaixar nas duas pontas */}
              {pendingBothEndsTile && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-950">
                    Encaixar <strong>{pendingBothEndsTile.leftWord} | {pendingBothEndsTile.rightWord}</strong> em qual ponta?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const p = getValidPlacements(pendingBothEndsTile);
                        applyTilePlacement(pendingBothEndsTile, 'left', p.leftFlip);
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl cursor-pointer"
                    >
                      Na Esquerda ({leftEnd?.word})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const p = getValidPlacements(pendingBothEndsTile);
                        applyTilePlacement(pendingBothEndsTile, 'right', p.rightFlip);
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl cursor-pointer"
                    >
                      Na Direita ({rightEnd?.word})
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* FEEDBACK DA JOGADA */}
            {feedback && (
              <div
                className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-950'
                    : feedback.type === 'err'
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            {/* BANDEJA DE PEÇAS DISPONÍVEIS */}
            {!isCompleted ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800">
                    Peças Disponíveis ({tray.length} restantes):
                  </span>
                  <button
                    type="button"
                    onClick={handleShowHint}
                    className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pedir Dica</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {tray.map((tile) => {
                    const isHinted = hintTileId === tile.id;
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => handleClickTrayTile(tile)}
                        className={`flex items-stretch bg-white border-2 rounded-xl overflow-hidden transition cursor-pointer hover:-translate-y-0.5 hover:shadow-md text-left ${
                          isHinted
                            ? 'border-amber-500 ring-2 ring-amber-300 bg-amber-50/40'
                            : 'border-slate-300 hover:border-emerald-600'
                        }`}
                      >
                        <div className="flex-1 px-2 py-2.5 text-center border-r border-slate-300">
                          <span className="block text-xs font-black text-slate-900 leading-tight">
                            {tile.leftWord}
                          </span>
                        </div>
                        <div className="flex-1 px-2 py-2.5 text-center bg-slate-50/60">
                          <span className="block text-xs font-black text-slate-900 leading-tight">
                            {tile.rightWord}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-emerald-100/80 border border-emerald-300 rounded-2xl p-5 text-center space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white mx-auto flex items-center justify-center">
                  <Trophy className="w-6 h-6" />
                </div>
                <h4 className="text-base font-black text-emerald-950">
                  Cadeia de Dominó Concluída!
                </h4>
                {teamMode === 'duplas' && (
                  <p className="text-xs font-bold text-emerald-900 tabular-nums">
                    Placar Final: Equipe A ({scores[1]} pts) × Equipe B ({scores[2]} pts)
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => startNewGame()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Jogar Novamente</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* PRÉ-VISUALIZAÇÃO DA FOLHA A4 PARA IMPRESSÃO */}
        <div className="xl:col-span-6 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5">
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Folha A4 Pronta para Impressão ({printMode === 'recorte' ? 'Peças + Pauta' : 'Trilha de Escrita'})
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Otimizada para recorte ou escrita direta do aluno em papel A4
              </p>
            </div>
            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
              {deck.length} Peças
            </span>
          </div>

          <div className="border border-slate-200 rounded-2xl p-3.5 bg-slate-50 max-h-[700px] overflow-y-auto">
            <div
              id="domino-printable-sheet"
              data-printable="true"
              data-print-font-case={activePrintFontCase}
              data-print-bw={activePrintBw ? 'true' : 'false'}
              className={`bg-white font-reading p-4 sm:p-5 rounded-2xl shadow-xs space-y-3.5 border border-slate-200 max-w-2xl mx-auto ${
                isUppercase ? 'uppercase' : 'normal-case'
              } ${activePrintBw ? 'print-bw-economic' : ''}`}
            >
              {schoolBranding?.name && (
                <SchoolPrintHeader
                  school={schoolBranding}
                  documentTitle="DOMINÓ DAS RIMAS"
                  rightMetaTop={`Nível: ${difficulty === 'facil' ? 'Fácil' : difficulty === 'medio' ? 'Médio' : 'Avançado'}`}
                  rightMetaBottom={`${deck.length} peças`}
                />
              )}
              {/* Cabeçalho A4 */}
              <div className="border-b-2 border-emerald-700 pb-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h1 className={`text-base font-black text-slate-900 tracking-tight ${isUppercase ? 'uppercase' : ''}`}>
                      Escreva+ • Dominó das Rimas
                    </h1>
                    <p className="text-[10px] font-bold text-emerald-800">
                      {printMode === 'recorte'
                        ? 'Recorte as peças no pontilhado, monte a sequência de rimas e registre os pares abaixo.'
                        : 'Observe cada peça do dominó, escreva uma palavra que rime para completar o encaixe e crie frases.'}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-950 font-black text-[10px] rounded-lg shrink-0">
                    Nível: {difficulty === 'facil' ? 'Fácil' : difficulty === 'medio' ? 'Médio' : 'Avançado'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] font-bold text-slate-700">
                  <div className="border-b border-slate-400 pb-0.5">Aluno(a):</div>
                  <div className="border-b border-slate-400 pb-0.5">Turma:</div>
                  <div className="border-b border-slate-400 pb-0.5">Data:</div>
                </div>
              </div>

              {printMode === 'recorte' ? (
                <>
                  {/* Grid de peças recortáveis */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {printableDeck.map((tile, idx) => (
                      <div
                        key={tile.id}
                        className="border-2 border-dashed border-slate-400 rounded-xl p-1.5 bg-white"
                      >
                        <div className="flex items-stretch border-2 border-slate-900 rounded-lg overflow-hidden">
                          <div className="flex-1 py-2.5 px-2 text-center border-r-2 border-slate-900 font-black text-xs text-slate-900">
                            {formatTokenCase(tile.leftWord, activePrintFontCase)}
                          </div>
                          <div className="flex-1 py-2.5 px-2 text-center font-black text-xs text-slate-900 bg-slate-50">
                            {formatTokenCase(tile.rightWord, activePrintFontCase)}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[8px] text-slate-400 font-semibold pt-0.5 px-1">
                          <span className="flex items-center gap-0.5">
                            <Scissors className="w-2.5 h-2.5" />
                            <span>Recortar</span>
                          </span>
                          <span>Peça {idx + 1}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Espaço de registro escrito */}
                  <div className="border border-emerald-300 bg-emerald-50/30 rounded-xl p-3 space-y-2">
                    <p className={`text-[10px] font-black text-emerald-950 ${isUppercase ? 'uppercase' : ''}`}>
                      Registre 4 pares de rimas que você conectou no jogo e invente uma palavra nova para cada par:
                    </p>
                    <div className="space-y-2.5">
                      {[1, 2, 3, 4].map((row) => (
                        <div key={row} className="grid grid-cols-12 gap-2 items-end text-[10px] font-bold text-slate-700">
                          <span className="col-span-1 text-slate-500">{row}.</span>
                          <div className="col-span-3 border-b border-slate-400 pb-0.5">&nbsp;</div>
                          <span className="col-span-1 text-center text-emerald-700">
                            <ArrowRightLeft className="w-3 h-3 inline" />
                          </span>
                          <div className="col-span-3 border-b border-slate-400 pb-0.5">&nbsp;</div>
                          <span className="col-span-1 text-center text-slate-500">+</span>
                          <div className="col-span-3 border-b border-dashed border-emerald-500 pb-0.5 text-[8px] text-slate-400">
                            nova rima
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Modo Trilha de Ligar e Escrever Rimas */}
                  <div className="space-y-2.5">
                    {deck.slice(0, Math.min(8, deck.length)).map((tile, idx) => (
                      <div
                        key={tile.id}
                        className="border border-slate-300 rounded-xl p-2.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-emerald-700 text-white font-black text-[10px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="inline-flex items-stretch border-2 border-slate-900 rounded-lg overflow-hidden">
                            <span className="px-3 py-1.5 text-xs font-black text-slate-900 border-r-2 border-slate-900 bg-emerald-50/40">
                              {formatTokenCase(tile.leftWord, activePrintFontCase)}
                            </span>
                            <span className="px-3 py-1.5 text-xs font-bold text-slate-400 min-w-[96px] text-center">
                              ______________
                            </span>
                          </div>
                        </div>

                        <div className="flex-1 border-b border-dashed border-slate-400 pb-1 text-[9px] font-semibold text-slate-500">
                          Escreva uma palavra que rime com {formatTokenCase(tile.leftWord, activePrintFontCase)} e forme uma frase:
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pauta extra para frases */}
                  <div className="border-t border-slate-200 pt-2.5 space-y-2">
                    <span className={`text-[10px] font-black text-slate-800 block ${isUppercase ? 'uppercase' : ''}`}>
                      Escolha 2 pares de rimas acima e crie frases criativas:
                    </span>
                    <div className="space-y-3 pt-1">
                      <div className="border-b border-slate-400 h-4"></div>
                      <div className="border-b border-slate-400 h-4"></div>
                      <div className="border-b border-slate-400 h-4"></div>
                    </div>
                  </div>
                </>
              )}

              {/* Rodapé A4 */}
              <div className="text-[8px] text-slate-400 font-medium border-t border-slate-100 pt-1.5 flex justify-between">
                <span>Escreva+ • Dominó das Rimas</span>
                <span>www.escrevamais.com.br</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GameWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        gameTitle="Dominó das Rimas (Encaixe Sonoro)"
        mainDisplay={
          leftEnd && rightEnd
            ? `${leftEnd.word}  ↔  ${rightEnd.word}`
            : 'INICIAR DOMINÓ'
        }
        subDisplay={
          feedback?.message ||
          `Pontas abertas: "${leftEnd?.word || ''}" (${leftEnd?.label || ''}) e "${rightEnd?.word || ''}" (${rightEnd?.label || ''})`
        }
        badgeText={`Mesa: ${chain.length}/${deck.length} peças · Restam ${tray.length}`}
        extraItems={tray.slice(0, 8).map((t) => `${t.leftWord} | ${t.rightWord}`)}
        fontCase={activePrintFontCase}
        nextLabel={tray.length > 0 ? 'Mostrar Dica' : 'Nova Partida'}
        onNext={() => {
          if (tray.length > 0) {
            handleShowHint();
          } else {
            startNewGame();
          }
        }}
        onPrev={() => startNewGame()}
        canPrev={chain.length > 1}
        onFinish={() => {
          setIsWhiteboardOpen(false);
          setIsEndSummaryOpen(true);
        }}
      />

      <GameEndSummaryModal
        isOpen={isEndSummaryOpen}
        onClose={() => setIsEndSummaryOpen(false)}
        gameId="rhyme_domino"
        gameTitle="Dominó das Rimas (Encaixe Sonoro)"
        starsEarned={isCompleted ? 3 : chain.length >= 4 ? 2 : 1}
        skillWorked="Consciência fonológica, identificação de rimas e comparação de terminações sonoras (EF01LP07 / EF12LP19)."
        homeSheetTitle="Consciência de Rimas e Sons Finais (Ficha Impressa)"
        onRepeat={() => {
          startNewGame();
          setIsWhiteboardOpen(true);
        }}
        onGoToSheet={() => onGoToSheet?.()}
        onSaveFeedback={onSaveFeedback}
      />
    </div>
  );
};

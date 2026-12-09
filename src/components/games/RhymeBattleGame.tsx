import React, { useState, useEffect, useMemo } from 'react';
import {
  Printer,
  Download,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  XCircle,
  Trophy,
  Clock,
  Sliders,
  Users,
  Sparkles,
  Award,
  Plus,
  Play,
  Pause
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

type BattleDifficulty = 'facil' | 'medio' | 'avancado';

interface RhymeChallenge {
  id: string;
  difficulty: BattleDifficulty;
  theme: string;
  stanzaLines: [string, string, string, string]; // 4ª linha contém '______'
  anchorWord: string;
  rhymeEnding: string;
  correctWord: string;
  distractors: [string, string, string];
  bonusExamples: string[];
}

const BATTLE_CHALLENGES: RhymeChallenge[] = [
  // FÁCIL
  {
    id: 'bat-f1',
    difficulty: 'facil',
    theme: 'Animais do Quintal',
    stanzaLines: [
      'Lá no fundo do quintal',
      'Mora um gato muito esperto',
      'Que brinca no meu sapato',
      'E dorme sempre bem ______!'
    ],
    anchorWord: 'esperto',
    rhymeEnding: '-ERTO',
    correctWord: 'PERTO',
    distractors: ['LONGE', 'FELIZ', 'BONITO'],
    bonusExamples: ['CERTO', 'ABERTO', 'COBERTO']
  },
  {
    id: 'bat-f2',
    difficulty: 'facil',
    theme: 'Brincadeiras',
    stanzaLines: [
      'A turma foi pro campinho',
      'Jogar uma bela bola',
      'Mas quando o sinal tocou',
      'Voltamos correndo pra ______!'
    ],
    anchorWord: 'bola',
    rhymeEnding: '-OLA',
    correctWord: 'ESCOLA',
    distractors: ['CASA', 'QUADRA', 'RUA'],
    bonusExamples: ['COLA', 'SACOLA', 'MOLA']
  },
  {
    id: 'bat-f3',
    difficulty: 'facil',
    theme: 'Céu e Noite',
    stanzaLines: [
      'Olhei para o céu escuro',
      'Vi brilhar uma janela',
      'Lá fora no céu bem alto',
      'Brilhava uma linda ______!'
    ],
    anchorWord: 'janela',
    rhymeEnding: '-ELA',
    correctWord: 'ESTRELA',
    distractors: ['NUVEM', 'LUA', 'NOITE'],
    bonusExamples: ['VELA', 'AMARELA', 'BELA']
  },
  {
    id: 'bat-f4',
    difficulty: 'facil',
    theme: 'Festa e Lanche',
    stanzaLines: [
      'Subiu alto pelo vento',
      'Um colorido balão',
      'Enquanto o menino ria',
      'Com um doce na sua ______!'
    ],
    anchorWord: 'balão',
    rhymeEnding: '-ÃO',
    correctWord: 'MÃO',
    distractors: ['BOCA', 'MESA', 'CESTA'],
    bonusExamples: ['PÃO', 'CHÃO', 'CORAÇÃO']
  },
  {
    id: 'bat-f5',
    difficulty: 'facil',
    theme: 'Bichos Divertidos',
    stanzaLines: [
      'O pato nadou no lago',
      'Com o seu bico amarelo',
      'E saiu batendo asas',
      'Para ver seu amigo ______!'
    ],
    anchorWord: 'amarelo',
    rhymeEnding: '-ELO',
    correctWord: 'CAMELO',
    distractors: ['PEIXE', 'SAPO', 'COELHO'],
    bonusExamples: ['BELO', 'CASTELO', 'MARTELO']
  },
  {
    id: 'bat-f6',
    difficulty: 'facil',
    theme: 'Natureza',
    stanzaLines: [
      'Na copa da mangueira',
      'Existe um pequeno ninho',
      'Onde canta bem contente',
      'Um alegre ______!'
    ],
    anchorWord: 'ninho',
    rhymeEnding: '-INHO',
    correctWord: 'PASSARINHO',
    distractors: ['PAPAGAIO', 'GALO', 'CORUJA'],
    bonusExamples: ['CARINHO', 'CAMINHO', 'SOZINHO']
  },

  // MÉDIO
  {
    id: 'bat-m1',
    difficulty: 'medio',
    theme: 'Padaria da Esquina',
    stanzaLines: [
      'Bem cedinho na cozinha',
      'Trabalha o bom padeiro',
      'Fazendo pão quentinho',
      'E um doce ______!'
    ],
    anchorWord: 'padeiro',
    rhymeEnding: '-EIRO',
    correctWord: 'BRIGADEIRO',
    distractors: ['SORVETE', 'CHOCOLATE', 'BOLO'],
    bonusExamples: ['MORANGO', 'CHEIROSO', 'CARTEIRO']
  },
  {
    id: 'bat-m2',
    difficulty: 'medio',
    theme: 'Jardim Encantado',
    stanzaLines: [
      'Plantei num vaso de barro',
      'Uma pequena semente',
      'Quando o broto apareceu',
      'Eu fiquei muito ______!'
    ],
    anchorWord: 'semente',
    rhymeEnding: '-ENTE',
    correctWord: 'CONTENTE',
    distractors: ['ALEGRE', 'SURPRESO', 'FELIZ'],
    bonusExamples: ['GENTE', 'PRESENTE', 'QUENTE']
  },
  {
    id: 'bat-m3',
    difficulty: 'medio',
    theme: 'Aventura na Estrada',
    stanzaLines: [
      'Arrumamos as mochilas',
      'Para fazer uma viagem',
      'Pela janela do ônibus',
      'Vimos a bela ______!'
    ],
    anchorWord: 'viagem',
    rhymeEnding: '-AGEM',
    correctWord: 'PAISAGEM',
    distractors: ['MONTANHA', 'CIDADE', 'ESTRADA'],
    bonusExamples: ['CORAGEM', 'FOLHAGEM', 'IMAGEM']
  },
  {
    id: 'bat-m4',
    difficulty: 'medio',
    theme: 'Sala de Aula',
    stanzaLines: [
      'Abri meu estojo novo',
      'Peguei a minha caneta',
      'Para desenhar no caderno',
      'Uma linda ______!'
    ],
    anchorWord: 'caneta',
    rhymeEnding: '-ETA',
    correctWord: 'BORBOLETA',
    distractors: ['ÁRVORE', 'CADERNO', 'FLOR'],
    bonusExamples: ['BICICLETA', 'PLANETA', 'MALETA']
  },
  {
    id: 'bat-m5',
    difficulty: 'medio',
    theme: 'Pomar & Sítio',
    stanzaLines: [
      'Na horta lá da escola',
      'Cresceu verde o capim',
      'E as abelhas voavam',
      'Por todo o nosso ______!'
    ],
    anchorWord: 'capim',
    rhymeEnding: '-IM',
    correctWord: 'JARDIM',
    distractors: ['POMAR', 'CAMPINHO', 'TERRENO'],
    bonusExamples: ['ALECRIM', 'PUDIM', 'CETIM']
  },
  {
    id: 'bat-m6',
    difficulty: 'medio',
    theme: 'Música na Escola',
    stanzaLines: [
      'No recreio animado',
      'Alguém bateu no tambor',
      'E toda a turma cantou',
      'Com alegria e ______!'
    ],
    anchorWord: 'tambor',
    rhymeEnding: '-OR',
    correctWord: 'AMOR',
    distractors: ['RITMO', 'SORRISO', 'PALMA'],
    bonusExamples: ['FLOR', 'CALOR', 'PROFESSOR']
  },

  // AVANÇADO
  {
    id: 'bat-a1',
    difficulty: 'avancado',
    theme: 'Cidadania & Afeto',
    stanzaLines: [
      'Escrevi numa folha branca',
      'Uma singela canção',
      'Que saiu direto e pura',
      'De dentro do ______!'
    ],
    anchorWord: 'canção',
    rhymeEnding: '-ÇÃO',
    correctWord: 'CORAÇÃO',
    distractors: ['PEITO', 'CANTARAM', 'CADERNO'],
    bonusExamples: ['EMOÇÃO', 'LIÇÃO', 'CRIAÇÃO']
  },
  {
    id: 'bat-a2',
    difficulty: 'avancado',
    theme: 'Meio Ambiente',
    stanzaLines: [
      'Cuidar das águas e matas',
      'Mostra muita gentileza',
      'Pois preservar todo dia',
      'Salva a nossa ______!'
    ],
    anchorWord: 'gentileza',
    rhymeEnding: '-EZA',
    correctWord: 'NATUREZA',
    distractors: ['FLORESTA', 'PLANETA', 'GENTIL'],
    bonusExamples: ['BELEZA', 'CERTEZA', 'RIQUEZA']
  },
  {
    id: 'bat-a3',
    difficulty: 'avancado',
    theme: 'Amizade na Escola',
    stanzaLines: [
      'Na roda da nossa turma',
      'Conversamos com verdade',
      'Cultivando todo dia',
      'O valor da ______!'
    ],
    anchorWord: 'verdade',
    rhymeEnding: '-DADE',
    correctWord: 'AMIZADE',
    distractors: ['ALEGRIA', 'RESPEITO', 'UNIÃO'],
    bonusExamples: ['FELICIDADE', 'CIDADE', 'LIBERDADE']
  },
  {
    id: 'bat-a4',
    difficulty: 'avancado',
    theme: 'Leitura e Arte',
    stanzaLines: [
      'Quando abro um bom livro',
      'Vejo versos de poesia',
      'Que enchem minha tarde',
      'De encanto e ______!'
    ],
    anchorWord: 'poesia',
    rhymeEnding: '-IA',
    correctWord: 'ALEGRIA',
    distractors: ['EMOÇÃO', 'LEITURA', 'ENCANTAR'],
    bonusExamples: ['MELODIA', 'FANTASIA', 'HARMONIA']
  },
  {
    id: 'bat-a5',
    difficulty: 'avancado',
    theme: 'Futuro e Sonhos',
    stanzaLines: [
      'Com lápis e muita fé',
      'Desenha cada criança',
      'Um mundo muito mais justo',
      'Cheio de paz e ______!'
    ],
    anchorWord: 'criança',
    rhymeEnding: '-ANÇA',
    correctWord: 'ESPERANÇA',
    distractors: ['PACIÊNCIA', 'ALEGRIA', 'SONHAR'],
    bonusExamples: ['CONFIANÇA', 'LEMBRANÇA', 'MUDANÇA']
  },
  {
    id: 'bat-a6',
    difficulty: 'avancado',
    theme: 'Descobertas',
    stanzaLines: [
      'Para aprender coisas novas',
      'É preciso ter paciência',
      'Pois cada dúvida abre',
      'Um caminho na ______!'
    ],
    anchorWord: 'paciência',
    rhymeEnding: '-ÊNCIA',
    correctWord: 'CIÊNCIA',
    distractors: ['SABEDORIA', 'DESCOBERTA', 'ESCOLA'],
    bonusExamples: ['EXPERIÊNCIA', 'INTELIGÊNCIA', 'ESSÊNCIA']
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

function playBattleSound(kind: 'win' | 'wrong' | 'time') {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (kind === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(185, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(135, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
      return;
    }
    osc.type = kind === 'time' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(kind === 'time' ? 440 : 523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(kind === 'time' ? 660 : 880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {}
}

interface RhymeBattleGameProps {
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

export const RhymeBattleGame: React.FC<RhymeBattleGameProps> = ({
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

  // Configurações do Professor
  const [difficulty, setDifficulty] = useState<BattleDifficulty>('facil');
  const [teamCount, setTeamCount] = useState<number>(2);
  const [teamNames, setTeamNames] = useState<string[]>([
    'Equipe Esmeralda',
    'Equipe Sol',
    'Equipe Safira',
    'Equipe Coral'
  ]);
  const [roundsInSheet, setRoundsInSheet] = useState<number>(4);
  const [showWordBankOnPrint, setShowWordBankOnPrint] = useState<boolean>(true);
  const [poetLinesCount, setPoetLinesCount] = useState<number>(4);
  const [timerSetting, setTimerSetting] = useState<number>(45); // 0 = sem cronômetro

  // Estado da Batalha na Lousa
  const [seed, setSeed] = useState<number>(0);
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [activeTeamIdx, setActiveTeamIdx] = useState<number>(0);
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [roundSolved, setRoundSolved] = useState<boolean>(false);
  const [bonusWordInput, setBonusWordInput] = useState<string>('');
  const [bonusWordsLog, setBonusWordsLog] = useState<string[]>([]);
  const [battleFinished, setBattleFinished] = useState<boolean>(false);

  // Cronômetro
  const [timeLeft, setTimeLeft] = useState<number>(45);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const activeChallenges = useMemo(() => {
    const pool = BATTLE_CHALLENGES.filter((c) => c.difficulty === difficulty);
    return shuffle(pool).slice(0, Math.min(roundsInSheet, pool.length));
  }, [difficulty, roundsInSheet, seed]);

  const currentChallenge = activeChallenges[roundIdx] || activeChallenges[0];

  const shuffledOptions = useMemo(() => {
    if (!currentChallenge) return [];
    return shuffle([currentChallenge.correctWord, ...currentChallenge.distractors]);
  }, [currentChallenge]);

  // Cronômetro regressivo
  useEffect(() => {
    if (!isTimerRunning || timerSetting === 0) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          playBattleSound('time');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isTimerRunning, timerSetting]);

  const resetBattle = () => {
    setSeed((s) => s + 1);
    setRoundIdx(0);
    setActiveTeamIdx(0);
    setScores([0, 0, 0, 0]);
    setSelectedOption(null);
    setRoundSolved(false);
    setBonusWordInput('');
    setBonusWordsLog([]);
    setBattleFinished(false);
    setTimeLeft(timerSetting);
    setIsTimerRunning(false);
  };

  useEffect(() => {
    resetBattle();
  }, [difficulty, roundsInSheet]);

  const handleSelectOption = (word: string) => {
    if (!currentChallenge || roundSolved || battleFinished) return;
    onMarkGamePlayed?.();
    setSelectedOption(word);

    if (word === currentChallenge.correctWord) {
      playBattleSound('win');
      setRoundSolved(true);
      setIsTimerRunning(false);
      setScores((prev) => {
        const next = [...prev];
        next[activeTeamIdx] += 2;
        return next;
      });
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
    } else {
      playBattleSound('wrong');
      if (teamCount > 1) {
        setActiveTeamIdx((prev) => (prev + 1) % teamCount);
      }
    }
  };

  const handleAwardBonusPoint = () => {
    const clean = bonusWordInput.trim();
    if (!clean) return;
    setBonusWordsLog((prev) => [...prev, clean.toUpperCase()]);
    setBonusWordInput('');
    setScores((prev) => {
      const next = [...prev];
      next[activeTeamIdx] += 1;
      return next;
    });
    playBattleSound('win');
  };

  const handleNextRound = () => {
    if (roundIdx + 1 >= activeChallenges.length) {
      setBattleFinished(true);
      setIsTimerRunning(false);
      confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
      return;
    }
    setRoundIdx((prev) => prev + 1);
    setSelectedOption(null);
    setRoundSolved(false);
    setBonusWordInput('');
    setBonusWordsLog([]);
    setActiveTeamIdx((prev) => (prev + 1) % teamCount);
    setTimeLeft(timerSetting);
    setIsTimerRunning(false);
  };

  const printableWordBank = useMemo(() => {
    const allWords = activeChallenges.flatMap((c) => [c.correctWord, c.distractors[0]]);
    return shuffle(Array.from(new Set(allWords)));
  }, [activeChallenges]);

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('rhyme-battle-printable-sheet', 'portrait');
  };

  const handleExportPDF = async () => {
    onMarkSheetPrinted?.();
    setIsExporting(true);
    try {
      await exportToPDF('rhyme-battle-printable-sheet', `batalha-de-rimas-${difficulty}`, 'portrait');
    } finally {
      setIsExporting(false);
    }
  };

  const activeTeamScores = scores.slice(0, teamCount);
  const topScore = Math.max(...activeTeamScores);
  const winners = teamNames
    .slice(0, teamCount)
    .filter((_, idx) => scores[idx] === topScore && topScore > 0);

  return (
    <div className="space-y-6">
      {/* CABEÇALHO */}
      <div className="bg-emerald-50/80 border border-emerald-200 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-200 text-emerald-950 text-[11px] font-black uppercase tracking-wider">
            Versificação, Ritmo Poético &amp; Rima Contextual
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Batalha de Rimas (Duelo de Quadrinhas)
          </h2>
          <p className="text-xs text-slate-700 font-medium max-w-2xl mt-0.5 leading-relaxed">
            As equipes disputam para completar estrofes mantendo o sentido e a rima final, ganham pontos bônus criando novas rimas e praticam na folha A4 criando sua própria quadrinha.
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

      {/* PAINEL DE CONFIGURAÇÃO DO PROFESSOR */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm font-black text-slate-900">Configuração do Duelo e da Folha</h3>
          </div>

          <button
            type="button"
            onClick={resetBattle}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Nova Batalha / Sortear Quadrinhas</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Nível de Dificuldade:</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as BattleDifficulty)}
              className="w-full px-3 py-2 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-950 focus:outline-none focus:border-emerald-600"
            >
              <option value="facil">Fácil (Quadrinhas diretas)</option>
              <option value="medio">Médio (Pegadinhas semânticas)</option>
              <option value="avancado">Avançado (Rimas ricas e complexas)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Equipes na Disputa:</label>
            <select
              value={teamCount}
              onChange={(e) => {
                setTeamCount(Number(e.target.value));
                setActiveTeamIdx(0);
              }}
              className="w-full px-3 py-2 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-950 focus:outline-none focus:border-emerald-600"
            >
              <option value={2}>2 Equipes</option>
              <option value={3}>3 Equipes</option>
              <option value={4}>4 Equipes</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Qtd. de Quadrinhas:</label>
            <select
              value={roundsInSheet}
              onChange={(e) => setRoundsInSheet(Number(e.target.value))}
              className="w-full px-3 py-2 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-950 focus:outline-none focus:border-emerald-600"
            >
              <option value={2}>2 Quadrinhas</option>
              <option value={3}>3 Quadrinhas</option>
              <option value={4}>4 Quadrinhas (Padrão)</option>
              <option value={5}>5 Quadrinhas</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Cronômetro por Turno:</label>
            <select
              value={timerSetting}
              onChange={(e) => {
                const sec = Number(e.target.value);
                setTimerSetting(sec);
                setTimeLeft(sec);
                setIsTimerRunning(false);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value={0}>Sem cronômetro</option>
              <option value={30}>30 segundos</option>
              <option value={45}>45 segundos</option>
              <option value={60}>60 segundos</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Linhas de Criação (A4):</label>
            <select
              value={poetLinesCount}
              onChange={(e) => setPoetLinesCount(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value={3}>3 linhas pautadas</option>
              <option value={4}>4 linhas (1 quadrinha)</option>
              <option value={6}>6 linhas (amplo)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {Array.from({ length: teamCount }).map((_, idx) => (
              <input
                key={idx}
                type="text"
                value={teamNames[idx]}
                onChange={(e) => {
                  const next = [...teamNames];
                  next[idx] = e.target.value;
                  setTeamNames(next);
                }}
                aria-label={`Nome da equipe ${idx + 1}`}
                className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-36 focus:outline-none focus:border-emerald-500"
              />
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showWordBankOnPrint}
              onChange={(e) => setShowWordBankOnPrint(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
            <span>Incluir Banco de Apoio de Rimas na folha A4</span>
          </label>
        </div>
      </div>

      <GameTopUxBar
        gameTitle="Batalha de Rimas (Duelo de Quadrinhas)"
        instructionText={`Complete a quadrinha com a palavra que rima com ${currentChallenge?.anchorWord || 'a estrofe'} e mantenha o sentido do poema.`}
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

      {/* ÁREA PRINCIPAL: DUELO NA LOUSA + FOLHA A4 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* PALCO DO DUELO NA LOUSA */}
        <div className="xl:col-span-6 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
          {/* Placar e Turno */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-700" />
              <span className="text-sm font-black text-slate-900">
                Rodada {roundIdx + 1} de {activeChallenges.length}
              </span>
            </div>

            {timerSetting > 0 && (
              <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                <span
                  className={`font-mono text-xs font-black tabular-nums ${
                    timeLeft <= 10 && isTimerRunning ? 'text-rose-600' : 'text-emerald-950'
                  }`}
                >
                  {timeLeft}s
                </span>
                <button
                  type="button"
                  onClick={() => setIsTimerRunning((r) => !r)}
                  className="p-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  title={isTimerRunning ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
                >
                  {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
              </div>
            )}
          </div>

          {/* Cards de Placar das Equipes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 tabular-nums">
            {Array.from({ length: teamCount }).map((_, idx) => {
              const isTurn = idx === activeTeamIdx && !battleFinished;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTeamIdx(idx)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    isTurn
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                      : 'bg-emerald-50/70 text-slate-800 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <span className={`block text-[10px] font-bold truncate ${isTurn ? 'text-emerald-100' : 'text-slate-500'}`}>
                    {isTurn ? 'Vez de responder' : 'Equipe'}
                  </span>
                  <span className="block text-xs font-black truncate">{teamNames[idx]}</span>
                  <span className="block text-sm font-black mt-0.5">{scores[idx]} pts</span>
                </button>
              );
            })}
          </div>

          {!battleFinished && currentChallenge ? (
            <div className="space-y-4">
              {/* Quadrinha no Palco */}
              <div className="bg-emerald-50/70 border-2 border-emerald-300 rounded-2xl p-5 text-center space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
                  <span>Tema: {currentChallenge.theme}</span>
                  <span>Som alvo: {currentChallenge.rhymeEnding}</span>
                </div>

                <div className="space-y-1.5 py-2 font-serif">
                  {currentChallenge.stanzaLines.map((line, lIdx) => {
                    const hasBlank = line.includes('______');
                    const filledLine =
                      hasBlank && roundSolved
                        ? line.replace('______', currentChallenge.correctWord)
                        : line;

                    return (
                      <p key={lIdx} className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                        {lIdx === 1 ? (
                          <>
                            {line.slice(0, line.toLowerCase().lastIndexOf(currentChallenge.anchorWord.toLowerCase()))}
                            <span className="underline decoration-2 decoration-emerald-600 text-emerald-900 font-black">
                              {currentChallenge.anchorWord}
                            </span>
                          </>
                        ) : (
                          filledLine
                        )}
                      </p>
                    );
                  })}
                </div>
              </div>

              {/* Opções de Resposta */}
              <div className="grid grid-cols-2 gap-2.5">
                {shuffledOptions.map((option) => {
                  const isChosen = selectedOption === option;
                  const isCorrect = option === currentChallenge.correctWord;
                  let btnStyle =
                    'bg-white hover:bg-emerald-50 text-slate-900 border-slate-300 hover:border-emerald-600';

                  if (roundSolved && isCorrect) {
                    btnStyle = 'bg-emerald-600 text-white border-emerald-700 shadow-sm';
                  } else if (isChosen && !isCorrect) {
                    btnStyle = 'bg-rose-50 text-rose-800 border-rose-300';
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={roundSolved}
                      onClick={() => handleSelectOption(option)}
                      className={`py-3 px-3 rounded-xl border-2 font-black text-sm transition cursor-pointer flex items-center justify-center gap-2 ${btnStyle}`}
                    >
                      {roundSolved && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {isChosen && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback + Rodada Bônus */}
              {selectedOption && !roundSolved && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2 text-xs font-bold text-rose-900">
                  A palavra "{selectedOption}" não fecha a rima ({currentChallenge.rhymeEnding}) com "{currentChallenge.anchorWord}". Passou a vez!
                </div>
              )}

              {roundSolved && (
                <div className="bg-emerald-100/80 border border-emerald-300 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-black text-emerald-950">
                      <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>
                        +2 pontos! "{currentChallenge.correctWord}" rima com "{currentChallenge.anchorWord}" ({currentChallenge.rhymeEnding}).
                      </span>
                    </div>
                  </div>

                  {/* Bônus +1 ponto */}
                  <div className="bg-white/90 border border-emerald-200 rounded-xl p-3 space-y-2">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      <span>Desafio Bônus (+1 pt): Escreva outra palavra que rime com "{currentChallenge.anchorWord}"</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={bonusWordInput}
                        onChange={(e) => setBonusWordInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAwardBonusPoint()}
                        placeholder={`Ex: ${currentChallenge.bonusExamples.join(', ')}...`}
                        className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                      <button
                        type="button"
                        onClick={handleAwardBonusPoint}
                        className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+1 pt</span>
                      </button>
                    </div>
                    {bonusWordsLog.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {bonusWordsLog.map((bw, bIdx) => (
                          <span
                            key={bIdx}
                            className="px-2 py-0.5 bg-emerald-100 text-emerald-950 rounded-lg text-[11px] font-black"
                          >
                            {bw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs cursor-pointer transition"
                  >
                    {roundIdx + 1 >= activeChallenges.length
                      ? 'Encerrar Batalha & Ver Campeão'
                      : 'Avançar para Próxima Quadrinha'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-emerald-100/80 border border-emerald-300 rounded-2xl p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white mx-auto flex items-center justify-center">
                <Trophy className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-black text-emerald-950">Batalha de Rimas Concluída!</h4>
              <p className="text-xs font-bold text-emerald-900">
                {winners.length > 0
                  ? `Destaque da rodada: ${winners.join(' & ')} (${topScore} pts)`
                  : 'Todas as quadrinhas foram finalizadas com a turma!'}
              </p>
              <button
                type="button"
                onClick={resetBattle}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl cursor-pointer inline-flex items-center gap-1.5"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Nova Batalha</span>
              </button>
            </div>
          )}
        </div>

        {/* PRÉ-VISUALIZAÇÃO DA FOLHA A4 */}
        <div className="xl:col-span-6 bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5">
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Folha do Aluno A4 (Completar &amp; Criar Quadrinha)
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Pronta para impressão com estrofes e pauta de criação poética
              </p>
            </div>
            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
              {activeChallenges.length} Desafios
            </span>
          </div>

          <div className="border border-slate-200 rounded-2xl p-3.5 bg-slate-50 max-h-[700px] overflow-y-auto">
            <div
              id="rhyme-battle-printable-sheet"
              data-printable="true"
              data-print-font-case={activePrintFontCase}
              data-print-bw={activePrintBw ? 'true' : 'false'}
              className={`bg-white font-reading p-4 sm:p-5 rounded-2xl shadow-xs space-y-3 border border-slate-200 max-w-2xl mx-auto ${
                isUppercase ? 'uppercase' : 'normal-case'
              } ${activePrintBw ? 'print-bw-economic' : ''}`}
            >
              {schoolBranding?.name && (
                <SchoolPrintHeader
                  school={schoolBranding}
                  documentTitle="BATALHA DE RIMAS"
                  rightMetaTop={`Nível: ${difficulty === 'facil' ? 'Fácil' : difficulty === 'medio' ? 'Médio' : 'Avançado'}`}
                  rightMetaBottom={`${activeChallenges.length} desafios`}
                />
              )}
              {/* Cabeçalho A4 */}
              <div className="border-b-2 border-emerald-700 pb-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h1 className={`text-base font-black text-slate-900 tracking-tight ${isUppercase ? 'uppercase' : ''}`}>
                      Escreva+ • Batalha de Rimas e Quadrinhas
                    </h1>
                    <p className="text-[10px] font-bold text-emerald-800">
                      Complete cada estrofe com uma palavra que rime e mantenha o sentido do poema.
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

              {/* Banco de Palavras Opcional */}
              {showWordBankOnPrint && (
                <div className="bg-emerald-50/70 border border-emerald-300 rounded-xl p-2.5 space-y-1">
                  <span className={`text-[10px] font-black text-emerald-950 block ${isUppercase ? 'uppercase' : ''}`}>
                    Banco de Palavras (Atenção: há rimas certas e pegadinhas!):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {printableWordBank.map((w) => (
                      <span
                        key={w}
                        className="px-2 py-0.5 bg-white border border-emerald-300 rounded-lg text-[10px] font-black text-slate-900"
                      >
                        {formatTokenCase(w, activePrintFontCase)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Lista de Quadrinhas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeChallenges.map((ch, idx) => (
                  <div
                    key={ch.id}
                    className="border border-slate-300 rounded-xl p-2.5 bg-white space-y-1.5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                      <span className="text-[10px] font-black text-emerald-900">
                        {idx + 1}. {ch.theme}
                      </span>
                      <span className="text-[9px] font-bold text-slate-500">
                        Rima: {ch.rhymeEnding}
                      </span>
                    </div>
                    <div className="text-[11px] font-serif text-slate-900 leading-relaxed">
                      {ch.stanzaLines.map((line, lIdx) => (
                        <p key={lIdx}>
                          {line.includes('______')
                            ? line.replace('______', '_______________')
                            : line}
                        </p>
                      ))}
                    </div>
                    <div className="pt-1 border-t border-dashed border-slate-200 text-[9px] text-slate-600 font-bold">
                      Outra rima possível: ______________________
                    </div>
                  </div>
                ))}
              </div>

              {/* Desafio do Poeta: Criação Livre */}
              <div className="border-2 border-dashed border-emerald-300 rounded-xl p-3 bg-emerald-50/20 space-y-1.5">
                <span className={`text-[10px] font-black text-emerald-950 block ${isUppercase ? 'uppercase' : ''}`}>
                  Desafio do Poeta: Agora crie sua própria quadrinha com 2 pares de rimas!
                </span>
                <div className="space-y-2.5 pt-1">
                  {Array.from({ length: poetLinesCount }).map((_, idx) => (
                    <div key={idx} className="border-b border-slate-400 flex items-end pb-0.5 h-4">
                      <span className="text-[8px] text-slate-400 font-mono mr-2">{idx + 1}.</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rodapé A4 */}
              <div className="text-[8px] text-slate-400 font-medium border-t border-slate-100 pt-1.5 flex justify-between">
                <span>Escreva+ • Batalha de Rimas</span>
                <span>www.escrevamais.com.br</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GameWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        gameTitle="Batalha de Rimas (Duelo de Quadrinhas)"
        mainDisplay={
          currentChallenge
            ? currentChallenge.stanzaLines
                .map((l) =>
                  l.includes('______') && roundSolved
                    ? l.replace('______', currentChallenge.correctWord)
                    : l
                )
                .join(' / ')
            : 'Batalha Concluída!'
        }
        subDisplay={
          currentChallenge
            ? `Palavra-âncora: ${currentChallenge.anchorWord} (${currentChallenge.rhymeEnding}) · Escolha a rima que fecha o sentido!`
            : `Vencedor: ${winners.join(' & ') || 'Turma'} (${topScore} pts)`
        }
        badgeText={`Rodada ${roundIdx + 1} de ${activeChallenges.length} · ${teamNames[activeTeamIdx]}`}
        extraItems={shuffledOptions}
        fontCase={activePrintFontCase}
        nextLabel={roundIdx + 1 >= activeChallenges.length ? 'Encerrar Duelo' : 'Próxima Quadrinha'}
        onNext={handleNextRound}
        onPrev={() => {
          setRoundIdx((r) => Math.max(0, r - 1));
          setSelectedOption(null);
          setRoundSolved(false);
        }}
        canPrev={roundIdx > 0}
        onFinish={() => {
          setIsWhiteboardOpen(false);
          setIsEndSummaryOpen(true);
        }}
      />

      <GameEndSummaryModal
        isOpen={isEndSummaryOpen}
        onClose={() => setIsEndSummaryOpen(false)}
        gameId="rhyme_battle"
        gameTitle="Batalha de Rimas (Duelo de Quadrinhas)"
        starsEarned={topScore >= 4 ? 3 : topScore >= 2 ? 2 : 1}
        skillWorked="Versificação, ritmo poético, rimas contextuais e criação autoral de estrofes (EF12LP19 / EF15LP17)."
        homeSheetTitle="Produção de Quadrinhas e Rimas (Ficha Impressa)"
        onRepeat={() => {
          resetBattle();
          setIsWhiteboardOpen(true);
        }}
        onGoToSheet={() => onGoToSheet?.()}
        onSaveFeedback={onSaveFeedback}
      />
    </div>
  );
};

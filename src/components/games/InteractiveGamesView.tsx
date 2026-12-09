import React, { useEffect, useMemo, useState } from 'react';
import {
  Gamepad2,
  Grid,
  Sparkles,
  Clock,
  PenTool,
  Search,
  RotateCw,
  Users,
  Link2,
  Trophy,
  Star,
  History,
} from 'lucide-react';
import { SyllableBingoGame } from './SyllableBingoGame';
import { CrosswordGame } from './CrosswordGame';
import { StopClassroomGame } from './StopClassroomGame';
import { ContinueStoryGame } from './ContinueStoryGame';
import { OrthographicDetectiveGame } from './OrthographicDetectiveGame';
import { SyllableRouletteGame } from './SyllableRouletteGame';
import { RhymeDominoGame } from './RhymeDominoGame';
import { RhymeBattleGame } from './RhymeBattleGame';
import { GamePrintFontCase } from './GamePrintFontSelector';
import { GameTextScale } from './GameUxChrome';
import { FeedbackRating } from '../QuickFeedbackWidget';
import { SchoolBranding } from '../../types';

export type GameKey =
  | 'bingo'
  | 'crossword'
  | 'stop'
  | 'continue_story'
  | 'detective'
  | 'roulette'
  | 'rhyme_domino'
  | 'rhyme_battle';

interface GameItem {
  id: GameKey;
  title: string;
  shortDesc: string;
  icon: any;
  badge: string;
  focus: string;
  grades: ('1º-2º' | '3º-5º')[];
  category: 'rimas' | 'alfabetizacao' | 'ortografia';
  bnccTags: string[];
  recommendedSheetId: string;
}

const APPROVED_GAMES: GameItem[] = [
  {
    id: 'bingo',
    title: 'Bingo Silábico',
    shortDesc:
      'Cartelas de 5 sílabas com espaço obrigatório de escrita. Sorteio de sílabas ao vivo pelo professor.',
    icon: Grid,
    badge: 'Consciência Fonológica · 1º ao 3º ano',
    focus: 'O aluno só vence se tiver escrito a palavra para cada sílaba!',
    grades: ['1º-2º', '3º-5º'],
    category: 'alfabetizacao',
    bnccTags: ['EF01LP07', 'EF01LP08'],
    recommendedSheetId: 'act_let_1',
  },
  {
    id: 'crossword',
    title: 'Palavras Cruzadas por Tema',
    shortDesc:
      'Geração com quantidade de palavras, imagens ilustrativas, pistas e exportação em PDF.',
    icon: Sparkles,
    badge: 'Vocabulário & Letramento · 2º ao 4º ano',
    focus: 'Grade interconectada com pistas adaptadas ao ano escolar.',
    grades: ['1º-2º', '3º-5º'],
    category: 'alfabetizacao',
    bnccTags: ['EF01LP09', 'EF02LP01'],
    recommendedSheetId: 'act_let_2',
  },
  {
    id: 'stop',
    title: 'Stop! (Adedonha Pedagógica)',
    shortDesc:
      'Regras sugeridas e 100% editáveis, timer sonoro para mediação e folha de jogo para impressão.',
    icon: Clock,
    badge: 'Fluência & Ortografia · 3º ao 5º ano',
    focus: 'Disputa coletiva saudável com pontuação e cronômetro na tela.',
    grades: ['3º-5º'],
    category: 'ortografia',
    bnccTags: ['EF03LP01', 'EF04LP01'],
    recommendedSheetId: 'act_sintaxe_2',
  },
  {
    id: 'continue_story',
    title: 'Continue a História',
    shortDesc:
      'Inicie um texto a partir de temas provocativos. Gera folha de atividade com pautas e exportação em PDF.',
    icon: PenTool,
    badge: 'Produção Textual · 3º ao 5º ano',
    focus: 'Desenvolve estruturação de parágrafos, coesão e clímax.',
    grades: ['3º-5º'],
    category: 'ortografia',
    bnccTags: ['EF12LP05', 'EF03LP25'],
    recommendedSheetId: 'act_coe_1',
  },
  {
    id: 'detective',
    title: 'Detetive Ortográfico',
    shortDesc:
      'Texto com pistas ortográficas camufladas e campo pautado abaixo para reescrita completa do aluno.',
    icon: Search,
    badge: 'Revisão & Metalinguagem · 3º ao 5º ano',
    focus: 'Controle de mínimo de caracteres e tema com gabarito do professor.',
    grades: ['3º-5º'],
    category: 'ortografia',
    bnccTags: ['EF03LP02', 'EF04LP02'],
    recommendedSheetId: 'act_sintaxe_3',
  },
  {
    id: 'roulette',
    title: 'Roleta Silábica Coletiva',
    shortDesc:
      'Roletas que giram e param simultaneamente com tempo programado para elaboração e bloqueio de giro.',
    icon: RotateCw,
    badge: 'Síntese Silábica · 1º ao 3º ano',
    focus: 'Giro simultâneo na lousa e contagem regressiva por equipes.',
    grades: ['1º-2º', '3º-5º'],
    category: 'alfabetizacao',
    bnccTags: ['EF01LP06', 'EF01LP08'],
    recommendedSheetId: 'act_let_2',
  },
  {
    id: 'rhyme_domino',
    title: 'Dominó das Rimas',
    shortDesc:
      'Encaixe em cadeia por terminações sonoras na lousa com peças recortáveis ou trilha escrita em A4.',
    icon: Link2,
    badge: 'Rimas em Cadeia · 1º ao 3º ano',
    focus: 'Conexão fonológica por família sonora com registro escrito.',
    grades: ['1º-2º'],
    category: 'rimas',
    bnccTags: ['EF01LP16', 'EF12LP19'],
    recommendedSheetId: 'act_let_1',
  },
  {
    id: 'rhyme_battle',
    title: 'Batalha de Rimas',
    shortDesc:
      'Duelo de quadrinhas por equipes com pontuação, desafio bônus e criação poética na folha A4.',
    icon: Trophy,
    badge: 'Versificação & Rima · 2º ao 5º ano',
    focus: 'Rima contextual em estrofes com ritmo, sentido e escrita.',
    grades: ['1º-2º', '3º-5º'],
    category: 'rimas',
    bnccTags: ['EF12LP18', 'EF12LP19'],
    recommendedSheetId: 'act_coe_1',
  },
];

const PRINT_FONT_STORAGE_KEY = 'escreva_plus_games_print_font_case';
const FAVORITES_STORAGE_KEY = 'escreva_plus_game_favorites_v1';
const RECENTS_STORAGE_KEY = 'escreva_plus_game_recents_v1';

interface InteractiveGamesViewProps {
  schoolBranding?: SchoolBranding | null;
  initialGame?: GameKey;
  onNavigateToSheet?: (activityId?: string) => void;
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

export const InteractiveGamesView: React.FC<InteractiveGamesViewProps> = ({
  schoolBranding = null,
  initialGame,
  onNavigateToSheet,
  onMarkGamePlayed,
  onMarkSheetPrinted,
  onSaveFeedback,
}) => {
  const [activeGame, setActiveGame] = useState<GameKey>(initialGame || 'bingo');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | '1º-2º' | '3º-5º' | 'rimas' | 'favorites'>('all');
  const [textScale, setTextScale] = useState<GameTextScale>('normal');
  const [printBw, setPrintBw] = useState<boolean>(false);

  const [favoriteGames, setFavoriteGames] = useState<GameKey[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : ['rhyme_domino', 'bingo'];
    } catch {
      return ['rhyme_domino', 'bingo'];
    }
  });

  const [recentGames, setRecentGames] = useState<GameKey[]>(() => {
    try {
      const raw = localStorage.getItem(RECENTS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [printFontCase, setPrintFontCase] = useState<GamePrintFontCase>(() => {
    try {
      return localStorage.getItem(PRINT_FONT_STORAGE_KEY) === 'uppercase' ? 'uppercase' : 'mixed';
    } catch {
      return 'mixed';
    }
  });

  useEffect(() => {
    if (initialGame) {
      setActiveGame(initialGame);
    }
  }, [initialGame]);

  const recordRecentGame = (gameId: GameKey) => {
    setRecentGames((prev) => {
      const next = [gameId, ...prev.filter((id) => id !== gameId)].slice(0, 4);
      try {
        localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleSelectGame = (gameId: GameKey) => {
    setActiveGame(gameId);
    recordRecentGame(gameId);
    onMarkGamePlayed?.();
  };

  const handleToggleFavorite = (e: React.MouseEvent, gameId: GameKey) => {
    e.stopPropagation();
    setFavoriteGames((prev) => {
      const exists = prev.includes(gameId);
      const next = exists ? prev.filter((id) => id !== gameId) : [gameId, ...prev];
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handlePrintFontCaseChange = (nextCase: GamePrintFontCase) => {
    setPrintFontCase(nextCase);
    try {
      localStorage.setItem(PRINT_FONT_STORAGE_KEY, nextCase);
    } catch {}
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return APPROVED_GAMES.filter((g) => {
      if (activeFilter === 'favorites' && !favoriteGames.includes(g.id)) return false;
      if (activeFilter === 'rimas' && g.category !== 'rimas') return false;
      if ((activeFilter === '1º-2º' || activeFilter === '3º-5º') && !g.grades.includes(activeFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.badge.toLowerCase().includes(q) ||
        g.shortDesc.toLowerCase().includes(q) ||
        g.bnccTags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, activeFilter, favoriteGames]);

  const activeGameMeta = APPROVED_GAMES.find((g) => g.id === activeGame) || APPROVED_GAMES[0];

  const sharedUxProps = {
    printFontCase,
    onChangePrintFontCase: handlePrintFontCaseChange,
    schoolBranding,
    textScale,
    onChangeTextScale: setTextScale,
    printBw,
    onTogglePrintBw: () => setPrintBw((v) => !v),
    onGoToSheet: () => onNavigateToSheet?.(activeGameMeta.recommendedSheetId),
    onMarkGamePlayed,
    onMarkSheetPrinted,
    onSaveFeedback,
  };

  return (
    <div className="space-y-6">
      {/* BANNER PRINCIPAL DO MÓDULO DE JOGOS INTERATIVOS */}
      <div className="bg-gradient-to-r from-emerald-100/90 via-emerald-50 to-emerald-100/70 border border-emerald-300/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-emerald-900">
              <span className="inline-flex items-center gap-1.5">
                <Gamepad2 className="w-4 h-4 text-emerald-800" />
                Módulo de Jogos Pedagógicos Coletivos
              </span>
              <span aria-hidden="true">·</span>
              <span>8 Jogos Prontos para Lousa e Folha A4</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display tracking-tight">
              Jogos Interativos de Apoio à Alfabetização &amp; Escrita
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
              Atividades estruturadas para projeção na lousa digital em tela cheia, leitura em voz alta e impressão A4 econômica.
            </p>
          </div>

          <div className="hidden lg:flex flex-col items-center justify-center p-4 bg-white/90 border border-emerald-200 rounded-2xl shadow-xs text-center shrink-0 w-52">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black mb-2">
              <Users className="w-6 h-6 text-emerald-700" />
            </div>
            <span className="text-xs font-extrabold text-slate-900">Dinâmicas Coletivas</span>
            <span className="text-xs text-slate-600 font-medium mt-0.5">
              Equipes, duplas ou turma inteira
            </span>
          </div>
        </div>

        {/* BUSCA, FILTROS VISÍVEIS E FAVORITOS/RECENTES */}
        <div className="space-y-3 pt-4 border-t border-emerald-200/80">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nome, rima ou código BNCC (ex: EF01LP08)..."
                className="w-full min-h-[42px] pl-10 pr-3 py-2 rounded-xl border border-emerald-300 bg-white text-xs font-semibold text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Todos (8)' },
                  { id: '1º-2º', label: '1º e 2º ano' },
                  { id: '3º-5º', label: '3º ao 5º ano' },
                  { id: 'rimas', label: 'Rimas' },
                  { id: 'favorites', label: `Favoritos (${favoriteGames.length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                    activeFilter === f.id
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white text-slate-800 border border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tira de Recentes */}
          {recentGames.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                <History className="w-3.5 h-3.5 text-emerald-700" />
                Recentes:
              </span>
              {recentGames.map((rId) => {
                const gm = APPROVED_GAMES.find((g) => g.id === rId);
                if (!gm) return null;
                return (
                  <button
                    key={rId}
                    type="button"
                    onClick={() => handleSelectGame(rId)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      activeGame === rId
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-800 border-emerald-200 hover:bg-emerald-50'
                    }`}
                  >
                    {gm.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* NAVEGAÇÃO ENTRE OS JOGOS (CARDS SELETORES) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
          {filteredGames.length === 0 ? (
            <div className="col-span-full bg-white border border-emerald-200 rounded-2xl p-6 text-center text-sm font-semibold text-slate-700">
              Nenhum jogo encontrado para este filtro.{' '}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="text-emerald-800 font-extrabold underline cursor-pointer"
              >
                Mostrar todos os jogos
              </button>
            </div>
          ) : (
            filteredGames.map((game) => {
              const IconComp = game.icon;
              const isActive = activeGame === game.id;
              const isFav = favoriteGames.includes(game.id);

              return (
                <div
                  key={game.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectGame(game.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectGame(game.id);
                    }
                  }}
                  className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer space-y-2 ${
                    isActive
                      ? 'bg-emerald-700 text-white border-emerald-800 shadow-md ring-2 ring-emerald-300'
                      : 'bg-white hover:bg-emerald-50 text-slate-900 border-emerald-200 shadow-2xs hover:border-emerald-400'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                        isActive ? 'bg-emerald-900 text-white' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleToggleFavorite(e, game.id)}
                      aria-label={isFav ? `Remover ${game.title} dos favoritos` : `Favoritar ${game.title}`}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isActive ? 'hover:bg-emerald-800' : 'hover:bg-emerald-100'
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          isFav
                            ? 'text-amber-400 fill-amber-400'
                            : isActive
                              ? 'text-emerald-200'
                              : 'text-slate-400'
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <h4
                      className={`text-xs font-extrabold line-clamp-1 ${
                        isActive ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {game.title}
                    </h4>
                    <span
                      className={`text-[11px] line-clamp-1 block mt-0.5 ${
                        isActive ? 'text-emerald-100' : 'text-slate-600'
                      }`}
                    >
                      {game.badge}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RENDERIZAÇÃO DO JOGO SELECIONADO */}
      <div className="transition-all duration-200">
        {activeGame === 'bingo' && <SyllableBingoGame {...sharedUxProps} />}
        {activeGame === 'crossword' && <CrosswordGame {...sharedUxProps} />}
        {activeGame === 'stop' && <StopClassroomGame {...sharedUxProps} />}
        {activeGame === 'continue_story' && <ContinueStoryGame {...sharedUxProps} />}
        {activeGame === 'detective' && <OrthographicDetectiveGame {...sharedUxProps} />}
        {activeGame === 'roulette' && <SyllableRouletteGame {...sharedUxProps} />}
        {activeGame === 'rhyme_domino' && <RhymeDominoGame {...sharedUxProps} />}
        {activeGame === 'rhyme_battle' && <RhymeBattleGame {...sharedUxProps} />}
      </div>
    </div>
  );
};


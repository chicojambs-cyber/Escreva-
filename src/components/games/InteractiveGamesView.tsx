import React, { useState } from 'react';
import { 
  Gamepad2, 
  Grid, 
  Sparkles, 
  Clock, 
  PenTool, 
  Search, 
  RotateCw, 
  BookOpen, 
  Users, 
  Award,
  ChevronRight,
  Link2,
  Trophy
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
}

const APPROVED_GAMES: GameItem[] = [
  {
    id: 'bingo',
    title: 'Bingo Silábico',
    shortDesc: 'Cartelas de 5 sílabas com espaço obrigatório de escrita. Sorteio de sílabas ao vivo pelo professor.',
    icon: Grid,
    badge: 'Consciência Fonológica',
    focus: 'O aluno só vence se tiver escrito a palavra para cada sílaba!'
  },
  {
    id: 'crossword',
    title: 'Palavras Cruzadas por Tema',
    shortDesc: 'Geração com quantidade de palavras, imagens ilustrativas, pistas e exportação em PDF.',
    icon: Sparkles,
    badge: 'Vocabulário & Letramento',
    focus: 'Grade interconectada com pistas adaptadas ao ano escolar.'
  },
  {
    id: 'stop',
    title: 'Stop! (Adedonha Pedagógica)',
    shortDesc: 'Regras sugeridas e 100% editáveis, timer sonoro para mediação e folha de jogo para impressão.',
    icon: Clock,
    badge: 'Fluência & Ortografia',
    focus: 'Disputa coletiva saudável com pontuação e cronômetro na tela.'
  },
  {
    id: 'continue_story',
    title: 'Continue a História',
    shortDesc: 'Inicie um texto a partir de temas provocativos. Gera folha de atividade com pautas e exportação em PDF.',
    icon: PenTool,
    badge: 'Produção Textual',
    focus: 'Desenvolve estruturação de parágrafos, coesão e clímax.'
  },
  {
    id: 'detective',
    title: 'Detetive Ortográfico',
    shortDesc: 'Texto com pistas ortográficas camufladas e campo pautado abaixo para reescrita completa do aluno.',
    icon: Search,
    badge: 'Revisão & Metalinguagem',
    focus: 'Controle de mínimo de caracteres e tema com gabarito do professor.'
  },
  {
    id: 'roulette',
    title: 'Roleta Silábica Coletiva',
    shortDesc: 'Roletas que giram e param simultaneamente com tempo programado para elaboração e bloqueio de giro.',
    icon: RotateCw,
    badge: 'Síntese Silábica',
    focus: 'Giro simultâneo na lousa e contagem regressiva por equipes.'
  },
  {
    id: 'rhyme_domino',
    title: 'Dominó das Rimas',
    shortDesc: 'Encaixe em cadeia por terminações sonoras na lousa com peças recortáveis ou trilha escrita em A4.',
    icon: Link2,
    badge: 'Rimas em Cadeia',
    focus: 'Conexão fonológica por família sonora com registro escrito.'
  },
  {
    id: 'rhyme_battle',
    title: 'Batalha de Rimas',
    shortDesc: 'Duelo de quadrinhas por equipes com pontuação, desafio bônus e criação poética na folha A4.',
    icon: Trophy,
    badge: 'Versificação & Rima',
    focus: 'Rima contextual em estrofes com ritmo, sentido e escrita.'
  }
];

const PRINT_FONT_STORAGE_KEY = 'escreva_plus_games_print_font_case';

interface InteractiveGamesViewProps {
  schoolBranding?: SchoolBranding | null;
}

export const InteractiveGamesView: React.FC<InteractiveGamesViewProps> = ({ schoolBranding = null }) => {
  const [activeGame, setActiveGame] = useState<GameKey>('bingo');
  const [printFontCase, setPrintFontCase] = useState<GamePrintFontCase>(() => {
    try {
      return localStorage.getItem(PRINT_FONT_STORAGE_KEY) === 'uppercase' ? 'uppercase' : 'mixed';
    } catch {
      return 'mixed';
    }
  });

  const handlePrintFontCaseChange = (nextCase: GamePrintFontCase) => {
    setPrintFontCase(nextCase);
    try {
      localStorage.setItem(PRINT_FONT_STORAGE_KEY, nextCase);
    } catch {}
  };

  return (
    <div className="space-y-6">
      {/* BANNER PRINCIPAL DO MÓDULO DE JOGOS INTERATIVOS */}
      <div className="bg-gradient-to-r from-emerald-100/90 via-emerald-50 to-emerald-100/70 border border-emerald-300/80 rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-emerald-200/90 text-emerald-950 text-xs font-black rounded-full border border-emerald-300 flex items-center gap-1.5 shadow-2xs">
                <Gamepad2 className="w-3.5 h-3.5 text-emerald-800" />
                <span>Módulo de Jogos Pedagógicos Coletivos</span>
              </span>
              <span className="px-2.5 py-0.5 bg-white text-emerald-900 text-[11px] font-bold rounded-lg border border-emerald-200">
                Guiados pelo Docente
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-display tracking-tight">
              Jogos Interativos de Apoio à Alfabetização &amp; Escrita
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
              Atividades lúdicas e estruturadas para projeção na lousa digital e aplicação coletiva em sala de aula.
              Todos os jogos contam com parâmetros pedagógicos configuráveis pelo professor, cronômetros na tela e folhas prontas para impressão e exportação em PDF.
            </p>
          </div>

          <div className="hidden lg:flex flex-col items-center justify-center p-4 bg-white/90 border border-emerald-200 rounded-2xl shadow-xs text-center shrink-0 w-52">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black mb-2">
              <Users className="w-6 h-6 text-emerald-700" />
            </div>
            <span className="text-xs font-black text-slate-900">Dinâmicas Coletivas</span>
            <span className="text-[11px] text-slate-500 font-medium mt-0.5">Equipes, duplas ou turma inteira</span>
          </div>
        </div>

        {/* NAVEGAÇÃO ENTRE OS 8 JOGOS (CARDS SELETORES) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-6 pt-5 border-t border-emerald-200/80">
          {APPROVED_GAMES.map((game) => {
            const IconComp = game.icon;
            const isActive = activeGame === game.id;

            return (
              <button
                key={game.id}
                onClick={() => setActiveGame(game.id)}
                className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer space-y-2 ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-md ring-2 ring-emerald-300 scale-[1.02]'
                    : 'bg-white hover:bg-emerald-50 text-slate-800 border-emerald-200/80 shadow-2xs hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                    isActive ? 'bg-emerald-800 text-white' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    <IconComp className="w-4 h-4" />
                  </div>
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-emerald-200 animate-pulse" />
                  )}
                </div>

                <div>
                  <h4 className={`text-xs font-black line-clamp-1 ${isActive ? 'text-white' : 'text-slate-900'}`}>
                    {game.title}
                  </h4>
                  <span className={`text-[10px] line-clamp-1 block mt-0.5 ${isActive ? 'text-emerald-100' : 'text-slate-500'}`}>
                    {game.badge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RENDERIZAÇÃO DO JOGO SELECIONADO */}
      <div className="transition-all duration-300">
        {activeGame === 'bingo' && (
          <SyllableBingoGame
            printFontCase={printFontCase}
            onChangePrintFontCase={handlePrintFontCaseChange}
            schoolBranding={schoolBranding}
          />
        )}
        {activeGame === 'crossword' && (
          <CrosswordGame
            printFontCase={printFontCase}
            onChangePrintFontCase={handlePrintFontCaseChange}
            schoolBranding={schoolBranding}
          />
        )}
        {activeGame === 'stop' && (
          <StopClassroomGame
            printFontCase={printFontCase}
            onChangePrintFontCase={handlePrintFontCaseChange}
            schoolBranding={schoolBranding}
          />
        )}
        {activeGame === 'continue_story' && (
          <ContinueStoryGame
            printFontCase={printFontCase}
            onChangePrintFontCase={handlePrintFontCaseChange}
            schoolBranding={schoolBranding}
          />
        )}
        {activeGame === 'detective' && (
          <OrthographicDetectiveGame
            printFontCase={printFontCase}
            onChangePrintFontCase={handlePrintFontCaseChange}
            schoolBranding={schoolBranding}
          />
        )}
        {activeGame === 'roulette' && (
          <SyllableRouletteGame
            printFontCase={printFontCase}
            onChangePrintFontCase={handlePrintFontCaseChange}
            schoolBranding={schoolBranding}
          />
        )}
        {activeGame === 'rhyme_domino' && (
          <RhymeDominoGame
            printFontCase={printFontCase}
            onChangePrintFontCase={handlePrintFontCaseChange}
            schoolBranding={schoolBranding}
          />
        )}
        {activeGame === 'rhyme_battle' && (
          <RhymeBattleGame
            printFontCase={printFontCase}
            onChangePrintFontCase={handlePrintFontCaseChange}
            schoolBranding={schoolBranding}
          />
        )}
      </div>
    </div>
  );
};

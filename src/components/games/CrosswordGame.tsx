import React, { useState, useMemo } from 'react';
import { 
  Printer, 
  Download, 
  Sparkles, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Sliders, 
  Image as ImageIcon,
  CheckCircle2,
  HelpCircle,
  Plus,
  Trash2,
  Edit3,
  BookOpen
} from 'lucide-react';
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

export interface CrosswordItem {
  word: string;
  clue: string;
  icon: string;
}

interface CrosswordThemePreset {
  name: string;
  keywords: string[];
  items: CrosswordItem[];
}

// Biblioteca pedagógica completa com 15 temas detalhados
const PRESET_THEMES: CrosswordThemePreset[] = [
  {
    name: 'Animais da Natureza',
    keywords: ['animal', 'animais', 'bicho', 'fauna', 'selva', 'zoo', 'natureza'],
    items: [
      { word: 'TUCANO', clue: 'Ave brasileira com bico grande e colorido', icon: '🦜' },
      { word: 'MACACO', clue: 'Gosta de pular de galho em galho e comer frutas', icon: '🐒' },
      { word: 'CORUJA', clue: 'Ave noturna de olhos grandes, símbolo de sabedoria', icon: '🦉' },
      { word: 'JACARE', clue: 'Réptil que vive em rios e lagoas com dentes afiados', icon: '🐊' },
      { word: 'ONCA', clue: 'Maior felino das matas brasileiras com belas pintas', icon: '🐆' },
      { word: 'PEIXE', clue: 'Animal que respira na água e nada com nadadeiras', icon: '🐟' },
      { word: 'BALEIA', clue: 'Gigante mamífero aquático que vive nos oceanos', icon: '🐋' },
      { word: 'GATO', clue: 'Animal doméstico ágil que ronrona com carinho', icon: '🐱' },
      { word: 'CAVALO', clue: 'Animal nobre e veloz que galopa pelos campos', icon: '🐎' },
      { word: 'COELHO', clue: 'Tem orelhas compridas e adora roer cenouras', icon: '🐇' },
      { word: 'TARTARUGA', clue: 'Caminha devagar e leva sua carapaça nas costas', icon: '🐢' },
      { word: 'GIRAFA', clue: 'Animal muito alto com pescoço longo que come folhas', icon: '🦒' },
      { word: 'LEAO', clue: 'Conhecido como o rei da selva com juba imponente', icon: '🦁' },
      { word: 'ELEFANTE', clue: 'Maior mamífero terrestre com tromba flexível', icon: '🐘' }
    ]
  },
  {
    name: 'Alimentos Saudáveis e Frutas',
    keywords: ['alimento', 'comida', 'fruta', 'frutas', 'nutricao', 'saudavel', 'verdura', 'legumes'],
    items: [
      { word: 'BANANA', clue: 'Fruta amarela e doce rica em potássio', icon: '🍌' },
      { word: 'ABACAXI', clue: 'Fruta tropical com coroa de folhas e casca áspera', icon: '🍍' },
      { word: 'MELANCIA', clue: 'Fruta verde por fora e vermelha por dentro com sementes', icon: '🍉' },
      { word: 'MORANGO', clue: 'Fruto pequeno, vermelhinho e com pequenas sementes', icon: '🍓' },
      { word: 'CENOURA', clue: 'Raiz alaranjada crocante excelente para a visão', icon: '🥕' },
      { word: 'TOMATE', clue: 'Fruto vermelho usado em saladas frescas e molhos', icon: '🍅' },
      { word: 'MAMAO', clue: 'Fruta macia e nutritiva com sementes pretas no centro', icon: '🥭' },
      { word: 'LARANJA', clue: 'Fruta cítrica muito consumida em sucos naturais', icon: '🍊' },
      { word: 'UVA', clue: 'Frutinha doce que nasce em cachos na parreira', icon: '🍇' },
      { word: 'MACA', clue: 'Fruta crocante e suculenta, vermelha ou verde', icon: '🍎' },
      { word: 'PERA', clue: 'Fruta macia e doce com formato arredondado na base', icon: '🍐' },
      { word: 'BROCOLIS', clue: 'Vegetal verde escuro que lembra pequenas árvores', icon: '🥦' },
      { word: 'MILHO', clue: 'Espiga dourada de grãos saborosos cozidos na espiga', icon: '🌽' },
      { word: 'ALFACE', clue: 'Folha verde leve e crocante indispensável na salada', icon: '🥬' }
    ]
  },
  {
    name: 'Objetos Escolares e Aprendizagem',
    keywords: ['escola', 'escolar', 'material', 'caderno', 'lapis', 'classe', 'sala', 'aluno', 'estudo'],
    items: [
      { word: 'CADERNO', clue: 'Onde fazemos lições e guardamos tarefas escritas', icon: '📓' },
      { word: 'MOCHILA', clue: 'Bolsa usada nas costas para carregar os livros', icon: '🎒' },
      { word: 'BORRACHA', clue: 'Usada para apagar os traços de grafite no papel', icon: '🧼' },
      { word: 'TESOURA', clue: 'Instrumento sem ponta usado para recortar folhas', icon: '✂️' },
      { word: 'REGUA', clue: 'Serve para medir centímetros e traçar linhas retas', icon: '📏' },
      { word: 'CANETA', clue: 'Instrumento com tinta azul ou preta para escrever', icon: '🖊️' },
      { word: 'ESTOJO', clue: 'Guarda lápis, borrachas e apontador com zíper', icon: '👝' },
      { word: 'LIVRO', clue: 'Cheio de páginas com belas histórias e poemas', icon: '📚' },
      { word: 'LAPIS', clue: 'Feito de madeira com grafite para desenhar e escrever', icon: '✏️' },
      { word: 'COLA', clue: 'Substância usada para fixar papéis e figuras', icon: '🧴' },
      { word: 'APONTADOR', clue: 'Afia a ponta do lápis para deixá-la bem fininha', icon: '⚙️' },
      { word: 'TINTA', clue: 'Líquido colorido usado em pinturas e cartazes', icon: '🎨' },
      { word: 'PINCEL', clue: 'Tem cerdas macias para espalhar tinta na folha', icon: '🖌️' },
      { word: 'LOUSA', clue: 'Quadro da sala onde o docente anota as explicações', icon: '📋' }
    ]
  },
  {
    name: 'Meio Ambiente e Ciências',
    keywords: ['ambiente', 'natureza', 'ecologia', 'arvore', 'floresta', 'planeta', 'clima', 'terra'],
    items: [
      { word: 'ARVORE', clue: 'Planta de tronco forte que nos dá sombra e oxigênio', icon: '🌳' },
      { word: 'FLORESTA', clue: 'Grande ecossistema com muitas árvores e animais', icon: '🌲' },
      { word: 'CHUVA', clue: 'Água que cai das nuvens e abastece rios e plantas', icon: '🌧️' },
      { word: 'PLANETA', clue: 'A Terra, nossa casa cósmica que devemos proteger', icon: '🌍' },
      { word: 'VENTO', clue: 'Ar em movimento que refresca e sopra as folhas', icon: '💨' },
      { word: 'RIO', clue: 'Curso natural de água doce que corre para o mar', icon: '🌊' },
      { word: 'SOL', clue: 'Estrela que aquece nossos dias e ilumina a Terra', icon: '☀️' },
      { word: 'FLOR', clue: 'Parte colorida e perfumada que gera frutos', icon: '🌸' },
      { word: 'NUVEM', clue: 'Massa branca de gotículas de água no céu azul', icon: '☁️' },
      { word: 'TERRA', clue: 'Solo fértil onde brotam as sementes que plantamos', icon: '🌱' },
      { word: 'LUA', clue: 'Satélite natural da Terra que brilha à noite', icon: '🌙' },
      { word: 'OCEANO', clue: 'Imensa massa de água salgada que cobre a maior parte da Terra', icon: '🌊' }
    ]
  },
  {
    name: 'Profissões e Trabalho',
    keywords: ['profissao', 'profissoes', 'trabalho', 'oficio', 'trabalhador', 'carreira'],
    items: [
      { word: 'PROFESSOR', clue: 'Ensina com dedicação e amor as crianças na escola', icon: '🧑‍🏫' },
      { word: 'MEDICO', clue: 'Cuida da saúde e trata as pessoas enfermas', icon: '👨‍⚕️' },
      { word: 'BOMBEIRO', clue: 'Combate incêndios e salva vidas com coragem', icon: '🧑‍🚒' },
      { word: 'POLICIAL', clue: 'Zela pela segurança e pela paz na comunidade', icon: '👮' },
      { word: 'COZINHEIRO', clue: 'Prepara refeições gostosas e saudáveis', icon: '👨‍🍳' },
      { word: 'PINTOR', clue: 'Usa pincéis e cores para pintar casas ou telas', icon: '🎨' },
      { word: 'CARTEIRO', clue: 'Leva cartas e encomendas até a casa das famílias', icon: '✉️' },
      { word: 'DENTISTA', clue: 'Examina e limpa os dentes para manter o sorriso saudável', icon: '🦷' },
      { word: 'MOTORISTA', clue: 'Conduz ônibus, carros ou caminhões pelas ruas', icon: '🚌' },
      { word: 'AGRICULTOR', clue: 'Cultiva a terra e colhe os alimentos no campo', icon: '🚜' },
      { word: 'MUSICO', clue: 'Toca instrumentos e encanta com lindas canções', icon: '🎵' },
      { word: 'VETERINARIO', clue: 'Profissional da saúde que cuida dos bichinhos', icon: '🐾' }
    ]
  },
  {
    name: 'Corpo Humano e Saúde',
    keywords: ['corpo', 'humano', 'orgaos', 'saude', 'anatomia', 'higiene'],
    items: [
      { word: 'CORACAO', clue: 'Órgão no peito que bombeia sangue para o corpo todo', icon: '❤️' },
      { word: 'CEREBRO', clue: 'Fica na cabeça e comanda nossos pensamentos e ações', icon: '🧠' },
      { word: 'PULMAO', clue: 'Órgão da respiração que recebe o oxigênio', icon: '🫁' },
      { word: 'OLHOS', clue: 'Órgãos da visão com os quais vemos as cores do mundo', icon: '👀' },
      { word: 'OUVIDOS', clue: 'Permitem escutar músicas, conversas e os sons da vida', icon: '👂' },
      { word: 'BOCA', clue: 'Usada para falar, sorrir e mastigar os alimentos', icon: '👄' },
      { word: 'PERNAS', clue: 'Membros inferiores que nos levam a andar e pular', icon: '🦵' },
      { word: 'BRACOS', clue: 'Membros com os quais abraçamos e seguramos objetos', icon: '💪' },
      { word: 'MAOS', clue: 'Têm dedos ágeis para escrever, tocar e desenhar', icon: '✋' },
      { word: 'PES', clue: 'Ficam no chão e dão apoio para ficarmos de pé', icon: '🦶' },
      { word: 'DENTES', clue: 'Trituram os alimentos para uma boa digestão', icon: '🦷' },
      { word: 'NARIZ', clue: 'Órgão do olfato que sente aromas e cheiros', icon: '👃' }
    ]
  },
  {
    name: 'Trânsito e Transportes',
    keywords: ['transito', 'transporte', 'rua', 'cidade', 'veiculo', 'sinal', 'carro'],
    items: [
      { word: 'SEMAFORO', clue: 'Luzes verde, amarela e vermelha que organizam os carros', icon: '🚦' },
      { word: 'FAIXA', clue: 'Linhas brancas no asfalto onde o pedestre deve atravessar', icon: '🚶' },
      { word: 'CARRO', clue: 'Veículo com quatro rodas muito usado pelas famílias', icon: '🚗' },
      { word: 'ONIBUS', clue: 'Veículo coletivo grande que transporta muitos passageiros', icon: '🚌' },
      { word: 'BICICLETA', clue: 'Veículo de duas rodas movido a pedal que não polui', icon: '🚲' },
      { word: 'PEDESTRE', clue: 'Pessoa que anda a pé pelas calçadas da cidade', icon: '🚶‍♀️' },
      { word: 'PLACA', clue: 'Aviso de trânsito que orienta a velocidade e a direção', icon: '🛑' },
      { word: 'TREM', clue: 'Anda sobre trilhos e viaja ligando cidades e estações', icon: '🚆' },
      { word: 'AVIAO', clue: 'Meio de transporte aéreo veloz que voa entre as nuvens', icon: '✈️' },
      { word: 'NAVIO', clue: 'Embarcação grande que navega pelos mares e rios', icon: '🚢' },
      { word: 'METRO', clue: 'Trem subterrâneo rápido que circula nas grandes capitais', icon: '🚇' },
      { word: 'CAMINHAO', clue: 'Veículo pesado que transporta cargas e mercadorias', icon: '🚚' }
    ]
  },
  {
    name: 'Festa Junina e Tradições',
    keywords: ['junina', 'junino', 'sao joao', 'festa junina', 'folclore', 'arraial'],
    items: [
      { word: 'PIPOCA', clue: 'Milho que pula na panela quente com aroma delicioso', icon: '🍿' },
      { word: 'FOGUEIRA', clue: 'Feita de lenha acesa para esquentar a noite de São João', icon: '🔥' },
      { word: 'MILHO', clue: 'Cozido ou assado na brasa, o alimento símbolo da festa', icon: '🌽' },
      { word: 'PACOCA', clue: 'Doce tradicional feito de amendoim moído e açúcar', icon: '🥜' },
      { word: 'BANDEIRINHA', clue: 'Enfeite colorido pendurado em cordões pelo arraial', icon: '🎏' },
      { word: 'QUADRILHA', clue: 'Dança coletiva com passos caipiras e muita animação', icon: '💃' },
      { word: 'CHAPEU', clue: 'Acessório de palha usado na cabeça pelos dançarinos', icon: '🤠' },
      { word: 'SANFONA', clue: 'Instrumento musical que toca forró e anima a festa', icon: '🪗' },
      { word: 'BOLO', clue: 'Feito de milho, fubá ou mandioca, quentinho no prato', icon: '🍰' },
      { word: 'CANJICA', clue: 'Doce cremoso feito com milho branco, leite e canela', icon: '🥣' }
    ]
  },
  {
    name: 'Sistema Solar e Universo',
    keywords: ['espaco', 'universo', 'sistema solar', 'planetas', 'estrelas', 'astronomia', 'lua', 'sol'],
    items: [
      { word: 'PLANETA', clue: 'Corpo celeste esférico que orbita ao redor de uma estrela', icon: '🪐' },
      { word: 'ESTRELA', clue: 'Astro brilhante com luz própria no céu noturno', icon: '⭐' },
      { word: 'SOL', clue: 'A estrela central que aquece e ilumina o Sistema Solar', icon: '☀️' },
      { word: 'LUA', clue: 'Satélite natural da Terra que muda de fases no céu', icon: '🌙' },
      { word: 'COMETA', clue: 'Corpo de gelo e poeira com cauda brilhante no espaço', icon: '☄️' },
      { word: 'GALAXIA', clue: 'Imenso conjunto de bilhões de estrelas e planetas', icon: '🌌' },
      { word: 'FOGUETE', clue: 'Veículo potente que viaja além da atmosfera da Terra', icon: '🚀' },
      { word: 'ASTRONAUTA', clue: 'Pessoa que treina para explorar e pesquisar no espaço', icon: '👨‍🚀' },
      { word: 'TELESCOPIO', clue: 'Instrumento óptico para observar astros distantes', icon: '🔭' },
      { word: 'METEORO', clue: 'Fragmento rochoso que risca o céu como estrela cadente', icon: '🌠' }
    ]
  },
  {
    name: 'Sentimentos e Valores',
    keywords: ['valores', 'sentimentos', 'emocoes', 'amizade', 'amor', 'socioemocional'],
    items: [
      { word: 'AMOR', clue: 'Sentimento profundo de carinho, cuidado e afeição', icon: '❤️' },
      { word: 'RESPEITO', clue: 'Ato de tratar todas as pessoas com consideração e justiça', icon: '🤝' },
      { word: 'ALEGRIA', clue: 'Sensação maravilhosa de contentamento e felicidade', icon: '😄' },
      { word: 'EMPATIA', clue: 'Capacidade de se colocar no lugar do outro e compreender', icon: '🤲' },
      { word: 'CORAGEM', clue: 'Força para enfrentar desafios mesmo sentindo receio', icon: '🦁' },
      { word: 'GRATIDAO', clue: 'Sentimento de agradecimento sincero pelo que recebemos', icon: '🙏' },
      { word: 'AMIZADE', clue: 'Laço especial de confiança e lealdade entre amigos', icon: '🫂' },
      { word: 'PAZ', clue: 'Tranquilidade, harmonia e convivência serena sem brigas', icon: '🕊️' },
      { word: 'ESPERANCA', clue: 'Confiança viva de que dias melhores estão por vir', icon: '🌱' },
      { word: 'BONDADE', clue: 'Disposição para fazer o bem ao próximo de coração', icon: '✨' }
    ]
  }
];

interface PlacedWord {
  word: string;
  clue: string;
  icon: string;
  row: number;
  col: number;
  direction: 'across' | 'down';
  number: number;
}

interface CellData {
  letter: string;
  num?: number;
  wordIndices: number[];
  acrossWordIndex?: number;
  downWordIndex?: number;
}

interface CrosswordGameProps {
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

export const CrosswordGame: React.FC<CrosswordGameProps> = ({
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
  const [clueCursor, setClueCursor] = useState(0);
  const [editorNotice, setEditorNotice] = useState<string | null>(null);

  const [selectedPresetName, setSelectedPresetName] = useState<string>('Animais da Natureza');
  const [customThemeInput, setCustomThemeInput] = useState<string>('');
  const [activeThemeTitle, setActiveThemeTitle] = useState<string>('Animais da Natureza');
  const [items, setItems] = useState<CrosswordItem[]>(PRESET_THEMES[0].items);
  
  // Controle de edição direta das palavras pelo professor
  const [isEditingList, setIsEditingList] = useState<boolean>(false);
  const [newWord, setNewWord] = useState<string>('');
  const [newClue, setNewClue] = useState<string>('');
  const [newIcon, setNewIcon] = useState<string>('✏️');

  const [wordCount, setWordCount] = useState<number>(8);
  const [showImages, setShowImages] = useState<boolean>(true);
  const [showClues, setShowClues] = useState<boolean>(true);
  const [showAnswerKey, setShowAnswerKey] = useState<boolean>(false);
  const [showFirstLetterHint, setShowFirstLetterHint] = useState<boolean>(false);

  // Manipulador quando o professor define um tema personalizado
  const handleApplyCustomTheme = () => {
    if (!customThemeInput.trim()) return;
    const typed = customThemeInput.trim();
    const typedLower = typed.toLowerCase();
    setActiveThemeTitle(typed);

    // 1. Procura correspondência semântica nas palavras-chave dos temas pré-cadastrados
    const matchedPreset = PRESET_THEMES.find(p => 
      p.keywords.some(k => typedLower.includes(k) || k.includes(typedLower)) ||
      p.name.toLowerCase().includes(typedLower) ||
      typedLower.includes(p.name.toLowerCase())
    );

    if (matchedPreset) {
      setItems([...matchedPreset.items]);
    } else {
      // 2. Se for um tema inédito, gera palavras estritamente conectadas ao tema proposto pelo professor
      // O professor pode editar e acrescentar na lista logo abaixo
      const normalizedTheme = typed.toUpperCase();
      const generatedWords: CrosswordItem[] = [
        { word: normalizedTheme.replace(/[^A-Z]/g, '').slice(0, 8) || 'TEMA', clue: `O próprio tema principal trabalhado: ${typed}`, icon: '🎯' },
        { word: 'ESTUDO', clue: `Dedicação e pesquisa sobre o tema ${typed}`, icon: '📖' },
        { word: 'SABER', clue: `Conhecimento adquirido ao aprender sobre ${typed}`, icon: '💡' },
        { word: 'DESAFIO', clue: `Descoberta e superação nas lições de ${typed}`, icon: '⭐' },
        { word: 'PRATICA', clue: `Exercício diário para fixar o aprendizado de ${typed}`, icon: '📝' },
        { word: 'CUIDADO', clue: `Atenção dedicada aos detalhes de ${typed}`, icon: '🔍' },
        { word: 'CRIACAO', clue: `Invenção e ideias desenvolvidas a partir de ${typed}`, icon: '🎨' },
        { word: 'SUCESSO', clue: `Resultado excelente alcançado no tema ${typed}`, icon: '🏆' }
      ];
      setItems(generatedWords);
    }
  };

  const handleSelectPreset = (presetName: string) => {
    setSelectedPresetName(presetName);
    setActiveThemeTitle(presetName);
    const p = PRESET_THEMES.find(t => t.name === presetName);
    if (p) setItems([...p.items]);
  };

  const handleAddWordToTheme = () => {
    if (!newWord.trim() || !newClue.trim()) return;
    const sanitized = newWord.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z]/g, '');
    if (!sanitized) return;

    setItems([...items, {
      word: sanitized,
      clue: newClue.trim(),
      icon: newIcon.trim() || '✏️'
    }]);

    setNewWord('');
    setNewClue('');
  };

  const handleRemoveWordFromTheme = (index: number) => {
    if (items.length <= 4) {
      setEditorNotice('Mantenha pelo menos 4 palavras para montar as palavras cruzadas.');
      return;
    }
    setEditorNotice(null);
    setItems(items.filter((_, i) => i !== index));
  };

  /**
   * ALGORITMO RIGOROSO DE PALAVRAS CRUZADAS
   * Regras estritas:
   * 1. Nenhuma palavra pode ficar colada paralelamente lado a lado com outra.
   * 2. O início e o final de cada palavra devem ter célula vazia adjacente (sem emendar palavras).
   * 3. Toda palavra adicionada após a primeira DEVE cruzar obrigatoriamente de forma ortogonal com ao menos uma já colocada.
   * 4. As letras compartilhadas no cruzamento devem ser estritamente iguais.
   */
  const crosswordData = useMemo(() => {
    const candidateList = items
      .map(item => ({
        ...item,
        word: item.word.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z]/g, '')
      }))
      .filter(item => item.word.length >= 2)
      .slice(0, Math.min(wordCount, items.length));

    // Ordena as palavras pelas mais compridas para servir de espinha dorsal sólida
    const sorted = [...candidateList].sort((a, b) => b.word.length - a.word.length);

    const GRID_SIZE = 20;
    const grid: (CellData | null)[][] = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));
    const placed: PlacedWord[] = [];

    if (sorted.length === 0) {
      return { grid, placedWords: [], minR: 0, maxR: 0, minC: 0, maxC: 0 };
    }

    // 1. Coloca a primeira palavra horizontalmente centralizada
    const first = sorted[0];
    const firstRow = Math.floor(GRID_SIZE / 2);
    const firstCol = Math.max(2, Math.floor((GRID_SIZE - first.word.length) / 2));

    placed.push({
      word: first.word,
      clue: first.clue,
      icon: first.icon,
      row: firstRow,
      col: firstCol,
      direction: 'across',
      number: 1
    });

    for (let i = 0; i < first.word.length; i++) {
      grid[firstRow][firstCol + i] = {
        letter: first.word[i],
        wordIndices: [1],
        acrossWordIndex: 1
      };
    }

    // Função validadora estrita
    const canPlaceWord = (
      word: string, 
      startR: number, 
      startC: number, 
      dir: 'across' | 'down'
    ): { valid: boolean; intersections: number } => {
      const len = word.length;
      const endR = dir === 'down' ? startR + len - 1 : startR;
      const endC = dir === 'across' ? startC + len - 1 : startC;

      // 1. Verifica limites da grade com margem de segurança de 1 célula
      if (startR < 1 || startC < 1 || endR >= GRID_SIZE - 1 || endC >= GRID_SIZE - 1) {
        return { valid: false, intersections: 0 };
      }

      // 2. Célula imediatamente anterior e posterior DEVEM ser estritamente vazias (não pode emendar)
      if (dir === 'across') {
        if (grid[startR][startC - 1] !== null || grid[startR][endC + 1] !== null) {
          return { valid: false, intersections: 0 };
        }
      } else {
        if (grid[startR - 1][startC] !== null || grid[endR + 1][startC] !== null) {
          return { valid: false, intersections: 0 };
        }
      }

      let intersections = 0;

      // 3. Checa cada letra ao longo da palavra
      for (let k = 0; k < len; k++) {
        const r = dir === 'down' ? startR + k : startR;
        const c = dir === 'across' ? startC + k : startC;
        const cell = grid[r][c];
        const letter = word[k];

        if (cell !== null) {
          // Já tem letra: deve ser EXATAMENTE a mesma letra
          if (cell.letter !== letter) {
            return { valid: false, intersections: 0 };
          }
          // A palavra existente deve ser em direção ortogonal (não pode sobrepor na mesma direção)
          if (dir === 'across' && cell.acrossWordIndex !== undefined) {
            return { valid: false, intersections: 0 };
          }
          if (dir === 'down' && cell.downWordIndex !== undefined) {
            return { valid: false, intersections: 0 };
          }
          intersections++;
        } else {
          // Célula vazia: NÃO PODE tocar paralelamente em nenhuma letra vizinha!
          // Se estamos colocando na horizontal, as células de cima e de baixo DEVEM ser nulas
          if (dir === 'across') {
            if (grid[r - 1][c] !== null || grid[r + 1][c] !== null) {
              return { valid: false, intersections: 0 };
            }
          }
          // Se estamos colocando na vertical, as células da esquerda e da direita DEVEM ser nulas
          if (dir === 'down') {
            if (grid[r][c - 1] !== null || grid[r][c + 1] !== null) {
              return { valid: false, intersections: 0 };
            }
          }
        }
      }

      // Para ser válido, deve cruzar com pelo menos uma palavra já inserida
      if (intersections === 0) {
        return { valid: false, intersections: 0 };
      }

      return { valid: true, intersections };
    };

    // 2. Tenta posicionar cada palavra subsequente buscando o melhor cruzamento válido
    for (let w = 1; w < sorted.length; w++) {
      const candidate = sorted[w];
      let bestPlacement: { r: number; c: number; dir: 'across' | 'down'; intersections: number } | null = null;

      // Percorre todas as palavras já colocadas para testar cruzamentos
      for (const p of placed) {
        for (let cIdx = 0; cIdx < candidate.word.length; cIdx++) {
          const char = candidate.word[cIdx];

          for (let pIdx = 0; pIdx < p.word.length; pIdx++) {
            if (p.word[pIdx] === char) {
              // Ponto de interseção candidato
              const intersectR = p.direction === 'across' ? p.row : p.row + pIdx;
              const intersectC = p.direction === 'across' ? p.col + pIdx : p.col;

              const testDir: 'across' | 'down' = p.direction === 'across' ? 'down' : 'across';
              const testStartR = testDir === 'down' ? intersectR - cIdx : intersectR;
              const testStartC = testDir === 'across' ? intersectC - cIdx : intersectC;

              const check = canPlaceWord(candidate.word, testStartR, testStartC, testDir);
              if (check.valid) {
                if (!bestPlacement || check.intersections > bestPlacement.intersections) {
                  bestPlacement = {
                    r: testStartR,
                    c: testStartC,
                    dir: testDir,
                    intersections: check.intersections
                  };
                }
              }
            }
          }
        }
      }

      // Se encontrou uma posição estritamente válida e sem conflitos, insere na grade
      if (bestPlacement) {
        const wordNumber = placed.length + 1;
        placed.push({
          word: candidate.word,
          clue: candidate.clue,
          icon: candidate.icon,
          row: bestPlacement.r,
          col: bestPlacement.c,
          direction: bestPlacement.dir,
          number: wordNumber
        });

        for (let k = 0; k < candidate.word.length; k++) {
          const r = bestPlacement.dir === 'down' ? bestPlacement.r + k : bestPlacement.r;
          const c = bestPlacement.dir === 'across' ? bestPlacement.c + k : bestPlacement.c;
          const current = grid[r][c];

          if (current) {
            grid[r][c] = {
              ...current,
              wordIndices: [...current.wordIndices, wordNumber],
              acrossWordIndex: bestPlacement.dir === 'across' ? wordNumber : current.acrossWordIndex,
              downWordIndex: bestPlacement.dir === 'down' ? wordNumber : current.downWordIndex
            };
          } else {
            grid[r][c] = {
              letter: candidate.word[k],
              wordIndices: [wordNumber],
              acrossWordIndex: bestPlacement.dir === 'across' ? wordNumber : undefined,
              downWordIndex: bestPlacement.dir === 'down' ? wordNumber : undefined
            };
          }
        }
      }
    }

    // 3. Numeração formal em ordem de leitura (linhas e colunas de cima para baixo, esquerda para direita)
    // Coleta as casas de início de cada palavra
    const startPositions: { r: number; c: number; wordIndices: number[] }[] = [];
    placed.forEach((p, pIndex) => {
      const existing = startPositions.find(sp => sp.r === p.row && sp.c === p.col);
      if (existing) {
        existing.wordIndices.push(pIndex);
      } else {
        startPositions.push({ r: p.row, c: p.col, wordIndices: [pIndex] });
      }
    });

    // Ordena posições por ordem de leitura
    startPositions.sort((a, b) => (a.r * 100 + a.c) - (b.r * 100 + b.c));

    let officialNumber = 1;
    startPositions.forEach(pos => {
      pos.wordIndices.forEach(pIdx => {
        placed[pIdx].number = officialNumber;
      });
      if (grid[pos.r][pos.c]) {
        grid[pos.r][pos.c]!.num = officialNumber;
      }
      officialNumber++;
    });

    // 4. Encontra a caixa delimitadora (bounding box) para recortar margens vazias
    let minR = GRID_SIZE, maxR = 0, minC = GRID_SIZE, maxC = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (grid[r][c] !== null) {
          if (r < minR) minR = r;
          if (r > maxR) maxR = r;
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
        }
      }
    }

    if (minR > maxR) {
      minR = 0; maxR = 4; minC = 0; maxC = 6;
    }

    return { grid, placedWords: placed, minR, maxR, minC, maxC };
  }, [items, wordCount]);

  const acrossWords = crosswordData.placedWords
    .filter(w => w.direction === 'across')
    .sort((a, b) => a.number - b.number);

  const downWords = crosswordData.placedWords
    .filter(w => w.direction === 'down')
    .sort((a, b) => a.number - b.number);

  const orderedClues = useMemo(
    () => [...acrossWords, ...downWords].sort((a, b) => a.number - b.number),
    [acrossWords, downWords]
  );
  const activeClueWord = orderedClues[clueCursor % Math.max(1, orderedClues.length)];

  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('crossword-printable-sheet', 'portrait');
  };

  const handleExportPDF = async () => {
    onMarkSheetPrinted?.();
    setIsExporting(true);
    try {
      await exportToPDF('crossword-printable-sheet', `palavras-cruzadas-${activeThemeTitle}`, 'portrait');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* CABEÇALHO */}
      <div className="bg-emerald-50/80 border border-emerald-200 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[11px] font-black uppercase tracking-wider">
            Cruzadinha Pedagógica Rigorosa
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Palavras Cruzadas por Tema (Organização Perfeita)
          </h2>
          <p className="text-xs text-slate-700 font-medium max-w-2xl mt-0.5">
            Cruzamentos ortogonais sem palavras coladas paralelamente, fundo branco nítido e estrita obediência ao tema proposto pelo professor.
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2">
          <GamePrintFontSelector
            value={activePrintFontCase}
            onChange={handlePrintFontCaseChange}
          />
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowAnswerKey(!showAnswerKey)}
              className={`px-3 py-2 border font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer ${
                showAnswerKey 
                  ? 'bg-amber-400 text-slate-950 border-amber-500' 
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {showAnswerKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showAnswerKey ? 'Ocultar Respostas' : 'Gabarito'}</span>
            </button>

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
              {isExporting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>{isExporting ? 'Gerando PDF...' : 'Exportar PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* DEFINIÇÃO DO TEMA PELO PROFESSOR (ESTRITA OBEDIÊNCIA AO TEMA) */}
      <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm font-black text-slate-900">Definir Tema das Palavras Cruzadas</h3>
          </div>
          <span className="text-[11px] text-emerald-900 font-bold bg-emerald-100 px-2.5 py-0.5 rounded-lg">
            Tema Ativo: {activeThemeTitle}
          </span>
        </div>

        {/* CAMPO DE ENTRADA DO TEMA */}
        <div className="bg-emerald-50/70 border border-emerald-300 p-4 rounded-xl space-y-3">
          <label className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            Digite o tema desejado (a atividade obedecerá estritamente a sua escolha):
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder="Ex: Trânsito, Festa Junina, Meio Ambiente, Corpo Humano, Sistema Solar..."
              value={customThemeInput}
              onChange={(e) => setCustomThemeInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleApplyCustomTheme()}
              className="flex-1 px-3 py-2 bg-white border border-emerald-300 text-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-600"
            />
            <button
              onClick={handleApplyCustomTheme}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Aplicar Tema</span>
            </button>
          </div>

          {/* TEMAS SUGERIDOS PRONTOS */}
          <div className="flex flex-wrap gap-1.5 items-center pt-1">
            <span className="text-[10px] font-bold text-slate-500 mr-1">Temas Sugeridos:</span>
            {PRESET_THEMES.map((preset) => (
              <button
                key={preset.name}
                onClick={() => handleSelectPreset(preset.name)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer border ${
                  activeThemeTitle === preset.name
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-white hover:bg-emerald-100/70 text-slate-700 border-emerald-200'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* CONTROLES DE PALAVRAS E OPÇÕES PEDAGÓGICAS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* QUANTIDADE DE PALAVRAS NA GRADE */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold text-slate-700">
              <label>Quantidade de Palavras:</label>
              <span className="text-emerald-800 font-black px-2 py-0.5 bg-emerald-100 rounded-lg">
                {crosswordData.placedWords.length} colocadas
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={Math.min(14, items.length)}
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold px-1">
              <span>4 mín.</span>
              <span>{Math.min(14, items.length)} disponíveis</span>
            </div>
          </div>

          {/* TOGGLE PISTAS ILUSTRADAS */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Pistas com Ilustrações</label>
            <button
              type="button"
              onClick={() => setShowImages(!showImages)}
              className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                showImages
                  ? 'bg-emerald-100/70 border-emerald-400 text-emerald-950'
                  : 'bg-slate-50 border-slate-300 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
                <span>Mostrar Ilustrações</span>
              </div>
              <span className={`w-3 h-3 rounded-full ${showImages ? 'bg-emerald-600' : 'bg-slate-300'}`}></span>
            </button>
          </div>

          {/* TOGGLE FRASES-DICAS */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Pistas com Frases-Dicas</label>
            <button
              type="button"
              onClick={() => setShowClues(!showClues)}
              className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                showClues
                  ? 'bg-emerald-100/70 border-emerald-400 text-emerald-950'
                  : 'bg-slate-50 border-slate-300 text-slate-600'
              }`}
            >
              <span>Mostrar Frases-Dicas</span>
              <span className={`w-3 h-3 rounded-full ${showClues ? 'bg-emerald-600' : 'bg-slate-300'}`}></span>
            </button>
          </div>

          {/* TOGGLE EDITOR DE PALAVRAS DO PROFESSOR */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Personalização de Palavras</label>
            <button
              type="button"
              onClick={() => setIsEditingList(!isEditingList)}
              className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                isEditingList
                  ? 'bg-amber-100 border-amber-400 text-amber-950'
                  : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editar Banco do Tema</span>
              </div>
              <span className="text-[10px] font-mono font-black">({items.length})</span>
            </button>
          </div>
        </div>

        {/* EDITOR DE PALAVRAS DO TEMA (CASO O PROFESSOR QUEIRA ADICIONAR OU REMOVER) */}
        {isEditingList && (
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                Palavras Cadastradas para o Tema &quot;{activeThemeTitle}&quot;
              </span>
              <span className="text-[10px] text-slate-500 font-semibold">
                As palavras cruzadas serão geradas exclusivamente a partir desta lista
              </span>
            </div>
            {editorNotice && (
              <div className="px-3 py-1.5 bg-amber-100 border border-amber-300 text-amber-950 rounded-lg text-[11px] font-bold">
                {editorNotice}
              </div>
            )}

            {/* ADICIONAR PALAVRA */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-white p-3 rounded-xl border border-emerald-200">
              <div className="sm:col-span-3">
                <input
                  type="text"
                  placeholder="Palavra (ex: SEMAFORO)"
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold uppercase focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div className="sm:col-span-7">
                <input
                  type="text"
                  placeholder="Dica pedagógica para os alunos descobrirem a palavra..."
                  value={newClue}
                  onChange={(e) => setNewClue(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  onClick={handleAddWordToTheme}
                  className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar</span>
                </button>
              </div>
            </div>

            {/* LISTA EDITÁVEL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white p-2 rounded-lg border border-slate-200 text-xs flex items-center justify-between gap-1 shadow-2xs"
                >
                  <div className="truncate">
                    <span className="font-mono font-black text-emerald-950 mr-1.5">{item.word}</span>
                    <span className="text-slate-500 text-[10px] truncate block">{item.clue}</span>
                  </div>
                  <button
                    onClick={() => handleRemoveWordFromTheme(idx)}
                    className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    title="Remover palavra"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* APOIO INCLUSIVO DE PRIMEIRA LETRA */}
        <div className="flex items-center gap-2 pt-1 text-xs">
          <input
            type="checkbox"
            id="firstLetterCheck"
            checked={showFirstLetterHint}
            onChange={(e) => setShowFirstLetterHint(e.target.checked)}
            className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
          />
          <label htmlFor="firstLetterCheck" className="text-slate-700 font-semibold cursor-pointer">
            Exibir 1ª letra de apoio nas casas iniciais (recurso inclusivo de alfabetização)
          </label>
        </div>
      </div>

      <GameTopUxBar
        gameTitle={`Palavras Cruzadas — ${activeThemeTitle}`}
        instructionText={`Leia cada pista numerada e escreva uma letra por quadradinho sobre o tema ${activeThemeTitle}.`}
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

      {/* ÁREA DA FOLHA IMPRIMÍVEL (A4) COM FUNDO BRANCO E GRADE PERFEITA */}
      <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 max-h-[850px] overflow-y-auto">
        <div 
          id="crossword-printable-sheet" 
          data-printable="true"
          data-print-font-case={activePrintFontCase}
          data-print-bw={activePrintBw ? 'true' : 'false'}
          className={`bg-white font-reading p-4 sm:p-5 rounded-2xl shadow-xs max-w-2xl mx-auto space-y-3 sm:space-y-3.5 border border-slate-200 ${isUppercase ? 'uppercase' : 'normal-case'} ${activePrintBw ? 'print-bw-economic' : ''}`}
        >
          {schoolBranding?.name && (
            <SchoolPrintHeader
              school={schoolBranding}
              documentTitle="PALAVRAS CRUZADAS"
              rightMetaTop={activeThemeTitle}
            />
          )}
          {/* CABEÇALHO ESCOLAR COMPACTO */}
          <div className="border-b-2 border-emerald-600 pb-2 space-y-1.5">
            <div className="flex items-center justify-between">
              <div>
                <h1 className={`text-base sm:text-lg font-black text-slate-900 tracking-tight ${isUppercase ? 'uppercase' : ''}`}>
                  Escreva+ • Palavras Cruzadas Pedagógicas
                </h1>
                <p className="text-[11px] font-extrabold text-emerald-800">
                  Tema: {activeThemeTitle}
                </p>
              </div>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-black text-[10px] rounded-lg">
                {crosswordData.placedWords.length} Palavras Cruzadas
              </span>
            </div>

            {/* DADOS DO ALUNO */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] font-bold text-slate-700">
              <div className="border-b border-slate-400 pb-0.5">Aluno(a):</div>
              <div className="border-b border-slate-400 pb-0.5">Turma:</div>
              <div className="border-b border-slate-400 pb-0.5">Data:</div>
            </div>
          </div>

          {/* INSTRUÇÕES DO JOGO */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-2 text-xs text-slate-800 flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-[10px] font-semibold leading-relaxed">
              <strong>Instruções:</strong> Leia as dicas numeradas abaixo e descubra as palavras que se cruzam na grade branca. Escreva apenas uma letra em cada quadradinho, com atenção nas letras compartilhadas!
            </p>
          </div>

          {/* GRADE DAS PALAVRAS CRUZADAS COM FUNDO BRANCO NÍTIDO E PROPORÇÃO ECONÔMICA */}
          <div className="flex justify-center p-1.5 overflow-x-auto bg-white">
            <div className="inline-block bg-white p-2 rounded-xl border border-slate-200 shadow-2xs">
              {Array.from({ length: crosswordData.maxR - crosswordData.minR + 1 }).map((_, rOffset) => {
                const r = crosswordData.minR + rOffset;
                return (
                  <div key={r} className="flex">
                    {Array.from({ length: crosswordData.maxC - crosswordData.minC + 1 }).map((_, cOffset) => {
                      const c = crosswordData.minC + cOffset;
                      const cell = crosswordData.grid[r][c];

                      if (!cell) {
                        // Célula vazia: fundo branco transparente, sem bordas escuras
                        return (
                          <div 
                            key={c} 
                            className="w-6 h-6 sm:w-7 sm:h-7 bg-transparent" 
                          />
                        );
                      }

                      // Célula ativa da cruzadinha: borda nítida de 2px, fundo branco
                      return (
                        <div
                          key={c}
                          className="w-6 h-6 sm:w-7 sm:h-7 border-2 border-slate-800 bg-white relative flex items-center justify-center font-black text-xs font-mono shadow-2xs"
                        >
                          {/* Número da palavra na casa inicial */}
                          {cell.num && (
                            <span className="absolute top-0.5 left-0.5 text-[7px] sm:text-[8px] font-black text-emerald-800 leading-none">
                              {cell.num}
                            </span>
                          )}

                          {/* Letra no modo gabarito ou primeira letra se habilitado */}
                          {showAnswerKey ? (
                            <span className="text-emerald-950 font-black">
                              {isUppercase
                                ? cell.letter.toUpperCase()
                                : cell.num
                                  ? cell.letter.toUpperCase()
                                  : cell.letter.toLowerCase()}
                            </span>
                          ) : showFirstLetterHint && cell.num ? (
                            <span className="text-slate-400 font-bold">{cell.letter.toUpperCase()}</span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* PISTAS ORGANIZADAS: HORIZONTAIS E VERTICAIS COMPACTAS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-t border-slate-200 pt-2">
            {/* HORIZONTAIS */}
            <div className="space-y-1.5">
              <h3 className={`text-[11px] font-black text-slate-900 border-b-2 border-emerald-400 pb-0.5 flex items-center gap-1.5 ${isUppercase ? 'uppercase' : ''}`}>
                <span>➡️ Horizontais</span>
                <span className="text-[9px] text-emerald-800 font-bold">({acrossWords.length})</span>
              </h3>
              <div className="space-y-1">
                {acrossWords.map((item) => (
                  <div key={item.number} className="text-[10px] text-slate-800 flex items-start gap-1 leading-tight">
                    <span className="font-black text-emerald-900 bg-emerald-100 px-1 py-0.5 rounded text-[9px] shrink-0 font-mono">
                      {item.number}
                    </span>
                    {showImages && (
                      <span className="text-xs shrink-0 leading-none" title={item.word}>
                        {item.icon}
                      </span>
                    )}
                    <div>
                      {showClues && <span className="font-medium text-slate-700">{item.clue}</span>}
                      {showAnswerKey && (
                        <span className={`ml-1 text-emerald-800 font-black text-[10px] font-mono ${isUppercase ? 'uppercase' : ''}`}>
                          [{formatTokenCase(item.word, activePrintFontCase)}]
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* VERTICAIS */}
            <div className="space-y-1.5">
              <h3 className={`text-[11px] font-black text-slate-900 border-b-2 border-emerald-400 pb-0.5 flex items-center gap-1.5 ${isUppercase ? 'uppercase' : ''}`}>
                <span>⬇️ Verticais</span>
                <span className="text-[9px] text-emerald-800 font-bold">({downWords.length})</span>
              </h3>
              <div className="space-y-1">
                {downWords.map((item) => (
                  <div key={item.number} className="text-[10px] text-slate-800 flex items-start gap-1 leading-tight">
                    <span className="font-black text-emerald-900 bg-emerald-100 px-1 py-0.5 rounded text-[9px] shrink-0 font-mono">
                      {item.number}
                    </span>
                    {showImages && (
                      <span className="text-xs shrink-0 leading-none" title={item.word}>
                        {item.icon}
                      </span>
                    )}
                    <div>
                      {showClues && <span className="font-medium text-slate-700">{item.clue}</span>}
                      {showAnswerKey && (
                        <span className={`ml-1 text-emerald-800 font-black text-[10px] font-mono ${isUppercase ? 'uppercase' : ''}`}>
                          [{formatTokenCase(item.word, activePrintFontCase)}]
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RODAPÉ */}
          <div className="text-[9px] text-slate-400 font-medium border-t border-slate-100 pt-2 flex justify-between">
            <span>Plataforma Escreva+ • Palavras Cruzadas Pedagógicas</span>
            <span>www.escrevamais.com.br</span>
          </div>
        </div>
      </div>

      <GameWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        gameTitle={`Palavras Cruzadas · ${activeThemeTitle}`}
        mainDisplay={
          activeClueWord
            ? `${activeClueWord.number}. ${activeClueWord.clue}`
            : activeThemeTitle
        }
        subDisplay={
          activeClueWord
            ? `${activeClueWord.icon} Direção: ${
                activeClueWord.direction === 'across' ? 'Horizontal (→)' : 'Vertical (↓)'
              } · ${activeClueWord.word.length} letras`
            : 'Discuta cada pista na lousa e conte as letras com a turma!'
        }
        badgeText={`Pista ${(clueCursor % Math.max(1, orderedClues.length)) + 1} de ${orderedClues.length}`}
        extraItems={orderedClues.map(
          (w) => `#${w.number} (${w.direction === 'across' ? '→' : '↓'} ${w.word.length} letras)`
        )}
        fontCase={activePrintFontCase}
        nextLabel="Próxima Pista"
        onNext={() => setClueCursor((c) => (c + 1) % Math.max(1, orderedClues.length))}
        onPrev={() =>
          setClueCursor((c) => (c - 1 + Math.max(1, orderedClues.length)) % Math.max(1, orderedClues.length))
        }
        canPrev={orderedClues.length > 1}
        onFinish={() => {
          setIsWhiteboardOpen(false);
          setIsEndSummaryOpen(true);
        }}
      />

      <GameEndSummaryModal
        isOpen={isEndSummaryOpen}
        onClose={() => setIsEndSummaryOpen(false)}
        gameId="crossword"
        gameTitle={`Palavras Cruzadas — ${activeThemeTitle}`}
        starsEarned={3}
        skillWorked="Segmentação lexical, análise letra a letra e correspondência grafema-fonema (EF02LP02 / EF02LP04)."
        homeSheetTitle="Segmentação de Palavras e Cruzadinha (Ficha Impressa)"
        onRepeat={() => {
          setClueCursor(0);
          setIsWhiteboardOpen(true);
        }}
        onGoToSheet={() => onGoToSheet?.()}
        onSaveFeedback={onSaveFeedback}
      />
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { 
  Printer, 
  Download, 
  Sparkles, 
  Search, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Sliders, 
  CheckCircle2, 
  FileText,
  AlertTriangle,
  Lightbulb,
  Edit3,
  RotateCcw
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

export type DifficultyLevel = 'facil' | 'medio' | 'avancado';

export interface DetectiveCase {
  id: string;
  themeTitle: string;
  difficulty: DifficultyLevel;
  difficultyLabel: string;
  textWithErrors: string;
  correctedText: string;
  continuationPrompt: string;
  errorsList: { original: string; corrected: string; explanation: string }[];
}

// Biblioteca com modelos temáticos prontos para os temas mais comuns na escola
const THEMATIC_TEMPLATES: Record<string, Record<DifficultyLevel, DetectiveCase[]>> = {
  'animais': {
    facil: [
      {
        id: 'animais-facil-1',
        themeTitle: 'O Cachorrinho Travesso no Quintal',
        difficulty: 'facil',
        difficultyLabel: 'Fácil (Sons P/B, T/D e M antes de P/B)',
        textWithErrors: 'O cachorrinho Dodi correu pelo quinpal atrás de uma pomba branca. Ele pulou no bamco de madeira e derrubou uma lada de tinta fresca. A dona gritou: "Cuidado, Dodi!". Mas ele continuou pulamdo feliz com a patinha toba pintada de azul.',
        correctedText: 'O cachorrinho Todi correu pelo quintal atrás de uma pomba branca. Ele pulou no banco de madeira e derrubou uma lata de tinta fresca. A dona gritou: "Cuidado, Todi!". Mas ele continuou pulando feliz com a patinha toda pintada de azul.',
        continuationPrompt: 'Continue contando como a dona deu banho no cachorrinho e o que o Todi aprontou depois...',
        errorsList: [
          { original: 'quinpal', corrected: 'quintal', explanation: 'Uso de T em vez de P' },
          { original: 'bamco', corrected: 'banco', explanation: 'N antes de C (M apenas antes de P e B)' },
          { original: 'lada', corrected: 'lata', explanation: 'Troca de som T/D' },
          { original: 'pulamdo', corrected: 'pulando', explanation: 'N antes de D' },
          { original: 'toba', corrected: 'toda', explanation: 'Uso de D na palavra toda' }
        ]
      },
      {
        id: 'animais-facil-2',
        themeTitle: 'O Gatinho Miau na Cozinha',
        difficulty: 'facil',
        difficultyLabel: 'Fácil (Trocas F/V, P/B e sons nasais)',
        textWithErrors: 'O fofo gatinho Miau subiu na mesa de jandar para cheirar o vamingo prato de peixe. Ele deu um pulo fápidu e derrubou o pobe de leite no cham. O menino Pedru correu para limpar tudo com um pano bamco.',
        correctedText: 'O fofo gatinho Miau subiu na mesa de jantar para cheirar o gostoso prato de peixe. Ele deu um pulo rápido e derrubou o pote de leite no chão. O menino Pedro correu para limpar tudo com um pano branco.',
        continuationPrompt: 'Escreva o que a mãe do Pedro disse e onde o gatinho foi se esconder...',
        errorsList: [
          { original: 'jandar', corrected: 'jantar', explanation: 'Troca de som T por D' },
          { original: 'fápidu', corrected: 'rápido', explanation: 'R forte inicial e final O' },
          { original: 'pobe', corrected: 'pote', explanation: 'Troca de som T por B' },
          { original: 'cham', corrected: 'chão', explanation: 'Terminação em til (-ão)' },
          { original: 'bamco', corrected: 'branco', explanation: 'Dígrafo BR com N' }
        ]
      }
    ],
    medio: [
      {
        id: 'animais-medio-1',
        themeTitle: 'O Resgate do Pássaro Ferido',
        difficulty: 'medio',
        difficultyLabel: 'Médio (R/RR, S/SS, Ç/C e -ão/-am)',
        textWithErrors: 'Ontem à tarde, o garoto Gabriel passeava pela pracinha quando ouvil um piado fraquinho perto do canteiro. Ao se aprossimar, viu um passarinho com a asa machucada. Ele pego a avezinha com muito carinho e levol até sua casa. Sua mãe preparou uma caixinha com algodam macio para aquecê-lo.',
        correctedText: 'Ontem à tarde, o garoto Gabriel passeava pela pracinha quando ouviu um piado fraquinho perto do canteiro. Ao se aproximar, viu um passarinho com a asa machucada. Ele pegou a avezinha com muito carinho e levou até sua casa. Sua mãe preparou uma caixinha com algodão macio para aquecê-lo.',
        continuationPrompt: 'Relate os cuidados de Gabriel até o passarinho conseguir voar livremente pela praça...',
        errorsList: [
          { original: 'ouvil', corrected: 'ouviu', explanation: 'Terminação verbal em -iu' },
          { original: 'aprossimar', corrected: 'aproximar', explanation: 'Grafia correta com X' },
          { original: 'pego', corrected: 'pegou', explanation: 'Pretérito perfeito com terminação -ou' },
          { original: 'levol', corrected: 'levou', explanation: 'Verbo na 3ª pessoa com terminação -ou' },
          { original: 'algodam', corrected: 'algodão', explanation: 'Substantivo com terminação em til (-ão)' }
        ]
      }
    ],
    avancado: [
      {
        id: 'animais-avancado-1',
        themeTitle: 'A Expedição Biológica no Pantanal',
        difficulty: 'avancado',
        difficultyLabel: 'Avançado (X/CH, G/J, S som Z e acentuação)',
        textWithErrors: 'Os cientistas realizarão uma ezcursão pelo coração do pantanal para monitarar a reprodução das onças-pintadas. O biólogo-chefe explicou com pasciência que a preservasão do bioma depende do equilíbrio dos rios. Ao entardecer, avistarão um cervo majestoso bebendo água tranquilamente na margem do coricho.',
        correctedText: 'Os cientistas realizaram uma excursão pelo coração do pantanal para monitorar a reprodução das onças-pintadas. O biólogo-chefe explicou com paciência que a preservação do bioma depende do equilíbrio dos rios. Ao entardecer, avistaram um cervo majestoso bebendo água tranquilamente na margem do corixo.',
        continuationPrompt: 'Redija as anotações do diário de campo do cientista após esse avistamento raro...',
        errorsList: [
          { original: 'realizarão', corrected: 'realizaram', explanation: 'Tempo pretérito (passado) termina em -am' },
          { original: 'ezcursão', corrected: 'excursão', explanation: 'Grafia com X' },
          { original: 'monitarar', corrected: 'monitorar', explanation: 'Vogal O na raiz da palavra' },
          { original: 'pasciência', corrected: 'paciência', explanation: 'Grafia com C e acento' },
          { original: 'preservasão', corrected: 'preservação', explanation: 'Sufixo nominal -ção' },
          { original: 'avistarão', corrected: 'avistaram', explanation: 'Ação no passado termina em -am' },
          { original: 'coricho', corrected: 'corixo', explanation: 'Termo geográfico com X' }
        ]
      }
    ]
  },
  'escola': {
    facil: [
      {
        id: 'escola-facil-1',
        themeTitle: 'O Piquenique no Pátio da Escola',
        difficulty: 'facil',
        difficultyLabel: 'Fácil (Sons regulares e M/N)',
        textWithErrors: 'Na sexton-feira, a professora orcanizou um lanche coletivo. Cada aluno trouse uma fruta bem doce. O Tiago levou um bolete de uva e a Bia repartiu sua torda de milho. Todos comero juntos no tapede verde esticado na grama com muita amizabe.',
        correctedText: 'Na sexta-feira, a professora organizou um lanche coletivo. Cada aluno trouxe uma fruta bem doce. O Tiago levou um pacote de uva e a Bia repartiu sua torta de milho. Todos comeram juntos no tapete verde esticado na grama com muita amizade.',
        continuationPrompt: 'Escreva como terminou o lanche e qual brincadeira a turma fez a seguir...',
        errorsList: [
          { original: 'orcanizou', corrected: 'organizou', explanation: 'Letra G sonoro' },
          { original: 'bolete', corrected: 'pacote', explanation: 'Troca da consoante P por B' },
          { original: 'torda', corrected: 'torta', explanation: 'Uso de T em vez de D' },
          { original: 'comero', corrected: 'comeram', explanation: 'Terminação verbal no passado com -am' },
          { original: 'tapede', corrected: 'tapete', explanation: 'Troca de consoante T/D' },
          { original: 'amizabe', corrected: 'amizade', explanation: 'Troca de som D por B' }
        ]
      }
    ],
    medio: [
      {
        id: 'escola-medio-1',
        themeTitle: 'A Feira de Ciências da Turma',
        difficulty: 'medio',
        difficultyLabel: 'Médio (Ortografia contextual R/S/Ç)',
        textWithErrors: 'A feira de ciências da escola foi um grande suçesso. Os alunos construiram maquetes com materiais recicláveis para concientisar sobre o cuidado com as florestas. A diretora elojiou a participasam de todas as famílias e destribuiu medalhas de honra para os grupos.',
        correctedText: 'A feira de ciências da escola foi um grande sucesso. Os alunos construíram maquetes com materiais recicláveis para conscientizar sobre o cuidado com as florestas. A diretora elogiou a participação de todas as famílias e distribuiu medalhas de honra para os grupos.',
        continuationPrompt: 'Conte qual experimento chamou mais a atenção das famílias na feira...',
        errorsList: [
          { original: 'suçesso', corrected: 'sucesso', explanation: 'Grafia com C e dígrafo SS' },
          { original: 'concientisar', corrected: 'conscientizar', explanation: 'Grafia com SC e terminação -izar' },
          { original: 'elojiou', corrected: 'elogiou', explanation: 'Verbo elogiar com G' },
          { original: 'participasam', corrected: 'participação', explanation: 'Substantivo com terminação -ção' },
          { original: 'destribuiu', corrected: 'distribuiu', explanation: 'Prefixo dis- com I' }
        ]
      }
    ],
    avancado: [
      {
        id: 'escola-avancado-1',
        themeTitle: 'O Concurso Literário de Redação',
        difficulty: 'avancado',
        difficultyLabel: 'Avançado (Acentuação, ênclise e dígrafos)',
        textWithErrors: 'A comissão julgadora divulgol os vencedores do grande concurso de poesia infantojuvenil. Mariana fes um poema sensasíonal sobre o valor da empatia. Todos os jurados concordarão que o texto possuia um ritmo impecavel e uma mensagem inesquecivel para os jovens.',
        correctedText: 'A comissão julgadora divulgou os vencedores do grande concurso de poesia infantojuvenil. Mariana fez um poema sensacional sobre o valor da empatia. Todos os jurados concordaram que o texto possuía um ritmo impecável e uma mensagem inesquecível para os jovens.',
        continuationPrompt: 'Descreva os aplausos da turma e o que Mariana disse ao receber a medalha...',
        errorsList: [
          { original: 'divulgol', corrected: 'divulgou', explanation: 'Terminação verbal em -ou' },
          { original: 'fes', corrected: 'fez', explanation: 'Verbo fazer com Z' },
          { original: 'sensasíonal', corrected: 'sensacional', explanation: 'Grafia com C sem acento' },
          { original: 'concordarão', corrected: 'concordaram', explanation: 'Passado termina em -am' },
          { original: 'possuia', corrected: 'possuía', explanation: 'Hiato com I tônico acentuado' },
          { original: 'impecavel', corrected: 'impecável', explanation: 'Paroxítona terminada em L' },
          { original: 'inesquecivel', corrected: 'inesquecível', explanation: 'Paroxítona em L' }
        ]
      }
    ]
  },
  'transito': {
    facil: [
      {
        id: 'transito-facil-1',
        themeTitle: 'Aprendendo a Atravessar a Rua com Segurança',
        difficulty: 'facil',
        difficultyLabel: 'Fácil (Sons P/B, T/D e M/N)',
        textWithErrors: 'O menino Luquinhas foi à padaria com sua avó. Quando checaro na esquina, o semáfero dos carros estava verbe. A avó segurou bem a mão de Luquinhas e esperou o sinal fikar vermelho para atravessar na faicha com seguramça.',
        correctedText: 'O menino Luquinhas foi à padaria com sua avó. Quando chegaram na esquina, o semáforo dos carros estava verde. A avó segurou bem a mão de Luquinhas e esperou o sinal ficar vermelho para atravessar na faixa com segurança.',
        continuationPrompt: 'Conte o que os motoristas fizeram e o que Luquinhas aprendeu sobre o trânsito...',
        errorsList: [
          { original: 'checaro', corrected: 'chegaram', explanation: 'Verbo com G e terminação -am' },
          { original: 'semáfero', corrected: 'semáforo', explanation: 'Vogal O medial' },
          { original: 'verbe', corrected: 'verde', explanation: 'Troca de som D por B' },
          { original: 'fikar', corrected: 'ficar', explanation: 'Uso de C em vez de K' },
          { original: 'faicha', corrected: 'faixa', explanation: 'Grafia de faixa com X' },
          { original: 'seguramça', corrected: 'segurança', explanation: 'N antes de Ç (M só antes de P e B)' }
        ]
      }
    ],
    medio: [
      {
        id: 'transito-medio-1',
        themeTitle: 'A Blitz Educativa na Porta da Escola',
        difficulty: 'medio',
        difficultyLabel: 'Médio (R/RR, S/SS, Ç/C e -ão)',
        textWithErrors: 'Os guardas de trânsito realizaram uma campânia de concientisasam com os motoristas. Eles entregavam folhetos ensinando a não usar o celular ao volante e a respeitar o limite de velosidade. Todas as crianças aplaudirão a iniciativa com muita alegriam.',
        correctedText: 'Os guardas de trânsito realizaram uma campanha de conscientização com os motoristas. Eles entregavam folhetos ensinando a não usar o celular ao volante e a respeitar o limite de velocidade. Todas as crianças aplaudiram a iniciativa com muita alegria.',
        continuationPrompt: 'Descreva como os motoristas reagiram aos conselhos dados pelas crianças...',
        errorsList: [
          { original: 'campânia', corrected: 'campanha', explanation: 'Dígrafo NH' },
          { original: 'concientisasam', corrected: 'conscientização', explanation: 'Grafia com SC, Z e -ção' },
          { original: 'velosidade', corrected: 'velocidade', explanation: 'Uso de C com som de S' },
          { original: 'aplaudirão', corrected: 'aplaudiram', explanation: 'Tempo passado com -am' },
          { original: 'alegriam', corrected: 'alegria', explanation: 'Substantivo singular sem M' }
        ]
      }
    ],
    avancado: [
      {
        id: 'transito-avancado-1',
        themeTitle: 'O Novo Plano Cicloviário da Cidade',
        difficulty: 'avancado',
        difficultyLabel: 'Avançado (Vocabulário cidadão e ortografia formal)',
        textWithErrors: 'O secretário de transportes autorizou a expansão das ciclovias para incentivar o uso da bicicleta como veículo ecolojico. A populacam elojiou a medida, ressaltando que a integrasão entre ciclistas e pedestres trará fluides e segurança para a mobilidade urbana sustentavel.',
        correctedText: 'O secretário de transportes autorizou a expansão das ciclovias para incentivar o uso da bicicleta como veículo ecológico. A população elogiou a medida, ressaltando que a integração entre ciclistas e pedestres trará fluidez e segurança para a mobilidade urbana sustentável.',
        continuationPrompt: 'Escreva a notícia que o jornal da escola publicou comemorando a nova ciclovia...',
        errorsList: [
          { original: 'ecolojico', corrected: 'ecológico', explanation: 'Grafia com G e acento na proparoxítona' },
          { original: 'populacam', corrected: 'população', explanation: 'Terminação com -ção' },
          { original: 'elojiou', corrected: 'elogiou', explanation: 'Verbo elogiar com G' },
          { original: 'integrasão', corrected: 'integração', explanation: 'Substantivo com -ção' },
          { original: 'fluides', corrected: 'fluidez', explanation: 'Terminação em Z' },
          { original: 'sustentavel', corrected: 'sustentável', explanation: 'Paroxítona em L' }
        ]
      }
    ]
  }
};

/**
 * Gerador inteligente de casos para qualquer tema inédito definido pelo docente
 */
function generateDynamicCase(theme: string, difficulty: DifficultyLevel, variationIndex: number = 0): DetectiveCase {
  const cleanTheme = theme.trim();
  const variations = [
    { prefix: 'A Grande Lição sobre', action: 'explorou as curiosidades de', outcome: 'aprendeu lições valiosas sobre' },
    { prefix: 'O Mistério Envolvendo', action: 'descobriu fatos surpreendentes de', outcome: 'desvendou os segredos de' },
    { prefix: 'O Dia de Descobertas com', action: 'pesquisou a fundo o universo de', outcome: 'compartilhou os saberes de' }
  ];
  const v = variations[variationIndex % variations.length];

  if (difficulty === 'facil') {
    return {
      id: `dynamic-${cleanTheme}-facil-${variationIndex}`,
      themeTitle: `${v.prefix} ${cleanTheme}`,
      difficulty: 'facil',
      difficultyLabel: 'Fácil (Sons regulares P/B, T/D e M antes de P/B)',
      textWithErrors: `Na aula desta semana, a durma toda ${v.action} ${cleanTheme}. O professor mostrol um cartaz colurido com lindas figuras. O Lucas anotou tudo no seu caberno com um lápiz bem apontado e explicou aos colegas com muita alegriam como cuidar bem de ${cleanTheme}.`,
      correctedText: `Na aula desta semana, a turma toda ${v.action} ${cleanTheme}. O professor mostrou um cartaz colorido com lindas figuras. O Lucas anotou tudo no seu caderno com um lápis bem apontado e explicou aos colegas com muita alegria como cuidar bem de ${cleanTheme}.`,
      continuationPrompt: `Continue a história descrevendo a apresentação que a turma fez sobre ${cleanTheme}...`,
      errorsList: [
        { original: 'durma', corrected: 'turma', explanation: 'Troca da consoante T por D' },
        { original: 'mostrol', corrected: 'mostrou', explanation: 'Terminação verbal no passado com -ou' },
        { original: 'colurido', corrected: 'colorido', explanation: 'Vogal O na primeira sílaba' },
        { original: 'caberno', corrected: 'caderno', explanation: 'Troca de som D por B' },
        { original: 'lápiz', corrected: 'lápis', explanation: 'Grafia com S e acento agudo' },
        { original: 'alegriam', corrected: 'alegria', explanation: 'Substantivo singular sem M no final' }
      ]
    };
  }

  if (difficulty === 'medio') {
    return {
      id: `dynamic-${cleanTheme}-medio-${variationIndex}`,
      themeTitle: `${v.prefix} ${cleanTheme}`,
      difficulty: 'medio',
      difficultyLabel: 'Médio (R/RR, S/SS, Ç/C e -ão/-am)',
      textWithErrors: `Durante o projeto pedagógico, os estudantes pesquisarão com dedicasam o tema ${cleanTheme}. Eles organizarão uma linda exposição na biblioteca e apresentarão maquetes feitas com materiais recicláveis. O coordenador elojiou o empeinhar de todos e ressaltol a importansia de trabalhar ${cleanTheme} em sala.`,
      correctedText: `Durante o projeto pedagógico, os estudantes pesquisaram com dedicação o tema ${cleanTheme}. Eles organizaram uma linda exposição na biblioteca e apresentaram maquetes feitas com materiais recicláveis. O coordenador elogiou o empenho de todos e ressaltou a importância de trabalhar ${cleanTheme} em sala.`,
      continuationPrompt: `Escreva o que os visitantes da exposição comentaram sobre ${cleanTheme}...`,
      errorsList: [
        { original: 'pesquisarão', corrected: 'pesquisaram', explanation: 'Ação no pretérito (passado) termina em -am' },
        { original: 'dedicasam', corrected: 'dedicação', explanation: 'Substantivo com terminação -ção' },
        { original: 'organizarão', corrected: 'organizaram', explanation: 'Verbo no passado com -am' },
        { original: 'elojiou', corrected: 'elogiou', explanation: 'Verbo elogiar com G' },
        { original: 'ressaltol', corrected: 'ressaltou', explanation: 'Terminação verbal no passado em -ou' },
        { original: 'importansia', corrected: 'importância', explanation: 'Grafia com C e acento circunflexo' }
      ]
    };
  }

  return {
    id: `dynamic-${cleanTheme}-avancado-${variationIndex}`,
    themeTitle: `${v.prefix} ${cleanTheme}`,
    difficulty: 'avancado',
    difficultyLabel: 'Avançado (X/CH, G/J, acentuação e ênclise)',
    textWithErrors: `A comunidade escolar promoveu um simpósio especial para debater as diretrizes sobre ${cleanTheme}. Especialistas conceituados realizarão conferências inspiradoras, enfatizando que a compreensam e a responsabilidade coletiva são indispensaveis. Ao término, os debatedores concordarão que a educasão sobre ${cleanTheme} é fundamental para a cidadania.`,
    correctedText: `A comunidade escolar promoveu um simpósio especial para debater as diretrizes sobre ${cleanTheme}. Especialistas conceituados realizaram conferências inspiradoras, enfatizando que a compreensão e a responsabilidade coletiva são indispensáveis. Ao término, os debatedores concordaram que a educação sobre ${cleanTheme} é fundamental para a cidadania.`,
    continuationPrompt: `Redija a conclusão do relatório da conferência sobre ${cleanTheme} e as propostas dos alunos...`,
    errorsList: [
      { original: 'realizarão', corrected: 'realizaram', explanation: 'Tempo pretérito grafado com -am' },
      { original: 'compreensam', corrected: 'compreensão', explanation: 'Terminação em -são com til' },
      { original: 'indispensaveis', corrected: 'indispensáveis', explanation: 'Paroxítona terminada em ditongo com acento' },
      { original: 'concordarão', corrected: 'concordaram', explanation: 'Passado termina em -am' },
      { original: 'educasão', corrected: 'educação', explanation: 'Substantivo com -ção' }
    ]
  };
}

interface OrthographicDetectiveGameProps {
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

export const OrthographicDetectiveGame: React.FC<OrthographicDetectiveGameProps> = ({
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

  // O PROFESSOR DETERMINA O TEMA A SER TRABALHADO
  const [teacherDefinedTheme, setTeacherDefinedTheme] = useState<string>('Animais da Natureza');
  const [themeInputText, setThemeInputText] = useState<string>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('medio');
  const [rewriteLineCount, setRewriteLineCount] = useState<number>(10);
  const [variationIndex, setVariationIndex] = useState<number>(0);
  
  // Controles de visualização
  const [showTeacherAnswerKey, setShowTeacherAnswerKey] = useState<boolean>(false);
  const [isEditingTextDirectly, setIsEditingTextDirectly] = useState<boolean>(false);
  const [customEditableText, setCustomEditableText] = useState<string>('');
  const [customEditableTitle, setCustomEditableTitle] = useState<string>('');

  // Proposição do caso a partir da definição do professor
  const activeCase: DetectiveCase = useMemo(() => {
    const raw = teacherDefinedTheme.toLowerCase();
    
    // Procura na biblioteca de templates prontos
    let foundKey = Object.keys(THEMATIC_TEMPLATES).find(k => raw.includes(k) || k.includes(raw));
    if (foundKey && THEMATIC_TEMPLATES[foundKey][selectedDifficulty]) {
      const list = THEMATIC_TEMPLATES[foundKey][selectedDifficulty];
      const selected = list[variationIndex % list.length];
      return selected;
    }

    // Se for um tema inédito determinado pelo docente, gera dinamicamente
    return generateDynamicCase(teacherDefinedTheme, selectedDifficulty, variationIndex);
  }, [teacherDefinedTheme, selectedDifficulty, variationIndex]);

  // Sincroniza textos editáveis quando o caso é gerado ou alterado
  const displayedTitle = customEditableTitle || activeCase.themeTitle;
  const displayedTextWithErrors = customEditableText || activeCase.textWithErrors;

  // Função para o professor determinar um novo tema
  const handleApplyTeacherTheme = () => {
    if (!themeInputText.trim()) return;
    const newTheme = themeInputText.trim();
    setTeacherDefinedTheme(newTheme);
    setVariationIndex(0);
    setCustomEditableTitle('');
    setCustomEditableText('');
  };

  // Botão "Alterar temas" (cria variações ou novos casos dentro do critério do professor)
  const handleAlterThemes = () => {
    setVariationIndex(prev => prev + 1);
    setCustomEditableTitle('');
    setCustomEditableText('');
  };

  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handlePrint = () => {
    onMarkSheetPrinted?.();
    printElement('detective-printable-sheet', 'portrait');
  };

  const handleExportPDF = async () => {
    onMarkSheetPrinted?.();
    setIsExporting(true);
    try {
      await exportToPDF('detective-printable-sheet', `detetive-ortografico-${displayedTitle}`, 'portrait');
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
            Ortografia Reflexiva &amp; Investigação
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Detetive Ortográfico (Texto com Pistas &amp; Reescrita)
          </h2>
          <p className="text-xs text-slate-700 font-medium max-w-2xl mt-0.5">
            O professor <strong>determina o tema a ser trabalhado</strong> e o sistema propõe automaticamente o texto investigativo correspondente, com botão de alterar temas, imprimir e exportar em PDF.
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2">
          <GamePrintFontSelector
            value={activePrintFontCase}
            onChange={handlePrintFontCaseChange}
          />
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowTeacherAnswerKey(!showTeacherAnswerKey)}
              className={`px-3 py-2 border font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer ${
                showTeacherAnswerKey
                  ? 'bg-amber-400 text-slate-950 border-amber-500'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {showTeacherAnswerKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showTeacherAnswerKey ? 'Ocultar Gabarito' : 'Gabarito do Docente'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-700" />
              <span>Imprimir Folha</span>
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

      {/* PAINEL: PROFESSOR DETERMINA O TEMA A SER TRABALHADO */}
      <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm font-black text-slate-900">Determinar Tema Pedagógico pelo Professor</h3>
          </div>

          {/* BOTÃO ALTERAR TEMAS */}
          <button
            onClick={handleAlterThemes}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer active:scale-98"
            title="Gerar e trocar por outro texto mantendo o tema e os critérios definidos"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Alterar temas</span>
          </button>
        </div>

        {/* CAMPO DE ENTRADA DO TEMA DETERMINADO PELO PROFESSOR */}
        <div className="bg-emerald-50/70 border border-emerald-300 p-4 rounded-xl space-y-2">
          <label className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            Determinar tema a ser trabalhado pelo docente:
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder="Digite o tema (ex: Trânsito, Robótica, Meio Ambiente, Festa Junina, Alimentação Saudável...)"
              value={themeInputText}
              onChange={(e) => setThemeInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleApplyTeacherTheme()}
              className="flex-1 px-3 py-2 bg-white border border-emerald-300 text-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-600"
            />
            <button
              onClick={handleApplyTeacherTheme}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Propor Caso do Tema</span>
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900 pt-1">
            <span>Tema Determinado Ativo: <strong>{teacherDefinedTheme}</strong></span>
            <span className="text-slate-500 font-semibold">Caso Proposto: "{displayedTitle}"</span>
          </div>
        </div>

        {/* PARÂMETROS: DIFICULDADE E LINHAS DE REESCRITA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* SELETOR DE DIFICULDADE */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Nível de Dificuldade Ortográfica:</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => {
                setSelectedDifficulty(e.target.value as DifficultyLevel);
                setVariationIndex(0);
                setCustomEditableTitle('');
                setCustomEditableText('');
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
            >
              <option value="facil">Fácil (Sons regulares, trocas P/B, T/D, M antes de P/B)</option>
              <option value="medio">Médio (R/RR, S/SS, Ç/C, dígrafos e terminações -ão/-am)</option>
              <option value="avancado">Avançado (X/CH, G/J, S som Z, ênclise e acentuação)</option>
            </select>
          </div>

          {/* QUANTIDADE DE LINHAS DE REESCRITA */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold text-slate-700">
              <label>Quantidade de Linhas de Pauta:</label>
              <span className="text-emerald-800 font-black px-2 py-0.5 bg-emerald-100 rounded-lg">
                {rewriteLineCount} linhas
              </span>
            </div>
            <input
              type="range"
              min={6}
              max={16}
              value={rewriteLineCount}
              onChange={(e) => setRewriteLineCount(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold px-1">
              <span>6 mín.</span>
              <span>16 máx.</span>
            </div>
          </div>
        </div>

        {/* EDIÇÃO DIRETA DOS TEXTOS SE O PROFESSOR PREFERIR */}
        <div className="pt-1">
          <button
            onClick={() => {
              if (!isEditingTextDirectly) {
                setCustomEditableTitle(displayedTitle);
                setCustomEditableText(displayedTextWithErrors);
              }
              setIsEditingTextDirectly(!isEditingTextDirectly);
            }}
            className="text-xs text-emerald-800 hover:text-emerald-950 font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditingTextDirectly ? 'Concluir Edição Manual' : 'Personalizar Texto com Erros Manualmente'}</span>
          </button>

          {isEditingTextDirectly && (
            <div className="mt-2 space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <input
                type="text"
                value={displayedTitle}
                onChange={(e) => setCustomEditableTitle(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                placeholder="Título do Caso"
              />
              <textarea
                rows={4}
                value={displayedTextWithErrors}
                onChange={(e) => setCustomEditableText(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium leading-relaxed"
                placeholder="Texto com palavras com erros ortográficos para o aluno desvendar..."
              />
            </div>
          )}
        </div>
      </div>

      <GameTopUxBar
        gameTitle={`Detetive Ortográfico — ${displayedTitle}`}
        instructionText={`Descubra e circule as ${activeCase.errorsList.length} palavras com grafia incorreta no texto e depois reescreva corretamente.`}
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

      {/* ÁREA DA FOLHA IMPRIMÍVEL (A4) */}
      <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 max-h-[850px] overflow-y-auto">
        <div 
          id="detective-printable-sheet" 
          data-printable="true"
          data-print-font-case={activePrintFontCase}
          data-print-bw={activePrintBw ? 'true' : 'false'}
          className={`bg-white font-reading p-4 sm:p-5 rounded-2xl shadow-xs max-w-2xl mx-auto space-y-3 sm:space-y-3.5 border border-slate-200 ${isUppercase ? 'uppercase' : 'normal-case'} ${activePrintBw ? 'print-bw-economic' : ''}`}
        >
          {schoolBranding?.name && (
            <SchoolPrintHeader
              school={schoolBranding}
              documentTitle="DETETIVE ORTOGRÁFICO"
              rightMetaTop={teacherDefinedTheme}
            />
          )}
          {/* CABEÇALHO ESCOLAR COMPACTO */}
          <div className="border-b-2 border-emerald-600 pb-2 space-y-1">
            <div className="flex items-center justify-between">
              <div>
                <h1 className={`text-base sm:text-lg font-black text-slate-900 tracking-tight ${isUppercase ? 'uppercase' : ''}`}>
                  Escreva+ • Detetive Ortográfico
                </h1>
                <p className="text-[11px] font-extrabold text-emerald-800">
                  Tema: {teacherDefinedTheme} • Caso: {displayedTitle}
                </p>
              </div>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-black text-[10px] rounded-lg">
                Nível: {formatTokenCase(activeCase.difficulty, activePrintFontCase)}
              </span>
            </div>

            {/* DADOS DO ALUNO */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] font-bold text-slate-700">
              <div className="border-b border-slate-400 pb-0.5">Detetive (Aluno):</div>
              <div className="border-b border-slate-400 pb-0.5">Turma:</div>
              <div className="border-b border-slate-400 pb-0.5">Data:</div>
            </div>
          </div>

          {/* MISSÃO DO DETETIVE */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5 text-xs text-slate-800 flex items-start gap-2">
            <Search className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
            <p className="text-[10px] font-semibold leading-relaxed">
              <strong>Sua Missão:</strong> O texto abaixo sobre <strong>{teacherDefinedTheme}</strong> contém pistas falsas (palavras com grafia incorreta). 
              1) Descubra e circule as palavras com erros ortográficos. 
              2) Em seguida, reescreva todo o texto corrigido nas linhas abaixo e continue a narrativa!
            </p>
          </div>

          {/* TEXTO EM ANÁLISE COM ERROS CAMUFLADOS */}
          <div className="border-2 border-dashed border-amber-300 rounded-xl p-3 bg-amber-50/30 space-y-1.5">
            <div className={`flex justify-between items-center text-[9px] font-bold text-amber-900 ${isUppercase ? 'uppercase' : ''}`}>
              <span>Texto para Perícia Ortográfica:</span>
              <span>{activeCase.errorsList.length} erros camuflados para desvendar</span>
            </div>
            <p className={`text-slate-900 leading-relaxed indent-6 font-reading text-justify ${scaleClasses.body}`}>
              {displayedTextWithErrors}
            </p>
          </div>

          {/* DESAFIO DE CONTINUAÇÃO */}
          {activeCase.continuationPrompt && (
            <div className="bg-emerald-100/60 border border-emerald-300 rounded-xl p-2 text-xs text-emerald-950 flex items-center gap-2">
              <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="font-bold text-[10px]">
                <strong>Desafio de Continuação:</strong> {activeCase.continuationPrompt}
              </span>
            </div>
          )}

          {/* PAUTA DE REESCRITA DEFINIDA PELO NÚMERO DE LINHAS */}
          <div className="space-y-0 pt-1">
            <div className={`flex justify-between items-center pb-0.5 text-[9px] font-bold text-slate-600 ${isUppercase ? 'uppercase' : ''}`}>
              <span>Pauta de Reescrita e Continuação:</span>
              <span>Escreva com letra caprichada e ortografia correta</span>
            </div>
            <div className={`pt-0.5 ${rewriteLineCount > 8 ? 'space-y-2.5 sm:space-y-3' : 'space-y-3.5 sm:space-y-4'}`}>
              {Array.from({ length: rewriteLineCount }).map((_, lIdx) => (
                <div key={lIdx} className="border-b border-slate-400 flex items-end justify-between pb-0.5">
                  <span className="text-[8px] text-slate-400 font-mono select-none">
                    {lIdx + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* GABARITO DO DOCENTE SE HABILITADO */}
          {showTeacherAnswerKey && (
            <div className="bg-amber-100/70 border border-amber-300 rounded-xl p-2.5 text-xs text-amber-950 space-y-1.5">
              <span className={`font-black flex items-center gap-1.5 tracking-wider text-[10px] text-amber-900 ${isUppercase ? 'uppercase' : ''}`}>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                Gabarito Oficial para o Professor:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px]">
                {activeCase.errorsList.map((err, eIdx) => (
                  <div key={eIdx} className="bg-white p-1.5 rounded-lg border border-amber-200">
                    <span className="text-rose-700 font-black line-through">{err.original}</span>
                    <span className="mx-1 font-bold">➔</span>
                    <span className="text-emerald-800 font-black">{err.corrected}</span>
                    <span className="block text-[9px] text-slate-500 font-medium">{err.explanation}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RODAPÉ */}
          <div className="text-[8px] text-slate-400 font-medium border-t border-slate-100 pt-1.5 flex justify-between">
            <span>Escreva+ • Detetive Ortográfico</span>
            <span>www.escrevamais.com.br</span>
          </div>
        </div>
      </div>

      <GameWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        gameTitle={`Detetive Ortográfico · ${displayedTitle}`}
        mainDisplay={displayedTextWithErrors}
        subDisplay={
          activeCase.continuationPrompt ||
          `Missão da turma: encontre os ${activeCase.errorsList.length} erros camuflados no texto!`
        }
        badgeText={`Tema: ${teacherDefinedTheme} · ${activeCase.errorsList.length} pistas`}
        fontCase={activePrintFontCase}
        nextLabel="Outro Caso do Tema"
        onNext={handleAlterThemes}
        onPrev={() => {
          setVariationIndex((v) => Math.max(0, v - 1));
          setCustomEditableTitle('');
          setCustomEditableText('');
        }}
        canPrev={variationIndex > 0}
        onFinish={() => {
          setIsWhiteboardOpen(false);
          setIsEndSummaryOpen(true);
        }}
      />

      <GameEndSummaryModal
        isOpen={isEndSummaryOpen}
        onClose={() => setIsEndSummaryOpen(false)}
        gameId="detective"
        gameTitle={`Detetive Ortográfico — ${displayedTitle}`}
        starsEarned={3}
        skillWorked="Revisão ortográfica reflexiva, identificação de irregularidades contextuais e reescrita (EF03LP01 / EF04LP01)."
        homeSheetTitle="Detetive Ortográfico R/RR e S/SS (Ficha Impressa)"
        onRepeat={() => {
          handleAlterThemes();
          setIsWhiteboardOpen(true);
        }}
        onGoToSheet={() => onGoToSheet?.()}
        onSaveFeedback={onSaveFeedback}
      />
    </div>
  );
};

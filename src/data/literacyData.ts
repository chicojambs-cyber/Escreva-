export interface LiteracyActivity {
  id: string;
  title: string;
  stage: 'Pré-Silábico' | 'Silábico Sem Valor' | 'Silábico Com Valor' | 'Silábico-Alfabético' | 'Alfabético Consolidado';
  bnccCode: string;
  bnccDescription: string;
  playfulType: 'Colorir e Identificar' | 'Ligar Som e Imagem' | 'Completar Sílabas' | 'Caça-Palavras / Palavra Secreta' | 'Poema & Rimas para Pintar' | 'Tirinha & Legenda';
  description: string;
  teacherGuide: string;
  theme: string;
  iconName: string;
  printableTask: {
    title: string;
    subtitle: string;
    instructionText: string;
    coloringGuide: string;
    items: {
      id: string;
      label: string;
      iconEmoji: string;
      soundTip: string;
      correctSyllable: string;
      options?: string[];
      rhymeTarget?: string;
      syllablesCount?: number;
      missingPart?: string;
      fullWord: string;
    }[];
    extraDrawTask: string;
    wordHuntGrid?: string[][];
  };
  evaluationCriteria: {
    id: string;
    question: string;
    bnccRef: string;
  }[];
}

// Helper utilities for procedural generation
function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomElements<T>(arr: T[], count: number): T[] {
  return shuffleArray(arr).slice(0, count);
}

const THEMES_BANK = [
  { theme: 'Mundo dos Animais da Savana', iconName: 'Smile', coloringColors: 'AZUL E AMARELO', heroEmoji: '🐘' },
  { theme: 'Fazenda Feliz dos Bichinhos', iconName: 'Sun', coloringColors: 'VERDE E MARROM', heroEmoji: '🐮' },
  { theme: 'Fundo do Mar e Criaturas Marinhas', iconName: 'Search', coloringColors: 'AZUL CLARO E LARANJA', heroEmoji: '🐬' },
  { theme: 'Aventura Espacial dos Astronautas', iconName: 'Compass', coloringColors: 'ROXO E DOURADO', heroEmoji: '🚀' },
  { theme: 'O Castelo Mágico do Rei Alfabeto', iconName: 'Shield', coloringColors: 'AMARELO E PRATA', heroEmoji: '👑' },
  { theme: 'O Circo Divertido das Palavras', iconName: 'Sparkles', coloringColors: 'VERMELHO E AZUL', heroEmoji: '🎪' },
  { theme: 'Jardim Encantado das Borboletas', iconName: 'Heart', coloringColors: 'ROSA E VERDE', heroEmoji: '🦋' },
  { theme: 'A Ilha dos Piratas e o Tesouro', iconName: 'Compass', coloringColors: 'DOURADO E PRETO', heroEmoji: '🏴‍☠️' },
  { theme: 'O Parque dos Brinquedos Mágicos', iconName: 'Sparkles', coloringColors: 'AMARELO E VERDE', heroEmoji: '🎡' },
  { theme: 'A Floresta Encantada e os Dinossauros', iconName: 'Tree', coloringColors: 'VERDE E VERMELHO', heroEmoji: '🦖' },
];

export function generateSimilarLiteracyActivity(currentActivity: LiteracyActivity): LiteracyActivity {
  const bnccKey = currentActivity.bnccCode;
  const timestamp = Date.now();
  const randomSuffix = Math.floor(Math.random() * 10000);
  const newId = `alf_${bnccKey.toLowerCase()}_gen_${timestamp}_${randomSuffix}`;
  const themeObj = getRandomElement(THEMES_BANK);

  // 1. EF01LP05: Vogais / Sons Iniciais
  if (bnccKey === 'EF01LP05') {
    const vowelBank: Record<string, { label: string; iconEmoji: string; fullWord: string }[]> = {
      'A': [
        { label: 'ABELHA', iconEmoji: '🐝', fullWord: 'ABELHA' },
        { label: 'ANEL', iconEmoji: '💍', fullWord: 'ANEL' },
        { label: 'AVIÃO', iconEmoji: '✈️', fullWord: 'AVIÃO' },
        { label: 'ARANHA', iconEmoji: '🕷️', fullWord: 'ARANHA' },
        { label: 'ABACAXI', iconEmoji: '🍍', fullWord: 'ABACAXI' },
        { label: 'ÁRVORE', iconEmoji: '🌳', fullWord: 'ÁRVORE' },
      ],
      'E': [
        { label: 'ELEFANTE', iconEmoji: '🐘', fullWord: 'ELEFANTE' },
        { label: 'ESCOVA', iconEmoji: '🪥', fullWord: 'ESCOVA' },
        { label: 'ESTRELA', iconEmoji: '⭐️', fullWord: 'ESTRELA' },
        { label: 'ESPELHO', iconEmoji: '🪞', fullWord: 'ESPELHO' },
        { label: 'ESCADA', iconEmoji: '🪜', fullWord: 'ESCADA' },
        { label: 'ESPADA', iconEmoji: '🗡️', fullWord: 'ESPADA' },
      ],
      'I': [
        { label: 'IGLU', iconEmoji: '🧊', fullWord: 'IGLU' },
        { label: 'ILHA', iconEmoji: '🏝️', fullWord: 'ILHA' },
        { label: 'ÍNDIO', iconEmoji: '🏹', fullWord: 'ÍNDIO' },
        { label: 'IOGA', iconEmoji: '🧘', fullWord: 'IOGA' },
        { label: 'IOGURTE', iconEmoji: '🥛', fullWord: 'IOGURTE' },
      ],
      'O': [
        { label: 'OVELHA', iconEmoji: '🐑', fullWord: 'OVELHA' },
        { label: 'ÓCULOS', iconEmoji: '👓', fullWord: 'ÓCULOS' },
        { label: 'OVO', iconEmoji: '🥚', fullWord: 'OVO' },
        { label: 'ÔNIBUS', iconEmoji: '🚌', fullWord: 'ÔNIBUS' },
        { label: 'OLHO', iconEmoji: '👁️', fullWord: 'OLHO' },
        { label: 'ONDA', iconEmoji: '🌊', fullWord: 'ONDA' },
      ],
      'U': [
        { label: 'URSO', iconEmoji: '🐻', fullWord: 'URSO' },
        { label: 'UVA', iconEmoji: '🍇', fullWord: 'UVA' },
        { label: 'UMBU', iconEmoji: '🍈', fullWord: 'UMBU' },
        { label: 'UNICÓRNIO', iconEmoji: '🦄', fullWord: 'UNICÓRNIO' },
        { label: 'UNHA', iconEmoji: '💅', fullWord: 'UNHA' },
      ]
    };

    const distractors = [
      { label: 'BOLA', iconEmoji: '⚽', soundTip: '/B/ de BOLA', correctSyllable: 'BO', options: ['B', 'E', 'O'], fullWord: 'BOLA' },
      { label: 'GATO', iconEmoji: '🐱', soundTip: '/G/ de GATO', correctSyllable: 'GA', options: ['G', 'A', 'E'], fullWord: 'GATO' },
      { label: 'DADO', iconEmoji: '🎲', soundTip: '/D/ de DADO', correctSyllable: 'DA', options: ['D', 'A', 'O'], fullWord: 'DADO' },
      { label: 'SAPO', iconEmoji: '🐸', soundTip: '/S/ de SAPO', correctSyllable: 'SA', options: ['S', 'A', 'O'], fullWord: 'SAPO' },
      { label: 'MALA', iconEmoji: '🧳', soundTip: '/M/ de MALA', correctSyllable: 'MA', options: ['M', 'A', 'O'], fullWord: 'MALA' },
    ];

    const vowelsKeys = ['A', 'E', 'I', 'O', 'U'];
    const selectedVowel = getRandomElement(vowelsKeys);
    const targetItems = getRandomElements(vowelBank[selectedVowel], 3).map((it, idx) => ({
      id: `it_${selectedVowel}_${idx}_${timestamp}`,
      label: it.label,
      iconEmoji: it.iconEmoji,
      soundTip: `/${selectedVowel}/ de ${it.label}`,
      correctSyllable: selectedVowel,
      options: shuffleArray([selectedVowel, getRandomElement(vowelsKeys.filter(v => v !== selectedVowel)), getRandomElement(vowelsKeys.filter(v => v !== selectedVowel))]),
      syllablesCount: 2,
      fullWord: it.fullWord,
    }));

    const distractorItems = getRandomElements(distractors, 2).map((it, idx) => ({
      ...it,
      id: `it_dis_${idx}_${timestamp}`,
    }));

    const allItems = shuffleArray([...targetItems, ...distractorItems]);

    return {
      id: newId,
      stage: 'Pré-Silábico',
      bnccCode: 'EF01LP05',
      bnccDescription: currentActivity.bnccDescription,
      playfulType: 'Colorir e Identificar',
      title: `Caça às Vogais Mágicas: Letra ${selectedVowel} no ${themeObj.theme}`,
      theme: themeObj.theme,
      iconName: themeObj.iconName,
      description: `Identificar as palavras que começam com a vogal ${selectedVowel} no cenário "${themeObj.theme}" e pintar apenas os desenhos corretos.`,
      teacherGuide: `Peça para a criança sustentar o som da primeira vogal (ex: ${selectedVowel}${selectedVowel}${selectedVowel}). Entregue lápis de cor para pintar com capricho.`,
      printableTask: {
        title: `A CAÇA ÀS VOGAIS MÁGICAS (LETRA ${selectedVowel})`,
        subtitle: `Nível Pré-Silábico • Consciência Fonológica (${themeObj.theme})`,
        instructionText: `1. FALE O NOME DE CADA DESENHO EM VOZ ALTA.\n2. PINTE APENAS OS DESENHOS QUE COMEÇAM COM A LETRA ${selectedVowel}.\n3. CUBRA O PONTILHADO DA LETRA ${selectedVowel} EM CAIXA ALTA.`,
        coloringGuide: ` Pinte com capricho as figuras com a letra ${selectedVowel}! Use cores bem vivas (${themeObj.coloringColors}).`,
        items: allItems,
        extraDrawTask: ` DESENHE UM OBJETO OU BICHINHO QUE COMECE COM A LETRA ${selectedVowel} E ESCREVA A LETRA AO LADO!`,
      },
      evaluationCriteria: [
        { id: `cr_1_${timestamp}`, question: `Diferenciou o som inicial /${selectedVowel}/ na fala?`, bnccRef: 'EF01LP05' },
        { id: `cr_2_${timestamp}`, question: `Cobriu o traçado da letra ${selectedVowel} com precisão motora?`, bnccRef: 'EF01LP10' },
        { id: `cr_3_${timestamp}`, question: 'Realizou a pintura seletiva apenas das figuras com a vogal estudada?', bnccRef: 'EF01LP08' },
      ],
    };
  }

  // 2. EF01LP10: Diferenciação entre Letras, Números e Símbolos
  if (bnccKey === 'EF01LP10') {
    const lettersPool = [
      { label: 'LETRA A', iconEmoji: '🅰️', val: 'A' },
      { label: 'LETRA B', iconEmoji: '🦁', val: 'B' },
      { label: 'LETRA M', iconEmoji: '🎪', val: 'M' },
      { label: 'LETRA S', iconEmoji: '⭐️', val: 'S' },
      { label: 'LETRA R', iconEmoji: '🪐', val: 'R' },
      { label: 'LETRA P', iconEmoji: '🎈', val: 'P' },
      { label: 'LETRA T', iconEmoji: '🎯', val: 'T' },
      { label: 'LETRA V', iconEmoji: '⛵', val: 'V' },
    ];
    const numbersPool = [
      { label: 'NÚMERO 5', iconEmoji: '🔢', val: '5' },
      { label: 'NÚMERO 7', iconEmoji: '🔢', val: '7' },
      { label: 'NÚMERO 3', iconEmoji: '🔢', val: '3' },
      { label: 'NÚMERO 9', iconEmoji: '🔢', val: '9' },
    ];

    const chosenLetters = getRandomElements(lettersPool, 3);
    const chosenNumbers = getRandomElements(numbersPool, 2);

    const items = shuffleArray([
      ...chosenLetters.map((l, i) => ({
        id: `l_${i}_${timestamp}`,
        label: l.label,
        iconEmoji: l.iconEmoji,
        soundTip: `Letra ${l.val}`,
        correctSyllable: l.val,
        syllablesCount: 1,
        fullWord: l.val,
      })),
      ...chosenNumbers.map((n, i) => ({
        id: `n_${i}_${timestamp}`,
        label: n.label,
        iconEmoji: n.iconEmoji,
        soundTip: `Número ${n.val}`,
        correctSyllable: n.val,
        syllablesCount: 1,
        fullWord: n.val,
      })),
    ]);

    return {
      id: newId,
      stage: 'Pré-Silábico',
      bnccCode: 'EF01LP10',
      bnccDescription: currentActivity.bnccDescription,
      playfulType: 'Ligar Som e Imagem',
      title: `Trilha das Letras x Números no ${themeObj.theme}`,
      theme: themeObj.theme,
      iconName: themeObj.iconName,
      description: `Ajudar os personagens no cenário "${themeObj.theme}" a separar LETRAS de NÚMEROS e símbolos.`,
      teacherGuide: 'Trabalhe a discriminação visual. A criança deve pintar apenas os quadros que contêm LETRAS.',
      printableTask: {
        title: `TRILHA DAS LETRAS E NÚMEROS (${themeObj.heroEmoji})`,
        subtitle: `Diferenciação Visual • BNCC EF01LP10 (${themeObj.theme})`,
        instructionText: '1. PINTE APENAS AS CASINHAS QUE POSSUEM LETRAS.\n2. FAÇA UM X NOS NÚMEROS DE COR VERMELHA.\n3. CIRCULE A LETRA INICIAL DO SEU NOME.',
        coloringGuide: ` Pinte o mascote (${themeObj.heroEmoji}) e as casinhas com LETRAS nas cores ${themeObj.coloringColors}!`,
        items,
        extraDrawTask: ' ESCREVA 3 LETRAS DO SEU NOME DENTRO DAS ESTRELAS MÁGICAS!',
      },
      evaluationCriteria: [
        { id: `cr_1_${timestamp}`, question: 'Distinguiu visualmente letras de números e símbolos?', bnccRef: 'EF01LP10' },
        { id: `cr_2_${timestamp}`, question: 'Identificou letras do alfabeto e a inicial do seu próprio nome?', bnccRef: 'EF01LP02' },
      ],
    };
  }

  // 3. EF01LP08: Contagem de sílabas e palmas
  if (bnccKey === 'EF01LP08') {
    const syllableBank = [
      { label: 'SOL', iconEmoji: '☀️', soundTip: 'SOL (1 palma)', correctSyllable: '1', syllablesCount: 1, fullWord: 'SOL' },
      { label: 'PATO', iconEmoji: '🦆', soundTip: 'PA-TO (2 palmas)', correctSyllable: '2', syllablesCount: 2, fullWord: 'PATO' },
      { label: 'GATO', iconEmoji: '🐱', soundTip: 'GA-TO (2 palmas)', correctSyllable: '2', syllablesCount: 2, fullWord: 'GATO' },
      { label: 'VACA', iconEmoji: '🐮', soundTip: 'VA-CA (2 palmas)', correctSyllable: '2', syllablesCount: 2, fullWord: 'VACA' },
      { label: 'MACACO', iconEmoji: '🐒', soundTip: 'MA-CA-CO (3 palmas)', correctSyllable: '3', syllablesCount: 3, fullWord: 'MACACO' },
      { label: 'PIPOCA', iconEmoji: '🍿', soundTip: 'PI-PO-CA (3 palmas)', correctSyllable: '3', syllablesCount: 3, fullWord: 'PIPOCA' },
      { label: 'CORUJA', iconEmoji: '🦉', soundTip: 'CO-RU-JA (3 palmas)', correctSyllable: '3', syllablesCount: 3, fullWord: 'CORUJA' },
      { label: 'BORBOLETA', iconEmoji: '🦋', soundTip: 'BOR-BO-LE-TA (4 palmas)', correctSyllable: '4', syllablesCount: 4, fullWord: 'BORBOLETA' },
      { label: 'TARTARUGA', iconEmoji: '🐢', soundTip: 'TAR-TA-RU-GA (4 palmas)', correctSyllable: '4', syllablesCount: 4, fullWord: 'TARTARUGA' },
      { label: 'HIPOPÓTAMO', iconEmoji: '🦛', soundTip: 'HI-PO-PÓ-TA-MO (5 palmas)', correctSyllable: '5', syllablesCount: 5, fullWord: 'HIPOPÓTAMO' },
    ];

    const selectedSyllableItems = getRandomElements(syllableBank, 4).map((it, idx) => ({
      ...it,
      id: `syll_${idx}_${timestamp}`,
    }));

    return {
      id: newId,
      stage: 'Silábico Sem Valor',
      bnccCode: 'EF01LP08',
      bnccDescription: currentActivity.bnccDescription,
      playfulType: 'Completar Sílabas',
      title: `O Trem das Sílabas e Palmas no ${themeObj.theme}`,
      theme: themeObj.theme,
      iconName: 'Train',
      description: `Bater palmas para contar quantas sílabas cada palavra tem no cenário "${themeObj.theme}" e pintar os vagões do trem.`,
      teacherGuide: 'Incentive os alunos a baterem palmas e marcarem as bolinhas das sílabas ritmo a ritmo.',
      printableTask: {
        title: `O TREM DAS SÍLABAS (${themeObj.heroEmoji})`,
        subtitle: `Segmentação Silábica Rítmica • (${themeObj.theme})`,
        instructionText: '1. FALE O NOME DO DESENHO BANTENDO PALMAS PARA CADA PEDAÇO.\n2. PINTE O NÚMERO DE VAGÕES QUE CORRESPONDE ÀS PALMAS!\n3. DESENHE UMA BOLINHA PARA CADA IMPULSO DE VOZ.',
        coloringGuide: ` Pinte a locomotiva e cada vagão das sílabas com cores bem vivas (${themeObj.coloringColors})!`,
        items: selectedSyllableItems,
        extraDrawTask: ' DESENHE O SEU BRINQUEDO FAVORITO E PINTE QUADRINHOS PARA CADA PEDAÇO DO NOME DELE!',
      },
      evaluationCriteria: [
        { id: `cr_1_${timestamp}`, question: 'Segmentou oralmente as palavras em sílabas com apoio das palmas?', bnccRef: 'EF01LP08' },
        { id: `cr_2_${timestamp}`, question: 'Relacionou a quantidade de impulsos de voz ao número de vagões coloridos?', bnccRef: 'EF01LP09' },
      ],
    };
  }

  // 4. EF01LP07: Detetive das Vogais Guias / Valor Sonoro
  if (bnccKey === 'EF01LP07') {
    const vowelGuideBank = [
      { label: 'SAPO', iconEmoji: '🐸', soundTip: 'S [A] - P [O]', correctSyllable: 'A-O', missingPart: 'S _ P _', fullWord: 'SAPO' },
      { label: 'PIPOCA', iconEmoji: '🍿', soundTip: 'P [I] - P [O] - C [A]', correctSyllable: 'I-O-A', missingPart: 'P _ P _ C _', fullWord: 'PIPOCA' },
      { label: 'VACA', iconEmoji: '🐮', soundTip: 'V [A] - C [A]', correctSyllable: 'A-A', missingPart: 'V _ C _', fullWord: 'VACA' },
      { label: 'CORUJA', iconEmoji: '🦉', soundTip: 'C [O] - R [U] - J [A]', correctSyllable: 'O-U-A', missingPart: 'C _ R _ J _', fullWord: 'CORUJA' },
      { label: 'TUBARÃO', iconEmoji: '🦈', soundTip: 'T [U] - B [A] - R [ÃO]', correctSyllable: 'U-A-ÃO', missingPart: 'T _ B _ R _ _', fullWord: 'TUBARÃO' },
      { label: 'PEIXE', iconEmoji: '🐟', soundTip: 'P [EI] - X [E]', correctSyllable: 'EI-E', missingPart: 'P _ _ X _', fullWord: 'PEIXE' },
      { label: 'POLVO', iconEmoji: '🐙', soundTip: 'P [O] L - V [O]', correctSyllable: 'O-O', missingPart: 'P _ L V _', fullWord: 'POLVO' },
      { label: 'BALEIA', iconEmoji: '🐳', soundTip: 'B [A] - L [EI] - [A]', correctSyllable: 'A-EI-A', missingPart: 'B _ L _ _ _', fullWord: 'BALEIA' },
      { label: 'TUCANO', iconEmoji: '🦜', soundTip: 'T [U] - C [A] - N [O]', correctSyllable: 'U-A-O', missingPart: 'T _ C _ N _', fullWord: 'TUCANO' },
      { label: 'BOLO', iconEmoji: '🎂', soundTip: 'B [O] - L [O]', correctSyllable: 'O-O', missingPart: 'B _ L _', fullWord: 'BOLO' },
      { label: 'GATO', iconEmoji: '🐱', soundTip: 'G [A] - T [O]', correctSyllable: 'A-O', missingPart: 'G _ T _', fullWord: 'GATO' },
    ];

    const chosenVowelItems = getRandomElements(vowelGuideBank, 4).map((it, idx) => ({
      ...it,
      id: `vg_${idx}_${timestamp}`,
    }));

    return {
      id: newId,
      stage: 'Silábico Com Valor',
      bnccCode: 'EF01LP07',
      bnccDescription: currentActivity.bnccDescription,
      playfulType: 'Completar Sílabas',
      title: `Detetive das Vogais no ${themeObj.theme}`,
      theme: themeObj.theme,
      iconName: 'Search',
      description: `Encontrar as VOGAIS guias faltantes nos elementos do tema "${themeObj.theme}".`,
      teacherGuide: 'Estimule a percepção do som das vogais em cada sílaba emitida (ex: GAAA-TOOO).',
      printableTask: {
        title: `DETETIVE DAS VOGAIS (${themeObj.heroEmoji})`,
        subtitle: `Reconhecimento do Valor Sonoro das Vogais • (${themeObj.theme})`,
        instructionText: '1. FALE O NOME DO DESENHO DEVAGAR.\n2. DESCUBRA QUAIS VOGAIS (A - E - I - O - U) FALTAM NAS ESTRELINHAS.\n3. PINTE OS DESENHOS.',
        coloringGuide: ` Pinte a lupa do detetive de DOURADO e as estrelinhas das vogais nas cores ${themeObj.coloringColors}!`,
        items: chosenVowelItems,
        extraDrawTask: ' DESENHE UMA FIGURA E ESCREVA APENAS AS VOGAIS QUE VOCÊ ESCUTA QUANDO FALA O NOME DELA!',
      },
      evaluationCriteria: [
        { id: `cr_1_${timestamp}`, question: 'Reconheceu o som das vogais predominantemente em cada sílaba?', bnccRef: 'EF01LP07' },
        { id: `cr_2_${timestamp}`, question: 'Registrou as vogais correspondentes no espaço das palavras?', bnccRef: 'EF01LP08' },
      ],
    };
  }

  // 5. EF12LP01: Grafema-Fonema / Completar Sílabas
  if (bnccKey === 'EF12LP01') {
    const syllableFillBank = [
      { label: 'MALA', iconEmoji: '🧳', soundTip: '[MA] - LA', correctSyllable: 'MA', missingPart: '_ _ LA', options: ['MA', 'PA', 'FA'], syllablesCount: 2, fullWord: 'MALA' },
      { label: 'FACA', iconEmoji: '🔪', soundTip: '[FA] - CA', correctSyllable: 'FA', missingPart: '_ _ CA', options: ['FA', 'VA', 'MA'], syllablesCount: 2, fullWord: 'FACA' },
      { label: 'VELA', iconEmoji: '⛵', soundTip: '[VE] - LA', correctSyllable: 'VE', missingPart: '_ _ LA', options: ['VE', 'FE', 'PE'], syllablesCount: 2, fullWord: 'VELA' },
      { label: 'DADO', iconEmoji: '🎲', soundTip: '[DA] - DO', correctSyllable: 'DA', missingPart: '_ _ DO', options: ['DA', 'TA', 'BA'], syllablesCount: 2, fullWord: 'DADO' },
      { label: 'BONECA', iconEmoji: '🪆', soundTip: '[BO] - NE - CA', correctSyllable: 'BO', missingPart: '_ _ NE CA', options: ['BO', 'PO', 'MO'], syllablesCount: 3, fullWord: 'BONECA' },
      { label: 'PATO', iconEmoji: '🦆', soundTip: '[PA] - TO', correctSyllable: 'PA', missingPart: '_ _ TO', options: ['PA', 'BA', 'TA'], syllablesCount: 2, fullWord: 'PATO' },
      { label: 'DOCE', iconEmoji: '🍬', soundTip: '[DO] - CE', correctSyllable: 'DO', missingPart: '_ _ CE', options: ['DO', 'TO', 'BO'], syllablesCount: 2, fullWord: 'DOCE' },
      { label: 'BOLO', iconEmoji: '🎂', soundTip: '[BO] - LO', correctSyllable: 'BO', missingPart: '_ _ LO', options: ['BO', 'PO', 'MO'], syllablesCount: 2, fullWord: 'BOLO' },
      { label: 'PIPOCA', iconEmoji: '🍿', soundTip: '[PI] - PO - CA', correctSyllable: 'PI', missingPart: '_ _ PO CA', options: ['PI', 'VI', 'FI'], syllablesCount: 3, fullWord: 'PIPOCA' },
      { label: 'SAPO', iconEmoji: '🐸', soundTip: '[SA] - PO', correctSyllable: 'SA', missingPart: '_ _ PO', options: ['SA', 'FA', 'VA'], syllablesCount: 2, fullWord: 'SAPO' },
      { label: 'CANETA', iconEmoji: '🖊️', soundTip: '[CA] - NE - TA', correctSyllable: 'CA', missingPart: '_ _ NE TA', options: ['CA', 'FA', 'VA'], syllablesCount: 3, fullWord: 'CANETA' },
    ];

    const chosenFillItems = getRandomElements(syllableFillBank, 4).map((it, idx) => ({
      ...it,
      id: `sf_${idx}_${timestamp}`,
    }));

    return {
      id: newId,
      stage: 'Silábico-Alfabético',
      bnccCode: 'EF12LP01',
      bnccDescription: currentActivity.bnccDescription,
      playfulType: 'Completar Sílabas',
      title: `Desafio das Sílabas Secretas no ${themeObj.theme}`,
      theme: themeObj.theme,
      iconName: 'Shield',
      description: `Completar as sílabas faltantes (consoante + vogal) na missão do tema "${themeObj.theme}".`,
      teacherGuide: 'Fortaleça a transição para a escrita alfabética total, incentivando a pronúncia da sílaba completa.',
      printableTask: {
        title: `MISSÃO DAS SÍLABAS SECRETAS (${themeObj.heroEmoji})`,
        subtitle: `Correspondência Alfabética • (${themeObj.theme})`,
        instructionText: '1. VEJA O DESENHO E DESCUBRA A SÍLABA INICIAL.\n2. ESCREVA A SÍLABA CORRETA NO ESPAÇO FALTANTE.\n3. PINTE OS DESENHOS.',
        coloringGuide: ` Pinte o escudo com as sílabas certas nas cores ${themeObj.coloringColors}!`,
        items: chosenFillItems,
        extraDrawTask: ' ESCREVA A PALAVRA COMPLETA DE UMA DAS FIGURAS E PINTE A SUA ESTRELA DE CAMPEÃO!',
      },
      evaluationCriteria: [
        { id: `cr_1_${timestamp}`, question: 'Diferenciou as consoantes de som próximo nas escolhas das opções?', bnccRef: 'EF12LP01' },
        { id: `cr_2_${timestamp}`, question: 'Completou a sílaba inteira (consoante + vogal) com clareza gráfica?', bnccRef: 'EF01LP02' },
      ],
    };
  }

  // 6. EF01LP09: Comparação de Sílabas Iniciais
  if (bnccKey === 'EF01LP09') {
    const startSyllableBank = [
      { label: 'BOLO', iconEmoji: '🎂', soundTip: 'BO', correctSyllable: 'BO', options: ['BO', 'BA', 'BU'], syllablesCount: 2, fullWord: 'BOLO' },
      { label: 'PIPOCA', iconEmoji: '🍿', soundTip: 'PI', correctSyllable: 'PI', options: ['PI', 'PA', 'PO'], syllablesCount: 3, fullWord: 'PIPOCA' },
      { label: 'MALA', iconEmoji: '🧳', soundTip: 'MA', correctSyllable: 'MA', options: ['MA', 'ME', 'MO'], syllablesCount: 2, fullWord: 'MALA' },
      { label: 'VAPOR', iconEmoji: '🚢', soundTip: 'VA', correctSyllable: 'VA', options: ['VA', 'VE', 'VI'], syllablesCount: 2, fullWord: 'VAPOR' },
      { label: 'COROA', iconEmoji: '👑', soundTip: 'CO', correctSyllable: 'CO', options: ['CO', 'CA', 'CU'], syllablesCount: 3, fullWord: 'COROA' },
      { label: 'FADA', iconEmoji: '🧚‍♀️', soundTip: 'FA', correctSyllable: 'FA', options: ['FA', 'FE', 'FI'], syllablesCount: 2, fullWord: 'FADA' },
      { label: 'REI', iconEmoji: '🤴', soundTip: 'RE', correctSyllable: 'RE', options: ['RE', 'RI', 'RO'], syllablesCount: 1, fullWord: 'REI' },
      { label: 'MÁGICA', iconEmoji: '🪄', soundTip: 'MA', correctSyllable: 'MA', options: ['MA', 'ME', 'MO'], syllablesCount: 3, fullWord: 'MÁGICA' },
      { label: 'SAPATO', iconEmoji: '👞', soundTip: 'SA', correctSyllable: 'SA', options: ['SA', 'SE', 'SO'], syllablesCount: 3, fullWord: 'SAPATO' },
      { label: 'TARTARUGA', iconEmoji: '🐢', soundTip: 'TA', correctSyllable: 'TA', options: ['TA', 'TE', 'TO'], syllablesCount: 4, fullWord: 'TARTARUGA' },
    ];

    const chosenStartItems = getRandomElements(startSyllableBank, 4).map((it, idx) => ({
      ...it,
      id: `ss_${idx}_${timestamp}`,
    }));

    return {
      id: newId,
      stage: 'Silábico-Alfabético',
      bnccCode: 'EF01LP09',
      bnccDescription: currentActivity.bnccDescription,
      playfulType: 'Caça-Palavras / Palavra Secreta',
      title: `Guardião das Sílabas Iniciais no ${themeObj.theme}`,
      theme: themeObj.theme,
      iconName: 'Compass',
      description: `Identificar e ligar a primeira sílaba de cada figura no cenário do "${themeObj.theme}".`,
      teacherGuide: 'Peça para os alunos pronunciarem a primeira sílaba de cada ilustração e ligarem à moeda correta.',
      printableTask: {
        title: `O GUARDIÃO DAS SÍLABAS (${themeObj.heroEmoji})`,
        subtitle: `Comparação de Sons Iniciais • (${themeObj.theme})`,
        instructionText: '1. PRONUNCIE A PRIMEIRA SÍLABA DE CADA ILUSTRAÇÃO.\n2. LIGUE A ILUSTRAÇÃO À SÍLABA CORRETA DENTRO DA MOEDA.\n3. PINTE OS DESENHOS.',
        coloringGuide: ` Pinte as moedas de DOURADO e as figuras nas cores ${themeObj.coloringColors}!`,
        items: chosenStartItems,
        extraDrawTask: ' DESENHE SEU ELEMENTO FAVORITO E ESCREVA A PRIMEIRA SÍLABA DAELE!',
      },
      evaluationCriteria: [
        { id: `cr_1_${timestamp}`, question: 'Identificou a sílaba inicial das ilustrações?', bnccRef: 'EF01LP09' },
        { id: `cr_2_${timestamp}`, question: 'Comparou a grafia das sílabas e associou ao fonema correto?', bnccRef: 'EF12LP01' },
      ],
    };
  }

  // 7. EF01LP13: Poemas e Rimas
  if (bnccKey === 'EF01LP13') {
    const rhymePairs = [
      {
        p1: { label: 'BORBOLETA', iconEmoji: '🦋', soundTip: 'Rima com VIOLETA', correctSyllable: 'ETA', rhymeTarget: 'VIOLETA', fullWord: 'BORBOLETA' },
        p2: { label: 'VIOLETA', iconEmoji: '🌸', soundTip: 'Rima com BORBOLETA', correctSyllable: 'ETA', rhymeTarget: 'BORBOLETA', fullWord: 'VIOLETA' },
      },
      {
        p1: { label: 'GATO', iconEmoji: '🐱', soundTip: 'Rima com PATO', correctSyllable: 'ATO', rhymeTarget: 'PATO', fullWord: 'GATO' },
        p2: { label: 'PATO', iconEmoji: '🦆', soundTip: 'Rima com GATO', correctSyllable: 'ATO', rhymeTarget: 'GATO', fullWord: 'PATO' },
      },
      {
        p1: { label: 'BOLA', iconEmoji: '⚽', soundTip: 'Rima com MOLA', correctSyllable: 'OLA', rhymeTarget: 'MOLA', fullWord: 'BOLA' },
        p2: { label: 'MOLA', iconEmoji: '🌀', soundTip: 'Rima com BOLA', correctSyllable: 'OLA', rhymeTarget: 'BOLA', fullWord: 'MOLA' },
      },
      {
        p1: { label: 'SOL', iconEmoji: '☀️', soundTip: 'Rima com GIRASSOL', correctSyllable: 'OL', rhymeTarget: 'GIRASSOL', fullWord: 'SOL' },
        p2: { label: 'GIRASSOL', iconEmoji: '🌻', soundTip: 'Rima com SOL', correctSyllable: 'OL', rhymeTarget: 'SOL', fullWord: 'GIRASSOL' },
      },
      {
        p1: { label: 'JANELA', iconEmoji: '🪟', soundTip: 'Rima com PANELA', correctSyllable: 'ELA', rhymeTarget: 'PANELA', fullWord: 'JANELA' },
        p2: { label: 'PANELA', iconEmoji: '🥘', soundTip: 'Rima com JANELA', correctSyllable: 'ELA', rhymeTarget: 'JANELA', fullWord: 'PANELA' },
      },
    ];

    const chosenPairs = getRandomElements(rhymePairs, 2);
    const rhymeItems = [
      { ...chosenPairs[0].p1, id: `rh_1_${timestamp}` },
      { ...chosenPairs[0].p2, id: `rh_2_${timestamp}` },
      { ...chosenPairs[1].p1, id: `rh_3_${timestamp}` },
      { ...chosenPairs[1].p2, id: `rh_4_${timestamp}` },
    ];

    return {
      id: newId,
      stage: 'Alfabético Consolidado',
      bnccCode: 'EF01LP13',
      bnccDescription: currentActivity.bnccDescription,
      playfulType: 'Poema & Rimas para Pintar',
      title: `O Poema das Rimas Lúdicas no ${themeObj.theme}`,
      theme: themeObj.theme,
      iconName: 'Heart',
      description: `Identificar rimas e sons finais iguais no poema do tema "${themeObj.theme}".`,
      teacherGuide: 'Leia a quadrinha rimada em voz alta enfatizando o som final idêntico das palavras.',
      printableTask: {
        title: `O POEMA DAS RIMAS (${themeObj.heroEmoji})`,
        subtitle: `Consciência Fonológica e Rimas • (${themeObj.theme})`,
        instructionText: '1. LEIA O POEMA JUNTO COM A PROFESSORA.\n2. PINTE DA MESMA COR AS PALAVRAS QUE RIMAM.\n3. DESENHE A ILUSTRAÇÃO DA POESIA.',
        coloringGuide: ` Pinte os pares de rima com a mesma cor alegre (${themeObj.coloringColors})!`,
        items: rhymeItems,
        extraDrawTask: ' DESENHE UMA FIGURA E ESCREVA UMA PALAVRA QUE RIME COM ELA!',
      },
      evaluationCriteria: [
        { id: `cr_1_${timestamp}`, question: 'Reconheceu a rima sonora nas sílabas finais das palavras?', bnccRef: 'EF01LP13' },
        { id: `cr_2_${timestamp}`, question: 'Realizou a leitura e associação correta dos pares de rima?', bnccRef: 'EF12LP05' },
      ],
    };
  }

  // 8. EF12LP05: Tirinhas e Quadrinhos Lúdicos
  if (bnccKey === 'EF12LP05') {
    const mascotsPool = [
      {
        title: `A Tirinha do Cãozinho Pipoca no ${themeObj.theme}`,
        items: [
          { id: `m_1_${timestamp}`, label: 'QUADRINHO 1', iconEmoji: '🐶', soundTip: 'O cãozinho achou um presente mágico!', correctSyllable: 'INÍCIO', fullWord: 'INÍCIO' },
          { id: `m_2_${timestamp}`, label: 'QUADRINHO 2', iconEmoji: '🎁', soundTip: 'A caixa começou a brilhar e mexer!', correctSyllable: 'MEIO', fullWord: 'MEIO' },
          { id: `m_3_${timestamp}`, label: 'QUADRINHO 3 (DESENHE!)', iconEmoji: '🎨', soundTip: 'Desenhe e escreva no balão!', correctSyllable: 'DESFECHO', fullWord: 'DESFECHO' },
        ],
        drawInstruction: ' DÊ UM NOME ENGRAÇADO PARA O SEU GIBI E ASSINE COMO AUTOR(A)!',
      },
      {
        title: `A Tirinha do Robô Zitto no ${themeObj.theme}`,
        items: [
          { id: `r_1_${timestamp}`, label: 'QUADRINHO 1', iconEmoji: '🤖', soundTip: 'O robô encontrou um botão piscando!', correctSyllable: 'INÍCIO', fullWord: 'INÍCIO' },
          { id: `r_2_${timestamp}`, label: 'QUADRINHO 2', iconEmoji: '🔘', soundTip: 'Apertou o botão e começou a dançar!', correctSyllable: 'MEIO', fullWord: 'MEIO' },
          { id: `r_3_${timestamp}`, label: 'QUADRINHO 3 (DESENHE!)', iconEmoji: '🎨', soundTip: 'Desenhe a reação do robô e escreva a fala!', correctSyllable: 'DESFECHO', fullWord: 'DESFECHO' },
        ],
        drawInstruction: ' DÊ UM TÍTULO INCRÍVEL PARA A SUA HISTÓRIA EM QUADRINHOS!',
      },
      {
        title: `A Tirinha do Dinossauro Rex no ${themeObj.theme}`,
        items: [
          { id: `d_1_${timestamp}`, label: 'QUADRINHO 1', iconEmoji: '🦖', soundTip: 'O dinossauro achou um ovo gigante!', correctSyllable: 'INÍCIO', fullWord: 'INÍCIO' },
          { id: `d_2_${timestamp}`, label: 'QUADRINHO 2', iconEmoji: '🥚', soundTip: 'O ovo deu uma batidinha: nhac!', correctSyllable: 'MEIO', fullWord: 'MEIO' },
          { id: `d_3_${timestamp}`, label: 'QUADRINHO 3 (DESENHE!)', iconEmoji: '🎨', soundTip: 'Desenhe o que nasceu do ovo e escreva a fala!', correctSyllable: 'DESFECHO', fullWord: 'DESFECHO' },
        ],
        drawInstruction: ' PINTE O DINOSSAURO E CRIE UMA CAPA PARA SEU GIBI!',
      },
    ];

    const mascotStory = getRandomElement(mascotsPool);

    return {
      id: newId,
      stage: 'Alfabético Consolidado',
      bnccCode: 'EF12LP05',
      bnccDescription: currentActivity.bnccDescription,
      playfulType: 'Tirinha & Legenda',
      title: mascotStory.title,
      theme: themeObj.theme,
      iconName: 'Image',
      description: `Completar o último quadrinho da tirinha no cenário do "${themeObj.theme}" desenhando e escrevendo a fala.`,
      teacherGuide: 'Trabalhe a sequência narrativa (início, meio e fim) com linguagem verbal e não-verbal.',
      printableTask: {
        title: `A TIRINHA ILUSTRADA (${themeObj.heroEmoji})`,
        subtitle: `Produção Textual e Quadrinhos • (${themeObj.theme})`,
        instructionText: '1. LEIA OS DOIS PRIMEIROS QUADRINHOS DA HISTÓRIA.\n2. DESENHE O DESFECHO DA HISTÓRIA NO 3º QUADRINHO VAZIO.\n3. ESCREVA A FALA DENTRO DO BALÃO.',
        coloringGuide: ` Pinte todos os quadros com cores bonitas (${themeObj.coloringColors})!`,
        items: mascotStory.items,
        extraDrawTask: mascotStory.drawInstruction,
      },
      evaluationCriteria: [
        { id: `cr_1_${timestamp}`, question: 'Criou o desfecho da narrativa mantendo coerência com o início e meio?', bnccRef: 'EF12LP05' },
        { id: `cr_2_${timestamp}`, question: 'Escreveu a fala no balão com escrita alfabética legível?', bnccRef: 'EF01LP02' },
      ],
    };
  }

  // Fallback for any other custom BNCC code or unknown key:
  const itemsToShuffle = currentActivity.printableTask?.items || [];
  const shuffledItems = shuffleArray([...itemsToShuffle]).map((item, idx) => ({
    ...item,
    id: `item_gen_${idx}_${timestamp}`,
  }));

  return {
    ...currentActivity,
    id: newId,
    title: `${currentActivity.title} (${themeObj.theme})`,
    theme: themeObj.theme,
    printableTask: {
      ...currentActivity.printableTask,
      subtitle: `${currentActivity.printableTask.subtitle} • (${themeObj.theme})`,
      items: shuffledItems,
      extraDrawTask: ` DESENHE UM NOVO ELEMENTO DO ${themeObj.theme.toUpperCase()} E ESCREVA O NOME DELE!`,
    },
    evaluationCriteria: currentActivity.evaluationCriteria.map((cr, idx) => ({
      ...cr,
      id: `cr_gen_${idx}_${timestamp}`,
    })),
  };
}

export const LITERACY_STAGES = [
  {
    id: 'Pré-Silábico',
    name: 'Estágio 1: Sons, Vogais e Garatujas Lúdicas',
    description: 'Apropriação do fonema inicial, discriminação visual e traçado das vogais com elementos para colorir.',
    bnccCodes: ['EF01LP05', 'EF01LP10'],
    color: 'bg-pink-500 text-pink-900 border-pink-300',
    badgeBg: 'bg-pink-100 text-pink-800 border-pink-300',
  },
  {
    id: 'Silábico Sem Valor',
    name: 'Estágio 2: O Trem das Sílabas e Sons Iniciais',
    description: 'Contagem de sílabas (palmas), diferenciação de letras e numerais, associação desenho-som.',
    bnccCodes: ['EF01LP08', 'EF01LP09'],
    color: 'bg-amber-500 text-amber-900 border-amber-300',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  {
    id: 'Silábico Com Valor',
    name: 'Estágio 3: Detetive dos Sons e Vogais Guias',
    description: 'Representação de cada sílaba pela sua vogal ou consoante principal, identificando o valor sonoro.',
    bnccCodes: ['EF01LP07', 'EF01LP08'],
    color: 'bg-emerald-500 text-emerald-900 border-emerald-300',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  {
    id: 'Silábico-Alfabético',
    name: 'Estágio 4: Completar Sílabas & Palavra Secreta',
    description: 'Transição da lógica silábica para alfabética, completando encontros consonantais e sílabas simples (V, C, B, P, T, D).',
    bnccCodes: ['EF01LP02', 'EF12LP01'],
    color: 'bg-indigo-500 text-indigo-900 border-indigo-300',
    badgeBg: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  },
  {
    id: 'Alfabético Consolidado',
    name: 'Estágio 5: Rimas, Caça-Palavras e Quadrinhos Lúdicos',
    description: 'Leitura fluida de palavras e frases curtas, identificação de rimas em poemas e criação de legendas ilustradas.',
    bnccCodes: ['EF01LP13', 'EF12LP05'],
    color: 'bg-purple-500 text-purple-900 border-purple-300',
    badgeBg: 'bg-purple-100 text-purple-800 border-purple-300',
  },
];

export const LITERACY_ACTIVITIES: LiteracyActivity[] = [
  // --- ESTÁGIO 1: PRÉ-SILÁBICO ---
  {
    id: 'alf_ps_01',
    title: 'A Caça às Vogais Mágicas e o Desenho do Sol',
    stage: 'Pré-Silábico',
    bnccCode: 'EF01LP05',
    bnccDescription: 'Reconhecer o sistema de escrita alfabética como representação dos sons da fala.',
    playfulType: 'Colorir e Identificar',
    theme: 'Mundo dos Animais e Natureza',
    iconName: 'Sun',
    description: 'Identificar a letra inicial VOGAL de cada imagem e colorir apenas os desenhos que começam com o som da letra A.',
    teacherGuide: 'Peça para a criança falar o nome do desenho em voz alta sustentando a primeira vogal (AAAA-belha). Entregue lápis de cor amarelo e azul.',
    printableTask: {
      title: 'A CAÇA ÀS VOGAIS MÁGICAS (LETRA A)',
      subtitle: 'Nível Pré-Silábico • Consciência Fonológica Inicial',
      instructionText: '1. FALE O NOME DE CADA DESENHO EM VOZ ALTA.\n2. PINTE APENAS OS DESENHOS QUE COMEÇAM COM A LETRA A.\n3. CUBRA O PONTILHADO DA LETRA A EM CAIXA ALTA.',
      coloringGuide: ' Pinte de AMARELO as figuras com som inicial A. Pinte o Sol de LARANJA!',
      items: [
        { id: 'item_1', label: 'ABELHA', iconEmoji: '🐝', soundTip: '/A/ de ABELHA', correctSyllable: 'A', options: ['A', 'E', 'O'], syllablesCount: 3, fullWord: 'ABELHA' },
        { id: 'item_2', label: 'BOLA', iconEmoji: '⚽', soundTip: '/B/ de BOLA', correctSyllable: 'BO', options: ['B', 'A', 'O'], syllablesCount: 2, fullWord: 'BOLA' },
        { id: 'item_3', label: 'ANEL', iconEmoji: '💍', soundTip: '/A/ de ANEL', correctSyllable: 'A', options: ['A', 'I', 'U'], syllablesCount: 2, fullWord: 'ANEL' },
        { id: 'item_4', label: 'AVIÃO', iconEmoji: '✈️', soundTip: '/A/ de AVIÃO', correctSyllable: 'A', options: ['A', 'E', 'O'], syllablesCount: 3, fullWord: 'AVIÃO' },
        { id: 'item_5', label: 'GATO', iconEmoji: '🐱', soundTip: '/G/ de GATO', correctSyllable: 'GA', options: ['G', 'A', 'E'], syllablesCount: 2, fullWord: 'GATO' },
      ],
      extraDrawTask: ' DESENHE UM OBJETO OU ANIMAL QUE COMECE COM A LETRA A E PINTE BEM BONITO!',
    },
    evaluationCriteria: [
      { id: 'cr_1', question: 'Diferenciou o som inicial /A/ de outros sons na fala?', bnccRef: 'EF01LP05' },
      { id: 'cr_2', question: 'Conseguiu cobrir o traçado da letra A em caixa alta sem sair da linha?', bnccRef: 'EF01LP10' },
      { id: 'cr_3', question: 'Realizou a pintura seletiva apenas das figuras corretas?', bnccRef: 'EF01LP08' },
    ],
  },
  {
    id: 'alf_ps_02',
    title: 'Labirinto das Letras x Números com Bichinhos',
    stage: 'Pré-Silábico',
    bnccCode: 'EF01LP10',
    bnccDescription: 'Nomear as letras do alfabeto e diferenciar símbolos gráficos de números e imagens.',
    playfulType: 'Ligar Som e Imagem',
    theme: 'Circo e Brincadeiras',
    iconName: 'Smile',
    description: 'Separar letras de números e símbolos gráficos ajudando o leãozinho a chegar ao circo pintando o caminho das letras.',
    teacherGuide: 'Trabalhe a discriminação visual de símbolos. A criança deve usar giz de cera para traçar o caminho colorido apenas com LETRAS.',
    printableTask: {
      title: 'LABIRINTO DAS LETRAS DO LEÃOZINHO',
      subtitle: 'Diferenciação entre Letras, Números e Símbolos',
      instructionText: '1. PINTE APENAS AS CASINHAS QUE TÊM LETRAS PARA AJUDAR O LEÃO A CHEGAR AO CIRCO.\n2. CIRCULE OS NÚMEROS DE VERMELHO.',
      coloringGuide: ' Pinte o Leãozinho de MARROM e a Lona do Circo de VERMELHO E AMARLO!',
      items: [
        { id: 'item_l1', label: 'LETRA B', iconEmoji: '🦁', soundTip: 'Letra B', correctSyllable: 'B', syllablesCount: 1, fullWord: 'B' },
        { id: 'item_l2', label: 'NÚMERO 5', iconEmoji: '🔢', soundTip: 'Número', correctSyllable: '5', syllablesCount: 1, fullWord: '5' },
        { id: 'item_l3', label: 'LETRA M', iconEmoji: '🎪', soundTip: 'Letra M', correctSyllable: 'M', syllablesCount: 1, fullWord: 'M' },
        { id: 'item_l4', label: 'LETRA P', iconEmoji: '🎈', soundTip: 'Letra P', correctSyllable: 'P', syllablesCount: 1, fullWord: 'P' },
      ],
      extraDrawTask: ' ESCREVA AS 3 PRIMEIRAS LETRAS DO SEU NOME DENTRO DOS BALÕES DE FESTA!',
    },
    evaluationCriteria: [
      { id: 'cr_1', question: 'Distinguiu visualmente letras de números e símbolos?', bnccRef: 'EF01LP10' },
      { id: 'cr_2', question: 'Identificou as letras do seu próprio nome?', bnccRef: 'EF01LP02' },
    ],
  },

  // --- ESTÁGIO 2: SILÁBICO SEM VALOR ---
  {
    id: 'alf_ss_01',
    title: 'O Trem das Sílabas e Contagem de Palmas',
    stage: 'Silábico Sem Valor',
    bnccCode: 'EF01LP08',
    bnccDescription: 'Relacionar elementos sonoros às suas representações escritas e segmentar palavras em sílabas.',
    playfulType: 'Completar Sílabas',
    theme: 'Transportes e Viagens',
    iconName: 'Train',
    description: 'Bater palmas para contar quantas sílabas (pedaços) cada palavra tem e pintar o número de vagões do trem correspondente.',
    teacherGuide: 'Oriente a criança a bater palmas a cada emissão de voz (BA-TA-TA = 3 palmas). Ela vai pintar 3 vagões do trem.',
    printableTask: {
      title: 'O TREM DAS SÍLABAS (CONTAGEM DE PALMAS)',
      subtitle: 'Segmentação Silábica e Consciência Fonológica',
      instructionText: '1. FALE A PALAVRA BANTENDO PALMAS PARA CADA PEDAÇO.\n2. PINTE O NÚMERO DE VAGÕES QUE CORRESPONDE ÀS PALMAS!\n3. DESENHE UMA BOLINHA PARA CADA SÍLABA.',
      coloringGuide: ' Pinte a Locomotiva de AZUL e cada vagão de uma cor diferente!',
      items: [
        { id: 'item_t1', label: 'BIPLANO (AVIAO)', iconEmoji: '✈️', soundTip: 'A-VI-ÃO (3 palmas)', correctSyllable: '3', syllablesCount: 3, fullWord: 'AVIÃO' },
        { id: 'item_t2', label: 'PATO', iconEmoji: '🦆', soundTip: 'PA-TO (2 palmas)', correctSyllable: '2', syllablesCount: 2, fullWord: 'PATO' },
        { id: 'item_t3', label: 'BORBOLETA', iconEmoji: '🦋', soundTip: 'BOR-BO-LE-TA (4 palmas)', correctSyllable: '4', syllablesCount: 4, fullWord: 'BORBOLETA' },
        { id: 'item_t4', label: 'SOL', iconEmoji: '☀️', soundTip: 'SOL (1 palma)', correctSyllable: '1', syllablesCount: 1, fullWord: 'SOL' },
      ],
      extraDrawTask: ' DESENHE O SEU BRINQUEDO FAVORITO E PINTE QUADRINHOS PARA CADA PEDAÇO DO NOME DELE!',
    },
    evaluationCriteria: [
      { id: 'cr_1', question: 'Segmentou oralmente as palavras em sílabas via apoio rítmico (palmas)?', bnccRef: 'EF01LP08' },
      { id: 'cr_2', question: 'Associou a quantidade de impulsos de voz ao número de vagões para colorir?', bnccRef: 'EF01LP09' },
    ],
  },

  // --- ESTÁGIO 3: SILÁBICO COM VALOR ---
  {
    id: 'alf_sv_01',
    title: 'O Detetive das Vogais Guias nos Bichinhos',
    stage: 'Silábico Com Valor',
    bnccCode: 'EF01LP07',
    bnccDescription: 'Identificar fonemas e sua representação gráfica focando no valor sonoro das vogais nas sílabas.',
    playfulType: 'Completar Sílabas',
    theme: 'Fazendinha e Floresta',
    iconName: 'Search',
    description: 'Completar o nome dos animais colocando as VOGAIS certas que faltam dentro das estrelinhas de cada palavra.',
    teacherGuide: 'Incentive o aluno a ouvir a vogal predominante de cada pedaço (GAA-TOO ➔ A - O). Coloque as vogais A, E, I, O, U em destaque colorido.',
    printableTask: {
      title: 'O DETETIVE DAS VOGAIS NOS BICHINHOS',
      subtitle: 'Compreensão do Valor Sonoro das Vogais',
      instructionText: '1. OBSERVE A FIGURA E FALE O NOME DEVAGAR.\n2. DESCUBRA QUAIS VOGAIS (A - E - I - O - U) FALTAM NAS ESTRELINHAS.\n3. PINTE OS BICHINHOS DA FAZENDINHA.',
      coloringGuide: ' Pinte as estrelinhas de AMARELO depois que escrever a vogal correta!',
      items: [
        { id: 'item_v1', label: 'SAPO', iconEmoji: '🐸', soundTip: 'S [A] - P [O]', correctSyllable: 'A-O', missingPart: 'S _ P _', fullWord: 'SAPO' },
        { id: 'item_v2', label: 'PIPOCA', iconEmoji: '🍿', soundTip: 'P [I] - P [O] - C [A]', correctSyllable: 'I-O-A', missingPart: 'P _ P _ C _', fullWord: 'PIPOCA' },
        { id: 'item_v3', label: 'VACA', iconEmoji: '🐮', soundTip: 'V [A] - C [A]', correctSyllable: 'A-A', missingPart: 'V _ C _', fullWord: 'VACA' },
        { id: 'item_v4', label: 'CORUJA', iconEmoji: '🦉', soundTip: 'C [O] - R [U] - J [A]', correctSyllable: 'O-U-A', missingPart: 'C _ R _ J _', fullWord: 'CORUJA' },
      ],
      extraDrawTask: ' LIGUE CADA ANIMAL AO SEU SOM E PINTE O CABO DA LUPA DE VERDE!',
    },
    evaluationCriteria: [
      { id: 'cr_1', question: 'Reconheceu o som das vogais em cada sílaba falada?', bnccRef: 'EF01LP07' },
      { id: 'cr_2', question: 'Ecreveu a vogal correspondente na posição correta da palavra?', bnccRef: 'EF01LP08' },
    ],
  },

  // --- ESTÁGIO 4: SILÁBICO-ALFABÉTICO ---
  {
    id: 'alf_sa_01',
    title: 'Completando a Sílaba Faltante e Palavra Secreta',
    stage: 'Silábico-Alfabético',
    bnccCode: 'EF12LP01',
    bnccDescription: 'Ler e escrever palavras com correspondências regulares diretas (B, P, T, D, M, N, V, F).',
    playfulType: 'Completar Sílabas',
    theme: 'Super-Heróis e Missões',
    iconName: 'Shield',
    description: 'Ajudar o Super-Herói a completar as sílabas que caíram do escudo para formar palavras com B, P, T e D.',
    teacherGuide: 'Esta atividade fortalece a transição para a escrita alfabética total. Mostre as opções de sílabas (BA, BE, BI, BO, BU, PA, PE, PI, PO, PU).',
    printableTask: {
      title: 'MISSÃO SUPER-HERÓI: A PALAVRA SECRETA',
      subtitle: 'Correspondência Grafema-Fonema em Sílabas Simples',
      instructionText: '1. VEJA O DESENHO E ENCONTRE A SÍLABA QUE FALTA NO QUADRO DE DICAS.\n2. ESCREVA A SÍLABA DENTRO DO ESCUDO DO SUPER-HERÓI.\n3. PINTE A CAPA DO HERÓI DE VERMELHO!',
      coloringGuide: ' Pinte os escudos com as sílabas certas de DOURADO!',
      items: [
        { id: 'item_sh1', label: 'BONECA', iconEmoji: '🪆', soundTip: '[BO] - NE - CA', correctSyllable: 'BO', missingPart: '_ _ NE CA', options: ['BO', 'PO', 'MO'], syllablesCount: 3, fullWord: 'BONECA' },
        { id: 'item_sh2', label: 'PATO', iconEmoji: '🦆', soundTip: '[PA] - TO', correctSyllable: 'PA', missingPart: '_ _ TO', options: ['PA', 'BA', 'TA'], syllablesCount: 2, fullWord: 'PATO' },
        { id: 'item_sh3', label: 'TARTARUGA', iconEmoji: '🐢', soundTip: '[TAR] - TA - RU - GA', correctSyllable: 'TAR', missingPart: '_ _ _ TA RU GA', options: ['TAR', 'PAR', 'BAR'], syllablesCount: 4, fullWord: 'TARTARUGA' },
        { id: 'item_sh4', label: 'DOCE', iconEmoji: '🍬', soundTip: '[DO] - CE', correctSyllable: 'DO', missingPart: '_ _ CE', options: ['DO', 'TO', 'BO'], syllablesCount: 2, fullWord: 'DOCE' },
      ],
      extraDrawTask: ' ESCREVA A PALAVRA INTEIRA DE UMA DAS FIGURAS E PINTE A SUA ESTRELA DE CAMPEÃO!',
    },
    evaluationCriteria: [
      { id: 'cr_1', question: 'Diferenciou as consoantes de som próximo (P/B e T/D)?', bnccRef: 'EF12LP01' },
      { id: 'cr_2', question: 'Completou a sílaba inteira (consoante + vogal) e não apenas uma letra isolada?', bnccRef: 'EF01LP02' },
    ],
  },
  {
    id: 'alf_sa_02',
    title: 'A Caça às Sílabas no Baú do Tesouro Pirata',
    stage: 'Silábico-Alfabético',
    bnccCode: 'EF01LP09',
    bnccDescription: 'Comparar palavras, identificando semelhanças e diferenças entre sons e letras em sílabas iniciais.',
    playfulType: 'Caça-Palavras / Palavra Secreta',
    theme: 'Piratas e Tesouros',
    iconName: 'Compass',
    description: 'Encontrar e ligar a sílaba inicial das palavras no mapa do tesouro até chegar ao baú pirata.',
    teacherGuide: 'Peça para os alunos circularem a sílaba inicial de cada item no mapa e colorirem o baú do tesouro.',
    printableTask: {
      title: 'O MAPA DO TESOURO DAS SÍLABAS',
      subtitle: 'Identificação de Sílabas Iniciais e Leitura',
      instructionText: '1. LEIA A PRIMEIRA SÍLABA DE CADA FIGURA.\n2. LIGUE A FIGURA À SÍLABA CORRESPONDENTE DENTRO DA MOEDA DE OURO.\n3. PINTE O BAÚ DO TESOURO!',
      coloringGuide: ' Pinte as moedas de ouro de AMARELO e as joias de VERMELHO E VERDE!',
      items: [
        { id: 'item_pir1', label: 'BOLO', iconEmoji: '🎂', soundTip: 'BO', correctSyllable: 'BO', options: ['BO', 'BA', 'BU'], syllablesCount: 2, fullWord: 'BOLO' },
        { id: 'item_pir2', label: 'PIPOCA', iconEmoji: '🍿', soundTip: 'PI', correctSyllable: 'PI', options: ['PI', 'PA', 'PO'], syllablesCount: 3, fullWord: 'PIPOCA' },
        { id: 'item_pir3', label: 'MALA', iconEmoji: '🧳', soundTip: 'MA', correctSyllable: 'MA', options: ['MA', 'ME', 'MO'], syllablesCount: 2, fullWord: 'MALA' },
        { id: 'item_pir4', label: 'VAPOR', iconEmoji: '🚢', soundTip: 'VA', correctSyllable: 'VA', options: ['VA', 'VE', 'VI'], syllablesCount: 2, fullWord: 'VAPOR' },
      ],
      extraDrawTask: ' DESENHE SEU PRÓPRIO TESOURO E ESCREVA O NOME DELE COM LETRA BEM CAPRICHADA!',
    },
    evaluationCriteria: [
      { id: 'cr_1', question: 'Identificou corretamente a sílaba inicial das figuras?', bnccRef: 'EF01LP09' },
      { id: 'cr_2', question: 'Realizou a leitura das sílabas isoladas no mapa do tesouro?', bnccRef: 'EF12LP01' },
    ],
  },

  // --- ESTÁGIO 5: ALFABÉTICO CONSOLIDADO ---
  {
    id: 'alf_ac_01',
    title: 'O Poema das Rimas Divertidas para Colorir',
    stage: 'Alfabético Consolidado',
    bnccCode: 'EF01LP13',
    bnccDescription: 'Reconhecer rimas e aliterações em textos poéticos e versos curtos.',
    playfulType: 'Poema & Rimas para Pintar',
    theme: 'Poesia Lúdica e Literatura Infantil',
    iconName: 'Heart',
    description: 'Ler as rimas da quadrinha, colorir as palavras que terminam com o mesmo som e ilustrar a cena da poesia.',
    teacherGuide: 'Leia a quadrinha em voz alta rtmica com os alunos. Destaque as terminações sonoras iguais (ATO / ATO: Gato - Rato - Pato).',
    printableTask: {
      title: 'O POEMA DAS RIMAS DO GATO E DO PATO',
      subtitle: 'Consciência Fonológica e Rimas na Poesia Infantil',
      instructionText: '1. LEIA O POEMA ABAIXO COM A SUA PROFESSORA.\n2. PINTE DA MESMA COR AS PALAVRAS QUE RIMAM (QUE TERMINAM COM O MESMO SOM).\n3. DESENHE OS PERSONAGENS DENTRO DO QUADRO POÉTICO.',
      coloringGuide: ' Pinte as palavras que rimam com a sua cor favorita!',
      items: [
        { id: 'item_p1', label: 'GATO', iconEmoji: '🐱', soundTip: 'Rima com PATO', correctSyllable: 'ATO', rhymeTarget: 'PATO', fullWord: 'GATO' },
        { id: 'item_p2', label: 'PATO', iconEmoji: '🦆', soundTip: 'Rima com GATO', correctSyllable: 'ATO', rhymeTarget: 'GATO', fullWord: 'PATO' },
        { id: 'item_p3', label: 'SAPATO', iconEmoji: '👞', soundTip: 'Rima com PRATO', correctSyllable: 'ATO', rhymeTarget: 'PRATO', fullWord: 'SAPATO' },
        { id: 'item_p4', label: 'BOLA', iconEmoji: '⚽', soundTip: 'Rima com MOLA', correctSyllable: 'OLA', rhymeTarget: 'MOLA', fullWord: 'BOLA' },
      ],
      extraDrawTask: ' ILUSTRE O POEMA: DESENHE O GATO USANDO UM SAPATO JUNTO COM O PATO!',
    },
    evaluationCriteria: [
      { id: 'cr_1', question: 'Identificou a rima sonora nas palavras finais dos versos?', bnccRef: 'EF01LP13' },
      { id: 'cr_2', question: 'Realizou a leitura autônoma ou guiada da quadrinha poética?', bnccRef: 'EF12LP05' },
    ],
  },
  {
    id: 'alf_ac_02',
    title: 'Caça-Palavras Lúdico de Figuras do Parque',
    stage: 'Alfabético Consolidado',
    bnccCode: 'EF12LP01',
    bnccDescription: 'Ler palavras com precisão e rapidez em jogos fonológicos e caça-palavras visuais.',
    playfulType: 'Caça-Palavras / Palavra Secreta',
    theme: 'Parque de Diversões',
    iconName: 'Sparkles',
    description: 'Encontrar o nome de 5 brinquedos do parque escondidos na grade de letras e colorir os brinquedos na folha.',
    teacherGuide: 'Forneça marcadores coloridos. O caça-palavras possui apenas palavras na horizontal e vertical de esquerda para direita.',
    printableTask: {
      title: 'CAÇA-PALAVRAS LÚDICO DO PARQUE',
      subtitle: 'Localização de Palavras com Correspondência Alfabética',
      instructionText: '1. VEJA AS FIGURAS DOS BRINQUEDOS DO PARQUE.\n2. PROCURE O NOME DE CADA UM NO CAÇA-PALAVRAS E CIRCULE COM LÁPIS COLORIDO.\n3. PINTE OS BRINQUEDOS.',
      coloringGuide: ' Pinte cada palavra encontrada de uma cor bem alegre!',
      items: [
        { id: 'item_cp1', label: 'PIPOCA', iconEmoji: '🍿', soundTip: 'P-I-P-O-C-A', correctSyllable: 'PIPOCA', fullWord: 'PIPOCA' },
        { id: 'item_cp2', label: 'BOLA', iconEmoji: '⚽', soundTip: 'B-O-L-A', correctSyllable: 'BOLA', fullWord: 'BOLA' },
        { id: 'item_cp3', label: 'PATINETE', iconEmoji: '🛴', soundTip: 'P-A-T-I-N-E-T-E', correctSyllable: 'PATINETE', fullWord: 'PATINETE' },
        { id: 'item_cp4', label: 'DOCE', iconEmoji: '🍭', soundTip: 'D-O-C-E', correctSyllable: 'DOCE', fullWord: 'DOCE' },
      ],
      extraDrawTask: ' ESCREVA UMA FRASE SOBRE O SEU BRINQUEDO FAVORITO DO PARQUE!',
      wordHuntGrid: [
        ['P', 'I', 'P', 'O', 'C', 'A', 'X', 'B'],
        ['O', 'M', 'A', 'L', 'A', 'Z', 'U', 'O'],
        ['P', 'A', 'T', 'I', 'N', 'E', 'T', 'E'],
        ['B', 'O', 'L', 'A', 'K', 'J', 'R', 'L'],
        ['D', 'O', 'C', 'E', 'V', 'N', 'F', 'A'],
      ],
    },
    evaluationCriteria: [
      { id: 'cr_1', question: 'Realizou a varredura visual e decodificação das letras da palavra?', bnccRef: 'EF12LP01' },
      { id: 'cr_2', question: 'Ecreveu a frase final mantendo espaçamento entre as palavras (segmentação)?', bnccRef: 'EF01LP02' },
    ],
  },
  {
    id: 'alf_ac_03',
    title: 'Criando a Tirinha do Mascote e Balões de Fala',
    stage: 'Alfabético Consolidado',
    bnccCode: 'EF12LP05',
    bnccDescription: 'Planejar e produzir textos curtos em tirinhas e quadrinhos com imagens e linguagem verbal.',
    playfulType: 'Tirinha & Legenda',
    theme: 'Histórias em Quadrinhos e Animação',
    iconName: 'Image',
    description: 'Completar o último quadrinho da história desenhando a reação do mascote e escrever o diálogo dentro do balão de fala.',
    teacherGuide: 'Trabalhe o conceito de sequência narrativa (início, meio e fim) com linguagem verbal e não-verbal em tirinhas.',
    printableTask: {
      title: 'A TIRINHA ILUSTRADA DO MASCOTE PIPOCA',
      subtitle: 'Produção Textual Lúdica em Histórias em Quadrinhos',
      instructionText: '1. LEIA OS DOIS PRIMEIROS QUADRINHOS DA HISTÓRIA.\n2. DESENHE O DESFECHO DA HISTÓRIA NO 3º QUADRINHO VAZIO.\n3. ESCREVA O QUE O MASCOTE FALA DENTRO DO BALÃO.',
      coloringGuide: ' Pinte todos os quadrinhos bem coloridos para virar um Gibi de verdade!',
      items: [
        { id: 'item_tir1', label: 'QUADRINHO 1', iconEmoji: '🐶', soundTip: 'O cãozinho achou um osso mágico!', correctSyllable: 'INÍCIO', fullWord: 'INÍCIO' },
        { id: 'item_tir2', label: 'QUADRINHO 2', iconEmoji: '✨', soundTip: 'O osso começou a brilhar!', correctSyllable: 'MEIO', fullWord: 'MEIO' },
        { id: 'item_tir3', label: 'QUADRINHO 3 (DESENHE!)', iconEmoji: '🎨', soundTip: 'Escreva a fala no balão', correctSyllable: 'DESFECHO', fullWord: 'DESFECHO' },
      ],
      extraDrawTask: ' DÊ UM NOME ENGRAÇADO PARA A SUA HISTÓRIA EM QUADRINHOS E ASSINE COMO AUTOR(A)!',
    },
    evaluationCriteria: [
      { id: 'cr_1', question: 'Criou o desfecho da narrativa mantendo coerência com os quadros anteriores?', bnccRef: 'EF12LP05' },
      { id: 'cr_2', question: 'Escreveu a fala dentro do balão com escrita alfabética legível?', bnccRef: 'EF01LP02' },
    ],
  },
];

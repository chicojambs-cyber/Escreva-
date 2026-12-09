import { Activity, GradeLevel } from '../types';

export interface PsychogenesisSubHypothesis {
  id: string;
  macroLevel: 'Pré-Silábica' | 'Silábica' | 'Silábica-Alfabética' | 'Alfabética';
  subTitle: string;
  characterization: string;
  practicalExample: string;
  expectedPointBId: string;
  expectedPointBName: string;
  pedagogicalObjective: string;
  bnccSkills: string[];
  suggestedActivityType: string;
}

export const PSYCHOGENESIS_SUB_HYPOTHESES: PsychogenesisSubHypothesis[] = [
  // --- PRÉ-SILÁBICA ---
  {
    id: 'ps_grafismo_primitivo',
    macroLevel: 'Pré-Silábica',
    subTitle: 'Grafismo Primitivo',
    characterization: 'Predomínio de rabiscos, garatujas e pseudo-letras. A utilização de grafias convencionais é um intento inicial.',
    practicalExample: '✍️ ~~~ ~~~ (rabiscos e desenhos simples)',
    expectedPointBId: 'ps_sem_controle_qtd',
    expectedPointBName: 'Pré-Silábica: Escrita sem Controle de Quantidade',
    pedagogicalObjective: 'Diferenciar desenho de escrita, reconhecer letras do próprio nome e realizar decalque/traçado de vogais.',
    bnccSkills: ['EF01LP05', 'EF01LP10'],
    suggestedActivityType: 'Colorir Letras, Decalque e Identificação de Vogais'
  },
  {
    id: 'ps_sem_controle_qtd',
    macroLevel: 'Pré-Silábica',
    subTitle: 'Escrita sem Controle de Quantidade',
    characterization: 'A criança escreve ocupando toda a largura da folha ou do espaço destinado à escrita com repetição de letras.',
    practicalExample: 'ARMSMOHAORUI LNMAMTOXAMHN TSKHUIMHOTIPE',
    expectedPointBId: 'ps_unigrafica',
    expectedPointBName: 'Pré-Silábica: Escrita Unigráfica',
    pedagogicalObjective: 'Perceber que a quantidade de letras para escrever uma palavra tem limites e relaciona-se às sílabas.',
    bnccSkills: ['EF01LP05', 'EF01LP08'],
    suggestedActivityType: 'Contagem de Letras em Fichas com Imagens'
  },
  {
    id: 'ps_unigrafica',
    macroLevel: 'Pré-Silábica',
    subTitle: 'Escrita Unigráfica',
    characterization: 'A criança utiliza somente uma letra para representar cada palavra (ex: A para BRIGADEIRO, L para PIPOCA).',
    practicalExample: 'A (Brigadeiro) / L (Pipoca) / F (Suco) / C (Bis)',
    expectedPointBId: 'ps_qtd_var_rep_fixo',
    expectedPointBName: 'Pré-Silábica: Quantidade Variável e Repertório Parcial',
    pedagogicalObjective: 'Ampliar o repertório de letras conhecidas e compreender a exigência da variedade de grafias.',
    bnccSkills: ['EF01LP05', 'EF01LP09'],
    suggestedActivityType: 'Alfabeto Móvel & Formação de Nomes Próprios'
  },
  {
    id: 'ps_fixa',
    macroLevel: 'Pré-Silábica',
    subTitle: 'Escrita Fixa',
    characterization: 'A mesma série de letras numa mesma ordem exata serve para diferenciar qualquer nome falado.',
    practicalExample: 'ALNI (Brigadeiro) / ALNI (Pipoca) / ALNI (Suco)',
    expectedPointBId: 'ps_qtd_var_rep_variado',
    expectedPointBName: 'Pré-Silábica: Quantidade Variável e Repertório Variado',
    pedagogicalObjective: 'Diferenciar a escrita de palavras trocando a ordem e o tipo das letras conforme a sonoridade.',
    bnccSkills: ['EF01LP08', 'EF01LP09'],
    suggestedActivityType: 'Jogo de Sombra de Letras e Troca de Cartões'
  },
  {
    id: 'ps_qtd_var_rep_fixo',
    macroLevel: 'Pré-Silábica',
    subTitle: 'Qtd. Variável • Repertório Fixo/Parcial',
    characterization: 'Algumas letras aparecem na mesma ordem e lugar, outras variam. Varia a quantidade de letras para cada palavra.',
    practicalExample: 'SAMT / AMT / AMTSA / SAT',
    expectedPointBId: 'ps_valor_sonoro_inicial_final',
    expectedPointBName: 'Pré-Silábica: Valor Sonoro Inicial e Final',
    pedagogicalObjective: 'Associar as letras iniciais de nomes e figuras ao seu som fonêmico correspondente.',
    bnccSkills: ['EF01LP05', 'EF01LP07'],
    suggestedActivityType: 'Ligar Imagem ao Som da Letra Inicial'
  },
  {
    id: 'ps_qtd_const_rep_var',
    macroLevel: 'Pré-Silábica',
    subTitle: 'Qtd. Constante • Repertório Variável',
    characterization: 'Quantidade constante para todas as escritas (ex: 4 letras), mas altera as letras ou a ordem delas.',
    practicalExample: 'HRUM / ASGK / ONBJ / CFTV',
    expectedPointBId: 'ps_valor_sonoro_inicial_final',
    expectedPointBName: 'Pré-Silábica: Valor Sonoro Inicial e Final',
    pedagogicalObjective: 'Compreender que o tamanho e escolha das letras dependem da emissão sonora das sílabas.',
    bnccSkills: ['EF01LP08', 'EF01LP09'],
    suggestedActivityType: 'Bate-Palmas das Sílabas & Encaixe de Imagens'
  },
  {
    id: 'ps_qtd_var_rep_var',
    macroLevel: 'Pré-Silábica',
    subTitle: 'Qtd. Variável • Repertório Variado',
    characterization: 'Expressam máxima diferenciação controlada para diferenciar uma palavra escrita de outra.',
    practicalExample: 'RAMQN / ABEAMF / GEPFA / OSDL',
    expectedPointBId: 'ps_valor_sonoro_inicial_final',
    expectedPointBName: 'Pré-Silábica: Valor Sonoro Inicial/Final',
    pedagogicalObjective: 'Focar a atenção nos sons da sílaba inicial (vogais e consoantes marcantes) das palavras.',
    bnccSkills: ['EF01LP07', 'EF01LP08'],
    suggestedActivityType: 'Análise Sonora de Figuras com Destaque para Vogais'
  },
  {
    id: 'ps_valor_sonoro_inicial_final',
    macroLevel: 'Pré-Silábica',
    subTitle: 'Variáveis + Valor Sonoro Inicial/Final',
    characterization: 'Variedade na quantidade e repertório. A criança preocupa-se em utilizar letras que correspondem ao som inicial/final.',
    practicalExample: 'IMSABRO (Brigadeiro) / IBRNSA (Pipoca) / UR MTO (Suco)',
    expectedPointBId: 's_sem_valor',
    expectedPointBName: 'Silábica: Sem Valor Sonoro Relacionado',
    pedagogicalObjective: 'Transitar para a lógica silábica, atribuindo exatamente uma letra para cada sílaba emitida.',
    bnccSkills: ['EF01LP08', 'EF01LP09'],
    suggestedActivityType: 'Segmentação Silábica e O Trem das Sílabas'
  },

  // --- SILÁBICA ---
  {
    id: 's_sem_valor',
    macroLevel: 'Silábica',
    subTitle: 'Silábica Sem Valor Sonoro',
    characterization: 'A criança escreve exatamente uma letra para representar cada sílaba, mas sem se preocupar com o som da sílaba.',
    practicalExample: 'ROMT (Brigadeiro - 4 sílabas) / BUD (Pipoca - 3) / AS (Suco - 2)',
    expectedPointBId: 's_iniciando_correspondencia',
    expectedPointBName: 'Silábica: Iniciando Correspondência Sonora',
    pedagogicalObjective: 'Atribuir a letra correta (especialmente vogais) de cada sílaba pronunciada.',
    bnccSkills: ['EF01LP07', 'EF01LP08'],
    suggestedActivityType: 'Pintura das Vogais de Cada Sílaba com Apoio Visual'
  },
  {
    id: 's_iniciando_correspondencia',
    macroLevel: 'Silábica',
    subTitle: 'Silábica Iniciando Correspondência Sonora',
    characterization: 'Escreve uma letra para cada sílaba e começa a acertar algumas letras correspondentes aos sons reais.',
    practicalExample: 'ITMO (Brigadeiro) / PQA (Pipoca) / RO (Suco)',
    expectedPointBId: 's_com_valor',
    expectedPointBName: 'Silábica: Com Valor Sonoro Qualitativo',
    pedagogicalObjective: 'Consolidar a escrita de vogais ou consoantes chave em todas as sílabas da palavra.',
    bnccSkills: ['EF01LP07', 'EF01LP08'],
    suggestedActivityType: 'Detetive das Vogais & Sílabas Ocultas'
  },
  {
    id: 's_com_valor',
    macroLevel: 'Silábica',
    subTitle: 'Silábica Com Valor Sonoro Qualitativo',
    characterization: 'Escreve uma letra para cada sílaba utilizando letras do som da sílaba (só vogais ou consoantes adequadas).',
    practicalExample: 'IAEO (Brigadeiro: I-A-E-O) / IOA (Pipoca: I-O-A) / UO (Suco: U-O)',
    expectedPointBId: 's_conflito_hipotese_falsa',
    expectedPointBName: 'Silábica em Conflito (Exigência Mínima de Letras)',
    pedagogicalObjective: 'Enfrentar o conflito cognitivo de palavras curtas e perceber que faltam consoantes para completar a sílaba.',
    bnccSkills: ['EF01LP08', 'EF12LP01'],
    suggestedActivityType: 'Desafio de Palavras Curtas e Montagem de Sílabas (C+V)'
  },
  {
    id: 's_conflito_hipotese_falsa',
    macroLevel: 'Silábica',
    subTitle: 'Silábica em Conflito / Hipótese Falsa',
    characterization: 'Momento de conflito cognitivo sobre quantidade mínima de letras (ex: BIS com 2 letras I-S causa estranhamento) e acrescenta letras.',
    practicalExample: 'BHDULE / IOKEC / UOKU / ISIS',
    expectedPointBId: 'sa_transicao',
    expectedPointBName: 'Silábico-Alfabética: Transição Estrutural',
    pedagogicalObjective: 'Descobrir que cada sílaba necessita de consoante + vogal juntas para ser lida e escrita.',
    bnccSkills: ['EF01LP02', 'EF12LP01'],
    suggestedActivityType: 'Completar Sílabas Faltantes (B, P, T, D, V, F)'
  },

  // --- SILÁBICA-ALFABÉTICA ---
  {
    id: 'sa_transicao',
    macroLevel: 'Silábica-Alfabética',
    subTitle: 'Silábico-Alfabética (Transição)',
    characterization: 'Ora escreve uma letra para a sílaba, ora a sílaba completa. Dificuldade mais visível nas sílabas complexas.',
    practicalExample: 'BIHDRO (Brigadeiro) / PIPOK (Pipoca) / SUKO (Suco) / BIZ (Bis)',
    expectedPointBId: 'a_sem_convencao',
    expectedPointBName: 'Alfabética: Produção Fonêmica Completa',
    pedagogicalObjective: 'Superar omissões de consoantes e dominar sílabas complexas (LH, CH, NH, encontros consonantais).',
    bnccSkills: ['EF12LP01', 'EF01LP09'],
    suggestedActivityType: 'Caça-Palavras & Palavra Secreta com Sílabas Complexas'
  },

  // --- ALFABÉTICA ---
  {
    id: 'a_sem_convencao',
    macroLevel: 'Alfabética',
    subTitle: 'Alfabética Sem Convenções Ortográficas',
    characterization: 'Compreende o sistema de escrita: produz escritas alfabéticas registrando todos os fonemas, mesmo sem respeitar a ortografia oficial.',
    practicalExample: 'BICADERO (Brigadeiro) / PIPAOCA (Pipoca) / SUCO',
    expectedPointBId: 'a_algumas_convencoes',
    expectedPointBName: 'Alfabética: Com Algumas Convenções Ortográficas',
    pedagogicalObjective: 'Iniciar a diferenciação de grafemas concorrentes (S/Z, CH/X, C/QU, G/GU) e acentuação básica.',
    bnccSkills: ['EF01LP09', 'EF02LP01'],
    suggestedActivityType: 'Revisão Ortográfica Lúdica & Dicionário das Palavras'
  },
  {
    id: 'a_algumas_convencoes',
    macroLevel: 'Alfabética',
    subTitle: 'Alfabética com Algumas Convenções',
    characterization: 'Produz escritas alfabéticas observando a maioria das convenções ortográficas da língua portuguesa.',
    practicalExample: 'BIGADEIRO (Brigadeiro) / PIPOCA / SUCO',
    expectedPointBId: 'a_ortografica_plena',
    expectedPointBName: 'Alfabética Ortográfica Plena',
    pedagogicalObjective: 'Dominar a pontuação de frases, paragrafação e ortografia correta em pequenos textos e frases.',
    bnccSkills: ['EF02LP01', 'EF12LP05'],
    suggestedActivityType: 'Produção de Legendas, Quadrinhos e Pequenos Contos'
  },
  {
    id: 'a_ortografica_plena',
    macroLevel: 'Alfabética',
    subTitle: 'Alfabética Ortográfica Plena',
    characterization: 'Produz escritas alfabéticas sempre observando rigorosamente as convenções ortográficas da norma culta.',
    practicalExample: 'BRIGADEIRO / PIPOCA / SUCO / BIS',
    expectedPointBId: 'a_ortografica_plena',
    expectedPointBName: 'Alfabética Ortográfica Plena (Domínio Consolidado)',
    pedagogicalObjective: 'Aprimorar coesão textual, uso de conectivos e produção de narrativas e gêneros textuais variados.',
    bnccSkills: ['EF12LP05', 'EF03LP01'],
    suggestedActivityType: 'Produção Textual Orientada & Autocorreção Guia'
  }
];

export function getPsychogenesisSubHypothesisById(id: string): PsychogenesisSubHypothesis {
  if (!id) return PSYCHOGENESIS_SUB_HYPOTHESES[0];
  const clean = id.trim().toLowerCase();

  // 1. Exact match on id or subTitle (Highest Priority)
  const exact = PSYCHOGENESIS_SUB_HYPOTHESES.find(
    (item) => item.id.toLowerCase() === clean || item.subTitle.toLowerCase() === clean
  );
  if (exact) return exact;

  // 2. Specific check for 'Alfabética Ortográfica Plena'
  if (clean.includes('plena') || (clean.includes('ortograf') && !clean.includes('sem') && !clean.includes('algumas'))) {
    const plena = PSYCHOGENESIS_SUB_HYPOTHESES.find((item) => item.id === 'a_ortografica_plena');
    if (plena) return plena;
  }

  // 3. Match by partial or expectedPointBName
  const byPointBName = PSYCHOGENESIS_SUB_HYPOTHESES.find(
    (item) => item.expectedPointBName.toLowerCase() === clean
  );
  if (byPointBName) {
    // If an item has this expected point B, return that target item itself
    const targetItem = PSYCHOGENESIS_SUB_HYPOTHESES.find((item) => item.id === byPointBName.expectedPointBId);
    if (targetItem) return targetItem;
  }

  // 4. Loose subtitle match
  const loose = PSYCHOGENESIS_SUB_HYPOTHESES.find(
    (item) => item.subTitle.toLowerCase().includes(clean) || clean.includes(item.subTitle.toLowerCase())
  );
  if (loose) return loose;

  // 5. Match by MacroLevel (e.g. 'Alfabética' -> return full pinnacle stage so target is not truncated)
  const macroMatches = PSYCHOGENESIS_SUB_HYPOTHESES.filter(
    (item) => item.macroLevel.toLowerCase() === clean
  );
  if (macroMatches.length > 0) {
    return macroMatches[macroMatches.length - 1];
  }

  return PSYCHOGENESIS_SUB_HYPOTHESES[0];
}

export function getPsychogenesisSubHypothesisIndex(idOrName: string): number {
  if (!idOrName) return 0;
  const clean = idOrName.trim().toLowerCase();

  // 1. Exact match on id or subTitle (Highest Priority)
  const exactIndex = PSYCHOGENESIS_SUB_HYPOTHESES.findIndex(
    (item) => item.id.toLowerCase() === clean || item.subTitle.toLowerCase() === clean
  );
  if (exactIndex !== -1) return exactIndex;

  // 2. Explicit check for 'Alfabética Ortográfica Plena'
  if (clean.includes('plena') || (clean.includes('ortograf') && !clean.includes('sem') && !clean.includes('algumas'))) {
    const plenaIdx = PSYCHOGENESIS_SUB_HYPOTHESES.findIndex((item) => item.id === 'a_ortografica_plena');
    if (plenaIdx !== -1) return plenaIdx;
  }

  // 3. Match by expectedPointBName: resolve to the actual target item index
  const byPointBName = PSYCHOGENESIS_SUB_HYPOTHESES.find(
    (item) => item.expectedPointBName.toLowerCase() === clean
  );
  if (byPointBName) {
    const targetIdx = PSYCHOGENESIS_SUB_HYPOTHESES.findIndex((item) => item.id === byPointBName.expectedPointBId);
    if (targetIdx !== -1) return targetIdx;
  }

  // 4. Loose subtitle match
  const looseIndex = PSYCHOGENESIS_SUB_HYPOTHESES.findIndex(
    (item) => item.subTitle.toLowerCase().includes(clean) || clean.includes(item.subTitle.toLowerCase())
  );
  if (looseIndex !== -1) return looseIndex;

  // 5. Macrolevel (if query is 'Alfabética', return the highest level so the trail reaches the top)
  let lastMacroIndex = -1;
  for (let i = PSYCHOGENESIS_SUB_HYPOTHESES.length - 1; i >= 0; i--) {
    if (PSYCHOGENESIS_SUB_HYPOTHESES[i].macroLevel.toLowerCase() === clean) {
      lastMacroIndex = i;
      break;
    }
  }
  if (lastMacroIndex !== -1) return lastMacroIndex;

  return 0;
}

export function calculateEvolutionInterval(pointAId: string, pointBId: string) {
  const idxA = getPsychogenesisSubHypothesisIndex(pointAId);
  let idxB = getPsychogenesisSubHypothesisIndex(pointBId);

  // Se o Ponto B for igual ou anterior ao Ponto A, ajusta para avançar pelo menos 1 nível
  if (idxB <= idxA) {
    idxB = Math.min(idxA + 1, PSYCHOGENESIS_SUB_HYPOTHESES.length - 1);
  }

  const pointA = PSYCHOGENESIS_SUB_HYPOTHESES[idxA];
  const pointB = PSYCHOGENESIS_SUB_HYPOTHESES[idxB];
  const interval = PSYCHOGENESIS_SUB_HYPOTHESES.slice(idxA, idxB + 1);
  const levelsToEvolve = idxB - idxA;
  const totalXp = levelsToEvolve * 250 + 100;

  return {
    idxA,
    idxB,
    pointA,
    pointB,
    interval,
    levelsToEvolve,
    totalXp,
  };
}

export function getGamifiedMotivationalPhrase(macroLevel: string, subTitle: string, studentName: string = 'o aluno'): string {
  const phrases: Record<string, string[]> = {
    'Pré-Silábica': [
      ` Sensacional! ${studentName} está descobrindo que cada letra guarda um poder mágico! Que venham os novos traços!`,
      ` Fantástico! O mundo da leitura abriu as portas para ${studentName}! Cada símbolo agora ganha vida no papel!`,
      ` Excelente avanço! ${studentName} superou o desafio inicial e está pronto para conquistar o universo das sílabas!`,
    ],
    'Silábica': [
      ` Incrível conquista! ${studentName} percebeu que cada pedacinho da palavra falada tem sua própria sílaba e som!`,
      ` Maravilhoso! As vogais e consoantes estão brilhando na escrita de ${studentName}! O castelo das palavras é seu!`,
      ` Que vitória! ${studentName} desvendou o segredo das sílabas com valor sonoro e não para de evoluir!`,
    ],
    'Silábica-Alfabética': [
      ` Show de bola! ${studentName} uniu sílabas e letras em perfeita harmonia! A escrita alfabética está muito próxima!`,
      ` Esplêndido! A cada ficha concluída, ${studentName} mostra que é um verdadeiro detetive da ortografia!`,
    ],
    'Alfabética': [
      ` Vitória Épica! ${studentName} conquistou a escrita alfabética com autonomia! Hora de criar histórias incríveis!`,
      ` Mestre das Letras! ${studentName} domina as convenções e escreve frases com fluidez e confiança absoluta!`,
    ],
  };

  const list = phrases[macroLevel] || phrases['Alfabética'];
  const randomIndex = Math.abs(subTitle.length) % list.length;
  return list[randomIndex];
}

export function generateGamifiedActivitiesForInterval(pointAId: string, pointBId: string, studentName: string = 'Aluno') {
  const { interval, levelsToEvolve } = calculateEvolutionInterval(pointAId, pointBId);

  const trailItems: any[] = [];
  let orderCounter = 1;

  interval.forEach((hypo, idx) => {
    const isFirst = idx === 0;

    const activityId = `act_psycho_${hypo.id}_${Date.now()}_${idx}`;

    trailItems.push({
      id: `tr_${Date.now()}_${orderCounter}`,
      activityId,
      order: orderCounter,
      status: isFirst ? 'desbloqueada' : 'bloqueada',
      attempts: [],
      levelIndex: idx + 1,
      levelTitle: hypo.subTitle,
      macroLevel: hypo.macroLevel,
      xpReward: 100 + idx * 50,
      badgeName: `Medalha ${hypo.subTitle}`,
      motivationalPhrase: getGamifiedMotivationalPhrase(hypo.macroLevel, hypo.subTitle, studentName),
      title: `Etapa ${idx + 1}: ${hypo.suggestedActivityType}`,
      description: `Atividade focada em: ${hypo.pedagogicalObjective}. Habilidades BNCC: ${hypo.bnccSkills.join(', ')}.`,
      studentTask: `Ficha de Treino - ${hypo.subTitle}:\n• Exemplo de Escrita no Nível: "${hypo.practicalExample}"\n• Objetivo: ${hypo.pedagogicalObjective}\n• Complete a atividade e registre as descobertas!`,
      bnccSkills: hypo.bnccSkills,
    });

    orderCounter++;
  });

  return {
    trailItems,
    levelsToEvolve,
  };
}

export function getPsychogenesisSubHypothesesByMacroLevel(macro: string): PsychogenesisSubHypothesis[] {
  return PSYCHOGENESIS_SUB_HYPOTHESES.filter((item) => item.macroLevel === macro);
}

export interface SimpleRaioXExplanation {
  title: string;
  whatStudentDoes: string;
  whatStillConfuses: string;
  nextStep: string;
  homeActivity: string;
}

export function getSimpleRaioXExplanation(
  hypothesisOrId?: string,
  studentFirstName: string = 'o aluno'
): SimpleRaioXExplanation {
  const clean = (hypothesisOrId || '').trim().toLowerCase();
  const matched = getPsychogenesisSubHypothesisById(hypothesisOrId || 'sa_transicao');
  const macro = clean.includes('pré') || clean.includes('pre')
    ? 'Pré-Silábica'
    : clean.includes('silábico-alfab') || clean.includes('silabico-alfab') || clean.includes('sa_')
      ? 'Silábica-Alfabética'
      : clean.includes('alfab')
        ? 'Alfabética'
        : clean.includes('siláb') || clean.includes('silab')
          ? 'Silábica'
          : matched.macroLevel;

  if (macro === 'Pré-Silábica') {
    return {
      title: 'Fase Inicial da Descoberta das Letras (Pré-Silábica)',
      whatStudentDoes: `${studentFirstName} já reconhece que escrevemos com letras e demonstra interesse em registrar palavras e seu próprio nome no papel.`,
      whatStillConfuses: 'Ainda não liga o som de cada pedacinho da fala às letras correspondentes, usando letras variadas ou repetidas para representar ideias.',
      nextStep: 'Trabalhar rimas, sons iniciais das palavras com apoio de figuras e reconhecimento das vogais no dia a dia.',
      homeActivity: 'Em casa (10 min): brinque de encontrar objetos pela casa que comecem com a mesma letra inicial do nome da criança e monte o nome com letras recortadas.',
    };
  }

  if (macro === 'Silábica') {
    return {
      title: 'Descoberta dos Pedacinhos da Palavra (Silábica)',
      whatStudentDoes: `${studentFirstName} já percebeu que cada pedacinho falado (sílaba) precisa de uma marca escrita no papel, mostrando grande avanço lógico.`,
      whatStillConfuses: 'Costuma usar apenas 1 letra para representar a sílaba inteira (por exemplo, escrever "OEA" para "BONECA") e às vezes ainda troca consoantes.',
      nextStep: 'Ajudar a perceber que quase toda sílaba junta uma consoante com uma vogal, completando sílabas faltantes com apoio visual.',
      homeActivity: 'Em casa (10 min): bata palmas separando as sílabas de palavras do lanche (BA-NA-NA, PI-PO-CA) e descubra juntos qual letra acompanha cada vogal.',
    };
  }

  if (macro === 'Silábica-Alfabética') {
    return {
      title: 'Ponte para a Leitura e Escrita Completa (Silábico-Alfabética)',
      whatStudentDoes: `${studentFirstName} já escreve várias sílabas completas com consoante e vogal, permitindo ler grande parte do que registra.`,
      whatStillConfuses: 'Em palavras maiores ou com sílabas mais difíceis (como LH, NH, R no meio ou encontros consonantais), ainda pula alguma letra.',
      nextStep: 'Praticar sílabas complexas com jogos coletivos, completar palavras e escrever pequenas frases com sentido completo.',
      homeActivity: 'Em casa (10 min): leia junto uma lista de compras ou receita simples e peça que a criança ajude a conferir se faltou alguma letrinha nas palavras.',
    };
  }

  return {
    title: 'Escrita Compreensível e Construção de Textos (Alfabética)',
    whatStudentDoes: `${studentFirstName} já compreendeu como o sistema de escrita funciona e consegue registrar todos os sons das palavras com autonomia.`,
    whatStillConfuses: 'Ainda está consolidando regras ortográficas (como S/Z, CH/X, R/RR), o uso de pontos e vírgulas e a organização em parágrafos.',
    nextStep: 'Ampliar a produção de frases ligadas com conectivos (e, mas, porque), pontuação e revisão lúdica da ortografia.',
    homeActivity: 'Em casa (10 min): após ler uma história curta, peça que a criança escreva um bilhete ou final diferente com 3 frases contando o que imaginou.',
  };
}

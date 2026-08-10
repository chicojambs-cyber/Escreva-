import { Activity, CompetenceAxisId, ActivityDifficulty, GradeLevel } from '../types';
import { getPsychogenesisSubHypothesisById, PSYCHOGENESIS_SUB_HYPOTHESES } from '../data/psychogenesisData';

export interface GeneratedThemeData {
  title: string;
  genre: string;
  grade: string;
  skills: string[];
  contextText: string;
  triggerQuestions: string[];
  writingGuidingPoints: string[];
  checklistItems: string[];
  lineCount: number;
}

// Utility for picking random element
function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Utility for shuffling
function shuffle<T>(arr: T[]): T[] {
  const res = [...arr];
  for (let i = res.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [res[i], res[j]] = [res[j], res[i]];
  }
  return res;
}

// ============================================================================
// 1. GENERADOR INFINITO DE TEMAS PARA REDAÇÃO (PRODUÇÃO TEXTUAL)
// ============================================================================

const ESSAY_SCENARIOS: Record<string, {
  titles: string[];
  contexts: string[];
  questions: string[][];
  guidingPoints: string[][];
  checklists: string[][];
}> = {
  'Narrativo': {
    titles: [
      'O Mistério do Mapa Antigo Encontrado na Biblioteca',
      'A Invenção do Relógio que Parava o Tempo',
      'O Dia em que os Animais do Parque Aprenderam a Falar',
      'O Segredo da Caixa Escondida na Sala de Aula',
      'A Viagem Inesquecível no Balão de Cores',
      'O Resgate do Mascote do Bairro',
      'A Noite Mágica no Acampamento da Escola',
      'O Caso do Lápis Encantado que Escrevia Sozinho',
      'O Campeonato Espacial dos Pequenos Astronautas',
    ],
    contexts: [
      'Durante uma faxina no porão da escola, os alunos da turma encontraram um baú de madeira coberto de poeira. Ao abrir a tampa, viram um objeto misterioso que brilhava com um tom dourado e emitia um som suave de música!',
      'Em uma tarde chuvosa na cidade, o relógio do pátio deu 12 badaladas e, de repente, todos os brinquedos e objetos ao redor começaram a flutuar no ar, iniciando uma aventura que ninguém imaginava!',
      'A professora apresentou um mapa antigo com desenhos de árvores gigantes e caminhos marcados com estrelas. A turma percebeu que o mapa mostrava um tesouro escondido dentro da própria escola!',
      'O cachorrinho da vizinhança acabou entrando escondido no ônibus do passeio escolar. Quando todos desembarcaram no parque nacional, perceberam que ele carregava uma chave misteriosa na coleira!',
    ],
    questions: [
      [
        'Como começou esse acontecimento surpreendente e quem estava presente?',
        'Qual foi o maior desafio ou suspense enfrentado pelos personagens?',
        'De que maneira criativa a história foi resolvida no final?'
      ],
      [
        'Onde se passou a história e quais detalhes mostram como era esse lugar?',
        'Quem foi o herói ou heroína da aventura e qual decisão importante ele tomou?',
        'Qual foi a reação das pessoas e a lição aprendida por todos?'
      ]
    ],
    guidingPoints: [
      [
        'Crie um título original e bem destacado na primeira linha da folha.',
        'Estruture o texto em pelo menos 3 parágrafos claros: Introdução, Desenvolvimento e Desfecho.',
        'Utilize travessões para indicar a fala dos personagens nos diálogos.'
      ],
      [
        'Escreva um título chamativo que desperte a curiosidade do leitor.',
        'Descreva o cenário e os personagens para dar vida à narrativa.',
        'Revise a pontuação (pontos finais, vírgulas e pontos de exclamação).'
      ]
    ],
    checklists: [
      [
        'Escrevi um título criativo no topo do texto',
        'Organizei o texto em parágrafos de começo, meio e fim',
        'Iniciei as frases com letra maiúscula',
        'Usei travessão quando os personagens conversaram'
      ],
      [
        'Criei uma história com personagens bem definidos',
        'Manti a sequência temporal dos acontecimentos',
        'Usei pontuação adequada nas frases',
        'Fiz a releitura ortográfica antes da entrega'
      ]
    ]
  },
  'Carta': {
    titles: [
      'Carta para o Eu do Futuro (Ano de 2036)',
      'Carta de Agradecimento a um Herói da Minha Comunidade',
      'Carta ao Prefeito: Ideias para Melhorar Nossa Praça',
      'Bilhete Especial para um Amigo em Um Dia Difícil',
      'Carta de Apresentação da Minha Turma para Outra Escola',
      'Carta Aberta em Defesa dos Animais Abandonados',
    ],
    contexts: [
      'Imagine que você tem a oportunidade de enviar uma mensagem por uma cápsula do tempo para você mesmo daqui a 10 anos, quando já for um jovem adulto. Escreva relatando seus sonhos, lembranças e conselhos!',
      'Nossa comunidade possui pessoas dedicadas que ajudam os outros diariamente (professores, garis, médicos, vizinhos solidários). Escolha uma dessas pessoas e escreva uma carta expressando sua gratidão e admiração.',
      'A praça do nosso bairro necessita de melhorias para que todas as crianças possam brincar com segurança e alegria. Escreva uma carta formal ao Prefeito apresentando propostas de mudança.',
    ],
    questions: [
      [
        'Para quem você está escrevendo a carta e qual o objetivo principal da mensagem?',
        'Quais fatos, sentimentos ou propostas você deseja compartilhar no texto?',
        'Como você deseja se despedir de forma carinhosa e educada?'
      ],
      [
        'Qual o local e a data em que você está escrevendo esta carta?',
        'Quais argumentos ou histórias você escolheu para convencer ou emocionar o leitor?',
        'Qual a mensagem final de esperança ou compromisso que você deixa?'
      ]
    ],
    guidingPoints: [
      [
        'Inicie no topo com Local e Data (ex: São Paulo, 15 de Outubro de 2026).',
        'Inclua a Saudação Inicial (ex: Querido amigo, / Prezado Prefeito,).',
        'Finalize com a Despedida e sua Assinatura legível.'
      ],
      [
        'Mantenha a estrutura própria do gênero Carta (cabeçalho, corpo e despedida).',
        'Organize o assunto principal em parágrafos bem definidos.',
        'Selecione palavras adequadas ao grau de intimidade com o destinatário.'
      ]
    ],
    checklists: [
      [
        'Coloquei local e data no início da folha',
        'Escrevi a saudação ao destinatário',
        'Desenvolvi a mensagem em parágrafos claros',
        'Assinei a carta no final do texto'
      ]
    ]
  },
  'Notícia': {
    titles: [
      'Notícia: A Grande Invenção da Feira de Ciências da Escola',
      'Resgate Heroico: Filhote de Gato Salvo na Praça Central',
      'Inauguração da Horta Escolar Orgânica Mantida Pelos Alunos',
      'Estudantes Ganham Torneio de Xadrez da Cidade',
      'Notícia: Descoberta de Fóssil Misterioso no Pátio do Colégio',
    ],
    contexts: [
      'Imagine que você é o jornalista oficial do jornal escolar. Um fato inédito e inspirador aconteceu na sua comunidade ou escola hoje de manhã. Escreva uma notícia completa para informar a população!',
      'Na última semana, os alunos do 4º e 5º ano se uniram para transformar um espaço abandonado em uma incrível horta comunitária cheia de hortaliças e flores coloridas.',
    ],
    questions: [
      [
        'O que aconteceu e quem foram os envolvidos no fato noticiado?',
        'Onde e quando ocorreu esse evento marcante?',
        'Por que esse fato é importante para a comunidade escolar?'
      ]
    ],
    guidingPoints: [
      [
        'Crie um Título / Manchete em destaque com letras chamativas.',
        'No primeiro parágrafo (Lide), responda: O quê?, Quem?, Quando? e Onde?.',
        'Mantenha uma linguagem neutra, clara e objetiva.'
      ]
    ],
    checklists: [
      [
        'Criei uma manchete forte e chamativa',
        'Informei o que, onde e quando aconteceu o fato',
        'Usei linguagem clara sem gírias',
        'Revisei a pontuação e nomes próprios'
      ]
    ]
  },
  'Relato Pessoal': {
    titles: [
      'O Dia Inesquecível em que Aprendi Algo Novo',
      'Minha Melhor Memória das Férias com a Família',
      'Um Gesto de Amizade que Mudou o Meu Dia',
      'O Passeio Escolar Mais Divertido do Ano',
      'A Primeira Vez em que Apresentei um Trabalho no Palco',
    ],
    contexts: [
      'Todos nós guardamos momentos especiais na memória que nos deixam felizes ou orgulhosos ao relembrar. Escreva um relato detalhado sobre uma experiência marcante que você viveu de verdade!',
      'Pense em um momento em que você superou um medo ou aprendeu uma habilidade importante (andar de bicicleta, nadar, ler um livro grande). Conte como foi essa conquista.',
    ],
    questions: [
      [
        'O que aconteceu de especial e quando essa memória ficou gravada em você?',
        'Como você se sentiu durante o acontecimento e quem estava ao seu lado?',
        'O que essa experiência ensinou para a sua vida hoje?'
      ]
    ],
    guidingPoints: [
      [
        'Escreva na primeira pessoa ("Eu fiz", "Nós fomos", "Eu me senti").',
        'Descreva com riqueza de detalhes as emoções e os lugares.',
        'Organize os fatos na ordem em que aconteceram (cronologia).'
      ]
    ],
    checklists: [
      [
        'Escrevi na primeira pessoa (Eu / Nós)',
        'Contei um fato real da minha vida',
        'Descrevi meus sentimentos e emoções',
        'Revisei a concordância das frases'
      ]
    ]
  },
  'Argumentativo': {
    titles: [
      'Por que Devemos Reduzir o Lixo Plástico na Nossa Escola?',
      'Uso de Celulares na Sala de Aula: A Favor ou Contra?',
      'A Importância do Tempo Livre para Brincar no Cotidiano',
      'Por que a Leitura de Livros é Superior aos Jogos Virtuais?',
      'Animais em Jardins Zoológicos: É Correto ou Não?',
    ],
    contexts: [
      'Na reunião dos alunos, surgiu um debate importante sobre a quantidade de embalagens plásticas descartadas no recreio diariamente. Escreva um texto expressando sua opinião e propondo soluções práticas.',
      'Muitas pessoas discutem se o uso de tecnologia na escola ajuda ou atrapalha o aprendizado dos alunos. Posicione-se sobre o assunto e apresente bons argumentos para defender sua ideia.',
    ],
    questions: [
      [
        'Qual é a sua opinião principal sobre esse tema (seu ponto de vista)?',
        'Quais são os 2 argumentos fortes que comprovam que a sua opinião está certa?',
        'Qual é a conclusão ou proposta de mudança que você sugere?'
      ]
    ],
    guidingPoints: [
      [
        'Apresente sua tese (sua opinião clara) no primeiro parágrafo.',
        'Apresente argumentos embasados com exemplos do dia a dia.',
        'Utilize conectivos explicativos (pois, porque, além disso, portanto).'
      ]
    ],
    checklists: [
      [
        'Deixei clara a minha opinião logo no início',
        'Apresentei pelo menos 2 bons motivos/argumentos',
        'Usei conectivos para ligar minhas ideias',
        'Propus uma solução na conclusão'
      ]
    ]
  }
};

export function generateInfiniteEssayTheme(
  preferredGenre?: string,
  preferredGrade?: string,
  customTitle?: string,
  preferredSkills?: string[],
  lineCountSetting: number = 20
): GeneratedThemeData {
  const genreKeys = Object.keys(ESSAY_SCENARIOS);
  const selectedGenre = preferredGenre && ESSAY_SCENARIOS[preferredGenre] 
    ? preferredGenre 
    : getRandom(genreKeys);

  const scenario = ESSAY_SCENARIOS[selectedGenre];
  const title = customTitle && customTitle.trim().length > 3
    ? customTitle
    : getRandom(scenario.titles);

  const contextText = getRandom(scenario.contexts);
  const triggerQuestions = getRandom(scenario.questions);
  const writingGuidingPoints = getRandom(scenario.guidingPoints);
  const checklistItems = getRandom(scenario.checklists);

  const defaultSkills = [
    'EF15LP05 - Planejamento e Estruturação de Texto',
    'EF35LP07 - Organização em Parágrafos e Coesão',
    'EF15LP09 - Uso Correto de Conectivos e Pontuação'
  ];

  return {
    title,
    genre: selectedGenre,
    grade: preferredGrade || '3º ao 5º ano',
    skills: preferredSkills && preferredSkills.length > 0 ? preferredSkills : defaultSkills,
    contextText,
    triggerQuestions,
    writingGuidingPoints,
    checklistItems,
    lineCount: lineCountSetting || 20
  };
}

// ============================================================================
// 2. GERADOR INFINITO DE ATIVIDADES DE INTERVENÇÃO BNCC
// ============================================================================

const AXIS_TEMATIC_BANKS: Record<CompetenceAxisId, {
  titles: string[];
  tasks: string[];
  instructions: string[];
  criteria: string[][];
}> = {
  'letramento': {
    titles: [
      'Caça às Letras Mágicas e Valor Sonoro',
      'Desafio das Sílabas Iniciais dos Bichinhos',
      'Laboratório Fonológico: Som das Vogais Guias',
      'O Detetive dos Aliterações e Rimas',
      'Trilha das Palavras com Consoante e Vogal'
    ],
    tasks: [
      '1. Leia as palavras em voz alta batendo palmas a cada sílaba.\n2. Complete a letra ou sílaba faltante no quadro abaixo:\n  [ M _ L A ]   •   [ B _ L O ]   •   [ S _ P O ]\n3. Desenhe um objeto com a mesma sílaba inicial e escreva a palavra.',
      '1. Fale o nome de cada figura devagar identificando a primeira vogal.\n2. Pinte apenas os desenhos que começam com a letra investigada.\n3. Escreva a palavra completa usando letras maiúsculas bem legíveis.'
    ],
    instructions: [
      'Apresente os desenhos em voz alta enfatizando o som inicial. Oriente a criança a contornar o traçado das letras e colorir os itens correspondentes.',
      'Bata palmas junto com a turma para demarcar os impulsos de voz. Peça para o aluno registrar a vogal/sílaba no espaço pontilhado.'
    ],
    criteria: [
      ['Identificou a correspondência fonema-grafema inicial?', 'Cobriu os pontilhados com precisão motora?', 'Completou a palavra corretamente?'],
      ['Segmentou as palavras em sílabas orais?', 'Diferenciou vogais de consoantes?', 'Manteve capricho na escrita?']
    ]
  },
  'sintaxe': {
    titles: [
      'Oficina da Ordem Direta (Sujeito + Verbo + Objeto)',
      'Organizador de Frases e Concordância',
      'Transformação de Palavras Soltas em Frases',
      'O Construtor de Orações Descritivas',
      'Ampliação de Frases com Ações e Lugares'
    ],
    tasks: [
      '1. Reorganize as palavras bagunçadas para formar uma frase com sentido completo:\n  [futebol / Pedro / no parque / jogou] ➔ _________________________\n  [livro / leu / Maria / um / interessante] ➔ _________________________\n2. Sublinhe o verbo (ação) com lápis colorido em cada frase.',
      '1. Observe a gravura e crie 2 frases completas contendo SUJEITO, VERBO e COMPLEMENTO.\n2. Inicie com letra maiúscula e termine com ponto final.\n3. Verifique se a frase responde: Quem faz?, O que faz? e Onde?'
    ],
    instructions: [
      'Mostre ao aluno como uma frase desordenada causa confusão. Ensine a estratégia de procurar primeiro o "Agente" (quem) e depois a "Ação" (o que faz).',
      'Pedi ao estudante para ler a frase produzida em voz alta. Se faltar o verbo, faça a pergunta mediadora: "O que o personagem fez?".'
    ],
    criteria: [
      ['Estruturou frases respeitando a ordem direta?', 'Flexionou o verbo em concordância com o sujeito?', 'Usou letra maiúscula no início e ponto no final?'],
      ['Superou o nível de palavras soltas?', 'Apresentou sentido completo nas orações?', 'Pontuou adequadamente?']
    ]
  },
  'coesao': {
    titles: [
      'Conectores Mágicos de Ligação (E, Mas, Porque)',
      'A Ponte do Texto: Conectivos Temporais',
      'Desafio de Eliminação da Repetição com Pronomes',
      'Articulação Narrativa: Então, Depois e Finalmente',
      'O Mestre da Coesão e Substituição Lexical'
    ],
    tasks: [
      '1. Escolha o conectivo adequado do quadro [ E | MAS | PORQUE | PORTANTO ] para ligar as frases:\n  a) Mariana queria ir ao parque, _______ começou a chover forte.\n  b) Lucas estudou com dedicação _______ tirou uma nota excelente.\n2. Reescreva o trecho trocando o nome repetido pelo pronome ELE ou ELA.',
      '1. Complete o conto usando as palavras de transição temporal: [Primeiro, Depois, Em seguida, Por fim].\n2. Reescreva as 3 orações formando um único parágrafo fluido sem a repetição "E aí...".'
    ],
    instructions: [
      'Explique que os conectivos são como "pontes" que unem as ideias de uma história. Demonstre a diferença entre o uso de "E" (adição) e "MAS" (oposição).',
      'Oriente a identificação das repetições viciosas de nomes no texto e mostre como pronomes como "ele", "ela" ou "eles" deixam a leitura agradável.'
    ],
    criteria: [
      ['Empregou os conectivos de acordo com o sentido da frase?', 'Evitou repetições excessivas de palavras/nomes?', 'Articulou orações formando parágrafos coesos?'],
      ['Diferenciou conectivos de adição e oposição?', 'Substituiu substantivos por pronomes com acerto?', 'Manteve a fluidez da leitura?']
    ]
  },
  'estrutura': {
    titles: [
      'Arquiteto de Parágrafos: Início, Meio e Fim',
      'Estruturação Lógica da Narrativa',
      'O Projeto do Texto Expositivo',
      'Mapeamento da Complicação e Desfecho',
      'Organizador Visual de Ideias e Progressão'
    ],
    tasks: [
      '1. Leia os 3 blocos de texto fora de ordem e numere de 1 a 3 conforme a sequência lógica:\n  (  ) Finalmente, o mistério foi desvendado e todos celebraram juntos.\n  (  ) Numa manhã ensolarada, a turma do 4º ano descobriu algo estranho no pátio.\n  (  ) De repente, um barulho alto chamou a atenção atrás da árvore antiga.\n2. Reescreva a história organizada em 3 parágrafos com recuo de margem.',
      '1. Monte a estrutura do seu texto preenchendo o roteiro guiado:\n  • INTRODUÇÃO: Quem? Onde? Quando?\n  • DESENVOLVIMENTO: Qual foi o problema ou desafio?\n  • CONCLUSÃO: Como tudo se resolveu?\n2. Redija a versão final do texto contendo pelo menos 15 linhas.'
    ],
    instructions: [
      'Utilize a metáfora do prédio: a introdução é o alicerce, o desenvolvimento são os andares e a conclusão é o telhado. Sem parágrafos, o texto desmorona.',
      'Trabalhe a técnica de recuo de margem (dedo de margem) para marcar o início de cada parágrafo no caderno impresso.'
    ],
    criteria: [
      ['Identificou e aplicou a estrutura de Início, Meio e Fim?', 'Dividiu o texto em parágrafos visualmente claros?', 'Desenvolveu a progressão temática sem fugir do assunto?'],
      ['Apresentou introdução, complicação e desfecho?', 'Respeitou o recuo de margem do parágrafo?', 'Concluiu a história de forma coerente?']
    ]
  },
  'pontuacao': {
    titles: [
      'Sinais Expressivos: Ponto, Exclamação e Interrogação',
      'Oficina do Diálogo: Dois-Pontos e Travessão',
      'A Vírgula nas Enumerações e Pausas',
      'Laboratório de Entonação e Marcas Gráficas',
      'O Detetive dos Pontos Finais e Parágrafos'
    ],
    tasks: [
      '1. Coloque o sinal de pontuação correto ao final de cada frase: [ . | ? | ! ]\n  a) Que dia maravilhoso e ensolarado ___\n  b) Onde você guardou o mapa do tesouro ___\n  c) Os alunos entregaram o trabalho no prazo ___\n2. Insira as vírgulas necessárias na lista: "Comprei lápis borracha caderno tesoura e cola na papelaria."',
      '1. Pontue o diálogo entre os dois personagens inserindo os DOIS-PONTOS (:) e TRAVESSÕES (—):\n  O detetive olhou para a pista e disse ___\n  ___ Encontrei o segredo escondido sob a mesa!\n2. Crie uma frase interrogativa e uma exclamativa sobre a imagem.'
    ],
    instructions: [
      'Leia as frases mudando o tom de voz para demonstrar a diferença entre uma pergunta (?), uma surpresa/grito (!) e uma afirmação simples (.).',
      'Mostre a função do travessão como indicador da fala direta do personagem e dois-pontos como aviso de que alguém vai falar.'
    ],
    criteria: [
      ['Empregou corretamente os sinais de entonação (!, ? e .)?', 'Usou vírgulas em enumerações de itens?', 'Inseriu travessão e dois-pontos nos diálogos com clareza?'],
      ['Reconheceu a função expressiva da pontuação?', 'Evitou escrever textos em bloco sem pontos?', 'Demonstrou capricho e atenção visual?']
    ]
  },
  'vocabulario': {
    titles: [
      'Dicionário de Sinônimos e Enriquecimento Lexical',
      'Caça aos Erros Ortográficos Contextuais (S/Z, CH/X)',
      'Desafio M antes de P e B',
      'Oficina de Adjetivos e Descrição Rica',
      'O Caçador de Repetições e Variação de Palavras'
    ],
    tasks: [
      '1. Reescreva as frases substituindo a palavra em destaque por um sinônimo mais elegante:\n  a) O menino estava MUITO FELIZ. ➔ O menino estava ____________.\n  b) A casa era BONITA. ➔ A casa era ____________.\n2. Corrija os erros ortográficos no texto marcado: [tambem -> também | canta -> cantam].',
      '1. Complete as palavras usando M ou N respeitando a regra (M antes de P e B):\n  [ ta___bor ]   •   [ ca___po ]   •   [ ci___to ]   •   [ sa___ba ]\n2. Crie 3 adjetivos interessantes para descrever o herói da história.'
    ],
    instructions: [
      'Apresente o conceito de "palavras viciadas" ou muito comuns (ex: legal, bonito, falou) e incentive a busca por alternativas mais ricas.',
      'Relembre a regra ortográfica direta com rimas memoráveis (ex: "Antes de P e B, só o M posso escrever").'
    ],
    criteria: [
      ['Substituiu termos genéricos por sinônimos precisos?', 'Aplicou a regra ortográfica estudada com acerto?', 'Demonstrou ampliação do repertório vocabular?'],
      ['Identificou e corrigiu inadequações ortográficas?', 'Usou adjetivos variados na caracterização?', 'Apresentou caligrafia legível?']
    ]
  },
  'genero': {
    titles: [
      'Oficina de Notícia e Manchete Escolar',
      'Estruturação de Receita / Instrucional',
      'Mestre dos Contos e Narrativas Curtas',
      'Laboratório do Bilhete e Cartão de Convite',
      'Análise de Opinião e Pequena Resenha'
    ],
    tasks: [
      '1. Preencha a estrutura do gênero Notícia criando uma manchete e 3 frases informativas:\n  • MANCHETE: _________________________________________\n  • O QUE ACONTECEU: _________________________________________\n  • ONDE E QUANDO: _________________________________________\n2. Verifique se usou linguagem impessoal.',
      '1. Crie uma Receita Mágica para um Dia Feliz preenchendo os campos obrigatórios:\n  • TÍTULO:\n  • INGREDIENTES (Lista com quantidades):\n  • MODO DE PREPARO (Instruções com verbos de ação):\n2. Pinte as ilustrações do prato.'
    ],
    instructions: [
      'Apresente exemplares reais do gênero (jornal, livro de receitas, carta) e faça os alunos notarem a diagramação e finalidade de cada um.',
      'Enfatize as partes constitutivas obrigatórias do gênero antes que o aluno comece a escrever.'
    ],
    criteria: [
      ['Respeitou a estrutura formal do gênero textual escolhido?', 'Adequou a linguagem ao objetivo do texto?', 'Preencheu todos os elementos obrigatórios com clareza?'],
      ['Reconheceu a função social do gênero?', 'Utilizou termos e marcas próprias do texto?', 'Revisou a versão final com capricho?']
    ]
  }
};

// Exercise templates by axis
const EXERCISE_TEMPLATES: Record<CompetenceAxisId, string[]> = {
  letramento: [
    'Leia a lista de palavras em voz alta marcando cada sílaba com palmas: [BOLA, SAPO, MALA, DADO, PIPOCA].',
    'Complete a vogal ou consoante faltante: [ _ O L A ] • [ S _ P O ] • [ M _ L A ] • [ C _ S A ].',
    'Desenhe um objeto do seu cotidiano que comece com a mesma sílaba inicial de BOCA.',
    'Encontre e circule as palavras que rimam no quadro: [GATO / RATO / BOLO / MOTO].',
    'Escreva a palavra completa correspondente à figura sorteada usando letras de imprensa.',
    'Ordene as sílabas embaralhadas para formar a palavra correta: [PA - TE - CA] ➔ ______.',
    'Sublinhe a primeira e a última letra de cada palavra apresentada no enunciado.',
    'Separe as palavras em sílabas usando hífens: [BONECA ➔ BO-NE-CA].',
    'Escreva duas palavras que comecem com a mesma sílaba de PATO.',
    'Ligue a figura ao seu nome correspondente e leia o texto com atenção.',
    'Identifique no texto as 3 palavras que possuem o maior número de sílabas.',
    'Escreva o nome de 3 colegas da sala organizando em ordem alfabética.'
  ],
  sintaxe: [
    'Ordene as palavras bagunçadas para construir uma frase com sentido completo: [futebol / jogou / Pedro / no parque].',
    'Sublinhe o verbo (a ação principal) na seguinte oração: "Mariana leu um livro interessante na biblioteca".',
    'Crie uma frase no tempo passado usando a palavra chave sorteada.',
    'Complete a lacuna com a ação adequada: "O aluno ________ a lição de casa no caderno".',
    'Transforme a palavra solta [CACHORRO] em uma frase completa contendo Sujeito + Verbo + Local.',
    'Corrija a frase que está faltando sentido: "Menino bola rua jogou".',
    'Escreva uma frase afirmativa e depois transforme em uma frase interrogativa.',
    'Identifique quem é o sujeito e qual é a ação na frase: "A professora explicou a matéria com carinho".',
    'Amplie a frase adicionando uma informação de tempo (Quando?): "Lucas viajou com a família".',
    'Junte as duas frases simples em uma única frase completa usando a palavra E.',
    'Crie uma frase exclamativa demonstrando admiração sobre um passeio na escola.',
    'Substitua o verbo da frase por uma ação mais precisa e expressiva.'
  ],
  coesao: [
    'Complete o espaço em branco escolhendo o conectivo correto: [E | MAS | PORQUE] ➔ "Queria jogar bola, _____ começou a chover".',
    'Reescreva o trecho eliminando a repetição do nome próprio pelo pronome ELE ou ELA.',
    'Ligue os dois parágrafos usando uma expressão de transição temporal: [Depois, Em seguida, Por fim].',
    'Substitua a palavra repetida no texto por um sinônimo ou pronome equivalente.',
    'Escolha a conjunção que expressa causa: "Mariana tirou nota alta ________ estudou com dedicação".',
    'Organize as 3 frases do quadro para formar um parágrafo contínuo e bem estruturado.',
    'Elimine os viciosos "E aí..." e "Aí depois..." substituindo por pontuação e conectivos formais.',
    'Classifique a ideia do conectivo sublinhado: ( ) Adição  ( ) Oposição  ( ) Explicação.',
    'Complete a frase com uma explicação lógica usando o conector PORQUE.',
    'Reescreva a frase usando o pronome ELES no lugar de "O Pedro e o Lucas".',
    'Conecte as ideias opostas usando o conector ENTRETANTO.',
    'Crie uma frase demonstrando finalidade com o uso da expressão "PARA QUE".'
  ],
  estrutura: [
    'Identifique e numere os 3 blocos de texto conforme a ordem lógica da narrativa: ( ) Fim, ( ) Começo, ( ) Meio.',
    'Escreva o primeiro parágrafo de introdução apresentando os personagens e o cenário.',
    'Crie o parágrafo de desenvolvimento apresentando um conflito ou desafio a ser superado.',
    'Redija o desfecho da história garantindo uma solução coerente e criativa.',
    'Marque o recuo de margem (parágrafo) de duas linhas no seu caderno antes de começar a escrever.',
    'Organize o texto informativo em 3 seções temáticas claras.',
    'Crie um título impactante e centralizado na linha superior da sua folha de resposta.',
    'Verifique se cada parágrafo possui pelo menos 2 a 3 frases completas encadeadas.',
    'Resuma o conflito principal da história em apenas duas linhas concisas.',
    'Verifique a transição harmoniosa entre o segundo e o terceiro parágrafo do seu texto.',
    'Crie um subtítulo explicativo para a segunda parte do texto.',
    'Escreva uma introdução atraente que desperte a curiosidade imediata do leitor.'
  ],
  pontuacao: [
    'Coloque o ponto final (.), ponto de interrogação (?) ou exclamação (!) ao final das frases.',
    'Insira as vírgulas necessárias na lista de itens: "Comprei lápis borracha caderno e tesoura".',
    'Pontue o diálogo entre os personagens inserindo DOIS-PONTOS (:) e TRAVESSÃO (—).',
    'Reescreva a frase corrigindo a ausência de pontuação no início e término.',
    'Sublinhe os travessões que indicam a fala direta dos personagens no texto.',
    'Identifique onde a leitura pede uma pausa curta e coloque a vírgula correspondente.',
    'Transforme a frase declarativa em uma pergunta bem pontuada.',
    'Insira ponto e vírgula ou vírgula separando a explicação do contexto.',
    'Corrija o parágrafo adicionando os 3 pontos finais que foram esquecidos.',
    'Crie uma frase exclamativa e uma interrogativa sobre a ilustração apresentada.',
    'Justifique o uso dos dois-pontos na terceira linha do texto lido.',
    'Separe os elementos da enumeração usando vírgula e a conjunção E ao final.'
  ],
  vocabulario: [
    'Substitua a palavra genérica em destaque por um sinônimo mais rico e elegante.',
    'Complete os espaços usando M ou N respeitando a regra: (M antes de P e B).',
    'Identifique os 3 erros ortográficos no texto e escreva as palavras corretas.',
    'Associe cada palavra ao seu significado/definição no dicionário pedagógico.',
    'Crie 3 adjetivos interessantes para caracterizar o herói da aventura.',
    'Substitua a palavra "FALOU" por um verbo de elocução mais preciso: [gritou, murmurou, afirmou].',
    'Encontre o antônimo das seguintes palavras: [RÁPIDO ➔ ____] • [FORTE ➔ ____].',
    'Preencha as lacunas com S ou Z observando a escrita correta.',
    'Substitua os termos repetidos por variações vocabulares do banco de palavras.',
    'Escreva um pequeno dicionário com 3 palavras novas aprendidas na leitura do texto.',
    'Encontre as palavras com H inicial e circule cada uma delas no texto.',
    'Classifique as palavras do quadro quanto ao acento tônico.'
  ],
  genero: [
    'Preencha a manchete e o olho da notícia seguindo a estrutura do gênero jornalístico.',
    'Escreva a lista de ingredientes com quantidades e o modo de preparo de uma receita.',
    'Monte uma carta/bilhete respeitando a saudação inicial, mensagem, despedida e assinatura.',
    'Crie um poema de 2 estrofes utilizando rimas nos versos finais.',
    'Redija a introdução de uma resenha de livro apresentando sua opinião sincera.',
    'Monte um convite de aniversário preenchendo: Quem convida, Data, Horário e Local.',
    'Identifique o objetivo principal e o público-alvo do texto lido.',
    'Escreva uma fábula curta contendo uma lição de moral ao final.',
    'Crie uma tirinha/história em quadrinhos com balões de fala e onomatopeias.',
    'Construa um texto instrucional ensinando as regras de um jogo novo.',
    'Identifique a linguagem formal ou informal utilizada no exemplar do gênero.',
    'Redija um e-mail de agradecimento respeitando a estrutura do gênero digital.'
  ]
};

export function generateInfiniteInterventionActivity(
  axisId: CompetenceAxisId = 'sintaxe',
  difficulty: ActivityDifficulty = 'Intermediário',
  grade: GradeLevel = '4º ano',
  exerciseCount: number = 5
): Activity {
  const bank = AXIS_TEMATIC_BANKS[axisId] || AXIS_TEMATIC_BANKS['sintaxe'];
  const timestamp = Date.now();
  const randomSuffix = Math.floor(Math.random() * 10000);

  const titleBase = getRandom(bank.titles);
  const teacherInst = getRandom(bank.instructions);
  const critList = getRandom(bank.criteria);

  const pool = EXERCISE_TEMPLATES[axisId] || EXERCISE_TEMPLATES['sintaxe'];
  const qty = Math.max(1, Math.min(exerciseCount, 12));
  const generatedExercises: string[] = [];

  for (let i = 0; i < qty; i++) {
    const templateItem = pool[i % pool.length];
    generatedExercises.push(`${i + 1}. [Exercício ${i + 1} • Nível ${difficulty}]: ${templateItem}`);
  }

  const studentTaskFormatted = `Ficha de Exercícios - Nível ${difficulty} (${qty} Questões):\n\n${generatedExercises.join('\n\n')}`;

  return {
    id: `act_inf_${axisId}_${timestamp}_${randomSuffix}`,
    title: `${titleBase} (${qty} Exercícios • ${difficulty})`,
    axisId,
    difficulty,
    type: 'Interativa',
    genre: 'Narrativo',
    gradeLevels: [grade],
    description: `Ficha de intervenção textual personalizada em ${axisId.toUpperCase()} com ${qty} exercícios (${difficulty} • ${grade}) alinhada à BNCC.`,
    teacherInstructions: teacherInst,
    studentTask: studentTaskFormatted,
    targetLevel: `Consolidação de ${axisId.toUpperCase()} - Nível ${difficulty}`,
    criteria: critList.map((c, idx) => ({
      id: `crit_inf_${timestamp}_${idx}`,
      question: c,
      isCritical: idx === 0
    }))
  };
}

export function generateExerciseList(axisIdStr: string, difficulty: string = 'Intermediário', count: number = 5): string[] {
  const normAxis = axisIdStr.toLowerCase() as CompetenceAxisId;
  const pool = EXERCISE_TEMPLATES[normAxis] || EXERCISE_TEMPLATES['sintaxe'];
  const qty = Math.max(1, Math.min(count, 15));
  const exercises: string[] = [];

  for (let i = 0; i < qty; i++) {
    const templateItem = pool[i % pool.length];
    exercises.push(`${i + 1}. [${difficulty}]: ${templateItem}`);
  }

  return exercises;
}

export function generateSimilarActivity(existingActivity: Activity): Activity {
  return generateInfiniteInterventionActivity(
    existingActivity.axisId,
    existingActivity.difficulty,
    existingActivity.gradeLevels[0] || '3º ano'
  );
}

export function generatePsychogenesisInterventionActivity(
  subHypothesisId: string,
  grade: GradeLevel = '1º ano',
  count: number = 5
): Activity {
  const subInfo = getPsychogenesisSubHypothesisById(subHypothesisId);
  const timestamp = Date.now();
  const randomSuffix = Math.floor(Math.random() * 10000);
  const qty = Math.max(1, Math.min(count, 10));

  const sampleExercises: string[] = [];

  if (subInfo.macroLevel === 'Pré-Silábica') {
    sampleExercises.push('1. [Diferenciação de Letras e Números]: Pinte de AMARELO as letras e de AZUL os números e símbolos.');
    sampleExercises.push('2. [Análise Sonora Inicial]: Marque com um X a primeira letra do seu nome e fale em voz alta o som inicial.');
    sampleExercises.push(`3. [Exemplo da Hipótese - ${subInfo.subTitle}]: Observe a escrita de referência ("${subInfo.practicalExample}") e diga quantas letras foram usadas.`);
    sampleExercises.push('4. [Avanço para Ponto B]: Monte com o alfabeto móvel a palavra PIPOCA e SUCO sem repetir letras na mesma ordem.');
    sampleExercises.push('5. [Contagem Sonora]: Bata palmas para cada pedaço (sílaba) falado da palavra BRIGADEIRO (4 palmas).');
  } else if (subInfo.macroLevel === 'Silábica') {
    sampleExercises.push('1. [Representação Silábica]: Escreva uma letra para cada sílaba das figuras (ex: BRIGADEIRO -> 4 letras).');
    sampleExercises.push('2. [Detetive das Vogais]: Qual é a vogal que você ouve em cada sílaba da palavra PIPOCA? (I - O - A).');
    sampleExercises.push(`3. [Desafio da Hipótese - ${subInfo.subTitle}]: Analise a escrita "${subInfo.practicalExample}". Qual letra de som forte faltou?`);
    sampleExercises.push('4. [Conflito Cognitivo]: A palavra BIS tem apenas 2 letras. Monte essa palavra usando consoante B + vogal I + S.');
    sampleExercises.push('5. [Completar com Consoantes]: Preencha as consoantes faltantes na palavra SUCO (S _ C _).');
  } else if (subInfo.macroLevel === 'Silábica-Alfabética') {
    sampleExercises.push('1. [Transição de Sílabas]: Complete as sílabas que faltam nas figuras: PA_ _TA (LHA), CA_ _O (CH).');
    sampleExercises.push('2. [Sílabas Complexas]: Monte as palavras com encontros consonantais: BR-I-GA-DE-I-RO e PR-A-TO.');
    sampleExercises.push(`3. [Análise de Omissão - ${subInfo.subTitle}]: Na escrita "${subInfo.practicalExample}", qual letra faltou para formar a sílaba completa?`);
    sampleExercises.push('4. [Troca de Fonemas]: Mude apenas 1 letra na palavra BATO para formar PATO e RATO.');
    sampleExercises.push('5. [Caça-Palavras Lúdico]: Encontre 4 palavras com sílabas simples e complexas no diagrama do tema.');
  } else {
    // Alfabética
    sampleExercises.push('1. [Ortografia Guia]: Reorganize e corrija as palavras com grafia fonética (ex: "BICADERO" -> BRIGADEIRO).');
    sampleExercises.push('2. [Uso do S / Z / CH / X]: Complete as lacunas com a letra ortográfica correta em cada frase.');
    sampleExercises.push(`3. [Consolidação Ortográfica - ${subInfo.subTitle}]: Escreva uma frase completa e bem pontuada contendo as palavras do exemplo ("${subInfo.practicalExample}").`);
    sampleExercises.push('4. [Pontuação de Parágrafos]: Insira os pontos finais, vírgulas e travessões no pequeno texto narrativo.');
    sampleExercises.push('5. [Produção Textual Guiada]: Crie um final original para a história garantindo coesão e acentuação correta.');
  }

  // Ensure exact quantity requested
  const finalExercises = sampleExercises.slice(0, qty);
  while (finalExercises.length < qty) {
    const idx = finalExercises.length + 1;
    finalExercises.push(`${idx}. [Exercício Extra de Evolução]: Escreva mais uma palavra do campo semântico mantendo a atenção no Ponto B (${subInfo.expectedPointBName}).`);
  }

  const studentTaskFormatted = `Ficha de Intervenção Psicogênese (${qty} Exercícios):\nObjetivo de Transição: ${subInfo.subTitle} ➔ ${subInfo.expectedPointBName}\n\n${finalExercises.join('\n\n')}`;

  return {
    id: `act_psy_${subInfo.id}_${timestamp}_${randomSuffix}`,
    title: `Ficha Psicogênese: ${subInfo.subTitle} ➔ ${subInfo.expectedPointBName}`,
    axisId: 'letramento',
    difficulty: subInfo.macroLevel === 'Pré-Silábica' ? 'Aquecimento' : subInfo.macroLevel === 'Silábica' ? 'Básico' : subInfo.macroLevel === 'Silábica-Alfabética' ? 'Intermediário' : 'Avançado',
    type: 'Interativa',
    genre: 'Narrativo',
    gradeLevels: [grade],
    description: `Ficha diagnóstica e de intervenção pedagógica baseada na Tabela de Psicogênese (Ferreiro & Teberosky). Foco em transitar o aluno de ${subInfo.subTitle} para ${subInfo.expectedPointBName}.`,
    teacherInstructions: `ORIENTAÇÃO AO PROFESSOR:\n1. Ponto A do Aluno: ${subInfo.subTitle} ("${subInfo.characterization}").\n2. Exemplo Típico de Escrita: ${subInfo.practicalExample}.\n3. Ponto B Esperado (Meta): ${subInfo.expectedPointBName}.\n4. Objetivo Pedagógico: ${subInfo.pedagogicalObjective}\n5. Habilidade BNCC Alvo: ${subInfo.bnccSkills.join(', ')}.`,
    studentTask: studentTaskFormatted,
    targetLevel: `Avanço para ${subInfo.expectedPointBName}`,
    writingHypothesis: subInfo.subTitle,
    targetWritingHypothesis: subInfo.expectedPointBName,
    bnccSkillCode: subInfo.bnccSkills[0],
    criteria: [
      {
        id: `crit_psy_${timestamp}_1`,
        question: `O aluno demonstrou avanço em direção ao Ponto B (${subInfo.expectedPointBName})?`,
        isCritical: true
      },
      {
        id: `crit_psy_${timestamp}_2`,
        question: `Superou a limitação característica de ${subInfo.subTitle}?`,
        isCritical: false
      },
      {
        id: `crit_psy_${timestamp}_3`,
        question: `Registrou as grafias respeitando a sonoridade e as regras da atividade?`,
        isCritical: false
      }
    ]
  };
}


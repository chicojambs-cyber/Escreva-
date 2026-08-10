import { CompetenceAxis, Activity, Student, ClassRoom, DiagnosticQuestion, PricingPlan, OrderBump } from '../types';
import { COMPREHENSIVE_50_ACTIVITIES } from './activityBankData';

export const COMPETENCE_AXES: CompetenceAxis[] = [
  {
    id: 'letramento',
    name: 'Letramento Alfabético',
    description: 'Nível de apropriação do sistema de escrita alfabética (Psicogênese da Língua Escrita)',
    iconName: 'Type',
    color: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    levels: [
      { level: 1, title: 'Pré-Silábico', description: 'Usa rabiscos, garatujas ou letras sem relação com o valor sonoro das sílabas.' },
      { level: 2, title: 'Silábico Sem Valor', description: 'Escreve uma letra para cada sílaba, porém sem correspondência sonora com a sílaba falada.' },
      { level: 3, title: 'Silábico Com Valor', description: 'Escreve uma letra por sílaba, utilizando a vogal ou consoante correspondente ao som.' },
      { level: 4, title: 'Silábico-Alfabético', description: 'Alterna entre a lógica silábica e alfabética, omitindo algumas letras esporadicamente.' },
      { level: 5, title: 'Alfabético Consolidado', description: 'Compreende a menor unidade sonora (fonema/grafema) e escreve mantendo a estrutura alfabética.' },
    ],
  },
  {
    id: 'sintaxe',
    name: 'Sintaxe e Frase',
    description: 'Capacidade de organizar palavras articuladas com sentido e estrutura gramatical',
    iconName: 'AlignLeft',
    color: 'bg-blue-100 text-blue-900 border-blue-300',
    levels: [
      { level: 1, title: 'Sintaxe Bloqueada (Palavras Soltas)', description: 'Escreve apenas palavras desconectadas sem formar estruturas frasais.' },
      { level: 2, title: 'Frases Incompletas / Justapostas', description: 'Junta palavras em sequência, mas falta verbo ou complemento para fazer sentido pleno.' },
      { level: 3, title: 'Frases Completas (Sujeito + Verbo)', description: 'Estrutura frases com concordância básica contendo agente, ação e complemento.' },
      { level: 4, title: 'Períodos Compostos', description: 'Conecta duas ou mais orações em um mesmo enunciado com clareza sintática.' },
      { level: 5, title: 'Parágrafos Sintaticamente Coesos', description: 'Organiza ideias em parágrafos com variação de estruturas frasais e ordem direta/indireta.' },
    ],
  },
  {
    id: 'coesao',
    name: 'Coesão e Conectivos',
    description: 'Uso de conectores, pronomes e elementos de ligação entre ideias no texto',
    iconName: 'Link',
    color: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    levels: [
      { level: 1, title: 'Sem Conectivos (Bloqueado)', description: 'Frases amontoadas sem qualquer elemento de ligação ("E aí... E aí...").' },
      { level: 2, title: 'Conectivos Básicos (e, mas, porque)', description: 'Emprega elementos de ligação elementares de adição, oposição e causa simples.' },
      { level: 3, title: 'Conectivos Temporais (depois, então, quando)', description: 'Conecta eventos no tempo indicando sucessão cronológica e sequência narrativa.' },
      { level: 4, title: 'Conectivos Diversificados (portanto, contudo, além disso)', description: 'Utiliza variedade de conjunções explicativas, conclusivas e adversativas.' },
      { level: 5, title: 'Articulação Textual Fluida', description: 'Usa substituição pronominal, elipses e conectores variados sem repetições viciosas.' },
    ],
  },
  {
    id: 'estrutura',
    name: 'Estrutura Textual',
    description: 'Organização global da composição em Início, Meio e Fim com progressão temática',
    iconName: 'Layout',
    color: 'bg-amber-100 text-amber-950 border-amber-300',
    levels: [
      { level: 1, title: 'Sem Estrutura (Apenas Fragmento)', description: 'Texto sem início nem fim definidos; produção fragmentada sem enredo.' },
      { level: 2, title: 'Início, Meio e Fim Básicos', description: 'Apresenta introdução simples da situação, um acontecimento central e um desfecho curto.' },
      { level: 3, title: 'Divisão em Parágrafos', description: 'Separa o texto em blocos visuais distintos correspondentes às fases da narrativa/exposição.' },
      { level: 4, title: 'Estrutura Narrativa / Expositiva Completa', description: 'Desenvolve complicação, ápice e desfecho bem fundamentados com detalhamento.' },
      { level: 5, title: 'Coerência Global e Projeto de Texto', description: 'Texto coeso com planejamento claro, gancho inicial atrativo e conclusão reflexiva.' },
    ],
  },
  {
    id: 'pontuacao',
    name: 'Pontuação Expressiva',
    description: 'Emprego adequado de pontos, vírgulas, travessões e marcas de entonação escrita',
    iconName: 'MessageSquare',
    color: 'bg-purple-100 text-purple-900 border-purple-300',
    levels: [
      { level: 1, title: 'Sem Pontuação', description: 'Texto em bloco contínuo sem qualquer sinal de pontuação.' },
      { level: 2, title: 'Ponto Final Regular', description: 'Usa ponto no final do texto ou ao término de orações isoladas.' },
      { level: 3, title: 'Pontuação de Entonação (! e ?)', description: 'Diferencia frases declarativas, interrogativas e exclamativas com o sinal correto.' },
      { level: 4, title: 'Vírgulas em Enumeração e Pausas', description: 'Emprega vírgula para separar listas de itens ou pausas respiratórias no texto.' },
      { level: 5, title: 'Pontuação de Diálogo e Expressividade', description: 'Usa dois-pontos, travessão para fala de personagens e aspas quando necessário.' },
    ],
  },
  {
    id: 'vocabulario',
    name: 'Vocabulário e Ortografia',
    description: 'Riqueza vocabular, precisão lexical e domínio da norma ortográfica padrão',
    iconName: 'BookOpen',
    color: 'bg-rose-100 text-rose-900 border-rose-300',
    levels: [
      { level: 1, title: 'Escrita Inventada / Repetitiva', description: 'Vocabulário extremamente escasso com erros fonéticos graves que impedem a leitura.' },
      { level: 2, title: 'Escrita Fonética Dominante', description: 'Escreve como se fala (trocas como P/B, T/D, Ponto/Ponto); vocabulário simples.' },
      { level: 3, title: 'Ortografia Regular Consolidada', description: 'Domina regras diretas (P/B antes de M/N, uso de Q/GU, R/RR); busca palavras novas.' },
      { level: 4, title: 'Vocabulário Variado e Sinônimos', description: 'Evita repetir a mesma palavra recorrendo a adjetivos, sinônimos e termos específicos.' },
      { level: 5, title: 'Domínio das Invariantes Ortográficas', description: 'Acerta ortografia contextual (S/Z, CH/X, SS/Ç) e escolhe palavras com precisão estilística.' },
    ],
  },
  {
    id: 'genero',
    name: 'Adequação ao Gênero',
    description: 'Reconhecimento e aplicação das características próprias de cada gênero textual da BNCC',
    iconName: 'FileText',
    color: 'bg-teal-500 text-teal-700 border-teal-200',
    levels: [
      { level: 1, title: 'Listas e Legendas Simples', description: 'Apenas consegue produzir listas de palavras ou legendas de imagens curtas.' },
      { level: 2, title: 'Relato Pessoal / Frases Narrativas', description: 'Escreve relatos sobre fatos do seu cotidiano em formato simples.' },
      { level: 3, title: 'Contos e Narrativas Curtas', description: 'Desenvolve uma pequena história fictícia com personagem, espaço e tempo.' },
      { level: 4, title: 'Textos Expositivos e Informativos', description: 'Organiza informações sobre um tema (curiosidade científica, resumo de aula).' },
      { level: 5, title: 'Textos Opino-Argumentativos', description: 'Defende um ponto de vista simples utilizando justificativas e exemplos.' },
    ],
  },
];

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'dq_letramento',
    axisId: 'letramento',
    question: 'Como o aluno escreve quando você dita palavras conhecidas?',
    options: [
      { label: 'Usa rabiscos, garatujas ou letras aleatórias sem relação com os sons', level: 1 },
      { label: 'Escreve 1 letra por sílaba, mas sem valor sonoro correto (ex: KPA para "boneca")', level: 2 },
      { label: 'Escreve 1 letra por sílaba com valor sonoro correto (ex: OEA para "boneca")', level: 3 },
      { label: 'Escreve quase todas as letras, mas esquece algumas consoantes intermediárias (ex: BONEA)', level: 4 },
      { label: 'Escreve todas as sílabas de forma alfabética completa', level: 5 },
    ],
  },
  {
    id: 'dq_sintaxe',
    axisId: 'sintaxe',
    question: 'Como é a organização das palavras no papel?',
    options: [
      { label: 'Escreve apenas palavras soltas sem ligação (ex: "bola cachorro menino")', level: 1 },
      { label: 'Escreve frases incompletas sem verbo ou com sentido confuso', level: 2 },
      { label: 'Forma frases completas com sujeito, verbo e complemento (ex: "O menino jogou a bola")', level: 3 },
      { label: 'Conecta duas frases no mesmo enunciado com clareza', level: 4 },
      { label: 'Forma parágrafos completos e fluidos com variação de frases', level: 5 },
    ],
  },
  {
    id: 'dq_coesao',
    axisId: 'coesao',
    question: 'Como o aluno liga as frases ao contar uma história?',
    options: [
      { label: 'Não usa conectivos; frases isoladas sem ligação', level: 1 },
      { label: 'Usa apenas "e" ou "aí" de forma repetitiva ("e aí ele foi e aí caiu")', level: 2 },
      { label: 'Usa conectivos variados como "porque", "mas", "quando", "então"', level: 3 },
      { label: 'Usa "depois", "além disso", "por isso" ordenando no tempo', level: 4 },
      { label: 'Usa conectores diversificados e pronomes para não repetir nomes', level: 5 },
    ],
  },
  {
    id: 'dq_estrutura',
    axisId: 'estrutura',
    question: 'O texto do aluno possui organização de início, meio e fim?',
    options: [
      { label: 'Texto fragmentado, sem começo ou fim identificável', level: 1 },
      { label: 'Possui início e fim bem simples, com desenvolvimento muito curto', level: 2 },
      { label: 'Apresenta introdução do fato, acontecimento principal e desfecho claro', level: 3 },
      { label: 'Organiza o texto em parágrafos separados para cada momento da história', level: 4 },
      { label: 'Apresenta enredo envolvente, planejamento visível e desfecho reflexivo', level: 5 },
    ],
  },
  {
    id: 'dq_pontuacao',
    axisId: 'pontuacao',
    question: 'Como o aluno utiliza os sinais de pontuação?',
    options: [
      { label: 'Não usa nenhum ponto ou vírgula no texto', level: 1 },
      { label: 'Usa apenas ponto final no término do texto', level: 2 },
      { label: 'Usa ponto final entre frases e pontos de exclamação/interrogação', level: 3 },
      { label: 'Emprega vírgula para pausas e enumerações simples', level: 4 },
      { label: 'Usa dois-pontos e travessão para marcar diálogos de personagens', level: 5 },
    ],
  },
  {
    id: 'dq_vocabulario',
    axisId: 'vocabulario',
    question: 'Como está o vocabulário e o padrão ortográfico?',
    options: [
      { label: 'Erros fonéticos graves que tornam o texto quase ilegível', level: 1 },
      { label: 'Escreve exatamente do jeito que fala com trocas frequentes', level: 2 },
      { label: 'Acerta ortografia regular básica (P/B, T/D, M antes de P/B)', level: 3 },
      { label: 'Usa palavras variadas e busca adjetivos ricos para descrever', level: 4 },
      { label: 'Domina boa parte da ortografia irregular e usa sinônimos precisos', level: 5 },
    ],
  },
  {
    id: 'dq_genero',
    axisId: 'genero',
    question: 'O aluno consegue respeitar as características do gênero pedido?',
    options: [
      { label: 'Apenas consegue fazer listas de itens ou frases desconexas', level: 1 },
      { label: 'Escreve pequenos relatos pessoais sobre o seu dia a dia', level: 2 },
      { label: 'Consegue escrever um pequeno conto com personagem e cenário', level: 3 },
      { label: 'Produz textos informativos ou curiosidades sobre um tema', level: 4 },
      { label: 'Consegue dar sua opinião fundamentada em um texto simples', level: 5 },
    ],
  },
];

export const INITIAL_CLASSES: ClassRoom[] = [
  { id: 'c1', name: '4º Ano A', grade: '4º ano', year: '2026', schoolName: 'E.M. Prof. Paulo Freire' },
  { id: 'c2', name: '2º Ano B', grade: '2º ano', year: '2026', schoolName: 'E.M. Prof. Paulo Freire' },
  { id: 'c3', name: '3º Ano C', grade: '3º ano', year: '2026', schoolName: 'E.M. Dona Cecília' },
];

const BASE_ACTIVITIES: Activity[] = [
  // Sintaxe Activities (Pedro's Trail)
  {
    id: 'act_sintaxe_1',
    title: 'Completar frases com palavras que faltam',
    axisId: 'sintaxe',
    difficulty: 'Aquecimento',
    type: 'Interativa',
    genre: 'Narrativo',
    gradeLevels: ['2º ano', '3º ano', '4º ano'],
    description: 'Atividade para destravar a consciência de estrutura frasal em alunos que escrevem apenas palavras soltas.',
    teacherInstructions: 'Entregue a folha impressa. Leia a primeira frase com o aluno e peça que escolha a palavra adequada do banco visual para preencher as lacunas.',
    studentTask: 'Olhe as figuras e complete as frases com a palavra correta do quadro:\n\n1. O ____ correu no jardim. [gato / mesa]\n2. A menina comeu uma ____ gostosa. [maçã / pedra]\n3. Pedro joga ____ na quadra. [futebol / lápis]',
    visualPrompt: 'Ilustrações simples de um gato correndo, menina comendo maçã e menino jogando bola.',
    targetLevel: 'Identificar que uma frase precisa de um sujeito e de uma ação.',
    criteria: [
      { id: 'crit_1', question: 'O aluno conseguiu associar a palavra correta ao sentido da frase?', isCritical: true },
      { id: 'crit_2', question: 'O aluno leu ou acompanhou a leitura da frase inteira sem desistir?' },
      { id: 'crit_3', question: 'A grafia das palavras inseridas na lacuna está compreensível?' },
    ],
  },
  {
    id: 'act_sintaxe_2',
    title: 'Ordenar palavras para formar frases',
    axisId: 'sintaxe',
    difficulty: 'Básico',
    type: 'Interativa',
    genre: 'Narrativo',
    gradeLevels: ['3º ano', '4º ano', '5º ano'],
    description: 'Desenvolve a noção sintática de ordem das palavras no português (Sujeito + Verbo + Objeto).',
    teacherInstructions: 'Mostre as palavras embaralhadas dentro dos blocos. O aluno deve numerar ou reescrever as palavras na ordem correta.',
    studentTask: 'Reorganize as palavras e escreva a frase certa no caderno:\n\n1. [bola] [O] [chutou] [garoto]\n2. [doce] [fez] [A] [vovó] [um]\n3. [escola] [para] [Crianças] [vão] [a]',
    visualPrompt: 'Blocos coloridos simulando peças de quebra-cabeça com as palavras escritas dentro.',
    targetLevel: 'Construir frases com sentido lógico na ordem direta.',
    criteria: [
      { id: 'crit_1', question: 'A frase ordenada pelo aluno faz sentido lógico em português?', isCritical: true },
      { id: 'crit_2', question: 'O aluno utilizou todas as palavras do grupo sem omitir nenhuma?' },
      { id: 'crit_3', question: 'O aluno separou as palavras com espaços na escrita?' },
    ],
  },
  {
    id: 'act_sintaxe_2_reforco',
    title: 'Banco de Palavras Guiadas (Atividade de Reforço)',
    axisId: 'sintaxe',
    difficulty: 'Reforço',
    type: 'Visual',
    genre: 'Narrativo',
    gradeLevels: ['3º ano', '4º ano'],
    description: 'Atividade de apoio com mais pistas visuais para alunos que tiveram dificuldade no ordenamento de frases.',
    teacherInstructions: 'Utilize esta ficha quando o aluno não conseguir ordenar palavras autonomamente. O modelo com setas indicativas ajuda a estruturar o pensamento.',
    studentTask: 'Siga o modelo com as setas para montar a frase:\n\n[Quem faz?] ➔ [O que faz?] ➔ [Onde/O quê?]\nExemplo: O cachorro + latiu + no quintal.\n\nAgora faça o mesmo para:\n1. O cachorro / quintal / latiu no\n2. A professora / história / contou uma',
    visualPrompt: 'Diagrama com setas coloridas ligando "Quem faz?" a "O que faz?".',
    targetLevel: 'Compreender a estrutura Quem + Ação + Complemento.',
    isReinforcement: true,
    parentActivityId: 'act_sintaxe_2',
    criteria: [
      { id: 'crit_r1', question: 'O aluno identificou corretamente "Quem faz a ação"?', isCritical: true },
      { id: 'crit_r2', question: 'O aluno posicionou o verbo (a ação) no meio da frase?' },
      { id: 'crit_r3', question: 'O aluno copiou a frase completa no caderno?' },
    ],
  },
  {
    id: 'act_sintaxe_3',
    title: 'Escrever 3 frases sobre uma imagem',
    axisId: 'sintaxe',
    difficulty: 'Intermediário',
    type: 'Visual',
    genre: 'Descritivo',
    gradeLevels: ['3º ano', '4º ano', '5º ano'],
    description: 'Estimula a produção frasal espontânea a partir do estímulo visual direcionado.',
    teacherInstructions: 'Apresente a imagem da cena (ex: Crianças brincando no parque em dia ensolarado). Peça que o aluno escreva 3 frases contando o que está acontecendo.',
    studentTask: 'Observe a imagem da praça no parque e escreva 3 frases completas sobre ela:\n\n1. Frase 1: _________________________________\n2. Frase 2: _________________________________\n3. Frase 3: _________________________________',
    visualPrompt: 'Cena colorida em vetor de um parque com crianças andando de bicicleta, um cão correndo e uma menina lendo sob a árvore.',
    targetLevel: 'Produzir frases autônomas com sujeito e verbo claros.',
    criteria: [
      { id: 'crit_1', question: 'O aluno escreveu exatamente 3 frases separadas?', isCritical: false },
      { id: 'crit_2', question: 'Pelo menos uma frase tem sujeito e verbo claros e identificáveis?', isCritical: true },
      { id: 'crit_3', question: 'O aluno usou alguma pontuação (ex: ponto final no encerramento)?' },
      { id: 'crit_4', question: 'O aluno usou vocabulário variado sem repetir a mesma palavra 3 vezes?' },
    ],
  },
  {
    id: 'act_sintaxe_4',
    title: 'Escrever frases com conectivos (e, mas, porque)',
    axisId: 'sintaxe',
    difficulty: 'Avançado',
    type: 'Escrita livre',
    genre: 'Narrativo',
    gradeLevels: ['4º ano', '5º ano'],
    description: 'Enriquece a sintaxe ligando duas orações simples com conectivos básicos de causa, adição e oposição.',
    teacherInstructions: 'Explique que palavras mágicas como E, MAS e PORQUE ajudam a juntar ideias. Peça que complete as frases iniciadas.',
    studentTask: 'Junte as ideias completando as frases abaixo:\n\n1. Lucas queria jogar futebol, MAS ______________________.\n2. Mariana estudou bastante PORQUE ______________________.\n3. O garoto pegou a bicicleta E ______________________.',
    visualPrompt: 'Ilustração de pontes conectando duas ilhas chamadas "Ideia 1" e "Ideia 2".',
    targetLevel: 'Articular duas orações usando conjunções coordenadas básicas.',
    criteria: [
      { id: 'crit_1', question: 'O aluno usou a palavra de ligação (MAS/PORQUE/E) no sentido correto?', isCritical: true },
      { id: 'crit_2', question: 'A continuação da frase possui verbo e faz sentido lógico?' },
      { id: 'crit_3', question: 'Iniciou com letra maiúscula ou manteve a concordância?' },
    ],
  },
  {
    id: 'act_sintaxe_5',
    title: 'Escrever um parágrafo narrativo de 4 frases',
    axisId: 'sintaxe',
    difficulty: 'Final',
    type: 'Escrita livre',
    genre: 'Narrativo',
    gradeLevels: ['4º ano', '5º ano'],
    description: 'Atividade final de consolidação do eixo sintático, unindo frases em um texto contínuo.',
    teacherInstructions: 'Desafie o aluno a contar uma pequena história completa sobre um dia de chuva inesperado, usando 4 frases em sequência no formato de parágrafo.',
    studentTask: 'Escreva um parágrafo de 4 frases sobre "Um dia surpreendente na escola".\n\n- Frase 1: Como o dia começou.\n- Frase 2: O que aconteceu de inesperado.\n- Frase 3: Como você ou os personagens reagiram.\n- Frase 4: Como o problema foi resolvido.',
    visualPrompt: 'Moldura de papel antigo de história para a produção textual.',
    targetLevel: 'Sintaxe alfabética consolidada com frases encadeadas em parágrafo.',
    criteria: [
      { id: 'crit_1', question: 'O texto contém 4 frases bem estruturadas em parágrafo?', isCritical: true },
      { id: 'crit_2', question: 'Existe sequência lógica narrativa entre o começo e a conclusão?' },
      { id: 'crit_3', question: 'O aluno usou pontuação final para delimitar as frases?' },
    ],
  },

  // Letramento Activities
  {
    id: 'act_let_1',
    title: 'Caça-Sons e Valor Sonoro das Vogais',
    axisId: 'letramento',
    difficulty: 'Aquecimento',
    type: 'Visual',
    genre: 'Narrativo',
    gradeLevels: ['1º ano', '2º ano'],
    description: 'Desenvolve a consciência fonológica identificando as vogais nas sílabas.',
    teacherInstructions: 'Dite as palavras pausadamente e solicite que o aluno registre as vogais que escuta em cada pedacinho.',
    studentTask: 'Escute a professora e coloque as vogais de cada pedacinho:\n\n1. BO - NE - CA ➔ [ O ] [ E ] [ A ]\n2. Pi-po-ca ➔ [  ] [  ] [  ]\n3. Sa-pa-to ➔ [  ] [  ] [  ]',
    visualPrompt: 'Desenhos de boneca, pipoca e sapato.',
    targetLevel: 'Evoluir do nível silábico sem valor para silábico com valor.',
    criteria: [
      { id: 'crit_1', question: 'O aluno colocou as vogais correspondentes aos sons falados?', isCritical: true },
      { id: 'crit_2', question: 'Escreveu a quantidade de letras igual ao número de sílabas?' },
    ],
  },
  {
    id: 'act_let_2',
    title: 'Completar Sílabas Omitidas (Fase Silábico-Alfabética)',
    axisId: 'letramento',
    difficulty: 'Intermediário',
    type: 'Interativa',
    genre: 'Descritivo',
    gradeLevels: ['1º ano', '2º ano', '3º ano'],
    description: 'Ponte entre a fase silábica e alfabética para incluir consoantes nas sílabas complexas.',
    teacherInstructions: 'Mostre as imagens e as palavras com sílabas faltando. O aluno deve completar com as consoantes certas.',
    studentTask: 'Complete as palavras com a sílaba que falta:\n\n1. ELE-____-TE (FAN)\n2. BO-BOR-____-TA (LE)\n3. CA-CHOR-____ (RO)',
    visualPrompt: 'Desenhos coloridos de elefante, borboleta e cachorro.',
    targetLevel: 'Superar omissões de consoantes na escrita alfabética.',
    criteria: [
      { id: 'crit_1', question: 'O aluno completou a palavra formando o nome correto do objeto?', isCritical: true },
      { id: 'crit_2', question: 'Não omitiu consoantes na sílaba preenchida?' },
    ],
  },

  // Coesão Activities
  {
    id: 'act_coe_1',
    title: 'A Ponte dos Conectivos (E, MAS, PORÉM, QUANDO)',
    axisId: 'coesao',
    difficulty: 'Básico',
    type: 'Interativa',
    genre: 'Narrativo',
    gradeLevels: ['3º ano', '4º ano', '5º ano'],
    description: 'Substitui a repetição de "e aí" por conectores de transição temporal e lógica.',
    teacherInstructions: 'Leia o texto curto com "e aí" repetido 5 vezes. Peça para o aluno reescrever trocando pelas opções do quadro.',
    studentTask: 'Troque os "E AÍ" pelas palavras do quadro: [DEPOIS - MAS - ENTAO - FINALMENTE]\n\n"O menino acordou cedo. E AÍ ele tomou café. E AÍ foi jogar bola. E AÍ começou a chover."',
    visualPrompt: 'Ilustração de peças de encaixe marcadas com os conectivos.',
    targetLevel: 'Eliminar vícios de linguagem e aplicar variedade de coesão.',
    criteria: [
      { id: 'crit_1', question: 'O aluno substituiu todos os "e aí" por palavras do quadro?', isCritical: true },
      { id: 'crit_2', question: 'A história manteve a coerência do tempo?' },
    ],
  }
];

// Helper to deduplicate activities by ID
const uniqueActivities = new Map<string, Activity>();
[...BASE_ACTIVITIES, ...COMPREHENSIVE_50_ACTIVITIES].forEach((act) => {
  if (!uniqueActivities.has(act.id)) {
    uniqueActivities.set(act.id, act);
  }
});

export const INITIAL_ACTIVITIES: Activity[] = Array.from(uniqueActivities.values());

export const INITIAL_STUDENTS: Student[] = [];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    priceMonthly: 'R$ 37',
    tagline: 'Ideal para o professor com até 5 alunos travados na escrita.',
    features: [
      'Até 5 alunos cadastrados',
      'Diagnóstico de 1 eixo de competência por aluno',
      'Acesso a 20+ atividades de intervenção em A4',
      'Questionários de avaliação condicional',
      'Suporte via e-mail',
    ],
  },
  {
    id: 'profissional',
    name: 'Profissional',
    priceMonthly: 'R$ 67',
    tagline: 'Para o professor que quer transformar a turma inteira.',
    isPopular: true,
    features: [
      'Até 30 alunos cadastrados',
      'Diagnóstico completo nos 7 Eixos da BNCC',
      'Banco com 100+ atividades progressivas',
      'Trilhas adaptativas e atividades de reforço ilimitadas',
      'Relatórios em PDF para pais e coordenação pedagógica',
      'Acesso ao Assistente Pedagógico IA (Gemini)',
    ],
  },
  {
    id: 'escola',
    name: 'Escola / B2B',
    priceMonthly: 'R$ 197',
    tagline: 'Para coordenação, diretores e redes municipais.',
    features: [
      'Alunos e professores ilimitados',
      'Painel de gestão da coordenação pedagógica',
      'Todos os planos de aula e fichas de intervenção',
      'Exportação de relatórios comparativos da escola',
      'Treinamento e mentoria de alinhamento com a BNCC',
    ],
  },
];

export const ORDER_BUMPS: OrderBump[] = [
  {
    id: 'bump_50_fichas',
    title: 'Banco de 50 Fichas Prontas para Impressão',
    price: '+ R$ 27 (pagamento único)',
    description: 'Receba um pacote especial em PDF pronto para imprimir com 50 atividades adicionais ilustradas de alta qualidade.',
    type: 'one-time',
    whenOffered: 'No checkout',
  },
  {
    id: 'bump_relatorio_pais',
    title: 'Gerador de Relatório Personalizado para Pais',
    price: '+ R$ 19 (pagamento único)',
    description: 'Modelo de relatório visual com linguagem afetiva e pedagógica para apresentar na reunião de pais.',
    type: 'one-time',
    whenOffered: 'No checkout',
  },
  {
    id: 'bump_curso_mediacao',
    title: 'Curso: "Como Mediar a Produção Textual na Prática"',
    price: 'R$ 197 (pagamento único)',
    description: '4 módulos em vídeo com estratégias de intervenção direta para alunos com atraso severo.',
    type: 'one-time',
    whenOffered: 'Após 2 semanas de uso',
  },
  {
    id: 'bump_mentoria',
    title: 'Mentoria em Grupo (Encontros Semanais)',
    price: 'R$ 97 / mês',
    description: 'Encontros ao vivo com especialistas em alfabetização e letramento da UFMG e USP.',
    type: 'subscription',
    whenOffered: 'Para professores que desejam acompanhamento',
  },
];

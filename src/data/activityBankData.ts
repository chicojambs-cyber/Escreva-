import { ActivityItem } from '../App';
import { Activity } from '../types';

// Auxiliary helper to generate 50 structured activities for a specific axis
function generate50ForAxis(
  axisName: string,
  baseBNCC: string,
  topics: {
    title: string;
    level: string;
    description: string;
    instruction: string;
    samples: string[];
    rubric: string[];
  }[]
): ActivityItem[] {
  const result: ActivityItem[] = [];
  const levels = ['Aquecimento', 'Básico', 'Intermediário', 'Avançado', 'Final', 'Reforço'];

  for (let i = 1; i <= 50; i++) {
    const topic = topics[(i - 1) % topics.length];
    const level = levels[(i - 1) % levels.length];
    const bnccNum = (i % 12) + 1;
    const bnccCode = `${baseBNCC.slice(0, 4)}LP${bnccNum < 10 ? '0' + bnccNum : bnccNum}`;

    result.push({
      id: `act_${axisName.toLowerCase()}_${i}`,
      axis: axisName,
      level: level,
      bncc: bnccCode,
      title: `${topic.title} - Ficha ${i}`,
      description: `${topic.description} (Nível ${level} • Exercício ${i} de 50).`,
      instruction: `${topic.instruction}`,
      sampleContent: [
        `1. ${topic.samples[0] || 'Complete o exercício com atenção à estrutura proposta.'}`,
        `2. ${topic.samples[1] || 'Reescreva o trecho corrigindo e aprimorando o sentido.'}`,
        `3. ${topic.samples[2] || 'Produza uma frase original aplicando o aprendizado.'}`
      ],
      rubric: [
        topic.rubric[0] || 'Aplica corretamente a regra do eixo?',
        topic.rubric[1] || 'Demonstra autonomia no preenchimento?',
        topic.rubric[2] || 'Apresenta escrita legível e coesa?'
      ]
    });
  }

  return result;
}

// 1. EIXO SINTAXE (50 Atividades)
const sintaxeTopics = [
  {
    title: 'Concordância entre Sujeito e Verbo',
    level: 'Básico',
    description: 'Adequação de verbos no singular e plural.',
    instruction: 'Escolha a forma verbal correta entre parênteses para completar a frase.',
    samples: [
      'Os alunos (estudou / estudaram) para a avaliação.',
      'A professora (explicou / explicaram) a matéria com clareza.',
      'Nós (vamos / vai) ao parque no final de semana.'
    ],
    rubric: ['Flexionou o verbo no plural/singular correto?', 'Reconheceu o sujeito da oração?', 'Manteve a frase legível?']
  },
  {
    title: 'Organização da Ordem Direta (Sujeito + Verbo + Objeto)',
    level: 'Intermediário',
    description: 'Reorganização de frases desordenadas.',
    instruction: 'Coloque as palavras na ordem lógica direta para formar sentido completo.',
    samples: [
      '[futebol / Pedro / no pátio / jogou] ➔ ___________________________',
      '[livro / Maria / um / leu / interessante] ➔ ___________________________',
      '[doces / gostosos / fez / vovó] ➔ ___________________________'
    ],
    rubric: ['Usou a sequência lógica Sujeito + Verbo?', 'Iniciou com letra maiúscula?', 'Pontuou no final?']
  },
  {
    title: 'Criação de Frases Descritivas com Ação Completa',
    level: 'Avançado',
    description: 'Produção guiada de orações estruturadas.',
    instruction: 'Observe o contexto e escreva uma frase contendo o sujeito, a ação e o local.',
    samples: [
      'O cachorro + latir + no quintal ➔ ___________________________',
      'As crianças + brincar + na praça ➔ ___________________________',
      'O professor + ensinar + na sala ➔ ___________________________'
    ],
    rubric: ['Contém sujeito, verbo e complemento?', 'Evitou fragmentos incompletos?', 'Apresenta clareza sintática?']
  },
  {
    title: 'Expansão de Frases com Adjetivos e Atributos',
    level: 'Final',
    description: 'Enriquecimento do sujeito e predicado.',
    instruction: 'Adicione dois adjetivos ao sujeito da frase abaixo para enriquecer o texto.',
    samples: [
      'O gato dormiu na cadeira ➔ O gato (pequeno e peludo) dormiu na cadeira.',
      'A menina ganhou um brinquedo ➔ A menina ________ ganhou um brinquedo ________.',
      'O carro correu na pista ➔ O carro ________ correu na pista ________.'
    ],
    rubric: ['Enriqueceu a frase com qualificadores?', 'Manteve a concordância nominal?', 'A frase possui fluidez?']
  }
];

// 2. EIXO COESÃO (50 Atividades)
const coesaoTopics = [
  {
    title: 'União de Frases com Conectivos (e, mas, porque)',
    level: 'Básico',
    description: 'Articulação de orações simples.',
    instruction: 'Junte as duas frases em uma única oração usando o conectivo indicado.',
    samples: [
      'Lucas estudou. Ele tirou nota boa. (porque) ➔ ___________________________',
      'Ana queria ir ao parque. Estava chovendo. (mas) ➔ ___________________________',
      'Comprei maçã. Comprei banana. (e) ➔ ___________________________'
    ],
    rubric: ['Usou o conectivo com o sentido adequado?', 'Eliminou repetição desnecessária?', 'Usou pontuação adequada?']
  },
  {
    title: 'Uso de Pronomes Anafóricos (ele, ela, eles)',
    level: 'Intermediário',
    description: 'Substituição de nomes para evitar repetição.',
    instruction: 'Substitua o nome repetido pelo pronome adequado (ele / ela / eles).',
    samples: [
      'O Pedro foi à feira. O Pedro comprou laranjas. ➔ O Pedro foi à feira e ____ comprou laranjas.',
      'Mariana gosta de ler. Mariana lê todos os dias. ➔ Mariana gosta de ler e ____ lê todos os dias.',
      'Os meninos jogaram bola. Os meninos ganharam o jogo. ➔ Os meninos jogaram bola e ____ ganharam.'
    ],
    rubric: ['Substituiu o substantivo pelo pronome correto?', 'A frase ficou mais fluida?', 'Manteve o sentido original?']
  },
  {
    title: 'Conectivos de Oposição e Conclusão (porém, portanto, contudo)',
    level: 'Avançado',
    description: 'Coesão interparágrafos e interfrasal.',
    instruction: 'Preencha a lacuna com o conectivo de oposição ou conclusão mais adequado.',
    samples: [
      'Treinei bastante durante o mês, ______ (portanto / porém) venci a corrida.',
      'Queria ir ao cinema, ______ (porém / portanto) não encontrei ingresso.',
      'O dia estava ensolarado, ______ (portanto / porém) fomos à praia.'
    ],
    rubric: ['Identificou a relação de causa ou oposição?', 'Usou vírgula antes do conectivo?', 'Demonstra vocabulário variado?']
  }
];

// 3. EIXO LETRAMENTO (50 Atividades)
const letramentoTopics = [
  {
    title: 'Consciência Silábica e Formação de Palavras',
    level: 'Aquecimento',
    description: 'Análise de sílabas e valor sonoro.',
    instruction: 'Ordene as sílabas bagunçadas para formar o nome correto da figura.',
    samples: [
      '[CA - PI - PO] ➔ ___________________________ (Pipoca)',
      '[NE - BO - CA] ➔ ___________________________ (Boneca)',
      '[TO - PA - SA] ➔ ___________________________ (Sapato)'
    ],
    rubric: ['Identificou todas as sílabas da palavra?', 'Escreveu a palavra completa?', 'Reconheceu o som das vogais/consoantes?']
  },
  {
    title: 'Dígrafos e Encontros Consonantais (LH, NH, CH)',
    level: 'Básico',
    description: 'Consolidação da escrita alfabética.',
    instruction: 'Complete as palavras com LH, NH ou CH e depois escreva uma frase.',
    samples: [
      'GA-LI-____-A (Nha/Lha)',
      'CO-E-____-O (Lho/Nho)',
      'C-A-V-E ➔ ____-A-V-E'
    ],
    rubric: ['Grafou o dígrafo sem omitir a letra H?', 'Leu a palavra corretamente?', 'Formou frase com o termo?']
  }
];

// 4. EIXO ESTRUTURA (50 Atividades)
const estruturaTopics = [
  {
    title: 'Parágrafo Narrativo com Início, Meio e Fim',
    level: 'Básico',
    description: 'Estrutura sequencial de histórias.',
    instruction: 'Siga o roteiro guiado para produzir um parágrafo narrativo completo.',
    samples: [
      'Início (Certo dia...): __________________________________________________',
      'Meio (De repente...): __________________________________________________',
      'Fim (Por fim...): __________________________________________________'
    ],
    rubric: ['Apresenta início, desenvolvimento e fecho?', 'Organizou em parágrafos?', 'A história tem sentido lógico?']
  }
];

// 5. EIXO PONTUAÇÃO (50 Atividades)
const pontuacaoTopics = [
  {
    title: 'Uso de Ponto Final, Interrogação e Exclamação',
    level: 'Básico',
    description: 'Expressividade e finalização de frases.',
    instruction: 'Coloque o sinal de pontuação correto (. ? !) no final de cada frase.',
    samples: [
      'Que dia maravilhoso ____',
      'Qual é o seu nome ____',
      'Eu gosto de ler livros na biblioteca ____'
    ],
    rubric: ['Identificou a intenção da frase (pergunta/admiração)?', 'Usou a pontuação no local certo?', 'Leu com a entonação adequada?']
  },
  {
    title: 'Vírgulas em Enumerações e Diálogos com Travessão',
    level: 'Intermediário',
    description: 'Pontuação interna do texto.',
    instruction: 'Insira as vírgulas necessárias nas listas e o travessão nas falas.',
    samples: [
      'Na mochila levei caderno lápis borracha e régua. ➔ ___________________________',
      'O menino disse Quero ajudar a fazer o bolo. ➔ ___________________________'
    ],
    rubric: ['Usou vírgula para separar itens?', 'Usou travessão no início da fala?', 'Manteve o texto organizado?']
  }
];

// 6. EIXO ORTOGRAFIA (50 Atividades)
const ortografiaTopics = [
  {
    title: 'Emprego de R e RR / S e SS',
    level: 'Básico',
    description: 'Regras ortográficas diretas.',
    instruction: 'Preencha as lacunas com R ou RR conforme a pronúncia.',
    samples: [
      'O ca____o correu na estrada. (r / rr)',
      'A ca____a do palhaço era engraçada. (r / rr)',
      'O fe____o estava quente. (r / rr)'
    ],
    rubric: ['Diferenciou som forte e brando?', 'Grafou corretamente entre vogais?', 'Aplica a regra nas produções?']
  },
  {
    title: 'Uso de M antes de P e B',
    level: 'Aquecimento',
    description: 'Regra de sonoridade nasal.',
    instruction: 'Complete as palavras com M ou N lembrando da regra do P e B.',
    samples: [
      'CA____PO (M / N)',
      'SI____PLES (M / N)',
      'TI____TA (M / N)'
    ],
    rubric: ['Aplicou M antes de P e B?', 'Usou N antes das outras consoantes?', 'Reconheceu o som nasal?']
  }
];

// 7. EIXO GÊNERO TEXTUAL (50 Atividades)
const generoTopics = [
  {
    title: 'Gênero Bilhete e Mensagem Curta',
    level: 'Básico',
    description: 'Comunicação direta com destinatário e despedida.',
    instruction: 'Escreva um bilhete curto para um amigo convidando para brincar.',
    samples: [
      'Destinatário: [Nome do Amigo]',
      'Mensagem: __________________________________________________',
      'Despedida e Assinatura: __________________________________________________'
    ],
    rubric: ['Incluiu destinatário e assinatura?', 'O recado é claro e objetivo?', 'Usou pontuação adequada?']
  },
  {
    title: 'Gênero Notícia e Manchete Informativa',
    level: 'Avançado',
    description: 'Linguagem expositiva e título chamativo.',
    instruction: 'Crie uma manchete e 2 frases informativas sobre um evento na escola.',
    samples: [
      'MANCHETE: __________________________________________________',
      'O que aconteceu: __________________________________________________',
      'Onde e Quando: __________________________________________________'
    ],
    rubric: ['Criou manchete em destaque?', 'Apresentou informações de quem/onde/quando?', 'Usou linguagem neutra?']
  }
];

// Generate 50 items for each axis
export const GENERATED_50_PER_AXIS_BANK: ActivityItem[] = [
  ...generate50ForAxis('Sintaxe', 'EF03', sintaxeTopics),
  ...generate50ForAxis('Coesão', 'EF04', coesaoTopics),
  ...generate50ForAxis('Letramento', 'EF12', letramentoTopics),
  ...generate50ForAxis('Estrutura', 'EF05', estruturaTopics),
  ...generate50ForAxis('Pontuação', 'EF03', pontuacaoTopics),
  ...generate50ForAxis('Ortografia', 'EF02', ortografiaTopics),
  ...generate50ForAxis('Gênero', 'EF04', generoTopics)
];

export const COMPREHENSIVE_50_ACTIVITIES: Activity[] = GENERATED_50_PER_AXIS_BANK.map((item) => {
  const axisIdMap: Record<string, any> = {
    'Sintaxe': 'sintaxe',
    'Coesão': 'coesao',
    'Letramento': 'letramento',
    'Estrutura': 'estrutura',
    'Pontuação': 'pontuacao',
    'Ortografia': 'sintaxe',
    'Gênero': 'genero'
  };

  return {
    id: item.id,
    title: item.title,
    axisId: axisIdMap[item.axis] || 'sintaxe',
    difficulty: (['Aquecimento', 'Básico', 'Intermediário', 'Avançado', 'Final', 'Reforço'].includes(item.level) ? item.level : 'Básico') as any,
    type: 'Interativa',
    genre: 'Descritivo',
    gradeLevels: ['3º ano', '4º ano'],
    description: item.description,
    teacherInstructions: item.instruction,
    studentTask: item.sampleContent.join('\n'),
    targetLevel: `Nível ${item.level}`,
    criteria: item.rubric.map((r, rIdx) => ({
      id: `${item.id}_crit_${rIdx}`,
      question: r,
      isCritical: rIdx === 0
    }))
  };
});

console.log(`Escreva+ Bank initialized with ${GENERATED_50_PER_AXIS_BANK.length} activities (50 per axis across 7 axes).`);

export type SoundIntruderDifficulty = 'Fácil' | 'Intermediário' | 'Avançado';

export type SoundIntruderWritingSpace =
  | 'intruder_and_rhyme'
  | 'intruder_rhyme_and_sentence'
  | 'circle_only';

export interface SoundIntruderExercise {
  id: string;
  rhymeFamilyLabel: string;
  words: string[];
  intruderWord: string;
  rhymeTip: string;
}

interface SoundIntruderFamilyTemplate {
  family: string;
  difficulty: SoundIntruderDifficulty;
  rhymes: string[];
  intruders: string[];
  tip: string;
}

const INTRUDER_FAMILIES: SoundIntruderFamilyTemplate[] = [
  // FÁCIL (Rimas simples, diretas e cotidianas - 4 palavras por grupo)
  {
    family: '-ATO',
    difficulty: 'Fácil',
    rhymes: ['GATO', 'PATO', 'RATO', 'MATO', 'PRATO', 'SAPATO'],
    intruders: ['BOLA', 'CASA', 'DADO', 'PIPA'],
    tip: 'Todas terminam com o som -ATO'
  },
  {
    family: '-OLA',
    difficulty: 'Fácil',
    rhymes: ['BOLA', 'COLA', 'MOLA', 'ESCOLA', 'VIOLA', 'SACOLA'],
    intruders: ['MESA', 'COPO', 'VELA', 'PATO'],
    tip: 'Todas terminam com o som -OLA'
  },
  {
    family: '-ÃO',
    difficulty: 'Fácil',
    rhymes: ['MÃO', 'PÃO', 'CÃO', 'LEÃO', 'BALÃO', 'AVIÃO'],
    intruders: ['FLOR', 'SOL', 'BOLO', 'PEIXE'],
    tip: 'Todas terminam com o som nasal -ÃO'
  },
  {
    family: '-ELA',
    difficulty: 'Fácil',
    rhymes: ['VELA', 'JANELA', 'PANELA', 'TIGELA', 'AMARELA'],
    intruders: ['LIVRO', 'LÁPIS', 'CADEIRA', 'FOGO'],
    tip: 'Todas terminam com o som -ELA'
  },
  {
    family: '-AIA',
    difficulty: 'Fácil',
    rhymes: ['SAIA', 'PRAIA', 'MAIA', 'RAIA', 'PAPAGAIA'],
    intruders: ['NUVEM', 'VENTO', 'BARCO', 'PEDRA'],
    tip: 'Todas terminam com o som -AIA'
  },
  {
    family: '-ECA',
    difficulty: 'Fácil',
    rhymes: ['BONECA', 'CANECA', 'PETECA', 'CARECA', 'SAPECA'],
    intruders: ['CORDA', 'PIÃO', 'MALA', 'SINO'],
    tip: 'Todas terminam com o som -ECA'
  },
  {
    family: '-INHO',
    difficulty: 'Fácil',
    rhymes: ['NINHO', 'CAMINHO', 'CARINHO', 'VIZINHO', 'PASSARINHO'],
    intruders: ['ÁRVORE', 'FOLHA', 'GALHO', 'CHUVA'],
    tip: 'Todas terminam com o som -INHO'
  },
  {
    family: '-OVO',
    difficulty: 'Fácil',
    rhymes: ['OVO', 'POVO', 'NOVO', 'RENOVO'],
    intruders: ['LEITE', 'SUCO', 'PÃO', 'CAIXA'],
    tip: 'Todas terminam com o som -OVO'
  },
  {
    family: '-ENTE',
    difficulty: 'Fácil',
    rhymes: ['DENTE', 'PENTE', 'QUENTE', 'GENTE', 'PRESENTE'],
    intruders: ['ROSTO', 'BRAÇO', 'DEDO', 'MALA'],
    tip: 'Todas terminam com o som -ENTE'
  },
  {
    family: '-AÇO',
    difficulty: 'Fácil',
    rhymes: ['LAÇO', 'BRAÇO', 'ABRAÇO', 'PALHAÇO', 'PEDAÇO'],
    intruders: ['SORRISO', 'FITA', 'CHAPÉU', 'BALDE'],
    tip: 'Todas terminam com o som -AÇO'
  },
  {
    family: '-ADA',
    difficulty: 'Fácil',
    rhymes: ['FADA', 'ESCADA', 'ESTRADA', 'SALADA', 'PIADA'],
    intruders: ['MORANGO', 'PRATO', 'PONTE', 'PONTO'],
    tip: 'Todas terminam com o som -ADA'
  },
  {
    family: '-UCO',
    difficulty: 'Fácil',
    rhymes: ['SUCO', 'MALUCO', 'CADUCO', 'TUCO'],
    intruders: ['COPO', 'ÁGUA', 'GELO', 'FRUTA'],
    tip: 'Todas terminam com o som -UCO'
  },

  // INTERMEDIÁRIO (Rimas variadas, dígrafos e sílabas complexas - 5 palavras por grupo)
  {
    family: '-EIRO',
    difficulty: 'Intermediário',
    rhymes: ['PADEIRO', 'BRIGADEIRO', 'CHUVEIRO', 'TRAVESSEIRO', 'DINHEIRO', 'CARTEIRO'],
    intruders: ['PADARIA', 'COBERTOR', 'BANHEIRO', 'PASTEL'].filter((w) => w !== 'BANHEIRO'),
    tip: 'Todas terminam com -EIRO'
  },
  {
    family: '-IM',
    difficulty: 'Intermediário',
    rhymes: ['JARDIM', 'PUDIM', 'CAPIM', 'CETIM', 'ALECRIM', 'FOLHETIM'],
    intruders: ['GRAMA', 'BALÃO', 'FLORES', 'SORVETE'],
    tip: 'Todas terminam com o som nasal -IM'
  },
  {
    family: '-AGEM',
    difficulty: 'Intermediário',
    rhymes: ['VIAGEM', 'PAISAGEM', 'CORAGEM', 'GARAGEM', 'FOLHAGEM', 'IMAGEM'],
    intruders: ['ESTRADA', 'MONTANHA', 'CARRO', 'JANELA'],
    tip: 'Todas terminam com -AGEM'
  },
  {
    family: '-OR',
    difficulty: 'Intermediário',
    rhymes: ['FLOR', 'AMOR', 'CALOR', 'TAMBOR', 'PROFESSOR', 'PINTOR'],
    intruders: ['JARDIM', 'MÚSICA', 'CADERNO', 'VENTO'],
    tip: 'Todas terminam com o som -OR'
  },
  {
    family: '-INHA',
    difficulty: 'Intermediário',
    rhymes: ['GALINHA', 'COZINHA', 'FARINHA', 'VIZINHA', 'RAINHA', 'MADRINHA'],
    intruders: ['GALO', 'PANELA', 'COROA', 'CEBOLA'],
    tip: 'Todas terminam com -INHA'
  },
  {
    family: '-ANTE',
    difficulty: 'Intermediário',
    rhymes: ['ELEFANTE', 'ESTUDANTE', 'BRILHANTE', 'GIGANTE', 'DISTANTE', 'INSTANTE'],
    intruders: ['GIRAFA', 'ESCOLA', 'ESTRELA', 'MONTANHA'],
    tip: 'Todas terminam com -ANTE'
  },
  {
    family: '-OSO',
    difficulty: 'Intermediário',
    rhymes: ['GOSTOSO', 'CARINHOSO', 'CHEIROSO', 'CORAJOSO', 'CURIOSO', 'BONDOSO'],
    intruders: ['DOCE', 'ALEGRE', 'BONITO', 'FORTE'],
    tip: 'Todas terminam com -OSO'
  },
  {
    family: '-ALHO',
    difficulty: 'Intermediário',
    rhymes: ['GALHO', 'TRABALHO', 'ORVALHO', 'ESPANTALHO', 'BARALHO', 'ATALHO'],
    intruders: ['FOLHA', 'MILHO', 'CARTA', 'CAMPO'],
    tip: 'Todas terminam com -ALHO'
  },
  {
    family: '-ETA',
    difficulty: 'Intermediário',
    rhymes: ['BORBOLETA', 'BICICLETA', 'CANETA', 'GAVETA', 'MALETA', 'PLANETA'],
    intruders: ['FLORESTA', 'ESTRADA', 'CADERNO', 'ESTRELA'],
    tip: 'Todas terminam com -ETA'
  },
  {
    family: '-EIRA',
    difficulty: 'Intermediário',
    rhymes: ['CADEIRA', 'BANDEIRA', 'GELADEIRA', 'PRATELEIRA', 'BRINCADEIRA', 'FOGUEIRA'],
    intruders: ['MESA', 'SOFÁ', 'ARMÁRIO', 'CRIANÇA'],
    tip: 'Todas terminam com -EIRA'
  },
  {
    family: '-ÃO (Aumentativos)',
    difficulty: 'Intermediário',
    rhymes: ['CAMINHÃO', 'CORAÇÃO', 'DRAGÃO', 'MELÃO', 'VIOLÃO', 'FEIJÃO'],
    intruders: ['TAMBOR', 'ABACAXI', 'CARRETA', 'GUITARRA'],
    tip: 'Todas terminam com -ÃO'
  },
  {
    family: '-URA',
    difficulty: 'Intermediário',
    rhymes: ['AVENTURA', 'LEITURA', 'PINTURA', 'MISTURA', 'DOÇURA', 'MOLDURA'],
    intruders: ['HISTÓRIA', 'LIVRO', 'PINCEL', 'QUADRO'],
    tip: 'Todas terminam com -URA'
  },

  // AVANÇADO (Distratores sonoros/visuais próximos - 5 palavras por grupo)
  {
    family: '-AÇÃO',
    difficulty: 'Avançado',
    rhymes: ['CORAÇÃO', 'CANÇÃO', 'LIÇÃO', 'ESTAÇÃO', 'EMOÇÃO', 'CRIAÇÃO'],
    intruders: ['VIAGEM', 'CANTAR', 'CORAGEM', 'POESIA', 'ALEGRIA'].filter((w) => w !== 'CORAGEM'),
    tip: 'Atenção: termina em -AÇÃO (diferente de -AGEM ou -AR)'
  },
  {
    family: '-EZA / -ESA',
    difficulty: 'Avançado',
    rhymes: ['NATUREZA', 'BELEZA', 'CERTEZA', 'RIQUEZA', 'PRINCESA', 'SURPRESA'],
    intruders: ['FLORESTA', 'CASTELO', 'ALEGRIA', 'ENCANTO'],
    tip: 'Som final aberto -EZA / -ESA'
  },
  {
    family: '-ÊNCIA',
    difficulty: 'Avançado',
    rhymes: ['CIÊNCIA', 'PACIÊNCIA', 'EXPERIÊNCIA', 'PRESENÇA'.replace('PRESENÇA', 'INTELIGÊNCIA'), 'ESSÊNCIA'],
    intruders: ['SABEDORIA', 'CONHECIMENTO', 'ESCOLA', 'DESCOBERTA'],
    tip: 'Proparoxítonas terminadas em -ÊNCIA'
  },
  {
    family: '-IDADE',
    difficulty: 'Avançado',
    rhymes: ['AMIZADE', 'CIDADE', 'SAUDADE', 'VERDADE', 'FELICIDADE', 'LIBERDADE'],
    intruders: ['ALEGRIA', 'CARINHO', 'FAMÍLIA', 'ESPERANÇA'],
    tip: 'Todas terminam com -DADE / -IDADE'
  },
  {
    family: '-ÁVEL',
    difficulty: 'Avançado',
    rhymes: ['AMÁVEL', 'AGRADÁVEL', 'CONFORTÁVEL', 'SAUDÁVEL', 'NOTÁVEL', 'ADMIRÁVEL'],
    intruders: ['CARINHOSO', 'FELIZ', 'GENTIL', 'BONITO'],
    tip: 'Adjetivos terminados em -ÁVEL'
  },
  {
    family: '-AR (Verbos / Rimas)',
    difficulty: 'Avançado',
    rhymes: ['CANTAR', 'BRINCAR', 'SONHAR', 'VOAR', 'CAMINHAR', 'ESTUDAR'],
    intruders: ['CANÇÃO', 'BRINQUEDO', 'SONHO', 'ASAS'],
    tip: 'Verbos no infinitivo terminados em -AR'
  },
  {
    family: '-ÃO vs -AM (Terminação)',
    difficulty: 'Avançado',
    rhymes: ['VIOLÃO', 'TURBINA'.replace('TURBINA', 'TROVÃO'), 'PORTÃO', 'FURACÃO', 'BOTÃO', 'CALDEIRÃO'],
    intruders: ['CANTARAM', 'CHUVISCO', 'TEMPESTADE', 'TAMBOR'],
    tip: 'Cuidado com -ÃO (tônico) diferente de -AM (átono)'
  },
  {
    family: '-LHO',
    difficulty: 'Avançado',
    rhymes: ['ESPELHO', 'JOELHO', 'COELHO', 'CONSELHO', 'VERMELHO', 'APARELHO'],
    intruders: ['CEREJA', 'ESPANTALHO', 'FILHO', 'BRILHO'],
    tip: 'Foco na sílaba tônica -ELHO (não confunda com -ILHO ou -ALHO)'
  },
  {
    family: '-ÊNCIA / -ANÇA',
    difficulty: 'Avançado',
    rhymes: ['ESPERANÇA', 'CONFIANÇA', 'LEMBRANÇA', 'CRIANÇA', 'MUDANÇA', 'DANÇA'],
    intruders: ['PACIÊNCIA', 'SAUDADE', 'AMIZADE', 'ALEGRIA'],
    tip: 'Todas terminam com -ANÇA'
  },
  {
    family: '-IMENTO',
    difficulty: 'Avançado',
    rhymes: ['SENTIMENTO', 'PENSAMENTO', 'MOVIMENTO', 'CONHECIMENTO', 'MOMENTO', 'CRESCIMENTO'],
    intruders: ['EMOÇÃO', 'VELOCIDADE', 'HISTÓRIA', 'SABER'],
    tip: 'Substantivos terminados em -MENTO'
  },
  {
    family: '-IA',
    difficulty: 'Avançado',
    rhymes: ['ALEGRIA', 'POESIA', 'MELODIA', 'FANTASIA', 'HARMONIA', 'PADARIA'],
    intruders: ['FELICIDADE', 'VERSO', 'MÚSICA', 'MÁGICA'],
    tip: 'Todas terminam com o hiato -IA'
  },
  {
    family: '-OSO / -OSA',
    difficulty: 'Avançado',
    rhymes: ['MISTERIOSA', 'CORAJOSA', 'MARAVILHOSA', 'CARINHOSA', 'ESTUDIOSA', 'CUIDADOSA'],
    intruders: ['MISTÉRIO', 'CORAGEM', 'AVENTURA', 'SABEDORIA'],
    tip: 'Todas terminam com o som -OSA'
  }
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeSoundIntruderDifficulty(levelStr: string): SoundIntruderDifficulty {
  const low = (levelStr || '').toLowerCase();
  if (low.includes('avanç') || low.includes('avanc') || low.includes('difícil') || low.includes('dificil')) {
    return 'Avançado';
  }
  if (low.includes('inter') || low.includes('méd') || low.includes('med') || low.includes('refor')) {
    return 'Intermediário';
  }
  return 'Fácil';
}

export function generateSoundIntruderExercises(
  difficultyInput: string = 'Fácil',
  count: number = 5
): SoundIntruderExercise[] {
  const difficulty = normalizeSoundIntruderDifficulty(difficultyInput);
  const qty = Math.max(2, Math.min(12, count));

  const matchingPool = INTRUDER_FAMILIES.filter((f) => f.difficulty === difficulty);
  const fallbackPool = INTRUDER_FAMILIES.filter((f) => f.difficulty !== difficulty);
  const combined = [...shuffleArray(matchingPool), ...shuffleArray(fallbackPool)];

  const wordsPerGroup = difficulty === 'Fácil' ? 4 : 5;
  const exercises: SoundIntruderExercise[] = [];

  for (let i = 0; i < qty; i++) {
    const template = combined[i % combined.length];
    const rhymeCount = wordsPerGroup - 1;
    const chosenRhymes = shuffleArray(template.rhymes).slice(0, rhymeCount);
    const chosenIntruder =
      template.intruders[Math.floor(Math.random() * template.intruders.length)];
    const mixedWords = shuffleArray([...chosenRhymes, chosenIntruder]);

    exercises.push({
      id: `intruder_${Date.now()}_${i}_${Math.floor(Math.random() * 1000)}`,
      rhymeFamilyLabel: template.family,
      words: mixedWords,
      intruderWord: chosenIntruder,
      rhymeTip: template.tip
    });
  }

  return exercises;
}

export function getWritingSpaceLabel(mode: SoundIntruderWritingSpace): string {
  if (mode === 'circle_only') return 'Apenas identificar e circular a palavra intrusa';
  if (mode === 'intruder_rhyme_and_sentence') {
    return 'Circular intruso + escrever palavra que rima + escrever frase';
  }
  return 'Circular intruso + escrever nova palavra que rima';
}

export function formatSoundIntruderLine(ex: SoundIntruderExercise, index: number): string {
  return `${index + 1}. [${ex.rhymeFamilyLabel}] ${ex.words.join(' • ')}`;
}

export interface SimulationStep {
  stepIndex: number;
  dayLabel: string;
  title: string;
  description: string;
  teacherAction: string;
  systemReaction: string;
  badge?: string;
  activityTitle: string;
  activityDifficulty: string;
  evaluationsPreset?: Record<string, 'Sim' | 'Não' | 'Parcial'>;
  outcomeStatus: 'desbloqueada' | 'parcial_reforco' | 'aprovada_reforco' | 'aprovada_final';
}

export const PEDRO_REAL_SIMULATION: SimulationStep[] = [
  {
    stepIndex: 1,
    dayLabel: 'Segunda-feira de manhã',
    title: 'Cadastro e Definição da Meta do Pedro',
    description: 'A professora Maria abre o Escreva+ no celular na escola pública. Ela seleciona Pedro (4º ano), ativa o Modo Rápido e define: Nível Atual: Sintaxe Bloqueada e Nível Alvo: Frases Completas.',
    teacherAction: 'Imprime a ficha A4 da Atividade 3: "Escrever 3 frases sobre uma imagem" e entrega para o Pedro.',
    systemReaction: 'Plataforma constrói a Trilha Adaptativa de 5 atividades e posiciona Pedro na Atividade 3.',
    badge: 'Ponto A ➔ Ponto B Definido',
    activityTitle: 'Atividade 3: Escrever 3 frases sobre uma imagem',
    activityDifficulty: 'Intermediário',
    outcomeStatus: 'desbloqueada',
  },
  {
    stepIndex: 2,
    dayLabel: 'Terça-feira',
    title: 'Avaliação com Questionário Embutido (Resultado Parcial)',
    description: 'Pedro completa a folha no caderno. Maria abre a plataforma e responde a checklist da Atividade 3:\n- Escreveu 3 frases? Parcial\n- Tem sujeito e verbo claros? Não\n- Usou pontuação? Sim',
    teacherAction: 'Registra as respostas no questionário de avaliação da Atividade 3.',
    systemReaction: 'Sistema detecta que a meta frasal não foi consolidada. Bloqueia avanço direto e INSERE AUTOMATICAMENTE a Atividade de Reforço 2.5 ("Banco de Palavras Guiadas").',
    badge: 'Atividade de Reforço Gerada',
    activityTitle: 'Atividade 2.5: Banco de Palavras Guiadas (Reforço)',
    activityDifficulty: 'Reforço',
    evaluationsPreset: {
      crit_1: 'Parcial',
      crit_2: 'Não',
      crit_3: 'Sim',
    },
    outcomeStatus: 'parcial_reforco',
  },
  {
    stepIndex: 3,
    dayLabel: 'Quinta-feira',
    title: 'Conclusão com Sucesso da Atividade de Reforço',
    description: 'Pedro faz a atividade de reforço com o banco de palavras e setas guias. Maria avalia o questionário da ficha de reforço.',
    teacherAction: 'Marca "Sim" para todos os critérios de reforço.',
    systemReaction: 'Reforço Aprovado! A plataforma libera automaticamente a Atividade 4 ("Escrever frases com conectivos"). Maria imprime a nova folha.',
    badge: 'Aprovado no Reforço ➔ Atividade 4 Liberada',
    activityTitle: 'Atividade 4: Escrever frases com conectivos (e, mas, porque)',
    activityDifficulty: 'Avançado',
    evaluationsPreset: {
      crit_r1: 'Sim',
      crit_r2: 'Sim',
      crit_r3: 'Sim',
    },
    outcomeStatus: 'aprovada_reforco',
  },
  {
    stepIndex: 4,
    dayLabel: 'Sexta-feira',
    title: 'Superação da Meta e Atualização do Dashboard',
    description: 'Pedro realiza a Atividade 4 com conectivos e constrói frases ricas. Maria avalia no aplicativo.',
    teacherAction: 'Marca "Sim" para todos os critérios de avaliação da Atividade 4.',
    systemReaction: 'Atividade 4 Aprovada! A trilha de Pedro avança para a Atividade 5. O Dashboard atualiza o status de Pedro: "Pedro evoluiu 2 eixos em 5 dias!"',
    badge: '🎉 Aluno Destravado com Sucesso!',
    activityTitle: 'Atividade 5: Escrever um parágrafo de 4 frases',
    activityDifficulty: 'Final',
    evaluationsPreset: {
      crit_1: 'Sim',
      crit_2: 'Sim',
      crit_3: 'Sim',
    },
    outcomeStatus: 'aprovada_final',
  },
];

import { createCanvas } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const WIDTH = 1080;
const HEIGHT = 1920;

// Helper to draw rounded rectangle
function roundRect(ctx, x, y, width, height, radius, fill = true, stroke = false) {
  if (typeof radius === 'number') {
    radius = { tl: radius, tr: radius, br: radius, bl: radius };
  }
  ctx.beginPath();
  ctx.moveTo(x + radius.tl, y);
  ctx.lineTo(x + width - radius.tr, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
  ctx.lineTo(x + width, y + height - radius.br);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius.br, y + height);
  ctx.lineTo(x + radius.bl, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
  ctx.lineTo(x, y + radius.tl);
  ctx.quadraticCurveTo(x, y, x + radius.tl, y);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, currentY);
      line = words[n] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, currentY);
  return currentY;
}

const storiesData = [
  {
    id: '01_story_painel_turmas_diagnostico',
    moduleNum: '01 / 08',
    tag: 'DIAGNÓSTICO COLETIVO',
    title: 'Painel Geral de Turmas',
    subtitle: 'Mapeie o nível de escrita de cada aluno em segundos e identifique prioridades.',
    accentColor: '#047857',
    badgeBg: '#d1fae5',
    badgeText: '#065f46',
    mockupTitle: 'Mapeamento Psicogenético da Turma',
    mockupSubtitle: '3º Ano B • 24 Alunos Avaliados',
    metrics: [
      { label: 'Alfabéticos', val: '58%', color: '#059669' },
      { label: 'Silábico-Alfabético', val: '25%', color: '#0d9488' },
      { label: 'Silábicos', val: '17%', color: '#d97706' },
    ],
    features: [
      'Visão panorâmica de toda a rede de ensino em tempo real',
      'Classificação automática conforme psicogênese da escrita',
      'Alerta imediato de alunos em defasagem para intervenção',
      'Economia de até 80% do tempo docente em planejamento'
    ],
    cta: 'Reduza o tempo de diagnóstico pedagógico'
  },
  {
    id: '02_story_trilha_individualizada_eixos',
    moduleNum: '02 / 08',
    tag: 'PERSONALIZAÇÃO DO ENSINO',
    title: 'Trilhas por Aluno & 4 Eixos',
    subtitle: 'Planos de intervenção estruturados em Sintaxe, Ortografia, Coesão e Pontuação.',
    accentColor: '#059669',
    badgeBg: '#d1fae5',
    badgeText: '#065f46',
    mockupTitle: 'Trilha do Estudante: Sofia Lima',
    mockupSubtitle: 'Nível Atual: Consolidação • 4 Eixos BNCC',
    metrics: [
      { label: 'Sintaxe & Frases', val: 'Nível 3', color: '#059669' },
      { label: 'Ortografia Regular', val: 'Nível 2', color: '#10b981' },
      { label: 'Coesão & Conectivos', val: 'Nível 1', color: '#d97706' },
    ],
    features: [
      'Atividades dosadas do nível Aquecimento ao Avançado',
      'Rubricas formativas claras e acessíveis para o estudante',
      'Intervenção cirúrgica na dificuldade real sem sobrecarga',
      'Acompanhamento contínuo da autonomia na escrita'
    ],
    cta: 'Ensino sob medida para cada necessidade'
  },
  {
    id: '03_story_modulo_alfabetizacao_psicogenese',
    moduleNum: '03 / 08',
    tag: 'FUNDAMENTAÇÃO BNCC',
    title: 'Alfabetização & Psicogênese',
    subtitle: 'Rigor científico baseado em Emília Ferreiro com pílulas lúdicas e consciência fonológica.',
    accentColor: '#7c3aed',
    badgeBg: '#ede9fe',
    badgeText: '#5b21b6',
    mockupTitle: 'Sondagem de Escrita Psicogenética',
    mockupSubtitle: 'Transição da Hipótese Silábica para Alfabética',
    metrics: [
      { label: 'Consciência Fonológica', val: '92%', color: '#7c3aed' },
      { label: 'Rimas & Aliterações', val: '85%', color: '#8b5cf6' },
      { label: 'Valor Sonoro', val: '78%', color: '#6d28d9' },
    ],
    features: [
      'Identificação de sub-hipóteses psicogenéticas precisas',
      'Pílulas lúdicas de segmentação silábica e aliteração',
      'Superação efetiva do realismo nominal infantil',
      'Alfabetização na idade certa com base científica sólida'
    ],
    cta: 'Alfabetização com base científica e afetiva'
  },
  {
    id: '04_story_banco_atividades_bncc',
    moduleNum: '04 / 08',
    tag: 'PRONTO PARA A SALA DE AULA',
    title: 'Banco com 50+ Atividades',
    subtitle: 'Acervo curado, 100% alinhado à BNCC, pronto para imprimir em folha A4 ou exportar.',
    accentColor: '#0f766e',
    badgeBg: '#ccfbf1',
    badgeText: '#115e59',
    mockupTitle: 'Acervo de Atividades Estruturadas',
    mockupSubtitle: 'EF15LP03 • EF03LP08 • EF35LP07 e mais',
    metrics: [
      { label: '50+ Atividades', val: 'BNCC', color: '#0f766e' },
      { label: 'Formato A4', val: 'Pronto', color: '#14b8a6' },
      { label: 'Gabarito', val: 'Incluso', color: '#0d9488' },
    ],
    features: [
      'Busca rápida por código de habilidade BNCC e eixos',
      'Diagramação profissional pronta para impressão direta',
      'Exportação em Word / Docs / PDF de alta qualidade',
      'Módulo de criação de atividades autorais da escola'
    ],
    cta: 'Economize horas de busca na internet'
  },
  {
    id: '05_story_simulacao_caso_pedro',
    moduleNum: '05 / 08',
    tag: 'METODOLOGIA VALIDADA',
    title: 'Simulação de Caso Real',
    subtitle: 'Acompanhe a superação prática de um bloqueio de escrita em 4 semanas de intervenção.',
    accentColor: '#b45309',
    badgeBg: '#fef3c7',
    badgeText: '#92400e',
    mockupTitle: 'Caso Prático: Superação de Pedro (8 anos)',
    mockupSubtitle: 'Da recusa da folha em branco à redação autônoma',
    metrics: [
      { label: 'Semana 1', val: 'Frases', color: '#f59e0b' },
      { label: 'Semana 3', val: 'Coesão', color: '#d97706' },
      { label: 'Semana 4', val: 'Texto', color: '#059669' },
    ],
    features: [
      'Metodologia comprovada para alunos com bloqueio de escrita',
      'Passo a passo transparente de reabilitação pedagógica',
      'Material de excelência para formação continuada docente',
      'Casos práticos para reuniões de planejamento pedagógico'
    ],
    cta: 'Metodologia que transforma recusa em entusiasmo'
  },
  {
    id: '06_story_gerador_temas_redacao',
    moduleNum: '06 / 08',
    tag: 'PRODUÇÃO TEXTUAL',
    title: 'Gerador de Propostas de Redação',
    subtitle: 'Temas transversais contemporâneos com textos motivadores e folhas pautadas oficiais.',
    accentColor: '#047857',
    badgeBg: '#d1fae5',
    badgeText: '#065f46',
    mockupTitle: 'Proposta: "Se os Animais Pudessem Falar"',
    mockupSubtitle: 'Gênero: Fábula / Narrativa • Temas Transversais',
    metrics: [
      { label: 'Textos Motivadores', val: '3 Fontes', color: '#059669' },
      { label: 'Rubrica Avaliativa', val: '4 Critérios', color: '#10b981' },
      { label: 'Folha Pautada', val: 'Oficial', color: '#047857' },
    ],
    features: [
      'Geração de propostas contextualizadas à realidade do aluno',
      'Coletânea de textos motivadores e vocabulário de apoio',
      'Folha oficial diagramada com critérios transparentes',
      'Desenvolve senso crítico e repertório sociocultural'
    ],
    cta: 'Estimule a escrita autoral na sua escola'
  },
  {
    id: '07_story_assistente_ia_pedagogico',
    moduleNum: '07 / 08',
    tag: 'TECNOLOGIA COM PROPÓSITO',
    title: 'Assistente com IA Pedagógica',
    subtitle: 'Gere pílulas inéditas nos interesses do aluno e adapte atividades em 3 segundos.',
    accentColor: '#4338ca',
    badgeBg: '#e0e7ff',
    badgeText: '#3730a3',
    mockupTitle: 'IA Especializada em BNCC & Pedagogia',
    mockupSubtitle: 'Tema de interesse: Dinossauros • Eixo: Sintaxe',
    metrics: [
      { label: 'Tempo de Geração', val: '3s', color: '#4338ca' },
      { label: 'Alinhamento BNCC', val: '100%', color: '#6366f1' },
      { label: 'Inclusão & DUA', val: 'Ativo', color: '#4f46e5' },
    ],
    features: [
      'Criação de exercícios personalizados baseados nos gostos do aluno',
      'Adaptação curricular imediata para alunos laudados e inclusão',
      'IA com travas pedagógicas sem alucinações de conteúdo',
      'Zero esforço de digitação para o professor'
    ],
    cta: 'Inteligência Artificial que apoia o professor'
  },
  {
    id: '08_story_relatorio_evolucao_familias',
    moduleNum: '08 / 08',
    tag: 'PARCERIA ESCOLA-FAMÍLIA',
    title: 'Relatórios de Evolução Afetivos',
    subtitle: 'Laudos claros, acolhedores e objetivos emitidos em 1 clique para pais e coordenação.',
    accentColor: '#047857',
    badgeBg: '#d1fae5',
    badgeText: '#065f46',
    mockupTitle: 'Boletim de Evolução da Escrita',
    mockupSubtitle: 'Estudante: Gabriel Santos • 2º Bimestre',
    metrics: [
      { label: 'Avanço Global', val: '+45%', color: '#059669' },
      { label: 'Habilidades', val: '8 / 10', color: '#10b981' },
      { label: 'Dicas em Casa', val: '3 Práticas', color: '#047857' },
    ],
    features: [
      'Linguagem humana, acolhedora e não estigmatizante',
      'Gráficos simples que mostram a real evolução do estudante',
      'Dicas práticas de incentivo à leitura para os pais em casa',
      'Documentação oficial e segura para o portfólio pedagógico'
    ],
    cta: 'Fortaleça o vínculo entre escola e família'
  }
];

async function renderStory(story) {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  // Background: Rich soft emerald gradient
  const bgGrad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  bgGrad.addColorStop(0, '#f0fdf4'); // emerald-50
  bgGrad.addColorStop(0.5, '#ecfdf5'); // emerald-50/100
  bgGrad.addColorStop(1, '#e6f7ef');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Decorative top circle
  const circleGrad = ctx.createRadialGradient(900, 100, 50, 900, 100, 450);
  circleGrad.addColorStop(0, 'rgba(52, 211, 153, 0.25)');
  circleGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = circleGrad;
  ctx.beginPath();
  ctx.arc(900, 100, 450, 0, Math.PI * 2);
  ctx.fill();

  // Decorative bottom circle
  const circleGrad2 = ctx.createRadialGradient(150, 1800, 50, 150, 1800, 400);
  circleGrad2.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
  circleGrad2.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = circleGrad2;
  ctx.beginPath();
  ctx.arc(150, 1800, 400, 0, Math.PI * 2);
  ctx.fill();

  // Top Safe Zone Padding (Instagram Stories status bar margin ~ 140px)
  let y = 140;

  // Header Brand Bar (Escreva+ Logo + Module Pill)
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(6, 78, 59, 0.08)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, 70, y, WIDTH - 140, 96, 24, true, false);
  ctx.shadowColor = 'transparent';

  // Logo Square Icon
  ctx.fillStyle = '#065f46'; // emerald-800
  roundRect(ctx, 88, y + 16, 64, 64, 16, true, false);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('E+', 120, y + 60);

  // Brand Name
  ctx.textAlign = 'left';
  ctx.fillStyle = '#064e3b';
  ctx.font = '900 30px sans-serif';
  ctx.fillText('ESCREVA+', 168, y + 58);

  // Module Pill on Right
  ctx.fillStyle = story.badgeBg;
  roundRect(ctx, WIDTH - 260, y + 24, 170, 48, 14, true, false);
  ctx.fillStyle = story.badgeText;
  ctx.font = '800 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(story.moduleNum, WIDTH - 175, y + 56);

  y += 140;

  // Tag Badge (Topic)
  ctx.fillStyle = '#065f46';
  ctx.shadowColor = 'rgba(6, 78, 59, 0.15)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, 70, y, 320, 46, 14, true, false);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(story.tag, 230, y + 30);

  y += 75;

  // Main Headline (Outfit / Bold)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a'; // slate-900
  ctx.font = '900 52px sans-serif';
  y = wrapText(ctx, story.title, 70, y, WIDTH - 140, 62) + 24;

  // Subtitle
  ctx.fillStyle = '#334155'; // slate-700
  ctx.font = '500 28px sans-serif';
  y = wrapText(ctx, story.subtitle, 70, y, WIDTH - 140, 40) + 40;

  // CENTRAL UI MOCKUP CARD (White with emerald accents)
  const cardX = 70;
  const cardW = WIDTH - 140;
  const cardH = 430;
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  roundRect(ctx, cardX, y, cardW, cardH, 28, true, false);
  ctx.shadowColor = 'transparent';

  // Card Border (Soft emerald-200)
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 3;
  roundRect(ctx, cardX, y, cardW, cardH, 28, false, true);

  // Card Top Header
  ctx.fillStyle = '#ecfdf5';
  roundRect(ctx, cardX, y, cardW, 90, { tl: 28, tr: 28, br: 0, bl: 0 }, true, false);
  ctx.fillStyle = '#065f46';
  ctx.font = '800 26px sans-serif';
  ctx.fillText('❖ ' + story.mockupTitle, cardX + 30, y + 54);

  // Card Subtitle
  ctx.fillStyle = '#64748b';
  ctx.font = '600 20px sans-serif';
  ctx.fillText(story.mockupSubtitle, cardX + 30, y + 130);

  // Metrics 3 Columns
  const colW = (cardW - 60) / 3;
  story.metrics.forEach((m, idx) => {
    const mx = cardX + 30 + idx * colW;
    const my = y + 160;
    ctx.fillStyle = '#f8fafc';
    roundRect(ctx, mx + 5, my, colW - 10, 115, 16, true, false);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    roundRect(ctx, mx + 5, my, colW - 10, 115, 16, false, true);

    // Metric Value
    ctx.fillStyle = m.color;
    ctx.font = '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.val, mx + colW / 2, my + 54);

    // Metric Label
    ctx.fillStyle = '#475569';
    ctx.font = '700 16px sans-serif';
    ctx.fillText(m.label, mx + colW / 2, my + 92);
  });

  // Progress Bar in Mockup Card
  const pY = y + 305;
  ctx.fillStyle = '#f1f5f9';
  roundRect(ctx, cardX + 30, pY, cardW - 60, 20, 10, true, false);

  const progGrad = ctx.createLinearGradient(cardX + 30, 0, cardX + cardW - 30, 0);
  progGrad.addColorStop(0, '#059669');
  progGrad.addColorStop(1, '#34d399');
  ctx.fillStyle = progGrad;
  roundRect(ctx, cardX + 30, pY, (cardW - 60) * 0.84, 20, 10, true, false);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#065f46';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('✓ Nível de consolidação da turma: 84% acima da média esperada', cardX + 30, pY + 54);

  y += cardH + 45;

  // FEATURES & BENEFITS LIST
  ctx.fillStyle = '#064e3b';
  ctx.font = '900 28px sans-serif';
  ctx.fillText('Vantagens para sua Escola & Professores:', 70, y);
  y += 42;

  story.features.forEach((feat) => {
    // Checkmark Circle
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(92, y - 6, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✓', 92, y);

    // Feature Text
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1e293b';
    ctx.font = '600 24px sans-serif';
    y = wrapText(ctx, feat, 126, y, WIDTH - 200, 34) + 26;
  });

  // BOTTOM CTA SECTION (Safe Zone for Reels & Stories)
  const ctaY = 1660;
  const ctaW = WIDTH - 140;
  const ctaH = 135;

  const ctaGrad = ctx.createLinearGradient(70, ctaY, WIDTH - 70, ctaY);
  ctaGrad.addColorStop(0, '#064e3b'); // emerald-900
  ctaGrad.addColorStop(0.5, '#047857'); // emerald-700
  ctaGrad.addColorStop(1, '#059669'); // emerald-600

  ctx.fillStyle = ctaGrad;
  ctx.shadowColor = 'rgba(4, 120, 87, 0.35)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  roundRect(ctx, 70, ctaY, ctaW, ctaH, 26, true, false);
  ctx.shadowColor = 'transparent';

  // CTA Text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px sans-serif';
  ctx.fillText(story.cta.toUpperCase(), WIDTH / 2, ctaY + 54);

  ctx.fillStyle = '#a7f3d0';
  ctx.font = '700 22px sans-serif';
  ctx.fillText('🔗 Toque no link da bio e solicite uma demonstração gratuita', WIDTH / 2, ctaY + 98);

  // Footer Safe Zone subtext
  ctx.fillStyle = '#64748b';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('Plataforma Pedagógica Escreva+ • BNCC & Psicogênese da Escrita', WIDTH / 2, 1840);

  // Save to file
  const buffer = canvas.toBuffer('image/jpeg', { quality: 0.95 });
  const dir1 = path.join(process.cwd(), 'material_propaganda', 'instagram_stories_reels');
  const dir2 = path.join(process.cwd(), 'public', 'material_propaganda', 'instagram_stories_reels');
  fs.mkdirSync(dir1, { recursive: true });
  fs.mkdirSync(dir2, { recursive: true });
  const outPath1 = path.join(dir1, `${story.id}.jpeg`);
  const outPath2 = path.join(dir2, `${story.id}.jpeg`);
  fs.writeFileSync(outPath1, buffer);
  fs.writeFileSync(outPath2, buffer);
  console.log(`Generated: ${outPath1} (${(buffer.length / 1024).toFixed(1)} KB)`);
}

// Generate an additional Story 00 (Cover/Hero Story) and Story 09 (Final Direct CTA Story)
const coverStory = {
  id: '00_story_capa_apresentacao_oficial',
  moduleNum: 'DESTAQUE',
  tag: 'MÍDIA KIT OFICIAL',
  title: 'Conheça a Plataforma Escreva+',
  subtitle: 'A solução pedagógica completa para diagnóstico, alfabetização e evolução da escrita.',
  accentColor: '#047857',
  badgeBg: '#d1fae5',
  badgeText: '#065f46',
  mockupTitle: 'Ecossistema Pedagógico Escreva+',
  mockupSubtitle: 'Diagnóstico • Trilhas • BNCC • Relatórios',
  metrics: [
    { label: '8 Módulos', val: 'Completos', color: '#059669' },
    { label: 'BNCC', val: '100% Alinhado', color: '#10b981' },
    { label: 'Economia Docente', val: '80%', color: '#047857' },
  ],
  features: [
    'Mapeamento completo das hipóteses de escrita da turma',
    'Trilhas individualizadas nos 4 eixos estruturantes',
    'Banco curado com mais de 50 atividades prontas em A4',
    'Relatórios acolhedores em 1 clique para coordenação e pais'
  ],
  cta: 'Conheça todos os módulos da plataforma'
};

const finalStory = {
  id: '09_story_chamada_escolas_gestores',
  moduleNum: 'CONTATO',
  tag: 'PARA GESTORES E EDUCADORES',
  title: 'Transforme a Escrita na sua Escola',
  subtitle: 'Leve inovação pedagógica, rigor metodológico e engajamento para seus estudantes.',
  accentColor: '#047857',
  badgeBg: '#d1fae5',
  badgeText: '#065f46',
  mockupTitle: 'Adoção Institucional Escreva+',
  mockupSubtitle: 'Para Escolas Privadas e Redes Públicas de Ensino',
  metrics: [
    { label: 'Suporte Pedagógico', val: 'Integral', color: '#059669' },
    { label: 'Implementação', val: 'Imediata', color: '#10b981' },
    { label: 'Treinamento Docente', val: 'Incluso', color: '#047857' },
  ],
  features: [
    'Planos flexíveis para salas de aula, escolas e municípios',
    'Treinamento e capacitação de professores inclusos',
    'Dashboard executivo para coordenação pedagógica',
    'Demonstração guiada gratuita com equipe de especialistas'
  ],
  cta: 'Agende uma demonstração gratuita agora'
};

async function main() {
  console.log('Rendering 10 Stories & Reels JPEG images (1080x1920)...');
  await renderStory(coverStory);
  for (const story of storiesData) {
    await renderStory(story);
  }
  await renderStory(finalStory);
  console.log('All 10 JPEG images generated successfully!');
}

main().catch(err => {
  console.error('Error generating JPEGs:', err);
  process.exit(1);
});

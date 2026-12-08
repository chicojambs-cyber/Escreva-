import React, { useState, useRef } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Smartphone,
  FileText,
  Layers,
  MessageCircle,
  CheckCircle2,
  Building2,
  GraduationCap,
  ArrowRight,
  PenTool,
  BookOpen,
  Users,
  ShieldCheck,
  Zap,
  Sliders,
  Presentation,
  Wand2,
  PlusCircle,
  Archive,
  RefreshCw,
  Edit3,
  Trash2
} from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import pptxgen from 'pptxgenjs';
import JSZip from 'jszip';
import { renderSlideToCanvas, triggerUniversalDownload } from '../utils/marketingCanvasRenderer';

interface MarketingKitModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'carrossel' | 'gerador' | 'legendas' | 'proposta' | 'personalizar';
}

export interface SlideItem {
  id: string;
  badge: string;
  title: string;
  subtitle?: string;
  tagline?: string;
  points?: { icon: string; title: string; desc: string }[];
  highlight?: string;
  cta?: { primary: string; secondary: string };
  footerText: string;
  accentColor?: string;
  suggestedCaption?: string;
}

// SLIDES PADRÃO SEM NENHUMA NUMERAÇÃO (Totalmente atemporais e flexíveis para postagens avulsas ou carrossel)
const INITIAL_CAROUSEL_SLIDES: SlideItem[] = [
  {
    id: 'intro',
    badge: 'ANOS INICIAIS (1º AO 5º ANO) • RECOMPOSIÇÃO',
    title: 'Você ainda passa noites e finais de semana inteiros caçando atividades de escrita?',
    subtitle: 'Na mesma sala convivem crianças pré-silábicas e alunos já escrevendo histórias. O Escreva+ foi criado para destravar a aprendizagem e devolver sua tranquilidade.',
    points: [
      {
        icon: '🎯',
        title: 'Diagnóstico em 2 Minutos',
        desc: 'Mapeamento das hipóteses da Psicogênese (Pré-silábico a Ortográfico).'
      },
      {
        icon: '📄',
        title: 'Folhas A4 Pautadas com BNCC',
        desc: 'Gerador infinito pronto para imprimir em PDF ou editar no Word.'
      },
      {
        icon: '📊',
        title: 'Evolução Ponto A ➔ Ponto B',
        desc: 'Relatórios visuais e oficiais para conselhos e reuniões de pais.'
      },
      {
        icon: '☕',
        title: 'Planos a Partir de R$ 29,90/mês',
        desc: 'R$ 29,90/mês, R$ 150/semestre ou R$ 250 anual (apenas R$ 20,83/mês no anual)!'
      }
    ],
    highlight: 'Tecnologia 100% Offline-First desenvolvida por e para educadores brasileiros.',
    footerText: 'Arraste para o lado 👉',
    accentColor: 'emerald'
  },
  {
    id: 'sobrecarga',
    badge: 'A SOBRECARGA INVISÍVEL DO PROFESSOR',
    title: 'Planejar para turmas heterogêneas não precisa roubar seu tempo livre',
    subtitle: 'Veja o contraste entre o improviso desgastante e a metodologia pedagógica estruturada:',
    points: [
      {
        icon: '😫',
        title: 'Sem o Escreva+ (O Esgotamento)',
        desc: 'Horas formatando pautas no Word, caçando figuras soltas na internet e adaptando 3 níveis na mão todo santo dia.'
      },
      {
        icon: '✨',
        title: 'Com o Escreva+ (Fichas Prontas)',
        desc: 'Atividades graduadas por nível exato de cada aluno em 1 clique, com códigos de habilidades BNCC mapeados.'
      },
      {
        icon: '📈',
        title: 'Comprovação em Reuniões de Pais',
        desc: 'Parecer descritivo e gráfico de evolução gerados automaticamente para famílias e equipe pedagógica.'
      }
    ],
    highlight: 'Economize mais de 10 horas semanais em preparação de aulas e correções!',
    footerText: 'Como funciona o diagnóstico? 👉',
    accentColor: 'emerald'
  },
  {
    id: 'diagnostico',
    badge: 'AVALIAÇÃO DIAGNÓSTICA FORMATIVA',
    title: 'Mapeie a Hipótese de Escrita de Cada Aluno sem Burocracia',
    subtitle: 'Classificação fundamentada na Psicogênese da Língua Escrita (Emília Ferreiro) com intervenções práticas:',
    points: [
      {
        icon: '🔴',
        title: 'Pré-Silábico',
        desc: 'Consciência de palavras, diferenciação desenho/letra e ampliação do repertório alfabético.'
      },
      {
        icon: '🟠',
        title: 'Silábico (s/ e c/ valor)',
        desc: 'Consciência silábica, valor sonoro das vogais e consoantes iniciais na escrita.'
      },
      {
        icon: '🟡',
        title: 'Silábico-Alfabético',
        desc: 'Análise fonema-grafema e transição para sílabas canônicas (CV) e complexas.'
      },
      {
        icon: '🟢',
        title: 'Alfabético & Ortográfico',
        desc: 'Estrutura de parágrafos, segmentação, pontuação expressiva e coesão textual.'
      }
    ],
    highlight: 'O sistema classifica e já sugere a trilha de atividades exata para cada nível!',
    footerText: 'Conheça as folhas de redação A4 👉',
    accentColor: 'emerald'
  },
  {
    id: 'producao',
    badge: 'PRODUÇÃO TEXTUAL ESTRUTURADA',
    title: 'Folhas de Redação A4 Prontas com Habilidades da BNCC',
    subtitle: 'Propostas contextualizadas por gêneros textuais com estrutura pedagógica completa:',
    points: [
      {
        icon: '📌',
        title: 'Cabeçalho & BNCC',
        desc: 'Mapeamento de competências (EF15LP01, EF01LP02, EF35LP07 e mais).'
      },
      {
        icon: '📖',
        title: 'Texto-Estímulo & Comanda',
        desc: 'Narrativas, cartas, notícias, poemas, fábulas e relatos de experiência.'
      },
      {
        icon: '✏️',
        title: 'Guia do Autor & Rascunho',
        desc: 'Espaço dedicado para chuva de ideias e planejamento prévio do texto.'
      },
      {
        icon: '📏',
        title: 'Pauta Calibrada & Rubrica',
        desc: 'Linhas numeradas para organização espacial e autoavaliação do aluno.'
      }
    ],
    highlight: 'Exportação instantânea em PDF econômico (P&B) e Word (.doc) 100% editável!',
    footerText: 'Como comprovar a evolução? 👉',
    accentColor: 'emerald'
  },
  {
    id: 'documentacao',
    badge: 'DOCUMENTAÇÃO & PRESTAÇÃO DE CONTAS',
    title: 'Comprove o Avanço dos Seus Alunos com Relatórios Visuais Oficiais',
    subtitle: 'Tenha em mãos todos os dados necessários para Conselho de Classe e Reuniões de Pais:',
    points: [
      {
        icon: '📊',
        title: 'Gráficos de Evolução (Ponto A ➔ B)',
        desc: 'Demonstre com clareza visual a evolução do diagnóstico inicial até a meta alcançada.'
      },
      {
        icon: '📝',
        title: 'Parecer Descritivo Instantâneo',
        desc: 'Síntese pedagógica estruturada pronta para relatórios bimestrais e fichas avaliativas.'
      },
      {
        icon: '📁',
        title: 'Portfólio de Evidências',
        desc: 'Histórico de produções textuais arquivado e organizado individualmente por estudante.'
      },
      {
        icon: '🤝',
        title: 'Transparência com a Família',
        desc: 'Mostre aos pais exatamente onde a criança começou e onde ela já conseguiu chegar.'
      }
    ],
    highlight: 'Chega de passar madrugadas redigindo dezenas de pareceres descritivos do zero!',
    footerText: 'Praticidade para a escola real 👉',
    accentColor: 'emerald'
  },
  {
    id: 'offline',
    badge: 'PRATICIDADE NO CHÃO DA ESCOLA',
    title: 'Praticidade, Economia de Tinta e Funcionamento 100% Offline',
    subtitle: 'Criado para a realidade de escolas públicas e particulares de todo o Brasil:',
    points: [
      {
        icon: '⚡',
        title: '100% Offline-First',
        desc: 'A internet da escola caiu? Continue usando normalmente no celular ou PC sem travar.'
      },
      {
        icon: '🖨️',
        title: 'Impressão Econômica P&B',
        desc: 'Layouts diagramados para poupar tinta e toner na impressora da escola.'
      },
      {
        icon: '📱',
        title: 'Multi-Dispositivo',
        desc: 'Acesse sincronizado no celular, tablet ou notebook sem instalar nada pesado.'
      },
      {
        icon: '🤖',
        title: 'Assistente Pedagógico IA',
        desc: 'Sugestões infinitas de propostas sem substituir o protagonismo do professor.'
      }
    ],
    highlight: 'Acesse diretamente pelo navegador, leve, rápido e sem complicações técnicas.',
    footerText: 'Quanto custa o acesso? 👉',
    accentColor: 'emerald'
  },
  {
    id: 'preco',
    badge: 'ACESSIBILIDADE PEDAGÓGICA',
    title: 'A Partir de R$ 29,90 por Mês. Escolha o Melhor Plano para Você!',
    subtitle: 'Planos flexíveis e econômicos pensados para a realidade de professores e educadores:',
    points: [
      {
        icon: '🗓️',
        title: 'Plano Mensal (R$ 29,90 / Mês)',
        desc: 'Flexibilidade mês a mês para sua rotina, sem contratos de fidelidade.'
      },
      {
        icon: '⭐',
        title: 'Plano Semestral (R$ 150 / Semestre)',
        desc: 'Equivale a R$ 25,00/mês — tranquilidade para o semestre letivo todo.'
      },
      {
        icon: '🔥',
        title: 'Plano Anual (R$ 250 / Ano)',
        desc: 'Maior economia! Apenas R$ 20,83/mês para acompanhar seus alunos o ano inteiro.'
      },
      {
        icon: '🔓',
        title: 'Acesso Ilimitado e Sem Travas',
        desc: 'Diagnósticos e exportações de folhas A4 (PDF e Word) 100% ilimitados.'
      }
    ],
    highlight: 'R$ 29,90/mês, R$ 150/semestre ou R$ 250 anual para transformar sua rotina pedagógica!',
    footerText: 'Como acessar agora? 👉',
    accentColor: 'emerald'
  },
  {
    id: 'cta',
    badge: 'COMECE HOJE MESMO',
    title: 'Recupere seus Finais de Semana e Veja seus Alunos Escreverem com Orgulho!',
    subtitle: 'Junte-se aos professores que transformaram a alfabetização e a produção textual na sala de aula.',
    points: [
      {
        icon: '🌐',
        title: 'Acesse Diretamente',
        desc: 'Link na bio ou digite no seu navegador: escreva-mais.app'
      },
      {
        icon: '💳',
        title: 'Planos Acessíveis',
        desc: 'R$ 29,90/mês • R$ 150/semestre • R$ 250 anual (apenas R$ 20,83/mês).'
      },
      {
        icon: '📲',
        title: 'Uso Imediato',
        desc: 'Comece a diagnosticar e gerar folhas na hora, direto no celular ou computador.'
      }
    ],
    cta: {
      primary: 'Acesse: escreva-mais.app',
      secondary: 'R$ 29,90/mês • R$ 150/semestre • R$ 250/ano'
    },
    highlight: '📌 Salve este post e compartilhe com as professoras e coordenadoras da sua escola!',
    footerText: 'Escreva+ • Mais tempo para ensinar ↗️',
    accentColor: 'emerald'
  }
];

// MODELOS PARA CRIAÇÃO AUTOMÁTICA DE MATERIAIS PELO ADM
interface GeneratorTemplate {
  key: string;
  name: string;
  description: string;
  badge: string;
  title: string;
  subtitle: string;
  points: { icon: string; title: string; desc: string }[];
  highlight: string;
  footerText: string;
  caption: string;
}

const GENERATOR_TEMPLATES: GeneratorTemplate[] = [
  {
    key: 'pre_silabico',
    name: '🎯 Destravar Alunos Pré-Silábicos',
    description: 'Focado em consciência fonológica, diferenciação letra/desenho e avanço rápido.',
    badge: 'PSICOGÊNESE DA ESCRITA',
    title: 'Como destravar alunos pré-silábicos sem passar horas adaptando atividades?',
    subtitle: 'Quando a criança ainda desenha ou usa letras aleatórias, comanda tradicional não funciona. O Escreva+ dá a intervenção exata:',
    points: [
      {
        icon: '🔤',
        title: 'Consciência Fonêmica Lúdica',
        desc: 'Fichas focadas em contagem de pedacinhos orais e identificação do som inicial.'
      },
      {
        icon: '🎨',
        title: 'Diferenciação Letra x Desenho',
        desc: 'Atividades visuais que consolidam a função social da escrita no cotidiano.'
      },
      {
        icon: '🚀',
        title: 'Passagem para o Silábico',
        desc: 'Sequência didática gradual que conduz a criança com segurança ao próximo nível.'
      }
    ],
    highlight: 'Mais de 150 propostas práticas para recomposição imediata de aprendizagem!',
    footerText: 'Transforme sua sala 👉',
    caption: `Destravar alunos na hipótese pré-silábica é um dos maiores desafios dos Anos Iniciais! 🎯\n\nQuando a criança ainda não percebe que a escrita representa os sons da fala, passar atividades padronizadas só gera frustração.\n\nCom o Escreva+, você tem diagnósticos em 2 minutos e folhas estruturadas para conduzir o estudante da hipótese pré-silábica até a alfabetização plena.\n\n💳 Planos a partir de R$ 29,90/mês, R$ 150/semestre ou R$ 250 anual!\n🔗 Link no perfil: escreva-mais.app`
  },
  {
    key: 'fim_sobrecarga',
    name: '⏰ Economia de 10 Horas Semanais',
    description: 'Foco na dor do professor sobrecarregado que passa noites e finais de semana planejando.',
    badge: 'SAÚDE DOCENTE & PRODUTIVIDADE',
    title: 'Chega de passar domingo à noite formatando pautas e adaptando atividades na mão!',
    subtitle: 'Sua vocação é ensinar e acolher seus alunos — não passar horas e horas caçando arquivos soltos na internet.',
    points: [
      {
        icon: '⚡',
        title: 'Planejamento em 3 Cliques',
        desc: 'Escolha a hipótese, o gênero textual e imprima a folha formatada na hora.'
      },
      {
        icon: '📚',
        title: 'Habilidades BNCC Prontas',
        desc: 'Códigos oficiais já inseridos nos cabeçalhos para o seu diário de classe.'
      },
      {
        icon: '💆‍♀️',
        title: 'Finais de Semana Livres',
        desc: 'Economize mais de 10 horas semanais de trabalho burocrático e repetitivo.'
      }
    ],
    highlight: 'Recupere seu tempo de descanso com uma plataforma feita para a realidade escolar!',
    footerText: 'Menos trabalho, mais resultado 👉',
    caption: `Você sabia que a maioria das professoras gasta mais de 10 horas por semana apenas procurando e adaptando atividades? 😫\n\nO Escreva+ foi desenvolvido para acabar com essa sobrecarga. Folhas A4 completas, pautadas, com texto estímulo, guia do autor e BNCC em 1 clique.\n\n💳 Apenas R$ 29,90/mês, R$ 150/semestre ou R$ 250/ano.\n📲 Acesse agora no link da bio: escreva-mais.app`
  },
  {
    key: 'reuniao_pais',
    name: '📊 Comprovação em Reuniões de Pais',
    description: 'Focado em prestação de contas, parecer descritivo e valorização do trabalho do professor.',
    badge: 'AVALIAÇÃO & TRANSPARÊNCIA',
    title: 'Mostre com orgulho a evolução de cada aluno na próxima Reunião de Pais!',
    subtitle: 'Elimine discussões subjetivas apresentando relatórios visuais estruturados que mostram o Ponto A e o Ponto B:',
    points: [
      {
        icon: '📈',
        title: 'Gráficos de Avanço Real',
        desc: 'Mostre de onde a criança partiu no início do ano e onde ela já conquistou autonomia.'
      },
      {
        icon: '📝',
        title: 'Parecer Descritivo Pronto',
        desc: 'Textos pedagógicos fundamentados sem precisar redigir dezenas de laudas do zero.'
      },
      {
        icon: '🤝',
        title: 'Parceria com a Família',
        desc: 'Orientações claras para os pais apoiarem a leitura e escrita também em casa.'
      }
    ],
    highlight: 'Segurança total para conselhos de classe, coordenação e reuniões pedagógicas!',
    footerText: 'Comprove os avanços 👉',
    caption: `Reunião de pais não precisa ser um momento tenso ou de desgaste! 🤝\n\nQuando você apresenta dados visuais e relatórios de evolução (Ponto A ➔ Ponto B), a família compreende e valoriza todo o seu esforço em sala de aula.\n\nCom o Escreva+, você gera pareceres e históricos individuais em instantes.\n\n💳 Apenas R$ 29,90/mês, R$ 150/semestre ou R$ 250/ano!\n🔗 Link na bio: escreva-mais.app`
  },
  {
    key: 'redacao_bncc',
    name: '📄 Folhas de Redação A4 Pautadas',
    description: 'Destaca o formato pronto para impressão com texto-estímulo, rascunho e autoavaliação.',
    badge: 'PRODUÇÃO TEXTUAL BNCC',
    title: 'Folhas de Redação A4 completas: Texto-estímulo, Rascunho, Pauta e Autoavaliação!',
    subtitle: 'Esqueça folhas improvisadas com comandos soltos. Dê aos seus alunos uma experiência de escrita rica e motivadora:',
    points: [
      {
        icon: '📖',
        title: 'Diversidade de Gêneros',
        desc: 'Narrativas, notícias, cartas, poemas, relatos, fábulas e listas contextualizadas.'
      },
      {
        icon: '✏️',
        title: 'Espaço para Tempestade de Ideias',
        desc: 'Guia do autor integrado para planejamento antes da versão definitiva.'
      },
      {
        icon: '🖨️',
        title: 'Impressão P&B Econômica',
        desc: 'Diagramação limpa que economiza tinta e toner na impressora da sua escola.'
      }
    ],
    highlight: 'Exportação em PDF e Word (.doc) 100% editável para qualquer adaptação!',
    footerText: 'Conheça o gerador 👉',
    caption: `Quer que seus alunos escrevam textos com início, meio e fim, usando pontuação e parágrafos? 📝\n\nNossas folhas de produção textual A4 vêm com estrutura completa: cabeçalho BNCC, texto-estímulo motivador, espaço de rascunho e rubrica de autoavaliação.\n\n💳 Planos por R$ 29,90/mês, R$ 150/semestre ou R$ 250 anual!\n📲 Acesse: escreva-mais.app`
  },
  {
    key: 'inclusao_especial',
    name: '🧩 Educação Inclusiva & Adaptação',
    description: 'Atividades adaptadas para alunos com dificuldades de aprendizagem, TDAH ou TEA.',
    badge: 'EDUCAÇÃO INCLUSIVA',
    title: 'Atividades adaptadas para incluir todos os alunos no mesmo planejamento',
    subtitle: 'Trabalhe o mesmo tema da turma respeitando os diferentes ritmos e níveis de desenvolvimento:',
    points: [
      {
        icon: '👁️',
        title: 'Apoio Visual e Pistas Claras',
        desc: 'Comandas objetivas que facilitam a compreensão e reduzem a ansiedade do aluno.'
      },
      {
        icon: '🪜',
        title: 'Degraus de Complexidade',
        desc: 'Da palavra isolada à frase e ao parágrafo, sem saltos bruscos que causem bloqueios.'
      },
      {
        icon: '💙',
        title: 'Sentimento de Capacidade',
        desc: 'Cada atividade concluída fortalece a autoestima e o amor pela escrita.'
      }
    ],
    highlight: 'Inclusão pedagógica real sem sobrecarregar a rotina do educador!',
    footerText: 'Inclusão na prática 👉',
    caption: `Na sua turma tem alunos em ritmos muito diferentes? 🧩\n\nO Escreva+ permite que toda a sala trabalhe o mesmo tema, enquanto cada estudante recebe a proposta calibrada para sua hipótese de escrita atual.\n\nEconomize tempo e garanta que nenhuma criança fique para trás!\n\n💳 R$ 29,90/mês, R$ 150/semestre ou R$ 250/ano!\n🔗 Link no perfil: escreva-mais.app`
  },
  {
    key: 'oferta_cafe',
    name: '💰 Planos Acessíveis a Partir de R$ 29,90',
    description: 'Foco comercial nos novos planos (R$ 29,90/mês, R$ 150/semestre e R$ 250/ano).',
    badge: 'CONDIÇÃO EXCLUSIVA',
    title: 'Acesso completo com planos que cabem no bolso de qualquer educador!',
    subtitle: 'Por que pagar centenas de reais em apostilas engessadas quando você pode ter um gerador infinito com diagnósticos?',
    points: [
      {
        icon: '🗓️',
        title: 'R$ 29,90 por Mês',
        desc: 'Flexibilidade mês a mês para usar quando precisar, sem fidelidade.'
      },
      {
        icon: '⭐',
        title: 'R$ 150 por Semestre',
        desc: 'Equivale a R$ 25,00/mês para tranquilidade durante todo o semestre letivo.'
      },
      {
        icon: '🔥',
        title: 'R$ 250 no Anual',
        desc: 'Apenas R$ 20,83/mês — o ano letivo completo com mais de 30% de economia!'
      }
    ],
    highlight: 'Garantia de satisfação: Mais tempo para você e aprendizagem acelerada para seus alunos!',
    footerText: 'Garanta seu acesso 👉',
    caption: `Quanto vale recuperar seus finais de semana e ver seus alunos evoluindo na escrita? ✨\n\nO Escreva+ conta com planos acessíveis:\n🗓️ Mensal: R$ 29,90/mês\n⭐ Semestral: R$ 150/semestre (R$ 25,00/mês)\n🔥 Anual: R$ 250/ano (apenas R$ 20,83/mês!)\n\n✅ Diagnóstico em 2 minutos\n✅ Folhas A4 infinitas com BNCC\n✅ 100% Offline-First\n\n👉 Acesse agora pelo link da bio: escreva-mais.app`
  }
];

export const MarketingKitModal: React.FC<MarketingKitModalProps> = ({ isOpen, onClose, initialTab = 'carrossel' }) => {
  const [activeSubTab, setActiveSubTab] = useState<'carrossel' | 'gerador' | 'legendas' | 'proposta' | 'personalizar'>(initialTab);
  const [slides, setSlides] = useState<SlideItem[]>(INITIAL_CAROUSEL_SLIDES);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  
  // Status de Exportação
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<{ current: number; total: number; label: string } | null>(null);

  // Customizer state
  const [customizer, setCustomizer] = useState({
    schoolName: '',
    contactName: 'Prof. Educador',
    contactWhatsapp: '(00) 90000-0000',
    websiteOrHandle: '@escrevaplus'
  });

  // Estado do Gerador Automático de Materiais (ADM)
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string>('pre_silabico');
  const [customTopicPrompt, setCustomTopicPrompt] = useState<string>('');
  const [editingSlide, setEditingSlide] = useState<SlideItem | null>(null);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  const slideRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  // Garantir índice válido se slides forem removidos ou adicionados
  const safeSlideIndex = Math.min(Math.max(0, currentSlideIndex), Math.max(0, slides.length - 1));
  const currentSlide = slides[safeSlideIndex] || slides[0];

  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // 1. Download do Pacote Completo Oficial (.ZIP - 1.77 MB) direto do servidor
  const handleDownloadOfficialZip = () => {
    triggerUniversalDownload('/api/download/pacote-zip', 'material_propaganda_escreva_mais.zip');
  };

  // 2. Download do Pacote Completo Oficial (.RAR - 1.77 MB) direto do servidor
  const handleDownloadOfficialRar = () => {
    triggerUniversalDownload('/api/download/pacote-rar', 'material_propaganda_escreva_mais.rar');
  };

  // 3. Download de Slide Individual PNG HD (1080x1920) - RENDERIZAÇÃO NATIVA VIA CANVAS 2D
  const handleDownloadSingleSlide = async () => {
    setIsExporting(true);
    setExportProgress({ current: 1, total: 1, label: 'Renderizando imagem em alta definição (1080x1920)...' });
    try {
      const canvas = renderSlideToCanvas(currentSlide, customizer);

      const cleanBadgeName = (currentSlide.badge || 'arte')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 25);

      const fileName = `escreva-mais-arte-${cleanBadgeName || 'divulgacao'}.png`;

      canvas.toBlob((blob) => {
        if (!blob) {
          const dataUrl = canvas.toDataURL('image/png');
          triggerUniversalDownload(dataUrl, fileName);
          return;
        }
        triggerUniversalDownload(blob, fileName);
      }, 'image/png');

    } catch (e) {
      console.error('Erro ao baixar imagem:', e);
      alert('Não foi possível gerar a imagem individual. Tente baixar o pacote completo ZIP ou em PDF.');
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(null);
      }, 400);
    }
  };

  // 4. Download de TODOS os Slides em Pacote Compactado .ZIP (PNGs HD 1080x1920)
  const handleDownloadAllSlidesZip = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('escreva-mais-artes-hd');

      for (let i = 0; i < slides.length; i++) {
        setExportProgress({ current: i + 1, total: slides.length, label: `Renderizando imagem ${i + 1} de ${slides.length}...` });
        
        const slideItem = slides[i];
        const canvas = renderSlideToCanvas(slideItem, customizer);
        const base64Data = canvas.toDataURL('image/png').split(',')[1];

        const cleanBadge = (slideItem.badge || 'arte')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 20);

        folder?.file(`arte-${cleanBadge}-${i + 1}.png`, base64Data, { base64: true });
      }

      // Adiciona texto de instruções e legendas no ZIP
      zip.file(
        'LEGENDAS_E_HASHTAGS_INSTAGRAM.txt',
        `ESCREVA+ • KIT DE DIVULGAÇÃO PEDAGÓGICA (FORMATO 9:16)\n\n` +
        `Site: ${customizer.websiteOrHandle || 'escreva-mais.app'}\n` +
        `Contato/WhatsApp: ${customizer.contactWhatsapp || '(11) 98765-4321'}\n` +
        `Planos: R$ 29,90/mês | R$ 150/semestre | R$ 250/ano\n\n` +
        `===================================================\n\n` +
        slides.map((s, idx) => (
          `[POST ${idx + 1}: ${s.badge}]\n` +
          `Título: ${s.title}\n` +
          `Descrição: ${s.subtitle || ''}\n` +
          `Legenda Sugerida:\n${s.suggestedCaption || s.title + ' — Saiba mais no link da bio! #alfabetizacao #redacao #bncc'}\n`
        )).join('\n---------------------------------------------------\n\n')
      );

      setExportProgress({ current: slides.length, total: slides.length, label: 'Compactando arquivo ZIP...' });
      const content = await zip.generateAsync({ type: 'blob' });
      triggerUniversalDownload(content, 'escreva-mais-kit-artes-completo.zip');

    } catch (e) {
      console.error('Erro ao gerar pacote ZIP:', e);
      handleDownloadOfficialZip();
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(null);
      }, 400);
    }
  };

  // 5. Download de Todos os Slides em PDF Vertical 9:16
  const handleDownloadAllSlidesPDF = async () => {
    setIsExporting(true);
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [1080, 1920]
      });

      for (let i = 0; i < slides.length; i++) {
        setExportProgress({ current: i + 1, total: slides.length, label: `Processando página ${i + 1} de ${slides.length} no PDF...` });
        
        const slideItem = slides[i];
        const canvas = renderSlideToCanvas(slideItem, customizer);
        const imgData = canvas.toDataURL('image/jpeg', 0.92);

        if (i > 0) pdf.addPage([1080, 1920], 'portrait');
        pdf.addImage(imgData, 'JPEG', 0, 0, 1080, 1920);
      }

      try {
        pdf.save('escreva-mais-artes-kit-completo.pdf');
      } catch (saveErr) {
        console.warn('Fallback para blob do PDF:', saveErr);
        const pdfBlob = pdf.output('blob');
        triggerUniversalDownload(pdfBlob, 'escreva-mais-artes-kit-completo.pdf');
      }

    } catch (e) {
      console.error('Erro ao gerar PDF dos posts 9:16:', e);
      alert('Falha ao exportar PDF. Tente novamente ou use a opção de baixar o pacote em ZIP.');
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(null);
      }, 400);
    }
  };

  // 6. Download em PowerPoint (.PPTX) 9:16 com Imagens HD Embutidas
  const handleDownloadPPTX = async () => {
    setIsExporting(true);
    setExportProgress({ current: 1, total: 1, label: 'Gerando apresentação PowerPoint (.PPTX)...' });
    try {
      const PptxGen = (pptxgen as any).default || pptxgen;
      const pptx = new PptxGen();

      pptx.defineLayout({ name: 'VERTICAL_9_16', width: 5.625, height: 10.0 });
      pptx.layout = 'VERTICAL_9_16';
      pptx.author = 'Escreva+';
      pptx.company = 'Escreva+ Alfabetização e Redação';
      pptx.title = 'Escreva+ • Artes de Divulgação 9:16';

      for (let i = 0; i < slides.length; i++) {
        const slideData = slides[i];
        const slide = pptx.addSlide();
        slide.background = { color: 'F0FDF4' };

        const canvas = renderSlideToCanvas(slideData, customizer);
        const imgData = canvas.toDataURL('image/png');

        slide.addImage({
          data: imgData,
          x: 0,
          y: 0,
          w: 5.625,
          h: 10.0
        });
      }

      try {
        await pptx.writeFile({ fileName: 'escreva-mais-artes-9x16.pptx' });
      } catch (writeErr) {
        console.warn('Fallback para blob do PPTX:', writeErr);
        const blob = (await pptx.write({ outputType: 'blob' })) as Blob;
        triggerUniversalDownload(blob, 'escreva-mais-artes-9x16.pptx');
      }

    } catch (e) {
      console.error('Erro ao gerar PowerPoint PPTX:', e);
      alert('Não foi possível gerar o arquivo PPTX automaticamente. Tente a opção em PDF ou o pacote ZIP.');
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(null);
      }, 400);
    }
  };

  // FUNÇÃO DO GERADOR AUTOMÁTICO DE MATERIAIS PARA O PERFIL ADM
  const handleGenerateNewMaterial = (templateKey: string) => {
    const template = GENERATOR_TEMPLATES.find((t) => t.key === templateKey);
    if (!template) return;

    const newSlide: SlideItem = {
      id: `auto_${Date.now()}`,
      badge: template.badge,
      title: customTopicPrompt.trim() ? `Como dominar ${customTopicPrompt.trim()} na sala de aula?` : template.title,
      subtitle: template.subtitle,
      points: template.points,
      highlight: template.highlight,
      footerText: template.footerText,
      suggestedCaption: template.caption,
      accentColor: 'emerald'
    };

    setSlides((prev) => [newSlide, ...prev]);
    setCurrentSlideIndex(0);
    setActiveSubTab('carrossel');
  };

  // Restaurar slides originais
  const handleResetToDefaultSlides = () => {
    if (confirm('Deseja restaurar a lista padrão de materiais de divulgação?')) {
      setSlides(INITIAL_CAROUSEL_SLIDES);
      setCurrentSlideIndex(0);
    }
  };

  // Remover slide atual
  const handleDeleteCurrentSlide = (index: number) => {
    if (slides.length <= 1) {
      alert('A lista precisa manter pelo menos 1 material de divulgação.');
      return;
    }
    const newSlides = slides.filter((_, idx) => idx !== index);
    setSlides(newSlides);
    setCurrentSlideIndex(Math.max(0, index - 1));
  };

  // Legendas prontas
  const instagramCaption = currentSlide.suggestedCaption || `Você ainda passa noites e finais de semana inteiros caçando atividades de alfabetização e formatando folhas pautadas? 😫☕

A sala de aula dos Anos Iniciais é um desafio diário: na mesma turma convivem alunos pré-silábicos, silábicos e crianças já escrevendo contos. Tentar planejar 3 ou 4 atividades diferentes na mão todo santo dia é a receita perfeita para o esgotamento docente.

O Escreva+ foi criado para devolver seus finais de semana e sua tranquilidade:

✅ Diagnóstico em 2 minutos: Mapeie as hipóteses de escrita (Pré-silábico a Ortográfico) sem burocracia.
✅ Evolução Ponto A ➔ Ponto B: Trilhas com atividades sob medida para a dificuldade exata de cada criança.
✅ Folhas de Redação A4 Prontas: Propostas contextualizadas com habilidades BNCC, guia de rascunho e autoavaliação.
✅ Parecer para Reuniões de Pais: Emita relatórios visuais claros para demonstrar os avanços pedagógicos.
✅ 100% Offline-First: Funciona perfeitamente no celular ou computador, mesmo quando o Wi-Fi da escola cai.

💳 Escolha seu plano com acesso ilimitado:
🗓️ Mensal: R$ 29,90/mês
⭐ Semestral: R$ 150/semestre (R$ 25,00/mês)
🔥 Anual: R$ 250/ano (apenas R$ 20,83/mês!)

👉 Arraste para o lado para ver como funciona por dentro!

🔗 Quer experimentar agora na sua turma? Acesse o link na bio ou digite: ${customizer.websiteOrHandle || 'escreva-mais.app'}

#ProfessoresDoBrasil #Alfabetizacao #Pedagogia #SalaDeAula #BNCC #EnsinoFundamental #Professora #RecomposicaoDeAprendizagem #EducacaoInfantil #EscrevaMais`;

  const whatsappMessage = `*Chega de perder seus finais de semana planejando aulas!* 📚✏️

Olá, colegas professoras e educadores!

Quero indicar uma ferramenta que está salvando o planejamento de quem leciona nos Anos Iniciais: o *Escreva+*.

O que a plataforma faz por você:
🔹 Diagnostica o nível de escrita dos alunos (Psicogênese e BNCC) em 2 minutos.
🔹 Gera folhas de redação A4 pautadas completas e prontas para imprimir.
🔹 Dá atividades direcionadas para destravar quem ainda está pré-silábico ou silábico.
🔹 Emite relatórios pedagógicos visuais (Ponto A ➔ Ponto B) prontos para reuniões de pais.
🔹 Funciona offline no celular ou computador.

💳 *Planos acessíveis:* 
• Mensal: R$ 29,90/mês
• Semestral: R$ 150/semestre (R$ 25,00/mês)
• Anual: R$ 250/ano (apenas R$ 20,83/mês!)

Vale muito a pena testar e economizar horas de trabalho toda semana:
🌐 Acesse agora: ${customizer.websiteOrHandle || 'escreva-mais.app'}
📞 Contato/Dúvidas: ${customizer.contactWhatsapp}`;

  const proposalPitch = `APRESENTAÇÃO PEDAGÓGICA — PLATAFORMA ESCREVA+

1. O PROBLEMA REAL DO PROFESSOR
Educadores dos Anos Iniciais enfrentam salas altamente heterogêneas, com alunos em diferentes hipóteses de escrita (Pré-silábicos a Ortográficos). A sobrecarga de criar adaptações manuais consome noites e finais de semana, gerando esgotamento docente.

2. A SOLUÇÃO ESCREVA+
• Mapeamento Diagnóstico Ágil: Classificação fundamentada na Psicogênese da Língua Escrita (Emília Ferreiro) e BNCC.
• Trilhas de Intervenção Personalizadas: Atividades graduadas para levar o aluno do Ponto A (diagnóstico inicial) ao Ponto B (meta alcançada).
• Folhas de Redação A4 Prontas: Propostas completas com texto estímulo, guia do autor, pauta numerada e autoavaliação.
• Relatórios para Reuniões de Pais: Emissão de pareceres visuais claros que comprovam os avanços do estudante.

3. DIFERENCIAIS & PLANOS
• 100% Offline-First: Funciona sem internet na sala de aula.
• Impressão Econômica: Layouts em preto e branco otimizados para poupar tinta.
• Planos Acessíveis: R$ 29,90 por mês, R$ 150 por semestre ou R$ 250 anual (apenas R$ 20,83/mês).

Acesso e Informações:
${customizer.contactName} • ${customizer.contactWhatsapp} • ${customizer.websiteOrHandle || 'escreva-mais.app'}`;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-5xl w-full p-4 sm:p-6 lg:p-8 shadow-2xl space-y-6 my-4 max-h-[92vh] flex flex-col border border-emerald-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-bold shadow-sm">
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase text-emerald-900 tracking-wider bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Área do Administrador
                </span>
                <span className="text-[10px] font-bold text-emerald-700 hidden sm:inline">
                  Divulgação &amp; Criação Automática de Materiais
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                Kit de Divulgação &amp; Marketing
              </h2>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSubTab('gerador')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 font-black text-xs rounded-xl border border-emerald-300 transition cursor-pointer"
              title="Abrir gerador automático de novos materiais"
            >
              <Wand2 className="w-3.5 h-3.5 text-emerald-800" />
              <span>Criar Novo Material</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-emerald-50 transition cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-2 border-b border-emerald-100 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveSubTab('carrossel')}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === 'carrossel'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Artes de Divulgação (9:16)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('gerador')}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === 'gerador'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-emerald-100 text-emerald-950 hover:bg-emerald-200 border border-emerald-300 font-extrabold'
            }`}
          >
            <Wand2 className="w-4 h-4 text-amber-300" />
            <span>✨ Criador Automático</span>
          </button>

          <button
            onClick={() => setActiveSubTab('legendas')}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === 'legendas'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>Legendas &amp; Textos</span>
          </button>

          <button
            onClick={() => setActiveSubTab('proposta')}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === 'proposta'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Apresentação Pedagógica</span>
          </button>

          <button
            onClick={() => setActiveSubTab('personalizar')}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === 'personalizar'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Personalizar Dados</span>
          </button>
        </div>

        {/* Notificação de Progresso de Exportação */}
        {exportProgress && (
          <div className="bg-emerald-700 text-white p-3 rounded-2xl flex items-center justify-between shadow-md animate-pulse">
            <div className="flex items-center gap-2.5">
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-200" />
              <span className="text-xs font-bold">{exportProgress.label}</span>
            </div>
            <span className="text-xs font-black font-mono bg-emerald-800 px-2 py-0.5 rounded-lg">
              {exportProgress.current} / {exportProgress.total}
            </span>
          </div>
        )}

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-6">
          
          {/* 1. CARROSSEL VIEW (SEM NUMERAÇÃO NOS SLIDES) */}
          {activeSubTab === 'carrossel' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Visual Slide Preview (Formato 9:16) */}
              <div className="lg:col-span-6 flex flex-col items-center space-y-4">
                
                {/* The Slide Canvas */}
                <div
                  ref={slideRef}
                  className="w-full max-w-[340px] sm:max-w-[360px] aspect-[9/16] bg-emerald-50 border-2 border-emerald-300 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between relative overflow-hidden text-slate-900 font-sans select-none"
                  style={{
                    background: 'radial-gradient(circle at top right, #d1fae5 0%, #ecfdf5 45%, #f0fdf4 100%)'
                  }}
                >
                  {/* Decorative background circles */}
                  <div className="absolute -top-12 -right-12 w-44 h-44 bg-emerald-200/40 rounded-full blur-xl pointer-events-none"></div>
                  <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-emerald-300/30 rounded-full blur-xl pointer-events-none"></div>

                  {/* Top Bar: Brand & Sem Numeração Fixa */}
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center text-white font-black text-xs shadow-xs">
                        E+
                      </div>
                      <div>
                        <span className="font-black text-xs tracking-tight uppercase italic text-emerald-950 block">
                          Escreva+
                        </span>
                        <span className="text-[8px] font-bold text-emerald-700 block -mt-0.5">
                          Intervenção Textual &amp; BNCC
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Slide Content Body */}
                  <div className="relative z-10 space-y-3 my-auto py-2">
                    
                    {/* Badge Temático Sem Numeração */}
                    <span className="inline-block bg-emerald-800 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full font-mono shadow-2xs">
                      {currentSlide.badge}
                    </span>

                    {/* Title */}
                    <h3 className="text-base sm:text-lg font-black text-emerald-950 leading-snug tracking-tight">
                      {currentSlide.title}
                    </h3>

                    {/* Subtitle */}
                    {currentSlide.subtitle && (
                      <p className="text-xs text-emerald-900 font-semibold leading-relaxed">
                        {currentSlide.subtitle}
                      </p>
                    )}

                    {/* Points list vertical para 9:16 */}
                    {currentSlide.points && (
                      <div className="space-y-2 pt-1">
                        {currentSlide.points.map((pt, pIdx) => (
                          <div
                            key={pIdx}
                            className="bg-white/95 border border-emerald-200 p-2.5 rounded-2xl flex items-start gap-2.5 shadow-2xs"
                          >
                            <span className="text-base shrink-0 mt-0.5">{pt.icon}</span>
                            <div>
                              <strong className="text-xs font-black text-emerald-950 block">
                                {pt.title}
                              </strong>
                              <p className="text-[11px] text-slate-700 leading-tight mt-0.5">
                                {pt.desc}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Highlight Box */}
                    {currentSlide.highlight && (
                      <div className="bg-emerald-700 text-white p-2.5 sm:p-3 rounded-2xl text-center shadow-xs">
                        <p className="text-[11px] sm:text-xs font-black uppercase tracking-wide">
                          {currentSlide.highlight}
                        </p>
                      </div>
                    )}

                    {/* CTA Box for Final Slide */}
                    {currentSlide.cta && (
                      <div className="space-y-2 pt-1">
                        <div className="bg-white p-3 rounded-2xl border-2 border-emerald-600 text-center shadow-xs">
                          <span className="text-[9px] font-bold uppercase text-emerald-700 block">Link de Acesso</span>
                          <strong className="text-xs font-black text-emerald-950 block mt-0.5">
                            {customizer.websiteOrHandle || 'escreva-mais.app'}
                          </strong>
                        </div>
                        <div className="bg-emerald-100/90 p-2 rounded-xl text-center border border-emerald-300 text-[11px] font-bold text-emerald-900">
                          {currentSlide.cta.secondary}
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Footer */}
                  <div className="relative z-10 pt-2 border-t border-emerald-200/80 flex items-center justify-between text-[9px] sm:text-[10px] text-emerald-800 font-bold">
                    <span>{customizer.schoolName || 'R$ 29,90/mês • R$ 150/sem • R$ 250/ano'}</span>
                    <span className="flex items-center gap-1 font-mono uppercase bg-emerald-100 px-2 py-0.5 rounded-md">
                      {currentSlide.footerText}
                    </span>
                  </div>
                </div>

                {/* Slide Navigation Controls */}
                <div className="flex items-center justify-between w-full max-w-[340px] sm:max-w-[360px] gap-2">
                  <button
                    onClick={() => setCurrentSlideIndex((prev) => Math.max(0, prev - 1))}
                    disabled={safeSlideIndex === 0}
                    className="p-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 rounded-xl disabled:opacity-30 cursor-pointer transition"
                    title="Slide anterior"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <span className="text-xs font-bold text-emerald-950 font-mono">
                    Slide {safeSlideIndex + 1} de {slides.length}
                  </span>

                  <button
                    onClick={() => setCurrentSlideIndex((prev) => Math.min(slides.length - 1, prev + 1))}
                    disabled={safeSlideIndex === slides.length - 1}
                    className="p-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 rounded-xl disabled:opacity-30 cursor-pointer transition"
                    title="Próximo slide"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

              </div>

              {/* Right Column: Actions & Slide Overview */}
              <div className="lg:col-span-6 space-y-4">
                
                {/* Download Actions (Auditoria Completa e Robustecida) */}
                <div className="bg-emerald-50/80 border border-emerald-200 p-5 rounded-3xl space-y-4 shadow-xs">
                  {/* Seção 1: Pacote Completo Oficial Pré-Gerado */}
                  <div className="bg-white/90 border border-emerald-300 p-4 rounded-2xl space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                        Pacote Oficial Completo (Download Imediato):
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        10 Artes JPEG + BNCC + Legendas
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        onClick={handleDownloadOfficialZip}
                        className="bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-wider p-3 rounded-xl flex items-center justify-center gap-2 shadow-xs cursor-pointer transition"
                      >
                        <Archive className="w-4 h-4 text-emerald-200" />
                        <span>Baixar Pacote Oficial (.ZIP)</span>
                      </button>

                      <button
                        onClick={handleDownloadOfficialRar}
                        className="bg-teal-800 hover:bg-teal-700 text-white font-black text-xs uppercase tracking-wider p-3 rounded-xl flex items-center justify-center gap-2 shadow-xs cursor-pointer transition"
                      >
                        <Archive className="w-4 h-4 text-teal-200" />
                        <span>Baixar Pacote Oficial (.RAR)</span>
                      </button>
                    </div>
                  </div>

                  {/* Seção 2: Exportações Dinâmicas (Formatos Individuais & Personalizados) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-900 font-mono block">
                        Exportar Artes Personalizadas (Sem Numeração):
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700">
                        1080 x 1920 px (9:16)
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Baixar PNG Individual */}
                      <button
                        onClick={handleDownloadSingleSlide}
                        disabled={isExporting}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider p-3 rounded-2xl flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50 transition"
                      >
                        <Download className="w-4 h-4 text-emerald-200" />
                        <span>{isExporting ? 'Processando...' : 'Baixar Arte Atual (.PNG HD)'}</span>
                      </button>

                      {/* Baixar Pacote ZIP das Artes Atuais */}
                      <button
                        onClick={handleDownloadAllSlidesZip}
                        disabled={isExporting}
                        className="bg-teal-700 hover:bg-teal-600 text-white font-black text-xs uppercase tracking-wider p-3 rounded-2xl flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50 transition"
                      >
                        <Archive className="w-4 h-4 text-teal-200" />
                        <span>{isExporting ? 'Compactando...' : 'Gerar ZIP de Todas (.ZIP)'}</span>
                      </button>

                      {/* Baixar PowerPoint PPTX */}
                      <button
                        onClick={handleDownloadPPTX}
                        disabled={isExporting}
                        className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider p-3 rounded-2xl flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50 transition border border-amber-500"
                      >
                        <Presentation className="w-4 h-4 text-slate-950" />
                        <span>{isExporting ? 'Gerando...' : 'Apresentação em (.PPTX)'}</span>
                      </button>

                      {/* Baixar em PDF Vertical */}
                      <button
                        onClick={handleDownloadAllSlidesPDF}
                        disabled={isExporting}
                        className="bg-emerald-900 hover:bg-emerald-950 text-emerald-100 font-black text-xs uppercase tracking-wider p-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition"
                      >
                        <Layers className="w-4 h-4 text-emerald-300" />
                        <span>{isExporting ? 'Gerando...' : 'Álbum Completo (.PDF)'}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-emerald-800 leading-snug pt-1">
                    ✨ <strong>Sem numeração nas artes:</strong> Você pode compartilhar cada arte isoladamente no WhatsApp, redes sociais ou materiais impressos sem que apareçam números sequenciais na imagem.
                  </p>
                </div>

                {/* Lista de Slides Ativos */}
                <div className="border border-emerald-200 rounded-3xl p-4 space-y-2.5 bg-white shadow-2xs">
                  <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                    <span className="text-xs font-black text-slate-900 block uppercase tracking-wide">
                      Materiais Carregados ({slides.length}):
                    </span>
                    <button
                      onClick={() => setActiveSubTab('gerador')}
                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Novo Material</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 text-xs max-h-52 overflow-y-auto pr-1">
                    {slides.map((slide, sIdx) => (
                      <div
                        key={slide.id || sIdx}
                        className={`p-2.5 rounded-2xl flex items-center justify-between cursor-pointer transition ${
                          safeSlideIndex === sIdx
                            ? 'bg-emerald-100 text-emerald-950 font-bold border border-emerald-300 shadow-2xs'
                            : 'hover:bg-emerald-50 text-slate-700'
                        }`}
                        onClick={() => setCurrentSlideIndex(sIdx)}
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0"></span>
                          <div className="truncate">
                            <span className="text-[10px] font-black uppercase text-emerald-800 font-mono block truncate">
                              {slide.badge}
                            </span>
                            <span className="truncate block font-semibold text-xs">{slide.title}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {slides.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteCurrentSlide(sIdx);
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                              title="Remover material da lista"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <ChevronRight className="w-4 h-4 text-emerald-700" />
                        </div>
                      </div>
                    ))}
                  </div>

                  {slides.length !== INITIAL_CAROUSEL_SLIDES.length && (
                    <button
                      onClick={handleResetToDefaultSlides}
                      className="w-full text-center text-[11px] font-bold text-slate-500 hover:text-slate-800 py-1 cursor-pointer"
                    >
                      Restaurar lista padrão de 8 materiais
                    </button>
                  )}
                </div>

                {/* Practical Social Media Tips */}
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs text-emerald-900 space-y-1.5">
                  <strong className="flex items-center gap-1.5 text-emerald-950 font-black">
                    <Sparkles className="w-4 h-4 text-emerald-700" />
                    Dica de Divulgação:
                  </strong>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    Artes verticais 9:16 sem numeração têm alto engajamento porque podem ser compartilhadas individualmente ou em formato de dicas rápidas para educadores.
                  </p>
                </div>

              </div>

            </div>
          )}

          {/* 2. GERADOR AUTOMÁTICO DE MATERIAIS PARA PERFIL ADM */}
          {activeSubTab === 'gerador' && (
            <div className="space-y-6">
              
              {/* Header do Gerador Automático */}
              <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 p-6 rounded-3xl text-white shadow-md space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center border border-white/30 backdrop-blur-xs">
                    <Wand2 className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-200 block font-mono">
                      Ferramenta Exclusiva do Administrador
                    </span>
                    <h3 className="font-display text-lg sm:text-xl font-black">
                      Criador Automático de Novos Materiais de Divulgação
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-emerald-100 leading-relaxed max-w-2xl">
                  Gere instantaneamente novas artes completas em formato 9:16 com gancho, estrutura pedagógica, destaques e legenda correspondente, <strong>100% sem numeração</strong> para postagens flexíveis.
                </p>
              </div>

              {/* Seleção de Modelos / Temas */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  <span>Escolha o Objetivo Pedagógico do Novo Material:</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {GENERATOR_TEMPLATES.map((tpl) => (
                    <div
                      key={tpl.key}
                      onClick={() => setSelectedTemplateKey(tpl.key)}
                      className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between space-y-3 ${
                        selectedTemplateKey === tpl.key
                          ? 'bg-emerald-50/90 border-emerald-600 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-black uppercase text-emerald-800 font-mono block">
                          {tpl.badge}
                        </span>
                        <h5 className="font-black text-sm text-slate-900 leading-snug">
                          {tpl.name}
                        </h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          {tpl.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-emerald-700">Sem Numeração</span>
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          selectedTemplateKey === tpl.key ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'
                        }`}>
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Personalização de Tópico (Opcional) */}
              <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-2xs space-y-4">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-800 mb-1">
                    Tema Específico ou Palavra-Chave (Opcional):
                  </label>
                  <input
                    type="text"
                    value={customTopicPrompt}
                    onChange={(e) => setCustomTopicPrompt(e.target.value)}
                    placeholder="Ex: Alfabetização no 2º ano, Consciência Silábica, Letra Cursiva, Recomposição 4º Ano..."
                    className="w-full bg-slate-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-slate-900 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Se preenchido, o título do material será adaptado automaticamente com base no tema digitado.
                  </p>
                </div>

                {/* Botão de Criação Automática */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-600 font-bold">
                    O material será gerado e inserido diretamente no carrossel pronto para download em PNG HD, PDF e PPTX.
                  </span>

                  <button
                    onClick={() => handleGenerateNewMaterial(selectedTemplateKey)}
                    className="w-full sm:w-auto px-6 py-3.5 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-md border border-emerald-800 flex items-center justify-center gap-2 cursor-pointer transition active:scale-98"
                  >
                    <Wand2 className="w-4 h-4 text-amber-300" />
                    <span>Gerar Material Agora</span>
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* 3. LEGENDAS VIEW */}
          {activeSubTab === 'legendas' && (
            <div className="space-y-4">
              
              {/* Instagram / Facebook Caption */}
              <div className="bg-white border border-emerald-200 rounded-3xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">📸</span>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">Legenda para Instagram e Redes Sociais</h4>
                      <p className="text-[11px] text-slate-500">Texto persuasivo alinhado com o material em exibição</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopyText(instagramCaption, 'insta')}
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition"
                  >
                    {copiedKey === 'insta' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Legenda</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-emerald-50/50 p-4 rounded-2xl text-xs font-mono text-slate-800 whitespace-pre-line border border-emerald-100 max-h-60 overflow-y-auto leading-relaxed">
                  {instagramCaption}
                </div>
              </div>

              {/* WhatsApp / Telegram Message */}
              <div className="bg-white border border-emerald-200 rounded-3xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">💬</span>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">Mensagem Direta para Grupos de Professores (WhatsApp)</h4>
                      <p className="text-[11px] text-slate-500">Ideal para compartilhar com coordenações e colegas de escola</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopyText(whatsappMessage, 'whats')}
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition"
                  >
                    {copiedKey === 'whats' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Mensagem</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-emerald-50/50 p-4 rounded-2xl text-xs font-mono text-slate-800 whitespace-pre-line border border-emerald-100 max-h-48 overflow-y-auto leading-relaxed">
                  {whatsappMessage}
                </div>
              </div>

            </div>
          )}

          {/* 4. PROPOSTA / SÍNTESE PEDAGÓGICA */}
          {activeSubTab === 'proposta' && (
            <div className="space-y-4">
              
              <div className="bg-white border border-emerald-200 rounded-3xl p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 font-mono block">
                      Apresentação &amp; Síntese Pedagógica
                    </span>
                    <h3 className="font-bold text-base text-slate-900">
                      Guia Completo de Apoio ao Professor
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyText(proposalPitch, 'pitch')}
                      className="bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition"
                    >
                      {copiedKey === 'pitch' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Texto Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar Apresentação</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => window.print()}
                      className="bg-emerald-100 hover:bg-emerald-200 text-emerald-950 font-black text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 border border-emerald-300 cursor-pointer transition"
                    >
                      <Printer className="w-3.5 h-3.5 text-emerald-800" />
                      <span>Imprimir Folha</span>
                    </button>
                  </div>
                </div>

                {/* Printable Document Sheet Preview */}
                <div className="bg-white p-6 border-2 border-emerald-800 rounded-2xl space-y-4 text-xs text-slate-800 font-sans shadow-sm leading-relaxed">
                  
                  {/* Header of Proposal */}
                  <div className="flex items-start justify-between border-b-2 border-emerald-800 pb-3">
                    <div>
                      <h1 className="text-base font-black uppercase text-emerald-950">
                        Apresentação Pedagógica &amp; Recomposição de Escrita
                      </h1>
                      <p className="text-xs font-bold text-emerald-800">
                        Plataforma Escreva+ • Ensino Fundamental (1º ao 5º ano)
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase px-2 py-0.5 rounded-md font-mono">
                        BNCC + Psicogênese
                      </span>
                    </div>
                  </div>

                  {/* 1. Objeto */}
                  <div>
                    <h4 className="font-black text-xs uppercase text-emerald-900 font-mono">
                      Objetivo Pedagógico
                    </h4>
                    <p className="mt-1 text-slate-700">
                      Apoiar educadores e professoras no diagnóstico ágil das hipóteses de escrita (Psicogênese), acompanhamento contínuo da evolução (Ponto A / Ponto B) e geração ilimitada de folhas pautadas A4 com habilidades BNCC, eliminando o estresse e a sobrecarga de planejamento.
                    </p>
                  </div>

                  {/* 2. Resumo de Benefícios */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                      <strong className="text-emerald-950 font-bold block">100% Offline-First</strong>
                      <p className="text-[11px] text-emerald-800">Garante funcionamento contínuo mesmo em salas de aula sem internet.</p>
                    </div>
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                      <strong className="text-emerald-950 font-bold block">Alinhamento BNCC</strong>
                      <p className="text-[11px] text-emerald-800">Códigos e competências de Língua Portuguesa mapeados em cada folha.</p>
                    </div>
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                      <strong className="text-emerald-950 font-bold block">Planos Flexíveis</strong>
                      <p className="text-[11px] text-emerald-800">R$ 29,90/mês, R$ 150/semestre ou R$ 250 anual (apenas R$ 20,83/mês).</p>
                    </div>
                  </div>

                  {/* Contact Footer */}
                  <div className="border-t border-emerald-200 pt-3 flex flex-wrap items-center justify-between text-[11px] text-slate-600">
                    <div>
                      <strong>Contato Pedagógico:</strong> {customizer.contactName} • {customizer.contactWhatsapp}
                    </div>
                    <div>
                      <strong>Acesso Direto:</strong> {customizer.websiteOrHandle || 'escreva-mais.app'}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* 5. PERSONALIZAR VIEW */}
          {activeSubTab === 'personalizar' && (
            <div className="bg-white border border-emerald-200 rounded-3xl p-5 shadow-xs space-y-4">
              <div>
                <h4 className="font-bold text-sm text-slate-900">Personalize o Kit com as Informações da sua Escola</h4>
                <p className="text-xs text-slate-500">Os dados digitados aqui são inseridos automaticamente nos materiais, legendas e propostas comerciais.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Nome da Escola / Rede de Ensino
                  </label>
                  <input
                    type="text"
                    value={customizer.schoolName}
                    onChange={(e) => setCustomizer({ ...customizer, schoolName: e.target.value })}
                    placeholder="Ex: Escola Municipal Monteiro Lobato"
                    className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-slate-900 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Seu Nome / Cargo
                  </label>
                  <input
                    type="text"
                    value={customizer.contactName}
                    onChange={(e) => setCustomizer({ ...customizer, contactName: e.target.value })}
                    placeholder="Ex: Profa. Maria Silva"
                    className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-slate-900 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    WhatsApp para Contato
                  </label>
                  <input
                    type="text"
                    value={customizer.contactWhatsapp}
                    onChange={(e) => setCustomizer({ ...customizer, contactWhatsapp: e.target.value })}
                    placeholder="Ex: (11) 98765-4321"
                    className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-slate-900 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Site / Link da Bio / Instagram
                  </label>
                  <input
                    type="text"
                    value={customizer.websiteOrHandle}
                    onChange={(e) => setCustomizer({ ...customizer, websiteOrHandle: e.target.value })}
                    placeholder="Ex: @escrevaplus ou escreva-mais.app"
                    className="w-full bg-slate-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-slate-900 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end">
                <button
                  onClick={() => setActiveSubTab('carrossel')}
                  className="bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs px-5 py-3 rounded-2xl flex items-center gap-2 shadow-xs cursor-pointer transition"
                >
                  <span>Ver Materiais com seus dados</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

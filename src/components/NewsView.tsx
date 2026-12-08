import React, { useState } from 'react';
import {
  Newspaper,
  BookOpen,
  Sparkles,
  Calendar,
  Clock,
  Search,
  Tag,
  ChevronRight,
  Printer,
  Share2,
  Check,
  Bookmark,
  ExternalLink,
  Award,
  Filter,
  Layers,
  GraduationCap
} from 'lucide-react';
import { printElement } from '../utils/exportUtils';

export interface NewsArticle {
  id: string;
  title: string;
  category: 'alfabetizacao' | 'bncc' | 'atualizacoes' | 'praticas';
  categoryLabel: string;
  categoryColor: string;
  date: string;
  readTime: string;
  author: string;
  role: string;
  summary: string;
  content: string[];
  bnccCodes?: string[];
  practicalTips?: string[];
  isFeatured?: boolean;
}

const NEWS_DATA: NewsArticle[] = [
  {
    id: 'news-1',
    title: 'Psicogênese da Língua Escrita: Como intervir com precisão em cada hipótese de escrita',
    category: 'alfabetizacao',
    categoryLabel: 'Alfabetização & Psicogênese',
    categoryColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    date: '04 de Novembro de 2026',
    readTime: '4 min de leitura',
    author: 'Equipe Pedagógica Escreva+',
    role: 'Especialistas em Psicogênese e Avaliação Formativa',
    summary: 'A passagem do nível pré-silábico ao alfabético exige propostas didáticas específicas que desafiem a contradição cognitiva da criança, respeitando seu ritmo natural de aquisição da escrita.',
    content: [
      'As pesquisas revolucionárias de Emília Ferreiro e Ana Teberosky comprovaram que a criança não aprende a escrever por simples memorização mecânica ou cópia repetitiva de letras, mas através da construção ativa de hipóteses sobre o funcionamento do sistema alfabético.',
      'No nível Pré-Silábico, o aluno ainda não relaciona os sinais gráficos com os sons da fala. A intervenção mais eficaz consiste em explorar o próprio nome, rimas, parlendas e a estabilidade das letras.',
      'Ao atingir o nível Silábico, a criança percebe que a fala é segmentável, atribuindo uma letra a cada sílaba emitida. O salto para o Silábico com valor sonoro e posteriormente Silábico-Alfabético exige o confronto com palavras que desafiam sua hipótese (como sílabas com mais de uma letra).',
      'No nível Alfabético, a criança compreende o princípio alfabético (cada fonema corresponde a um grafema), iniciando a etapa de consolidação ortográfica, acentuação e segmentação de palavras.'
    ],
    bnccCodes: ['EF01LP01', 'EF01LP02', 'EF02LP04'],
    practicalTips: [
      'Realize sondagens periódicas sem interferência corretiva para registrar a hipótese real do aluno.',
      'Agrupe crianças em hipóteses próximas (ex: silábico sem valor com silábico com valor) para favorecer trocas produtivas.',
      'Utilize os jogos de Roleta e Bingo Silábico do Escreva+ para exercitar a segmentação auditiva.'
    ],
    isFeatured: true
  },
  {
    id: 'news-2',
    title: 'Atualizações do Escreva+: Jogos Coletivos, Roleta Silábica com Linhas Livres e Impressão A4 Uniforme',
    category: 'atualizacoes',
    categoryLabel: 'Novidades do Escreva+',
    categoryColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    date: '03 de Novembro de 2026',
    readTime: '3 min de leitura',
    author: 'Coordenação de Desenvolvimento',
    role: 'Plataforma Escreva+',
    summary: 'Novo layout de impressão com delimitação precisa de células para jogos como Stop, roleta silábica com linhas abertas para múltiplas palavras e criação da Área para Empresas e Escolas com teste de 7 dias.',
    content: [
      'A versão mais recente do Escreva+ traz melhorias estruturais fundamentais baseadas no retorno de centenas de professores que utilizam o aplicativo no cotidiano das salas de aula.',
      'Na Roleta Silábica, as folhas de registro agora possuem linhas pautadas livres, permitindo que a turma escreva tantas palavras quantas forem criadas na rodada, sem limitação de campos fixos.',
      'No jogo de Stop Alfabetizador e Bingo, as tabelas de impressão foram aprimoradas com bordas sólidas nítidas (1.5px), garantindo que todas as linhas de delimitação de células apareçam com máxima clareza em qualquer impressora.',
      'Foi também disponibilizada a aba Empresas, permitindo que gestores escolares iniciem um período de teste de 7 dias corridos com formalização do Termo de Qualificação institucional.'
    ],
    bnccCodes: ['EF15LP01', 'EF12LP01'],
    practicalTips: [
      'Gere atividades temáticas escolhendo o tema proposto pelo professor (como Animais ou Meio Ambiente).',
      'Salve suas fichas e folhas de registro diretamente em PDF com margens econômicas A4.'
    ],
    isFeatured: false
  },
  {
    id: 'news-3',
    title: 'BNCC e as Metas de Alfabetização: O que priorizar nos 1º e 2º anos do Ensino Fundamental',
    category: 'bncc',
    categoryLabel: 'BNCC & Legislação',
    categoryColor: 'bg-blue-100 text-blue-850 border-blue-300',
    date: '01 de Novembro de 2026',
    readTime: '5 min de leitura',
    author: 'Profª Dra. Maria Helena Silveira',
    role: 'Consultora Curricular e Formadora de Educadores',
    summary: 'A Base Nacional Comum Curricular determina que o foco central da ação pedagógica nos dois primeiros anos é a alfabetização plena e o desenvolvimento do letramento.',
    content: [
      'A BNCC estabelece que a alfabetização é o compromisso inegociável da etapa inicial do Ensino Fundamental. O documento ressalta a integração indispensável entre a alfabetização (apropriação do código alfabético e ortográfico) e o letramento (uso social da leitura e da escrita em diferentes gêneros textuais).',
      'Entre as habilidades prioritárias estão o reconhecimento do princípio acrofônico das letras, a consciência fonológica (rimas, aliterações e segmentação silábica), e a percepção de que a direção da escrita em língua portuguesa ocorre da esquerda para a direita e de cima para baixo.',
      'O Escreva+ apoia esse processo ao vincular cada atividade gerada diretamente ao código da habilidade BNCC correspondente, permitindo comprovação pedagógica documental nos planos de aula.'
    ],
    bnccCodes: ['EF01LP05', 'EF01LP07', 'EF02LP01', 'EF02LP08'],
    practicalTips: [
      'Conecte textos autênticos (bilhetes, listas, receitas, cantigas) às sondagens da turma.',
      'Documente a evolução de cada estudante com relatórios periódicos para a equipe pedagógica.'
    ],
    isFeatured: false
  },
  {
    id: 'news-4',
    title: 'Jogos Coletivos como Instrumento Diagnóstico: Transformando Brincadeiras em Avaliação',
    category: 'praticas',
    categoryLabel: 'Práticas de Sala de Aula',
    categoryColor: 'bg-amber-100 text-amber-900 border-amber-300',
    date: '28 de Outubro de 2026',
    readTime: '4 min de leitura',
    author: 'Prof. Carlos Eduardo Mendes',
    role: 'Alfabetizador e Criador de Materiais Lúdicos',
    summary: 'Como dinâmicas coletivas como o Detetive Ortográfico e a Caça ao Erro estimulam a reflexão metalinguística sem o estresse de testes formais tradicionais.',
    content: [
      'Quando o aluno participa de uma atividade lúdica, como o jogo do Detetive Ortográfico, o foco deixa de ser "acertar a prova" e passa a ser "investigar o enigma da palavra".',
      'Essa mudança de perspectiva reduz a ansiedade de crianças em fase inicial de alfabetização e encoraja a autoavaliação.',
      'Ao identificar uma pista ou confrontar a escrita de um colega durante a rodada da roleta silábica, a criança exercita a metacognição: ela precisa justificar porque determinada letra foi escolhida para representar aquele som.',
      'O professor ganha uma oportunidade de observação formativa contínua em tempo real, capturando com precisão as dúvidas mais frequentes de cada grupo.'
    ],
    bnccCodes: ['EF15LP03', 'EF02LP03'],
    practicalTips: [
      'Use o tema trabalhado no bimestre para contextualizar as palavras do Detetive Ortográfico.',
      'Estimule que os próprios alunos ditem hipóteses em voz alta antes de escrever na folha.'
    ],
    isFeatured: false
  },
  {
    id: 'news-5',
    title: 'A Importância da Consciência Fonológica Prévia na Prevenção de Dificuldades de Leitura',
    category: 'alfabetizacao',
    categoryLabel: 'Alfabetização & Psicogênese',
    categoryColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    date: '20 de Outubro de 2026',
    readTime: '3 min de leitura',
    author: 'Equipe Pedagógica Escreva+',
    role: 'Pesquisa Aplicada',
    summary: 'A habilidade de isolar sons e identificar rimas é o maior preditor de sucesso no processo de alfabetização nos anos subsequentes.',
    content: [
      'Estudos longitudinais demonstram que crianças com sólida consciência fonológica no início da Educação Infantil e 1º ano avançam com muito mais rapidez pelas fases da psicogênese.',
      'A consciência fonológica abrange desde a percepção global de rimas e aliterações até a consciência silábica e fonêmica.',
      'No Escreva+, as trilhas de intervenção para o nível pré-silábico foram especialmente desenhadas para reforçar esse pilar antes de exigir regras ortográficas complexas.'
    ],
    bnccCodes: ['EF01LP08', 'EF01LP09'],
    practicalTips: [
      'Brinque com parlendas conhecidas trocando as palavras que rimam.',
      'Utilize bater palmas para cada sílaba pronunciada nas palavras familiares.'
    ],
    isFeatured: false
  }
];

export const NewsView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const filteredArticles = NEWS_DATA.filter((art) => {
    const matchesCategory = selectedCategory === 'all' || art.category === selectedCategory;
    const matchesSearch =
      art.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.content.some((p) => p.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const featuredArticle = NEWS_DATA.find((a) => a.isFeatured) || NEWS_DATA[0];

  const handlePrintArticle = () => {
    printElement('printable-article-container');
  };

  const handleShareArticle = (art: NewsArticle) => {
    const shareText = `*${art.title}*\n${art.summary}\n\nCanal de Notícias Pedagógicas - Plataforma Escreva+`;
    navigator.clipboard.writeText(shareText);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      
      {/* CABEÇALHO DA ABA DE NOTÍCIAS (VERDE SUAVE) */}
      <div className="bg-gradient-to-r from-emerald-100/90 via-emerald-50 to-emerald-100/70 rounded-3xl text-slate-900 p-6 sm:p-8 shadow-xs border border-emerald-300/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-200/90 rounded-full text-xs font-black text-emerald-950 border border-emerald-300">
            <Newspaper className="w-3.5 h-3.5 text-emerald-800" />
            <span>Canal Pedagógico &amp; Notícias</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-black tracking-tight text-emerald-950">
            Notícias, BNCC e Práticas de Alfabetização
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 max-w-xl font-medium leading-relaxed">
            Atualizações curriculares, fundamentos da psicogênese da língua escrita e orientações práticas para enriquecer o trabalho dos professores.
          </p>
        </div>

        <div className="bg-white/90 p-3.5 rounded-2xl border border-emerald-200 text-center w-full md:w-44 shadow-2xs shrink-0">
          <span className="text-[11px] font-extrabold uppercase text-emerald-800">Publicações Ativas</span>
          <div className="text-2xl font-black text-emerald-700 font-mono mt-0.5">{NEWS_DATA.length}</div>
          <span className="text-[11px] text-slate-600 font-medium">Artigos Curados</span>
        </div>
      </div>

      {/* BARRA DE FILTRO E PESQUISA */}
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-xs">
        
        {/* BOTÕES DE CATEGORIA */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-emerald-100/70 border border-emerald-200'
            }`}
          >
            Todas ({NEWS_DATA.length})
          </button>
          <button
            onClick={() => setSelectedCategory('alfabetizacao')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer shrink-0 ${
              selectedCategory === 'alfabetizacao'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-emerald-100/70 border border-emerald-200'
            }`}
          >
            Psicogênese
          </button>
          <button
            onClick={() => setSelectedCategory('bncc')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer shrink-0 ${
              selectedCategory === 'bncc'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-emerald-100/70 border border-emerald-200'
            }`}
          >
            BNCC
          </button>
          <button
            onClick={() => setSelectedCategory('atualizacoes')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer shrink-0 ${
              selectedCategory === 'atualizacoes'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-emerald-100/70 border border-emerald-200'
            }`}
          >
            Novidades Escreva+
          </button>
          <button
            onClick={() => setSelectedCategory('praticas')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer shrink-0 ${
              selectedCategory === 'praticas'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-emerald-100/70 border border-emerald-200'
            }`}
          >
            Dicas de Sala
          </button>
        </div>

        {/* CAMPO DE BUSCA */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar artigo ou tema..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-emerald-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
          />
        </div>
      </div>

      {/* ARTIGO DE DESTAQUE (QUANDO ESTÁ EM "TODAS" E SEM PESQUISA) */}
      {selectedCategory === 'all' && !searchTerm && featuredArticle && (
        <div
          onClick={() => setActiveArticle(featuredArticle)}
          className="bg-white rounded-2xl border-2 border-emerald-300 p-6 sm:p-8 shadow-md hover:border-emerald-500 transition cursor-pointer group"
        >
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full shadow-xs">
              ★ Artigo em Destaque
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${featuredArticle.categoryColor}`}>
              {featuredArticle.categoryLabel}
            </span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {featuredArticle.date}
            </span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {featuredArticle.readTime}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-emerald-800 transition">
            {featuredArticle.title}
          </h3>

          <p className="text-sm text-slate-700 mt-2 font-medium leading-relaxed">
            {featuredArticle.summary}
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-xs">
                E+
              </div>
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">{featuredArticle.author}</span>
                <span className="text-[10px] text-slate-500">{featuredArticle.role}</span>
              </div>
            </div>

            <button className="text-xs font-bold text-emerald-800 flex items-center gap-1 group-hover:translate-x-1 transition">
              <span>Ler Completo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* LISTA DE ARTIGOS EM GRADE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredArticles.map((art) => (
          <div
            key={art.id}
            onClick={() => setActiveArticle(art)}
            className="bg-white rounded-2xl border border-emerald-200 hover:border-emerald-400 p-5 shadow-xs hover:shadow-md transition cursor-pointer flex flex-col justify-between group space-y-4"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${art.categoryColor}`}>
                  {art.categoryLabel}
                </span>
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {art.readTime}
                </span>
              </div>

              <h4 className="text-base font-black text-slate-900 group-hover:text-emerald-800 transition line-clamp-2">
                {art.title}
              </h4>

              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                {art.summary}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
              <span className="text-slate-500 text-[11px]">{art.date}</span>
              <span className="font-bold text-emerald-700 flex items-center gap-1 group-hover:text-emerald-900">
                <span>Ver artigo</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
          <h4 className="text-sm font-bold text-slate-800">Nenhum artigo encontrado</h4>
          <p className="text-xs text-slate-500">Tente ajustar os termos de pesquisa ou selecionar outra categoria.</p>
        </div>
      )}

      {/* ==========================================
          MODAL DE LEITURA DO ARTIGO COMPLETO
      ========================================== */}
      {activeArticle && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-6 max-h-[90vh] overflow-y-auto">
            
            {/* CABEÇALHO DO MODAL */}
            <div className="flex items-start justify-between border-b pb-4 gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${activeArticle.categoryColor}`}>
                    {activeArticle.categoryLabel}
                  </span>
                  <span className="text-xs text-slate-500">{activeArticle.date}</span>
                  <span className="text-xs text-slate-500">• {activeArticle.readTime}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                  {activeArticle.title}
                </h3>
              </div>

              <button
                onClick={() => setActiveArticle(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-black cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* CONTEÚDO IMPRESSO / FORMATADO DO ARTIGO */}
            <div id="printable-article-container" className="space-y-5 text-slate-800 text-xs sm:text-sm leading-relaxed">
              <div className="bg-emerald-50/80 p-4 rounded-xl border border-emerald-200">
                <span className="text-[11px] font-black uppercase text-emerald-800 block mb-1">
                  Resumo Pedagógico
                </span>
                <p className="font-medium text-slate-800">
                  {activeArticle.summary}
                </p>
              </div>

              {/* PARÁGRAFOS DO ARTIGO */}
              <div className="space-y-3.5">
                {activeArticle.content.map((paragraph, idx) => (
                  <p key={idx} className="text-slate-700">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* HABILIDADES BNCC RELACIONADAS */}
              {activeArticle.bnccCodes && activeArticle.bnccCodes.length > 0 && (
                <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-200 space-y-2">
                  <span className="text-[11px] font-black uppercase text-blue-900 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-blue-700" />
                    Habilidades BNCC Trabalhadas neste Tópico
                  </span>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeArticle.bnccCodes.map((code) => (
                      <span
                        key={code}
                        className="px-2.5 py-1 bg-white text-blue-900 border border-blue-300 font-mono font-bold text-xs rounded-lg shadow-xs"
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* DICAS PRÁTICAS PARA SALA DE AULA */}
              {activeArticle.practicalTips && activeArticle.practicalTips.length > 0 && (
                <div className="bg-amber-50/80 p-4 rounded-xl border border-amber-200 space-y-2">
                  <span className="text-[11px] font-black uppercase text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-700" />
                    Orientações Práticas para Aplicação em Sala
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-800 list-disc pl-5">
                    {activeArticle.practicalTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* AUTORIA E FONTE */}
              <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-xs text-slate-500">
                <div>
                  <strong>Autor:</strong> {activeArticle.author} ({activeArticle.role})
                </div>
                <div>Fonte: Coordenação Pedagógica Escreva+</div>
              </div>
            </div>

            {/* BOTÕES DE AÇÃO DO MODAL */}
            <div className="border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintArticle}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-700" />
                  <span>Imprimir Artigo</span>
                </button>

                <button
                  onClick={() => handleShareArticle(activeArticle)}
                  className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Share2 className="w-3.5 h-3.5 text-emerald-700" />}
                  <span>{copiedLink ? 'Copiado!' : 'Compartilhar'}</span>
                </button>
              </div>

              <button
                onClick={() => setActiveArticle(null)}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs"
              >
                Concluir Leitura
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

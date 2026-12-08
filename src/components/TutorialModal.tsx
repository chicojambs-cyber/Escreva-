import React, { useState } from 'react';
import { 
  X, 
  HelpCircle, 
  CheckCircle2, 
  ArrowRight, 
  Printer, 
  RefreshCw, 
  BookOpen, 
  Users, 
  Zap, 
  RotateCcw,
  PenTool,
  Type,
  FileBarChart
} from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartDemo?: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  onClose,
  onStartDemo,
}) => {
  const [activeStep, setActiveStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      stepNumber: '01',
      title: 'Diagnóstico & Mapeamento BNCC',
      icon: Users,
      badge: 'Ponto A ➔ Ponto B',
      color: 'bg-indigo-600/20 text-indigo-700 border-indigo-300',
      description: 'Cadastre o aluno e identifique o nível atual de escrita em 7 eixos pedagógicos (Letramento, Sintaxe, Coesão, Estrutura, Pontuação, Vocabulário e Gênero).',
      details: [
        'Escolha o Modo Rápido (inserção direta de níveis) ou o Diagnóstico Raio-X com perguntas pedagógicas guiadas.',
        'O sistema calcula a distância exata entre o Ponto A (Nível Atual) e o Ponto B (Meta do Ano Escolar).',
        'A Trilha Adaptativa de Atividades é gerada automaticamente focando nas fragilidades encontradas.'
      ]
    },
    {
      stepNumber: '02',
      title: 'Impressão de Fichas A4 & Ajuste de Fonte',
      icon: Printer,
      badge: 'Papel, Caneta & Tipografia',
      color: 'bg-blue-600/20 text-blue-700 border-blue-300',
      description: 'Gere a folha padronizada A4 em página única, com seletor de tipografia (CAIXA ALTA ou Minúscula) e gabarito pedagógico.',
      details: [
        'Alterne a fonte das atividades entre CAIXA ALTA (caixa alta) e minúscula diretamente na janela de impressão.',
        'Cada ficha inclui instruções claras para a professora, o estímulo do aluno e o espaço pautado.',
        'No rodapé da folha fica o Questionário de Avaliação e Checklist com 3 a 4 perguntas objetivas.'
      ]
    },
    {
      stepNumber: '03',
      title: 'Troca Instantânea de Atividades na Modal',
      icon: RotateCcw,
      badge: 'Nova Funcionalidade!',
      color: 'bg-amber-600/20 text-amber-800 border-amber-300',
      description: 'Troque a proposta pedagógica com 1 clique diretamente dentro da modal de impressão, sem precisar fechar a tela.',
      details: [
        'Clique no botão "Trocar Atividade" na barra superior da modal de impressão (Fichas Gerais e Alfabetização).',
        'O sistema sorteia instantaneamente uma nova proposta pedagógica equivalente no mesmo eixo ou habilidade da BNCC.',
        'A ficha de impressão atualiza imediatamente no papel sem perder o vínculo com o aluno.'
      ]
    },
    {
      stepNumber: '04',
      title: 'Avaliação, Checklist & Reforço Automático',
      icon: CheckCircle2,
      badge: 'Ciclo de Aprendizagem',
      color: 'bg-emerald-600/20 text-emerald-700 border-emerald-300',
      description: 'Após a entrega da folha pelo aluno, responda ao checklist pedagógico de verificação (Sim, Não, Parcial).',
      details: [
        'Aprovação: O aluno avança na trilha e o Ponto A evolui em direção à meta do Ponto B.',
        'Reprovação: O sistema bloqueia o avanço e gera automaticamente uma nova atividade variante de reforço no mesmo nível.',
        'Garante que nenhuma dificuldade pedagógica seja ignorada antes do aluno evoluir de etapa.'
      ]
    },
    {
      stepNumber: '05',
      title: 'Gerador de Temas & Produção de Texto (Redação)',
      icon: PenTool,
      badge: 'BNCC & Acompanhamento',
      color: 'bg-purple-600/20 text-purple-700 border-purple-300',
      description: 'Crie propostas completas de produção de texto adaptadas por ano escolar, gênero textual e habilidades da BNCC.',
      details: [
        'Selecione o ano escolar, a turma, o gênero (narrativo, carta, notícia, etc.) e as habilidades da BNCC.',
        'O sistema gera a folha A4 completa com texto motivador, perguntas disparadoras, guia do autor e folha pautada.',
        'Use o botão "Registrar no Acompanhamento" para selecionar o aluno e vincular a redação diretamente ao seu histórico.'
      ]
    },
    {
      stepNumber: '06',
      title: 'Banco com 50+ Modelos & Relatório para Pais',
      icon: FileBarChart,
      badge: 'Gestão & Relatórios 1-Clique',
      color: 'bg-teal-600/20 text-teal-700 border-teal-300',
      description: 'Acesse o acervo com mais de 50 atividades por eixo e emita relatórios pedagógicos completos em PDF.',
      details: [
        'Navegue pela biblioteca com filtros por eixo da BNCC, ano escolar e nível de complexidade.',
        'Emita o Relatório para Pais & Direção em 1 clique, com gráficos de evolução do Ponto A ao Ponto B.',
        'Acompanhe o progresso geral da turma e imprima fichas avulsas a qualquer momento.'
      ]
    }
  ];

  const currentStep = steps[activeStep];
  const IconComponent = currentStep.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto no-print">
      <div className="bg-white border-2 border-slate-300 w-full max-w-3xl text-slate-900 shadow-2xl overflow-hidden flex flex-col my-6 max-h-[92vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 text-white font-black flex items-center justify-center">
              <HelpCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black uppercase tracking-tight italic text-slate-900">
                  Guia do Professor &amp; Tutorial Escreva+
                </h2>
                <span className="bg-amber-300 text-slate-950 text-[10px] font-mono px-2 py-0.5 border border-amber-400 font-extrabold uppercase">
                  Atualizado
                </span>
              </div>
              <p className="text-xs text-slate-600 font-mono">
                Aprenda a diagnosticar, imprimir fichas, trocar propostas, aplicar reforços e emitir relatórios
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto font-mono text-xs">
          {steps.map((st, idx) => {
            const isCurrent = activeStep === idx;
            return (
              <button
                key={st.stepNumber}
                onClick={() => setActiveStep(idx)}
                className={`px-3 py-1.5 font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-indigo-600 text-white font-black shadow-xs'
                    : 'bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-300'
                }`}
              >
                <span>{st.stepNumber}.</span>
                <span className="hidden sm:inline">{st.title.split('&')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Step Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 flex items-center justify-center border font-black ${currentStep.color}`}>
                <IconComponent className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600">
                  Passo {currentStep.stepNumber} de {steps.length.toString().padStart(2, '0')}
                </span>
                <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">
                  {currentStep.title}
                </h3>
              </div>
            </div>
            <span className="bg-slate-100 text-slate-800 border border-slate-300 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider self-start sm:self-auto">
              {currentStep.badge}
            </span>
          </div>

          <p className="text-sm font-medium text-slate-800 leading-relaxed bg-slate-50 p-4 border border-slate-200">
            {currentStep.description}
          </p>

          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-900 font-mono flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-600" />
              <span>Como funciona na prática:</span>
            </h4>
            <div className="space-y-2 font-sans text-xs">
              {currentStep.details.map((dt, idx) => (
                <div key={idx} className="flex items-start gap-2.5 bg-white p-3 border border-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-slate-700 leading-normal">{dt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Special Callout Box for Step 2 (Ajuste de Fonte) */}
          {activeStep === 1 && (
            <div className="bg-blue-50 border-2 border-blue-300 p-4 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-blue-900 uppercase">
                <Type className="w-4 h-4 text-blue-700" />
                <span>Tipografia Adaptada para Alfabetização</span>
              </div>
              <p className="text-xs text-blue-800 font-medium">
                Na janela de impressão, use o menu suspenso de fonte para alternar entre <strong>CAIXA ALTA</strong> (ideal para fases pré-silábicas e silábicas) e <strong>minúscula</strong>. Toda a folha A4 e o gabarito se adaptam instantaneamente!
              </p>
            </div>
          )}

          {/* Special Callout Box for Step 3 (Troca Instantânea de Atividades) */}
          {activeStep === 2 && (
            <div className="bg-amber-50 border-2 border-amber-300 p-4 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-900 uppercase">
                <RotateCcw className="w-4 h-4 text-amber-700" />
                <span>Botão "Trocar Atividade" na Janela de Impressão</span>
              </div>
              <p className="text-xs text-amber-900 font-medium">
                Ao visualizar qualquer ficha de atividade em A4, você pode clicar no botão amarelo <strong>"Trocar Atividade"</strong>. O sistema sorteará imediatamente outra proposta equivalente para aquele mesmo aluno sem fechar a janela!
              </p>
            </div>
          )}

          {/* Special Callout Box for Step 4 (Geração Automática) */}
          {activeStep === 3 && (
            <div className="bg-emerald-50 border-2 border-emerald-300 p-4 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-900 uppercase">
                <RefreshCw className="w-4 h-4 text-emerald-700" />
                <span>Regra de Reforço Contínuo em Reprovações</span>
              </div>
              <p className="text-xs text-emerald-800 font-medium">
                Se o aluno não conseguir atingir os critérios mínimos de uma ficha, o sistema <strong>bloqueia o avanço</strong> e gera imediatamente uma nova atividade variante para o mesmo nível, repetindo o ciclo pedagógico até que o aprendizado seja consolidado.
              </p>
            </div>
          )}

          {/* Special Callout Box for Step 5 (Temas de Redação) */}
          {activeStep === 4 && (
            <div className="bg-purple-50 border-2 border-purple-300 p-4 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-purple-900 uppercase">
                <PenTool className="w-4 h-4 text-purple-700" />
                <span>Integração com o Acompanhamento de Evolução</span>
              </div>
              <p className="text-xs text-purple-800 font-medium">
                Ao gerar uma proposta de redação, clique em <strong>"Registrar no Acompanhamento"</strong> para selecionar o aluno correspondente. A atividade é vinculada automaticamente ao histórico individual para controle e avaliação de entregas.
              </p>
            </div>
          )}

          {/* Special Callout Box for Step 6 (Relatórios para Pais) */}
          {activeStep === 5 && (
            <div className="bg-teal-50 border-2 border-teal-300 p-4 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-teal-900 uppercase">
                <BookOpen className="w-4 h-4 text-teal-700" />
                <span>Relatórios Formato A4 Prontos para Apresentação</span>
              </div>
              <p className="text-xs text-teal-800 font-medium">
                O relatório pedagógico consolida a evolução do aluno do Ponto A ao Ponto B em gráficos visuais e detalhamento por eixo, pronto para ser impresso ou salvo em PDF e entregue na reunião de pais.
              </p>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between font-mono">
          <button
            onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
            disabled={activeStep === 0}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all border ${
              activeStep === 0
                ? 'opacity-40 cursor-not-allowed border-slate-200 text-slate-400 bg-white'
                : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50 cursor-pointer'
            }`}
          >
            Anterior
          </button>

          <div className="flex items-center gap-2">
            {activeStep < steps.length - 1 ? (
              <button
                onClick={() => setActiveStep((prev) => Math.min(steps.length - 1, prev + 1))}
                className="bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black px-5 py-2 text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs border border-indigo-400"
              >
                <span>Próximo Passo</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-5 py-2 text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs border border-emerald-500"
              >
                <CheckCircle2 className="w-4 h-4 text-slate-950" />
                <span>Entendi, Entrar na Plataforma</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};


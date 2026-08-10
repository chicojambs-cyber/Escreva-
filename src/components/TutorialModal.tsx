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
  Award, 
  FileText,
  RotateCcw,
  PenTool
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
        'Escolha o Modo Rápido (inserção direta de níveis) ou o Diagnóstico Raio-X com perguntas pedagógicas.',
        'O sistema calcula a distância entre o Ponto A (Nível Atual) e o Ponto B (Meta do Ano Escolar).',
        'A Trilha Adaptativa de Atividades é gerada automaticamente baseada na fragilidade identificada.'
      ]
    },
    {
      stepNumber: '02',
      title: 'Impressão da Ficha de Atividade A4',
      icon: Printer,
      badge: 'Papel & Caneta',
      color: 'bg-blue-600/20 text-blue-700 border-blue-300',
      description: 'Imprima a folha padronizada A4 em página única para aplicação direta em sala de aula.',
      details: [
        'Cada ficha contém instruções claras para a professora, o estímulo visual ou textual do aluno e o espaço pautado.',
        'No rodapé da folha fica o Questionário de Avaliação de Sucesso com o checklist de 3 a 4 perguntas.',
        'Totalmente offline para o aluno resolver presencialmente sem telas.'
      ]
    },
    {
      stepNumber: '03',
      title: 'Avaliação & Checklist da Professora',
      icon: CheckCircle2,
      badge: 'Feedback Pedagógico',
      color: 'bg-emerald-600/20 text-emerald-700 border-emerald-300',
      description: 'Após a entrega da folha pelo aluno, abra a plataforma e responda ao checklist de verificação.',
      details: [
        'Marque "Sim", "Não" ou "Parcial" para os critérios pedagógicos da atividade.',
        'Se o aluno atingir os critérios com aprovação, a próxima etapa da trilha é desbloqueada e o aluno avança de nível.'
      ]
    },
    {
      stepNumber: '04',
      title: 'Reprovação & Geração Automática de Reforço',
      icon: RefreshCw,
      badge: 'Ciclo de Aprendizagem',
      color: 'bg-amber-600/20 text-amber-700 border-amber-300',
      description: 'Quando o aluno for mal avaliado em uma etapa específica, uma nova proposta de reforço é gerada.',
      details: [
        'O sistema detecta que o aluno não superou o bloqueio e insere uma nova atividade direcionada na mesma etapa.',
        'A etapa permanece até que o aluno obtenha aprovação, garantindo que nenhum atraso seja ignorado.',
        'O processo se repete adaptativamente gerando variantes até a consolidação da competência.'
      ]
    },
    {
      stepNumber: '05',
      title: 'Substituição de Proposta & Banco com 50+ Modelos',
      icon: RotateCcw,
      badge: 'Flexibilidade Docente',
      color: 'bg-purple-600/20 text-purple-700 border-purple-300',
      description: 'Troque propostas ou navegue pelo banco completo com mais de 50 modelos de atividades.',
      details: [
        'Use o botão "Substituir por Nova Atividade" em qualquer etapa para alternar a proposta de aula.',
        'Acesse o Banco de Atividades com filtros por eixo, ano escolar e nível de dificuldade.',
        'Atribua qualquer atividade do banco diretamente à trilha do aluno escolhido.'
      ]
    },
    {
      stepNumber: '06',
      title: 'Gerador de Temas & Produção de Texto (Redação)',
      icon: PenTool,
      badge: 'BNCC & Folha A4',
      color: 'bg-emerald-600/20 text-emerald-700 border-emerald-300',
      description: 'Crie propostas completas de produção de texto adaptadas por ano escolar, gênero textual e habilidades da BNCC.',
      details: [
        'Selecione o ano escolar, a turma, o gênero (narrativo, carta, notícia, etc.) e as habilidades da BNCC.',
        'O sistema gera a folha A4 completa com texto motivador, perguntas disparadoras, guia do autor e folha pautada para impressão em PDF/DOC.',
        'Vincule a proposta diretamente ao Acompanhamento de Evolução do Aluno para registrar a produção textual.'
      ]
    }
  ];

  const currentStep = steps[activeStep];
  const IconComponent = currentStep.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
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
                  Guia do Professor &amp; Tutorial da Plataforma
                </h2>
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-mono px-2 py-0.5 border border-indigo-300 font-bold">
                  Escreva+
                </span>
              </div>
              <p className="text-xs text-slate-600 font-mono">
                Aprenda a mapear, diagnosticar, imprimir fichas A4 e gerenciar reforços automáticos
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

          {/* Special Callout Box for Step 4 (Geração Automática) */}
          {activeStep === 3 && (
            <div className="bg-amber-50 border-2 border-amber-300 p-4 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-900 uppercase">
                <RefreshCw className="w-4 h-4 text-amber-700 animate-spin" />
                <span>Regra de Reforço Contínuo em Reprovações</span>
              </div>
              <p className="text-xs text-amber-800 font-medium">
                Se o aluno não conseguir atingir os critérios mínimos de uma ficha, o sistema <strong>bloqueia o avanço</strong> e gera imediatamente uma nova atividade variante para o mesmo nível, repetindo o ciclo pedagógico até que o aprendizado seja consolidado com aprovação.
              </p>
            </div>
          )}

          {/* Special Callout Box for Step 5 (50+ Atividades) */}
          {activeStep === 4 && (
            <div className="bg-indigo-50 border-2 border-indigo-200 p-4 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-indigo-900 uppercase">
                <BookOpen className="w-4 h-4 text-indigo-700" />
                <span>Banco com 50+ Modelos Disponíveis</span>
              </div>
              <p className="text-xs text-indigo-800 font-medium">
                Navegue pela biblioteca dividida nos 7 eixos da BNCC (Letramento, Sintaxe, Coesão, Estrutura, Pontuação, Vocabulário e Gênero) e escolha ou substitua qualquer proposta de atividade com 1 clique.
              </p>
            </div>
          )}

          {/* Special Callout Box for Step 6 (Temas de Redação) */}
          {activeStep === 5 && (
            <div className="bg-emerald-50 border-2 border-emerald-300 p-4 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-900 uppercase">
                <PenTool className="w-4 h-4 text-emerald-700" />
                <span>Integração com o Acompanhamento de Evolução</span>
              </div>
              <p className="text-xs text-emerald-800 font-medium">
                Ao gerar uma proposta de redação, você pode clicar em <strong>"Registrar no Acompanhamento"</strong> para selecionar o aluno correspondente. A atividade será vinculada automaticamente ao histórico individual do aluno para avaliação e controle de entregas.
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
            {onStartDemo && (
              <button
                onClick={() => {
                  onClose();
                  onStartDemo();
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2 text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ver Caso de Uso (Pedro)</span>
              </button>
            )}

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

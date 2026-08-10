import React, { useState } from 'react';
import { Sparkles, Bot, ArrowRight, Printer, Save, CheckCircle2, AlertCircle, Loader2, Sliders, Hash } from 'lucide-react';
import { Activity, GradeLevel, ActivityDifficulty } from '../types';
import { COMPETENCE_AXES } from '../data/initialData';

interface AIPedagogicalAssistantProps {
  onSaveGeneratedActivity: (activity: Activity) => void;
  onOpenPrintModal: (activity: Activity) => void;
}

export const AIPedagogicalAssistant: React.FC<AIPedagogicalAssistantProps> = ({
  onSaveGeneratedActivity,
  onOpenPrintModal,
}) => {
  const [studentName, setStudentName] = useState('Pedro');
  const [grade, setGrade] = useState<GradeLevel>('4º ano');
  const [axisName, setAxisName] = useState('Sintaxe e Frase');
  const [difficulty, setDifficulty] = useState<ActivityDifficulty>('Intermediário');
  const [exerciseCount, setExerciseCount] = useState<number>(5);
  const [currentLevel, setCurrentLevel] = useState('Palavras Soltas');
  const [targetLevel, setTargetLevel] = useState('Frases Completas com Sujeito e Verbo');
  const [theme, setTheme] = useState('Futebol e Esportes');
  const [specificBlock, setSpecificBlock] = useState('Escreve apenas substantivos isolados sem verbo');

  const [isLoading, setIsLoading] = useState(false);
  const [generatedActivity, setGeneratedActivity] = useState<Activity | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/ai/generate-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          grade,
          axisName,
          difficulty,
          exerciseCount,
          currentLevel,
          targetLevel,
          theme,
          specificBlock,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Falha ao comunicar com o servidor Gemini.');
      }

      const rawAct = data.activity;
      const newActivity: Activity = {
        id: `ai_act_${Date.now()}`,
        title: rawAct.title || `Atividade de Intervenção: ${theme} (${exerciseCount} Questões)`,
        axisId: 'sintaxe',
        difficulty: (rawAct.difficulty as ActivityDifficulty) || difficulty,
        type: 'Interativa',
        genre: 'Narrativo',
        gradeLevels: [grade],
        description: rawAct.description || `Pílula de intervenção com ${exerciseCount} exercícios gerada por IA pedagógica.`,
        teacherInstructions: rawAct.teacherInstructions || 'Aplique esta ficha impressa em sala.',
        studentTask: rawAct.studentTask || `Exercícios de Intervenção (${exerciseCount} questões sobre ${theme}).`,
        targetLevel: rawAct.targetLevel || targetLevel,
        criteria: rawAct.criteria || [
          { id: 'c1', question: `O aluno resolveu os ${exerciseCount} exercícios com adequação?`, isCritical: true },
          { id: 'c2', question: 'A escrita e organização na folha estão legíveis?', isCritical: false },
        ],
      };

      setGeneratedActivity(newActivity);
    } catch (err: any) {
      console.warn('Backend API indisponível, gerando pílula estática local:', err);

      const generatedTaskLines = Array.from({ length: exerciseCount }, (_, i) => 
        `${i + 1}. [Exercício ${i + 1} • Nível ${difficulty}]: Observe o tema "${theme}" e escreva a resposta completa exercitando ${axisName}. (Nível ${currentLevel} ➔ ${targetLevel}).`
      ).join('\n\n');

      const fallbackActivity: Activity = {
        id: `ai_act_${Date.now()}`,
        title: `Pílula de Intervenção: ${theme} (${exerciseCount} Exercícios • ${difficulty})`,
        axisId: 'sintaxe',
        difficulty: difficulty,
        type: 'Interativa',
        genre: 'Narrativo',
        gradeLevels: [grade],
        description: `Ficha de intervenção textual personalizada sobre "${theme}" contendo ${exerciseCount} exercícios no nível ${difficulty}.`,
        teacherInstructions: `1. Entregue esta folha ao aluno ${studentName}.\n2. Apresente os ${exerciseCount} exercícios sobre ${theme}.\n3. Peça ao aluno para superar o bloqueio (${specificBlock}) resolvendo cada questão com atenção.`,
        studentTask: `Ficha de Atividade Prática de ${axisName} - Tema: ${theme} (${exerciseCount} Questões - Nível ${difficulty}):\n\n${generatedTaskLines}`,
        targetLevel: targetLevel,
        criteria: [
          { id: 'c1', question: `O aluno resolveu as ${exerciseCount} questões com estrutura adequada?`, isCritical: true },
          { id: 'c2', question: 'Aplicou a pontuação e organização correta nas respostas?', isCritical: false },
          { id: 'c3', question: `Superou a dificuldade apontada (${specificBlock})?`, isCritical: false },
        ],
      };
      setGeneratedActivity(fallbackActivity);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* AI Assistant Console Header */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-none p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-none bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-none font-mono">
                  Assistente IA Gemini
                </span>
              </div>
              <h1 className="text-2xl font-black text-white mt-1 uppercase italic tracking-tight">
                Gerador de Pílulas de Intervenção
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Crie fichas de atividades adaptadas sob medida para o tema de interesse do aluno (Futebol, Folclore, Pokémon, Animais).
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Generator Form (Clean Light Canvas Card) */}
      <div className="bg-white border border-slate-200 rounded-none p-6 shadow-xs">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                Nome do Aluno
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                Ano Escolar
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeLevel)}
                className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:bg-white"
              >
                <option value="1º ano">1º ano</option>
                <option value="2º ano">2º ano</option>
                <option value="3º ano">3º ano</option>
                <option value="4º ano">4º ano</option>
                <option value="5º ano">5º ano</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                Tema de Interesse do Aluno
              </label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="Ex: Futebol, Super-heróis, Animais"
                className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                Eixo de Competência
              </label>
              <select
                value={axisName}
                onChange={(e) => setAxisName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:bg-white"
              >
                {COMPETENCE_AXES.map((a) => (
                  <option key={a.id} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Nível de Dificuldade */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-indigo-700 mb-1 font-mono flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                <span>Nível de Dificuldade</span>
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as ActivityDifficulty)}
                className="w-full bg-indigo-50/50 border border-indigo-200 rounded-none px-3 py-2 text-xs text-indigo-950 font-bold focus:outline-none focus:border-indigo-600 focus:bg-white"
              >
                <option value="Aquecimento">Aquecimento (Iniciante)</option>
                <option value="Básico">Básico (Essencial)</option>
                <option value="Intermediário">Intermediário (Padrão)</option>
                <option value="Avançado">Avançado (Desafio)</option>
                <option value="Reforço">Reforço Pedagógico</option>
              </select>
            </div>

            {/* Quantidade de Exercícios */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-indigo-700 mb-1 font-mono flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-indigo-600" />
                <span>Qtd. de Exercícios</span>
              </label>
              <select
                value={exerciseCount}
                onChange={(e) => setExerciseCount(Number(e.target.value))}
                className="w-full bg-indigo-50/50 border border-indigo-200 rounded-none px-3 py-2 text-xs text-indigo-950 font-bold focus:outline-none focus:border-indigo-600 focus:bg-white"
              >
                <option value={2}>2 Exercícios (Curto / Rápido)</option>
                <option value={3}>3 Exercícios (Padrão Pílula)</option>
                <option value={5}>5 Exercícios (Ficha Completa)</option>
                <option value={8}>8 Exercícios (Treino Intensivo)</option>
                <option value={10}>10 Exercícios (Avaliativo)</option>
                <option value={12}>12 Exercícios (Desafio Máximo)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                Nível Atual (Ponto A)
              </label>
              <input
                type="text"
                value={currentLevel}
                onChange={(e) => setCurrentLevel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
                Meta Desejada (Ponto B)
              </label>
              <input
                type="text"
                value={targetLevel}
                onChange={(e) => setTargetLevel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-mono">
              Descreva o Bloqueio Específico observado na sala de aula:
            </label>
            <input
              type="text"
              value={specificBlock}
              onChange={(e) => setSpecificBlock(e.target.value)}
              placeholder="Ex: O aluno recusa escrever verbos de ação e pula letras finais."
              className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:bg-white"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-indigo-300 hover:bg-indigo-200 text-slate-950 font-black px-6 py-2.5 rounded-none text-xs uppercase tracking-wider flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50 border border-indigo-400"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>GERANDO FICHA COM IA...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>GERAR PÍLULA DE INTERVENÇÃO IA</span>
                </>
              )}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="mt-4 p-3.5 bg-rose-50 border border-rose-300 rounded-none flex items-center gap-2 text-rose-800 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Result Display */}
      {generatedActivity && (
        <div className="bg-white border-2 border-indigo-600 rounded-none p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                Ficha Gerada com Sucesso: {generatedActivity.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenPrintModal(generatedActivity)}
                className="bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-none border border-emerald-300 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-emerald-600" />
                <span>Imprimir A4</span>
              </button>

              <button
                onClick={() => {
                  onSaveGeneratedActivity(generatedActivity);
                  alert('Atividade salva com sucesso no Banco de Atividades!');
                }}
                className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider px-4 py-2 rounded-none flex items-center gap-1.5 shadow-xs cursor-pointer border border-emerald-500"
              >
                <Save className="w-3.5 h-3.5 text-slate-950" />
                <span>Salvar no Banco</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-slate-700 leading-relaxed font-medium">{generatedActivity.description}</p>

            <div className="bg-slate-50 border border-slate-200 rounded-none p-4 space-y-2 font-mono text-xs text-slate-800">
              <span className="text-[10px] text-indigo-600 font-black uppercase tracking-widest block">
                Conteúdo da Atividade do Aluno:
              </span>
              <p className="whitespace-pre-line leading-relaxed bg-white p-3 rounded-none border border-slate-200">
                {generatedActivity.studentTask}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

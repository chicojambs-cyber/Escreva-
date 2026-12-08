import React, { useState } from 'react';
import { 
  Palette, 
  Sparkles, 
  Printer, 
  Play, 
  Plus, 
  CheckCircle2, 
  Search, 
  Award, 
  Sun, 
  Smile, 
  Train, 
  Shield, 
  Compass, 
  Heart, 
  Image as ImageIcon,
  Volume2,
  Check,
  RefreshCw,
  FileText,
  HelpCircle,
  Zap,
  BookOpen,
  Type,
  Table
} from 'lucide-react';
import { PsychogenesisTableModal } from './PsychogenesisTableModal';
import { LITERACY_ACTIVITIES, LITERACY_STAGES, LiteracyActivity, generateSimilarLiteracyActivity } from '../data/literacyData';
import { Student } from '../types';

interface LiteracyTrailViewProps {
  activeStudent: any;
  onAddToStudentTrail?: (activityId: string) => void;
  onOpenPrintModal: (activity: LiteracyActivity) => void;
}

export const LiteracyTrailView: React.FC<LiteracyTrailViewProps> = ({
  activeStudent,
  onAddToStudentTrail,
  onOpenPrintModal,
}) => {
  const [selectedStage, setSelectedStage] = useState<string>('Todos');
  const [selectedBncc, setSelectedBncc] = useState<string>('Todos');
  const [activitiesList, setActivitiesList] = useState<LiteracyActivity[]>(LITERACY_ACTIVITIES);
  const [activeInteractiveActivity, setActiveInteractiveActivity] = useState<LiteracyActivity | null>(null);
  const [swapNotification, setSwapNotification] = useState<string | null>(null);

  // Digital Crayon state for interactive practice
  const [selectedColor, setSelectedColor] = useState<string>('#facc15'); // Yellow
  const [coloredItems, setColoredItems] = useState<Record<string, string>>({});
  const [typedInputs, setTypedInputs] = useState<Record<string, string>>({});
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const [fontCase, setFontCase] = useState<'default' | 'uppercase' | 'lowercase'>('uppercase');
  const [showPsychoModal, setShowPsychoModal] = useState<boolean>(false);

  const filteredActivities = activitiesList.filter((act) => {
    const stageMatch = selectedStage === 'Todos' || act.stage === selectedStage;
    const bnccMatch = selectedBncc === 'Todos' || act.bnccCode === selectedBncc;
    return stageMatch && bnccMatch;
  });

  const handleSwapActivity = (activityToSwap: LiteracyActivity) => {
    try {
      const newAct = generateSimilarLiteracyActivity(activityToSwap);
      
      setActivitiesList((prev) =>
        prev.map((a) => (a.id === activityToSwap.id ? newAct : a))
      );

      if (activeInteractiveActivity && activeInteractiveActivity.id === activityToSwap.id) {
        setActiveInteractiveActivity(newAct);
      }

      setSwapNotification(`Nova atividade gerada mantendo o mesmo critério e a habilidade BNCC (${activityToSwap.bnccCode})!`);
      
      setTimeout(() => {
        setSwapNotification(null);
      }, 5000);
    } catch (err) {
      console.error('Erro ao trocar atividade:', err);
    }
  };

  const handleColorItem = (itemId: string) => {
    setColoredItems((prev) => ({
      ...prev,
      [itemId]: selectedColor,
    }));
  };

  const handleTextChange = (itemId: string, val: string) => {
    setTypedInputs((prev) => ({
      ...prev,
      [itemId]: fontCase === 'uppercase' ? val.toUpperCase() : fontCase === 'lowercase' ? val.toLowerCase() : val,
    }));
  };

  const handleToggleCheck = (itemId: string) => {
    setCheckedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const playSoundEffect = (text: string) => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-BR';
        utterance.rate = 0.85; // slightly slower for literacy clarity
        window.speechSynthesis.speak(utterance);
      }
    } catch (err) {
      console.warn('Erro na síntese de voz:', err);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Swap Notification Feedback Banner */}
      {swapNotification && (
        <div className="bg-emerald-100 text-emerald-950 border border-emerald-300 rounded-2xl p-4 font-bold text-xs flex items-center justify-between shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-emerald-700 animate-spin" />
            <span>{swapNotification}</span>
          </div>
          <button 
            onClick={() => setSwapNotification(null)} 
            className="font-black text-xs px-2.5 py-1 rounded-lg border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-900 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header Banner: Soft Emerald Literacy Focus */}
      <div className="bg-gradient-to-r from-emerald-100/90 via-emerald-50 to-teal-50 text-slate-900 border border-emerald-300/80 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 bg-emerald-600 text-white font-black flex items-center justify-center text-xl rounded-2xl shadow-sm shrink-0">
                <Palette className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight text-emerald-950">
                    Trilha Lúdica de Alfabetização
                  </h1>
                  <span className="bg-emerald-200/90 text-emerald-950 text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-emerald-300">
                    BNCC Anos Iniciais
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 font-medium max-w-2xl mt-1">
                  Atividades ilustradas, desenhos para colorir, caça-palavras e cantinhos de sílabas focados na apropriação da escrita alfabética.
                </p>
              </div>
            </div>

            {/* Active Student Context pill */}
            {activeStudent ? (
              <div className="bg-white/95 border border-emerald-200 rounded-2xl p-3.5 text-xs space-y-1 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] uppercase font-black tracking-wider text-emerald-800 block">Aluno em Foco:</span>
                  <span className="bg-emerald-100 text-emerald-900 text-[11px] px-2 py-0.5 rounded-md font-bold border border-emerald-200">Psicogênese</span>
                </div>
                <p className="font-extrabold text-slate-900 text-sm">{activeStudent.name} ({activeStudent.grade || '1º Ano EF'})</p>
                <div className="text-[11px] text-slate-700 space-y-0.5">
                  <div>
                    Ponto A: <strong className="text-emerald-900">{activeStudent.writingHypothesis || 'Silábica Sem Valor Sonoro'}</strong>
                  </div>
                  {activeStudent.targetWritingHypothesis && (
                    <div className="text-emerald-800 font-bold">
                      ➔ Ponto B: <strong>{activeStudent.targetWritingHypothesis}</strong>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white/90 text-emerald-900 px-3.5 py-2 rounded-xl font-bold text-xs border border-emerald-200 shadow-2xs">
                Apropriação do Sistema de Escrita
              </div>
            )}
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
            <div className="bg-white/90 p-3 rounded-xl border border-emerald-200 space-y-0.5 shadow-2xs">
              <span className="text-[11px] text-emerald-800 font-bold uppercase block">Estágios Psicogenéticos</span>
              <strong className="text-slate-900 text-sm font-black">5 Fases (Pré ao Alfabético)</strong>
            </div>
            <div className="bg-white/90 p-3 rounded-xl border border-emerald-200 space-y-0.5 shadow-2xs">
              <span className="text-[11px] text-emerald-800 font-bold uppercase block">Recursos Lúdicos</span>
              <strong className="text-slate-900 text-sm font-black">Desenhos, Rimas &amp; Sílabas</strong>
            </div>
            <div className="bg-white/90 p-3 rounded-xl border border-emerald-200 space-y-0.5 shadow-2xs">
              <span className="text-[11px] text-emerald-800 font-bold uppercase block">Alinhamento Pedagógico</span>
              <strong className="text-slate-900 text-sm font-black">BNCC EF01LP / EF12LP</strong>
            </div>
            <div className="bg-white/90 p-3 rounded-xl border border-emerald-200 space-y-0.5 shadow-2xs">
              <span className="text-[11px] text-emerald-800 font-bold uppercase block">Formato de Saída</span>
              <strong className="text-slate-900 text-sm font-black">Impressão A4 &amp; Treino Tela</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Stage Selector Tabs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            1. Selecione a Fase da Psicogênese (BNCC)
          </h2>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowPsychoModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 font-bold text-xs rounded-xl border border-emerald-300 shadow-2xs transition cursor-pointer"
              title="Abrir Tabela Completa da Psicogênese da Escrita (Ferreiro & Teberosky)"
            >
              <Table className="w-4 h-4 text-emerald-700" />
              <span>Tabela Psicogênese (Ferreiro)</span>
            </button>

            {/* BNCC Skill Filter Dropdown */}
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-emerald-200 shadow-2xs">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800">BNCC:</span>
              <select
                value={selectedBncc}
                onChange={(e) => setSelectedBncc(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
              >
                <option value="Todos">Todas as Habilidades BNCC</option>
                <option value="EF01LP05">EF01LP05 - Sistema de Escrita Alfabética</option>
                <option value="EF01LP08">EF01LP08 - Elementos Sonoros &amp; Sílabas</option>
                <option value="EF01LP09">EF01LP09 - Comparação de Sons &amp; Letras</option>
                <option value="EF01LP07">EF01LP07 - Consciência Fonêmica &amp; Vogais</option>
                <option value="EF12LP01">EF12LP01 - Grafema-Fonema (B, P, T, D, V, F)</option>
                <option value="EF01LP13">EF01LP13 - Rimas &amp; Aliterações</option>
                <option value="EF12LP05">EF12LP05 - Produção de Legendas &amp; HQs</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stage Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <button
            onClick={() => setSelectedStage('Todos')}
            className={`p-3.5 text-left rounded-2xl border transition cursor-pointer ${
              selectedStage === 'Todos'
                ? 'bg-emerald-600 text-white border-emerald-700 font-black shadow-md'
                : 'bg-white text-slate-800 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/40'
            }`}
          >
            <span className={`text-[11px] font-black uppercase tracking-wider block ${selectedStage === 'Todos' ? 'text-emerald-100' : 'text-emerald-700'}`}>Visão Geral</span>
            <span className="font-extrabold text-sm block mt-0.5">Todas as Fases ({LITERACY_ACTIVITIES.length})</span>
          </button>

          {LITERACY_STAGES.map((stg) => {
            const count = LITERACY_ACTIVITIES.filter((a) => a.stage === stg.id).length;
            const isSelected = selectedStage === stg.id;
            return (
              <button
                key={stg.id}
                onClick={() => setSelectedStage(stg.id)}
                className={`p-3.5 text-left rounded-2xl border transition cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? 'bg-emerald-600 text-white border-emerald-700 font-black shadow-md'
                    : 'bg-white text-slate-900 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg border ${
                    isSelected ? 'bg-emerald-800 text-emerald-100 border-emerald-500' : stg.badgeBg
                  }`}>
                    {stg.id}
                  </span>
                  <span className={`text-xs font-mono font-bold ${isSelected ? 'text-emerald-100' : 'text-slate-600'}`}>{count} ativ.</span>
                </div>
                <h3 className="font-black text-xs mt-2 tracking-tight line-clamp-2">
                  {stg.name}
                </h3>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Sandbox Modal / Drawer if an activity is opened for training */}
      {activeInteractiveActivity && (
        <div className="bg-emerald-50/70 border-2 border-emerald-400 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl relative">
          
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl text-white font-black flex items-center justify-center text-lg shadow-xs">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <span className="bg-emerald-200 text-emerald-950 text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  Modo Treino Lúdico na Tela
                </span>
                <h2 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                  {activeInteractiveActivity.printableTask.title}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Font Format Selector for Treino Tela */}
              <div className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-xl border border-emerald-300 text-xs font-bold text-slate-900">
                <Type className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="text-[11px] uppercase text-emerald-800 font-extrabold hidden md:inline">Fonte:</span>
                <select
                  value={fontCase}
                  onChange={(e) => setFontCase(e.target.value as 'default' | 'uppercase' | 'lowercase')}
                  className="bg-transparent font-black text-xs border-none focus:outline-none cursor-pointer text-slate-900"
                >
                  <option value="uppercase">Caixa Alta (Maiúsculas)</option>
                  <option value="lowercase">Somente Minúsculas</option>
                  <option value="default">Padrão Língua Portuguesa</option>
                </select>
              </div>

              <button
                onClick={() => handleSwapActivity(activeInteractiveActivity)}
                className="bg-white hover:bg-emerald-50 text-emerald-900 font-bold text-xs px-3.5 py-2 rounded-xl border border-emerald-300 shadow-2xs flex items-center gap-1.5 cursor-pointer transition"
                title={`Gerar outra atividade similar considerando os critérios da BNCC (${activeInteractiveActivity.bnccCode})`}
              >
                <RefreshCw className="w-4 h-4 text-emerald-700" />
                <span>Trocar Atividade</span>
              </button>

              <button
                onClick={() => onOpenPrintModal(activeInteractiveActivity)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-3.5 py-2 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Ficha (A4)</span>
              </button>

              <button
                onClick={() => setActiveInteractiveActivity(null)}
                className="bg-white text-slate-700 hover:bg-slate-100 font-bold text-xs px-3.5 py-2 rounded-xl border border-slate-300 transition cursor-pointer"
              >
                Fechar Treino
              </button>
            </div>
          </div>

          {/* Interactive Digital Crayon Palette */}
          <div className="bg-white border border-emerald-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-black uppercase text-slate-900 tracking-wider">
                  Paleta de Lápis de Cor Virtual para Colorir a Tela:
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-600">
                Clique na cor desejada e depois clique nas figuras para colorir!
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {[
                { name: 'Amarelo', hex: '#facc15' },
                { name: 'Azul', hex: '#3b82f6' },
                { name: 'Vermelho', hex: '#ef4444' },
                { name: 'Verde', hex: '#22c55e' },
                { name: 'Roxo', hex: '#a855f7' },
                { name: 'Laranja', hex: '#f97316' },
                { name: 'Rosa', hex: '#ec4899' },
                { name: 'Marrom', hex: '#854d0e' },
              ].map((clr) => (
                <button
                  key={clr.hex}
                  onClick={() => setSelectedColor(clr.hex)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 text-xs font-black uppercase transition cursor-pointer ${
                    selectedColor === clr.hex
                      ? 'border-emerald-950 ring-2 ring-emerald-400 scale-105 shadow-xs'
                      : 'border-slate-300 hover:border-slate-500'
                  }`}
                  style={{ backgroundColor: clr.hex, color: ['#facc15'].includes(clr.hex) ? '#000' : '#fff' }}
                >
                  {selectedColor === clr.hex && <Check className="w-3.5 h-3.5" />}
                  <span>{clr.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Practice Workspace Grid */}
          <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${
            fontCase === 'uppercase' ? 'uppercase' : fontCase === 'lowercase' ? 'lowercase' : 'normal-case'
          }`}>
            {(activeInteractiveActivity.printableTask?.items || []).map((item) => {
              const bgClr = coloredItems[item.id] || '#ffffff';
              const isChecked = !!checkedItems[item.id];
              return (
                <div
                  key={item.id}
                  className="border border-emerald-200 rounded-2xl p-5 space-y-3 transition-all relative shadow-xs"
                  style={{ backgroundColor: bgClr }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        onClick={() => handleColorItem(item.id)}
                        className="w-16 h-16 bg-white border border-emerald-300 rounded-xl flex items-center justify-center text-4xl shrink-0 cursor-pointer hover:scale-105 transition shadow-xs"
                        title="Clique aqui para colorir este desenho!"
                      >
                        {item.iconEmoji}
                      </div>
                      <div>
                        <span className="text-[11px] font-black uppercase text-emerald-800 block tracking-wider">
                          {item.soundTip}
                        </span>
                        <h4 className="font-black text-lg text-slate-900 tracking-tight">
                          {item.label}
                        </h4>
                      </div>
                    </div>

                    <button
                      onClick={() => playSoundEffect(item.fullWord)}
                      className="p-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-xl font-bold text-xs flex items-center gap-1 cursor-pointer"
                      title="Ouvir som do item em voz alta"
                    >
                      <Volume2 className="w-4 h-4 text-emerald-700" />
                      <span className="hidden sm:inline">Ouvir</span>
                    </button>
                  </div>

                  {/* Interactive Input or Selection */}
                  <div className="pt-2 border-t border-slate-200 space-y-2">
                    {item.missingPart && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-700 uppercase">Digite as sílabas:</span>
                        <input
                          type="text"
                          value={typedInputs[item.id] || ''}
                          onChange={(e) => handleTextChange(item.id, e.target.value)}
                          placeholder="Ex: BO"
                          className="w-24 px-3 py-1.5 bg-white border border-emerald-300 rounded-xl font-mono font-black text-base uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        {typedInputs[item.id] && typedInputs[item.id] === item.correctSyllable && (
                          <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2 py-0.5 rounded-lg border border-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Correto!
                          </span>
                        )}
                      </div>
                    )}

                    {/* Interactive Checkbox for Coloring */}
                    <button
                      onClick={() => handleToggleCheck(item.id)}
                      className={`w-full py-2 px-3 rounded-xl border font-black text-xs flex items-center justify-center gap-2 transition cursor-pointer ${
                        isChecked ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white text-slate-800 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      {isChecked ? <CheckCircle2 className="w-4 h-4" /> : <div className="w-4 h-4 rounded-sm border border-slate-400 bg-white" />}
                      <span>{isChecked ? 'Atividade Concluída nesta Imagem!' : 'Marcar como Colorido / Bati Palmas'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* Activities Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            2. Fichas e Atividades Lúdicas de Alfabetização ({filteredActivities.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredActivities.map((activity) => (
            <div
              key={activity.id}
              className="bg-white border border-emerald-200 rounded-2xl p-5 space-y-4 flex flex-col justify-between hover:border-emerald-400 transition shadow-xs group"
            >
              <div className="space-y-3">
                {/* Header Tag Badges */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="bg-emerald-100 text-emerald-900 text-[11px] font-bold px-2.5 py-0.5 rounded-lg border border-emerald-200">
                    {activity.stage}
                  </span>
                  <span className="bg-emerald-50 text-emerald-950 text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-emerald-300">
                    BNCC {activity.bnccCode}
                  </span>
                </div>

                {/* Title & Theme */}
                <div>
                  <span className="text-[11px] font-bold text-slate-600 uppercase block tracking-wider">
                    {activity.theme} • {activity.playfulType}
                  </span>
                  <h3 className="font-black text-base text-slate-900 tracking-tight group-hover:text-emerald-700 transition">
                    {activity.title}
                  </h3>
                </div>

                <p className="text-xs text-slate-600 font-medium line-clamp-3 leading-relaxed">
                  {activity.description}
                </p>

                {/* Visual Items Preview pills */}
                <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 text-xs font-bold text-slate-700 space-y-1.5">
                  <span className="text-[11px] uppercase font-black text-emerald-800 block">Elementos Visuais da Ficha:</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {(activity.printableTask?.items || []).slice(0, 4).map((it) => (
                      <span key={it.id} className="bg-white px-2 py-0.5 rounded-lg border border-emerald-200 text-[11px] font-bold flex items-center gap-1">
                        <span>{it.iconEmoji}</span>
                        <span>{it.label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons (3-tier hierarchy) */}
              <div className="pt-3 border-t border-emerald-100 flex items-center gap-2 flex-wrap">
                
                <button
                  onClick={() => onOpenPrintModal(activity)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-3 py-2 rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
                  title="Imprimir Ficha de Atividade A4"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimir A4</span>
                </button>

                <button
                  onClick={() => setActiveInteractiveActivity(activity)}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs px-3 py-2 rounded-xl border border-emerald-200 flex items-center gap-1 cursor-pointer transition"
                  title="Treinar interativamente na tela"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Treino Tela</span>
                </button>

                <button
                  onClick={() => handleSwapActivity(activity)}
                  className="bg-white hover:bg-emerald-50 text-slate-700 font-bold text-xs px-2.5 py-2 rounded-xl border border-slate-200 flex items-center justify-center gap-1 cursor-pointer transition"
                  title={`Trocar por outra atividade similar mantendo os critérios da BNCC (${activity.bnccCode})`}
                >
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Trocar</span>
                </button>

                {activeStudent && onAddToStudentTrail && (
                  <button
                    onClick={() => onAddToStudentTrail(activity.id)}
                    className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 rounded-xl border border-emerald-200 font-black text-xs flex items-center justify-center cursor-pointer ml-auto"
                    title={`Adicionar à Trilha de ${activeStudent.name}`}
                  >
                    <Plus className="w-4 h-4 text-emerald-700" />
                  </button>
                )}

              </div>
            </div>
          ))}
        </div>
      </div>

      <PsychogenesisTableModal
        isOpen={showPsychoModal}
        onClose={() => setShowPsychoModal(false)}
      />

    </div>
  );
};

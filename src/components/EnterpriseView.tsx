import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Download,
  FileText,
  Award,
  Sparkles,
  School,
  RefreshCw,
  BarChart3,
  Palette,
  MessageSquare,
  ArrowRight,
  Target
} from 'lucide-react';
import { printElement, exportToPDF, exportToDoc } from '../utils/exportUtils';
import { ClassRoom, PilotRequest, SchoolBranding } from '../types';
import { COMPETENCE_AXES } from '../data/initialData';
import { PricingPlansModal } from './PricingPlansModal';
import { SchoolBrandingView } from './SchoolBrandingView';
import { PilotRequestModal } from './LgpdModals';
import { sendPilotRequest } from '../lib/firebase';
import {
  TRIAL_DURATION_MS,
  STORAGE_TRIAL_START_KEY,
  TrialTimeLeft,
  calculateTrialTimeLeft
} from './GlobalTrialGate';

export interface CoordinationStudentSummary {
  id: string;
  name: string;
  grade: string;
  classId?: string;
  axisLevels: Record<string, any>;
  writingHypothesis?: string;
  psychogenesisSubHypothesis?: string;
}

interface EnterpriseViewProps {
  studentsCount: number;
  students?: CoordinationStudentSummary[];
  classes?: ClassRoom[];
  schools?: SchoolBranding[];
  activeSchoolId?: string;
  onSelectSchool?: (id: string) => void;
  onSaveSchool?: (school: SchoolBranding) => void;
  onDeleteSchool?: (id: string) => void;
  onNavigateTab: (tab: any) => void;
  onOpenSupport?: () => void;
  onSubmitPilotRequest?: (req: PilotRequest) => Promise<void> | void;
  isLoggedIn?: boolean;
  notify?: (msg: string) => void;
  trialStart?: number;
  timeLeft?: TrialTimeLeft;
  isMasterAdmin?: boolean;
  onSimulateExpired?: () => void;
  onResetTrial?: () => void;
  initialSubTab?: 'termo' | 'gestao' | 'marca' | 'planos';
}

const STORAGE_TERMO_ACCEPTED_KEY = 'escreva_plus_enterprise_termo_accepted';
const STORAGE_INSTITUTION_KEY = 'escreva_plus_enterprise_institution_data';
const STORAGE_PILOT_REQUESTED_KEY = 'escreva_plus_pilot_requested';

const LEVEL_TO_SCORE: Record<string, number> = {
  Aquecimento: 1,
  Básico: 2,
  Intermediário: 3,
  Avançado: 4,
  Final: 5
};

function normalizeAxisScore(val: any): number {
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && typeof val.current === 'number') return val.current;
  if (typeof val === 'string' && LEVEL_TO_SCORE[val]) return LEVEL_TO_SCORE[val];
  return 2;
}

function classifyHypothesisMacro(student: CoordinationStudentSummary): 'pre_silabico' | 'silabico' | 'silabico_alfabetico' | 'alfabetico' {
  const raw = `${student.writingHypothesis || ''} ${student.psychogenesisSubHypothesis || ''}`.toLowerCase();
  if (raw.includes('pré-sil') || raw.includes('pre-sil') || raw.includes('ps_') || raw.includes('grafismo')) {
    return 'pre_silabico';
  }
  if (raw.includes('silábico-alfab') || raw.includes('silabico-alfab') || raw.includes('silábica-alfab') || raw.includes('sa_')) {
    return 'silabico_alfabetico';
  }
  if (raw.includes('alfab')) {
    return 'alfabetico';
  }
  if (raw.includes('siláb') || raw.includes('silab') || raw.includes('s_')) {
    return 'silabico';
  }
  const letScore = normalizeAxisScore(student.axisLevels?.letramento);
  if (letScore <= 1) return 'pre_silabico';
  if (letScore === 2) return 'silabico';
  if (letScore === 3) return 'silabico_alfabetico';
  return 'alfabetico';
}

export const EnterpriseView: React.FC<EnterpriseViewProps> = ({
  studentsCount,
  students = [],
  classes = [],
  schools = [],
  activeSchoolId = '',
  onSelectSchool = () => {},
  onSaveSchool = () => {},
  onDeleteSchool,
  onNavigateTab,
  onOpenSupport,
  onSubmitPilotRequest,
  isLoggedIn = false,
  notify = () => {},
  trialStart: externalTrialStart,
  timeLeft: externalTimeLeft,
  isMasterAdmin = false,
  onSimulateExpired,
  onResetTrial,
  initialSubTab = 'planos'
}) => {
  const [internalTrialStart, setInternalTrialStart] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_TRIAL_START_KEY);
    if (saved) {
      const num = parseInt(saved, 10);
      if (!isNaN(num)) return num;
    }
    const now = Date.now();
    localStorage.setItem(STORAGE_TRIAL_START_KEY, now.toString());
    return now;
  });

  const trialStart = externalTrialStart ?? internalTrialStart;

  const [internalTimeLeft, setInternalTimeLeft] = useState<TrialTimeLeft>(() =>
    calculateTrialTimeLeft(trialStart)
  );
  const timeLeft = externalTimeLeft ?? internalTimeLeft;

  const [termoAccepted, setTermoAccepted] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_TERMO_ACCEPTED_KEY) === 'true';
  });

  const [pilotRequested, setPilotRequested] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_PILOT_REQUESTED_KEY) === 'true';
  });

  const activeSchool = schools.find((s) => s.id === activeSchoolId) || schools[0] || null;

  const [institutionData, setInstitutionData] = useState<{
    name: string;
    cnpjOrInep: string;
    coordinatorName: string;
    email: string;
    phone: string;
    cityState: string;
    classesCount: number;
    teachersCount: number;
  }>(() => {
    const saved = localStorage.getItem(STORAGE_INSTITUTION_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      name: activeSchool?.name || 'Nome da Escola / Instituição',
      cnpjOrInep: '',
      coordinatorName: 'Coordenação Pedagógica',
      email: '',
      phone: '',
      cityState: '',
      classesCount: Math.max(1, classes.length || 1),
      teachersCount: 5
    };
  });

  const [subTab, setSubTab] = useState<'termo' | 'gestao' | 'marca' | 'planos'>(initialSubTab);
  const [isEditingTermo, setIsEditingTermo] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportPdfSuccess, setExportPdfSuccess] = useState(false);

  const [pilotModalOpen, setPilotModalOpen] = useState(false);
  const [pilotModalPlan, setPilotModalPlan] = useState<'escola_piloto' | 'escola' | 'rede_secretaria'>('escola_piloto');

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (externalTimeLeft) return;
    const updateCountdown = () => {
      setInternalTimeLeft(calculateTrialTimeLeft(trialStart));
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [trialStart, externalTimeLeft]);

  const openPilotModal = (plan: 'escola_piloto' | 'escola' | 'rede_secretaria' = 'escola_piloto') => {
    setPilotModalPlan(plan);
    setPilotModalOpen(true);
  };

  const handleSavePilotRequest = async (req: PilotRequest) => {
    try {
      if (onSubmitPilotRequest) {
        await onSubmitPilotRequest(req);
      } else {
        await sendPilotRequest(req);
      }
    } catch {
      // Fallback local salvo abaixo caso visitante esteja sem nuvem
    }
    try {
      const existing = JSON.parse(localStorage.getItem('escreva_plus_pilot_requests') || '[]');
      localStorage.setItem('escreva_plus_pilot_requests', JSON.stringify([req, ...existing].slice(0, 20)));
      localStorage.setItem(STORAGE_PILOT_REQUESTED_KEY, 'true');
    } catch {
      // ignore storage quota errors
    }
    setPilotRequested(true);
    notify('Solicitação de piloto/proposta B2B registrada com sucesso!');
  };

  const handleAcceptTermo = () => {
    setTermoAccepted(true);
    localStorage.setItem(STORAGE_TERMO_ACCEPTED_KEY, 'true');
    localStorage.setItem(STORAGE_INSTITUTION_KEY, JSON.stringify(institutionData));
    notify('Termo de Qualificação assinado digitalmente e registrado com sucesso!');
  };

  const handlePrintTermo = () => {
    printElement('printable-termo-qualificacao');
  };

  const handlePdfTermo = async () => {
    try {
      setIsExportingPdf(true);
      notify('Iniciando geração do Termo de Qualificação em PDF...');
      const cleanName = (institutionData.name || 'Instituicao').replace(/\s+/g, '_');
      const filename = `Termo_Qualificacao_EscrevaPlus_${cleanName}`;
      const success = await exportToPDF('printable-termo-qualificacao', filename);
      if (success) {
        setExportPdfSuccess(true);
        notify('✓ Termo de Qualificação exportado e baixado com sucesso em PDF!');
        setTimeout(() => setExportPdfSuccess(false), 6000);
      } else {
        notify('Download do Termo de Qualificação enviado para impressão / PDF.');
      }
    } catch {
      notify('Erro ao gerar PDF do Termo de Qualificação.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleSimulateExpired = () => {
    if (!isMasterAdmin) return;
    if (onSimulateExpired) {
      onSimulateExpired();
      return;
    }
    const expiredStart = Date.now() - (TRIAL_DURATION_MS + 1000);
    setInternalTrialStart(expiredStart);
    localStorage.setItem(STORAGE_TRIAL_START_KEY, expiredStart.toString());
    notify('Simulação ativada: Período de 7 dias finalizado.');
  };

  const handleResetTrial = () => {
    if (!isMasterAdmin) return;
    if (onResetTrial) {
      onResetTrial();
      return;
    }
    const now = Date.now();
    setInternalTrialStart(now);
    localStorage.setItem(STORAGE_TRIAL_START_KEY, now.toString());
    notify('Período de teste de 7 dias reiniciado pelo ADM Master.');
  };

  // Indicadores reais da coordenação
  const effectiveStudentsCount = students.length > 0 ? students.length : studentsCount;

  const psychogenesisStats = useMemo(() => {
    const counts = {
      pre_silabico: 0,
      silabico: 0,
      silabico_alfabetico: 0,
      alfabetico: 0
    };
    students.forEach((st) => {
      const macro = classifyHypothesisMacro(st);
      counts[macro] += 1;
    });
    return counts;
  }, [students]);

  const bnccAxisReport = useMemo(() => {
    if (students.length === 0) return [];
    return COMPETENCE_AXES.map((axis) => {
      const scores = students.map((st) => normalizeAxisScore(st.axisLevels?.[axis.id]));
      const avg = scores.reduce((acc, v) => acc + v, 0) / scores.length;
      const pct = Math.round((avg / 5) * 100);
      const lowCount = scores.filter((s) => s <= 2).length;
      return {
        id: axis.id,
        name: axis.name,
        avg: Number(avg.toFixed(1)),
        pct,
        lowCount,
        lagPct: Math.round((lowCount / students.length) * 100)
      };
    }).sort((a, b) => a.pct - b.pct);
  }, [students]);

  // TELA DE TESTE EXPIRADO B2B (SEM HOTMART PARA ESCOLA)
  if (timeLeft.isExpired) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-3xl border-2 border-emerald-300 shadow-xl overflow-hidden p-6 sm:p-10 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-amber-100 text-amber-700 mx-auto shadow-inner">
            <Clock className="w-10 h-10 text-amber-600" />
          </div>

          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              Período de Piloto de 7 Dias Finalizado
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-900">
              Pronto para avançar com a proposta de 2027?
            </h2>
            <p className="text-base text-slate-700 max-w-2xl mx-auto font-medium">
              Os <strong>7 dias corridos</strong> de avaliação piloto para escolas foram concluídos.
              Solicite sua proposta institucional para fevereiro de 2027 (Plano Escola Piloto Fundadora — 3 vagas por R$ 297/mês anual ou Plano Escola).
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openPilotModal('escola_piloto')}
              className="w-full sm:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Building2 className="w-5 h-5" />
              <span>Solicitar proposta e piloto de 7 dias</span>
            </button>

            {onOpenSupport && (
              <button
                type="button"
                onClick={onOpenSupport}
                className="w-full sm:w-auto px-5 py-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-bold text-xs rounded-xl border border-emerald-300 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-emerald-700" />
                <span>Já comprei ou estou no piloto • Falar com o Administrador</span>
              </button>
            )}
          </div>

          {isMasterAdmin && (
            <div className="border-t border-slate-200 pt-4 flex flex-wrap items-center justify-end gap-3 text-xs text-slate-600">
              <button
                type="button"
                onClick={handleResetTrial}
                className="px-3.5 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 font-bold rounded-xl border border-emerald-300 cursor-pointer flex items-center gap-1.5 transition"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-700" />
                Reiniciar teste (ADM Master)
              </button>
            </div>
          )}
        </div>

        <PilotRequestModal
          isOpen={pilotModalOpen}
          initialPlan={pilotModalPlan}
          onClose={() => setPilotModalOpen(false)}
          onSubmitRequest={handleSavePilotRequest}
        />
      </div>
    );
  }

  const startDateStr = new Date(trialStart).toLocaleDateString('pt-BR');
  const endDateStr = new Date(trialStart + TRIAL_DURATION_MS).toLocaleDateString('pt-BR');

  const steps = [
    {
      num: 1,
      title: '1. Solicitar piloto',
      desc: 'Informe escola e turmas (3 vagas Fundadora)',
      done: pilotRequested,
      action: () => openPilotModal('escola_piloto')
    },
    {
      num: 2,
      title: '2. Assinar termo de 7 dias',
      desc: 'Adesão gratuita sem cartão',
      done: termoAccepted,
      action: () => setSubTab('termo')
    },
    {
      num: 3,
      title: '3. Mapear turma e Raio-X',
      desc: 'Diagnóstico de Ferreiro + BNCC',
      done: effectiveStudentsCount > 0,
      action: () => onNavigateTab('diagnostic')
    },
    {
      num: 4,
      title: '4. Receber proposta 2027',
      desc: 'Implantação e treinamento 1h',
      done: false,
      action: () => openPilotModal('escola')
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 space-y-6">
      {/* BANNER INSTITUCIONAL B2B (SEM HOTMART) */}
      <div className="bg-gradient-to-r from-emerald-100/90 via-emerald-50 to-emerald-100/70 rounded-3xl text-slate-900 p-6 sm:p-8 shadow-xs border border-emerald-300/80 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-200/90 rounded-xl text-xs font-black text-emerald-950 border border-emerald-300">
            <Building2 className="w-3.5 h-3.5 text-emerald-800" />
            <span>Escolas &amp; Redes • Piloto B2B 2027</span>
            {activeSchool?.name && (
              <span className="bg-white/90 text-emerald-900 px-2 py-0.5 rounded-lg text-[10px]">
                Unidade: {activeSchool.name}
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-black tracking-tight text-emerald-950">
            Qualificação, White Label e Planos Escolares
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
            Avalie o Escreva+ na prática com uma turma real em 7 dias gratuitos, personalize a marca da sua escola nas atividades A4 e receba a proposta oficial para fevereiro de 2027.
          </p>
        </div>

        {/* BOTÕES SEPARADOS CLARAMENTE: PROSPECT (QUERO SER PILOTO) VS CLIENTE/PILOTO (ADMINISTRADOR) */}
        <div className="flex flex-col items-stretch sm:items-end gap-2.5 shrink-0 w-full lg:w-auto">
          {isMasterAdmin && (
            <div className="flex items-center gap-2 bg-white/95 px-3 py-1.5 rounded-xl border border-emerald-300 shadow-2xs text-xs font-mono font-black text-emerald-900 self-end">
              <Clock className="w-3.5 h-3.5 text-emerald-700" />
              <span>
                ADM Master ({startDateStr}): {String(timeLeft.days).padStart(2, '0')}d :{' '}
                {String(timeLeft.hours).padStart(2, '0')}h : {String(timeLeft.minutes).padStart(2, '0')}m
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => openPilotModal('escola_piloto')}
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-sm flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>Quero ser escola piloto</span>
            </button>

            <button
              type="button"
              onClick={() => (onOpenSupport ? onOpenSupport() : setSubTab('termo'))}
              className="px-4 py-3 bg-white hover:bg-emerald-50 text-emerald-950 border border-emerald-300 rounded-xl text-xs font-extrabold flex flex-col items-center justify-center cursor-pointer transition text-center"
              title="Exclusivo para escolas ou professoras que já compraram ou já estão com piloto ativo"
            >
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                <span>Falar com o Administrador</span>
              </span>
              <span className="text-[10px] font-bold text-emerald-700 leading-tight">
                Para quem já comprou ou está no piloto
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* FLUXO CLARO EM 4 PASSOS: DO PILOTO À PROPOSTA */}
      <div className="bg-white border border-emerald-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-emerald-900">
            Fluxo do Piloto B2B — Do Teste à Proposta 2027
          </span>
          <span className="text-[11px] font-bold text-slate-500">
            Clique em qualquer etapa para executar
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {steps.map((st) => (
            <button
              key={st.num}
              type="button"
              onClick={st.action}
              className={`p-3.5 rounded-2xl border text-left transition flex items-start justify-between gap-2 cursor-pointer ${
                st.done
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-emerald-50/40 hover:bg-emerald-50 border-emerald-200 text-slate-800'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs font-black ${
                      st.done ? 'text-emerald-800' : 'text-slate-900'
                    }`}
                  >
                    {st.title}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 font-medium">{st.desc}</p>
              </div>
              {st.done ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* SUB-NAVEGAÇÃO B2B */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('planos')}
            className={`px-4 py-2 text-xs sm:text-sm font-extrabold rounded-xl transition flex items-center gap-2 cursor-pointer ${
              subTab === 'planos'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Planos &amp; Contratação</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('termo')}
            className={`px-4 py-2 text-xs sm:text-sm font-extrabold rounded-xl transition flex items-center gap-2 cursor-pointer ${
              subTab === 'termo'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Termo de Qualificação (7 Dias)</span>
            {termoAccepted && (
              <span className={`w-2 h-2 rounded-full ${subTab === 'termo' ? 'bg-emerald-200' : 'bg-emerald-500'}`} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubTab('gestao')}
            className={`px-4 py-2 text-xs sm:text-sm font-extrabold rounded-xl transition flex items-center gap-2 cursor-pointer ${
              subTab === 'gestao'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Painel da Coordenação</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('marca')}
            className={`px-4 py-2 text-xs sm:text-sm font-extrabold rounded-xl transition flex items-center gap-2 cursor-pointer ${
              subTab === 'marca'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>Escolas / Marca</span>
          </button>
        </div>

        {isMasterAdmin && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSimulateExpired}
              className="px-3 py-1.5 text-[11px] font-bold text-amber-950 bg-amber-50 hover:bg-amber-100 rounded-xl border border-amber-300 transition cursor-pointer"
            >
              Simular expiração (7d)
            </button>
            <button
              type="button"
              onClick={handleResetTrial}
              className="px-3 py-1.5 text-[11px] font-bold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 rounded-xl border border-emerald-300 transition flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reiniciar teste</span>
            </button>
          </div>
        )}
      </div>

      {/* SUB-ABA: PLANOS & CONTRATAÇÃO */}
      {subTab === 'planos' && (
        <PricingPlansModal
          onRequestPilot={(plan) => openPilotModal(plan)}
          onOpenSupport={onOpenSupport}
        />
      )}

      {/* SUB-ABA: ESCOLAS / MARCA (WHITE LABEL) */}
      {subTab === 'marca' && (
        <SchoolBrandingView
          schools={schools}
          activeSchoolId={activeSchoolId}
          onSelectSchool={onSelectSchool}
          onSaveSchool={onSaveSchool}
          onDeleteSchool={onDeleteSchool}
          notify={notify}
          isLoggedIn={isLoggedIn}
        />
      )}

      {/* SUB-ABA: PAINEL DA COORDENAÇÃO PEDAGÓGICA */}
      {subTab === 'gestao' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-emerald-200 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Painel de Supervisão e Indicadores da Coordenação
                </h3>
                <p className="text-xs text-slate-600">
                  Visão agregada por nível psicogenético de Ferreiro e cobertura das habilidades BNCC.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black text-emerald-900 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200">
                  {effectiveStudentsCount} {effectiveStudentsCount === 1 ? 'Aluno Mapeado' : 'Alunos Mapeados'} •{' '}
                  {classes.length} {classes.length === 1 ? 'Turma' : 'Turmas'}
                </span>
                {effectiveStudentsCount > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => printElement('coord-report-a4-sheet', 'portrait')}
                      className="px-3 py-1.5 bg-white hover:bg-emerald-50 text-emerald-950 border border-emerald-300 text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Imprimir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportToPDF('coord-report-a4-sheet', 'relatorio-coordenacao-escreva-mais')}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>.PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        exportToDoc(
                          'coord-report-a4-sheet',
                          'Relatório da Coordenação - Escreva+',
                          'relatorio-coordenacao-escreva-mais'
                        )
                      }
                      className="px-3 py-1.5 bg-white hover:bg-emerald-50 text-emerald-950 border border-emerald-300 text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-700" />
                      <span>.DOC</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {effectiveStudentsCount === 0 ? (
              <div className="bg-emerald-50 border-2 border-dashed border-emerald-300 rounded-2xl p-6 text-center space-y-3">
                <p className="text-base font-black text-emerald-950">
                  Nenhum aluno mapeado ainda - faça o primeiro diagnóstico
                </p>
                <p className="text-xs text-slate-700 max-w-xl mx-auto">
                  Assim que a professora mapear o primeiro aluno da turma, este painel mostrará automaticamente a distribuição nos 4 níveis psicogenéticos e as habilidades BNCC mais defasadas.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('diagnostic')}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-2"
                >
                  <Target className="w-4 h-4" />
                  <span>Ir para Diagnóstico e Mapear Primeiro Aluno</span>
                </button>
              </div>
            ) : (
              <div id="coord-report-a4-sheet" className="space-y-5 bg-white">
                {bnccAxisReport[0] && (
                  <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block">
                        Eixo que precisa de reforço na semana
                      </span>
                      <p className="text-sm font-black text-slate-900 mt-0.5">
                        {bnccAxisReport[0].name} — {bnccAxisReport[0].pct}% de domínio ({bnccAxisReport[0].lowCount}{' '}
                        {bnccAxisReport[0].lowCount === 1 ? 'aluno em apoio' : 'alunos em apoio'})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('library')}
                      className="no-print px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl cursor-pointer shrink-0"
                    >
                      Ver fichas do eixo
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200">
                    <span className="text-xs font-bold text-emerald-800">Pré-Silábicos</span>
                    <div className="text-3xl font-black text-emerald-950 mt-1">
                      {psychogenesisStats.pre_silabico}
                    </div>
                    <span className="text-[11px] text-slate-600">
                      {Math.round((psychogenesisStats.pre_silabico / effectiveStudentsCount) * 100)}% • Consciência Fonológica
                    </span>
                  </div>

                  <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200">
                    <span className="text-xs font-bold text-amber-800">Silábicos</span>
                    <div className="text-3xl font-black text-amber-950 mt-1">
                      {psychogenesisStats.silabico}
                    </div>
                    <span className="text-[11px] text-slate-600">
                      {Math.round((psychogenesisStats.silabico / effectiveStudentsCount) * 100)}% • Valor Sonoro
                    </span>
                  </div>

                  <div className="bg-blue-50/80 p-4 rounded-2xl border border-blue-200">
                    <span className="text-xs font-bold text-blue-800">Silábico-Alfabéticos</span>
                    <div className="text-3xl font-black text-blue-950 mt-1">
                      {psychogenesisStats.silabico_alfabetico}
                    </div>
                    <span className="text-[11px] text-slate-600">
                      {Math.round((psychogenesisStats.silabico_alfabetico / effectiveStudentsCount) * 100)}% • Sílabas Complexas
                    </span>
                  </div>

                  <div className="bg-purple-50/80 p-4 rounded-2xl border border-purple-200">
                    <span className="text-xs font-bold text-purple-800">Alfabéticos</span>
                    <div className="text-3xl font-black text-purple-950 mt-1">
                      {psychogenesisStats.alfabetico}
                    </div>
                    <span className="text-[11px] text-slate-600">
                      {Math.round((psychogenesisStats.alfabetico / effectiveStudentsCount) * 100)}% • Ortografia &amp; Produção
                    </span>
                  </div>
                </div>

                {/* Relatório por Habilidade BNCC */}
                <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-emerald-950">
                        Relatório por Habilidade / Eixo BNCC (Mais Defasadas no Topo)
                      </h4>
                      <p className="text-[11px] text-slate-600">
                        Percentual de domínio médio nos 7 eixos e quantidade de alunos que precisam de intervenção prioritária (nível ≤ 2).
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {bnccAxisReport.map((item) => (
                      <div key={item.id} className="bg-white border border-emerald-200 rounded-xl p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
                          <span>{item.name}</span>
                          <span className={item.pct < 55 ? 'text-amber-700' : 'text-emerald-700'}>
                            {item.pct}% domínio ({item.lowCount} em apoio)
                          </span>
                        </div>
                        <div className="h-2 w-full bg-emerald-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.pct < 55 ? 'bg-amber-500' : 'bg-emerald-600'
                            }`}
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-ABA: TERMO DE QUALIFICAÇÃO DE 7 DIAS */}
      {subTab === 'termo' && (
        <div className="space-y-6">
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
            termoAccepted
              ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                termoAccepted ? 'bg-emerald-200 text-emerald-800' : 'bg-amber-200 text-amber-800'
              }`}>
                {termoAccepted ? <ShieldCheck className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              </div>
              <div>
                <h4 className="text-sm font-extrabold">
                  {termoAccepted
                    ? 'Qualificação Institucional Registrada com Sucesso'
                    : 'Passo 2: Assine o Termo de Qualificação para o Teste de 7 Dias'}
                </h4>
                <p className="text-xs opacity-90">
                  {termoAccepted
                    ? `Instituição: ${institutionData.name} • Período de teste válido até ${endDateStr}.`
                    : 'Confira os dados da sua escola e confirme a adesão gratuita ao piloto de 7 dias.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handlePrintTermo}
                className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Imprimir Termo</span>
              </button>
              <button
                type="button"
                onClick={handlePdfTermo}
                disabled={isExportingPdf}
                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                data-testid="btn-salvar-pdf-termo"
              >
                <Download className="w-3.5 h-3.5 text-emerald-200" />
                <span>{isExportingPdf ? 'Gerando PDF...' : exportPdfSuccess ? '✓ PDF Salvo!' : 'Salvar PDF'}</span>
              </button>
            </div>
          </div>

          {/* FORMULÁRIO RÁPIDO DE DADOS DA INSTITUIÇÃO */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <School className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-extrabold text-emerald-950 uppercase tracking-wide">
                  Dados Cadastrais da Instituição / Escola
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingTermo(!isEditingTermo)}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
              >
                {isEditingTermo ? 'Fechar Edição' : 'Editar Dados'}
              </button>
            </div>

            {isEditingTermo && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Nome da Escola / Rede</label>
                  <input
                    type="text"
                    value={institutionData.name}
                    onChange={(e) => setInstitutionData({ ...institutionData, name: e.target.value })}
                    className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-900"
                    placeholder="Ex: Colégio Futuro / EMEF Santos"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">CNPJ ou Código INEP (opcional)</label>
                  <input
                    type="text"
                    value={institutionData.cnpjOrInep}
                    onChange={(e) => setInstitutionData({ ...institutionData, cnpjOrInep: e.target.value })}
                    className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Responsável / Coordenador</label>
                  <input
                    type="text"
                    value={institutionData.coordinatorName}
                    onChange={(e) => setInstitutionData({ ...institutionData, coordinatorName: e.target.value })}
                    className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">E-mail de Contato</label>
                  <input
                    type="email"
                    value={institutionData.email}
                    onChange={(e) => setInstitutionData({ ...institutionData, email: e.target.value })}
                    className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    value={institutionData.phone}
                    onChange={(e) => setInstitutionData({ ...institutionData, phone: e.target.value })}
                    className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Cidade / UF</label>
                  <input
                    type="text"
                    value={institutionData.cityState}
                    onChange={(e) => setInstitutionData({ ...institutionData, cityState: e.target.value })}
                    className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-900"
                  />
                </div>
              </div>
            )}
          </div>

          {/* DOCUMENTO FORMAL: TERMO DE QUALIFICAÇÃO */}
          <div
            id="printable-termo-qualificacao"
            className="bg-white rounded-2xl border-2 border-slate-200 p-6 sm:p-10 shadow-sm space-y-6 text-slate-900"
          >
            <div className="border-b-2 border-emerald-700 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                  Documento Oficial de Avaliação e Piloto Institucional
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  TERMO DE QUALIFICAÇÃO E ADESÃO AO TESTE DE 7 DIAS
                </h2>
                <p className="text-xs text-slate-600">
                  Plataforma Pedagógica Escreva+ • Diagnóstico Psicogenético (Ferreiro) &amp; BNCC
                </p>
              </div>

              <div className="text-right text-xs text-slate-500">
                <div><strong>Protocolo:</strong> ESP-B2B-{trialStart.toString().slice(-6)}</div>
                <div><strong>Início:</strong> {startDateStr}</div>
                <div><strong>Término:</strong> {endDateStr}</div>
              </div>
            </div>

            <div className="text-xs sm:text-sm text-slate-800 leading-relaxed space-y-3">
              <p>
                Pelo presente instrumento, a <strong>INSTITUIÇÃO AVALIADORA</strong> qualificada como{' '}
                <span className="font-bold text-emerald-900 underline">
                  {activeSchool?.name || institutionData.name || '[Nome da Instituição]'}
                </span>
                {institutionData.cnpjOrInep && `, sob registro INEP/CNPJ nº ${institutionData.cnpjOrInep}`},
                representada por sua coordenação pedagógica ou direção, adere ao período de piloto de 7 dias do sistema <strong>Escreva+</strong> para o ano letivo de 2027.
              </p>

              <div className="space-y-3 pt-2">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <h5 className="font-bold text-slate-900 text-xs uppercase mb-1">
                    Cláusula 1ª — Do Objeto e Finalidade Pedagógica
                  </h5>
                  <p className="text-xs text-slate-700">
                    O presente Termo concede à Instituição o acesso piloto por <strong>7 (sete) dias corridos</strong> para avaliação da metodologia psicogenética de escrita (Ferreiro), Raio-X diagnóstico, trilha adaptativa com 355 fichas em 7 eixos BNCC, 8 jogos coletivos, gerador de redação e identidade White Label da escola.
                  </p>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <h5 className="font-bold text-slate-900 text-xs uppercase mb-1">
                    Cláusula 2ª — Da Gratuidade e Vigência do Piloto de 7 Dias
                  </h5>
                  <p className="text-xs text-slate-700">
                    O período de teste é <strong>100% gratuito</strong> e válido por 7 dias corridos a partir de {startDateStr}. Não há cobrança automática nem exigência de cartão de crédito durante a avaliação.
                  </p>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <h5 className="font-bold text-slate-900 text-xs uppercase mb-1">
                    Cláusula 3ª — Da Proposta Comercial para 2027 (Sem Checkout Individual)
                  </h5>
                  <p className="text-xs text-slate-700">
                    Após mapear a primeira turma e analisar o Raio-X, caso a Instituição opte pela contratação para fevereiro de 2027, o licenciamento será formalizado mediante <strong>proposta institucional direta</strong> nos planos <strong>Escola Piloto Fundadora (R$ 297/mês anual — 3 vagas)</strong>, <strong>Escola (R$ 497/mês anual)</strong> ou <strong>Rede/Secretaria (sob consulta)</strong>, incluindo implantação, treinamento e suporte.
                  </p>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <h5 className="font-bold text-slate-900 text-xs uppercase mb-1">
                    Cláusula 4ª — Da Proteção de Dados de Menores (LGPD — Lei nº 13.709/2018)
                  </h5>
                  <p className="text-xs text-slate-700">
                    Os dados das turmas ficam isolados por unidade escolar, coletando apenas apelido/iniciais do aluno, turma, hipótese de escrita e progresso, mediante consentimento prévio dos responsáveis legais e canal direto com o Encarregado de Dados (DPO: {activeSchool?.dpoContact || '[a preencher]'}).
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-6 mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                    Pela Plataforma Escreva+
                  </span>
                  <div className="text-xs text-slate-800 font-bold">Escreva+ Tecnologia Educacional</div>
                  <div className="text-[11px] text-slate-600">Certificado Digital de Piloto Institucional</div>
                  <div className="font-mono text-[10px] text-emerald-900 bg-white p-1 rounded border border-emerald-200">
                    HASH: SHA256-ESP-{trialStart}-VERIFIED
                  </div>
                </div>

                <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                    Pela Instituição Avaliadora
                  </span>
                  <div className="text-xs text-slate-800 font-bold">
                    {institutionData.coordinatorName || 'Coordenação Pedagógica'}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    {activeSchool?.name || institutionData.name || 'Instituição de Ensino'}
                  </div>
                  <div className="text-[10px] text-emerald-800 font-extrabold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{termoAccepted ? 'Aceite Registrado em ' + startDateStr : 'Aguardando confirmação abaixo'}</span>
                  </div>
                </div>
              </div>
            </div>

            {!termoAccepted ? (
              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-600">
                  Ao confirmar, sua escola conclui o Passo 2 e segue para o mapeamento da primeira turma.
                </p>
                <button
                  type="button"
                  onClick={handleAcceptTermo}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                  <span>Assinar Termo de Qualificação (7 Dias)</span>
                </button>
              </div>
            ) : (
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-emerald-800">
                <span>✓ Termo assinado. Próximo passo:</span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('diagnostic')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black cursor-pointer"
                >
                  3. Mapear uma turma e receber o Raio-X
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <PilotRequestModal
        isOpen={pilotModalOpen}
        initialPlan={pilotModalPlan}
        onClose={() => setPilotModalOpen(false)}
        onSubmitRequest={handleSavePilotRequest}
      />
    </div>
  );
};

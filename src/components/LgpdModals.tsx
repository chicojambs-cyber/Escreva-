import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  X,
  CheckCircle2,
  FileText,
  Lock,
  Building2,
  Send,
  Copy,
  Phone,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { PilotRequest } from '../types';

/* =========================================================
   1. MODAL DE POLÍTICA DE PRIVACIDADE & TERMOS DE USO (LGPD)
========================================================= */
interface PrivacyTermsModalProps {
  isOpen: boolean;
  initialTab?: 'privacy' | 'terms';
  dpoContact?: string;
  onClose: () => void;
}

export const PrivacyTermsModal: React.FC<PrivacyTermsModalProps> = ({
  isOpen,
  initialTab = 'privacy',
  dpoContact = '[a preencher]',
  onClose
}) => {
  const [tab, setTab] = useState<'privacy' | 'terms'>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  const resolvedDpo = dpoContact?.trim() || '[a preencher]';

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[60] flex items-center justify-center p-4 overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-emerald-200 space-y-5 my-6 max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between border-b border-emerald-100 pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center border border-emerald-200">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                LGPD • Transparência e Uso Escolar
              </span>
              <h3 className="text-lg font-black text-emerald-950 mt-0.5">
                Política de Privacidade e Termos de Uso
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-emerald-50 text-slate-500 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTab('privacy')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
              tab === 'privacy'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-900 border border-emerald-200'
            }`}
          >
            Política de Privacidade (LGPD)
          </button>
          <button
            type="button"
            onClick={() => setTab('terms')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
              tab === 'terms'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-900 border border-emerald-200'
            }`}
          >
            Termos de Uso da Plataforma
          </button>
        </div>

        <div className="overflow-y-auto flex-1 pr-1 space-y-4 text-xs text-slate-700 leading-relaxed">
          {tab === 'privacy' ? (
            <>
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
                <p className="font-black text-emerald-950">1. Quais dados de alunos são coletados</p>
                <p>
                  Seguindo o princípio da minimização (Art. 6º e Art. 14 da LGPD — dados de crianças e adolescentes), o Escreva+ coleta exclusivamente: <strong>apelido ou iniciais do aluno, turma/ano escolar, hipótese de escrita (Ferreiro) e progresso pedagógico nas fichas</strong>. Não solicitamos nome completo civil, foto, CPF, e-mail ou telefone de alunos.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="font-black text-slate-900">2. Finalidade do tratamento</p>
                <p>
                  Os dados são utilizados exclusivamente pela professora, coordenação e escola vinculada para realizar o diagnóstico de escrita, gerar a trilha adaptativa de intervenção e emitir relatórios pedagógicos de acompanhamento.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="font-black text-slate-900">3. Armazenamento e tempo de guarda</p>
                <p>
                  No Modo Visitante, os dados permanecem apenas no navegador do dispositivo utilizado. Em contas conectadas com login Google e unidades escolares ativas, os registros ficam armazenados em nuvem isolada por unidade enquanto durar o ano letivo ou o vínculo institucional, podendo ser exportados em .JSON ou excluídos a qualquer momento.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="font-black text-slate-900">4. Direito de acesso e exclusão pelos responsáveis</p>
                <p>
                  Os pais ou responsáveis legais podem solicitar consulta, correção ou exclusão definitiva dos registros do estudante a qualquer momento diretamente à coordenação da escola ou ao Encarregado pelo Tratamento de Dados (DPO).
                </p>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5">
                <p className="font-black text-amber-950">Encarregado de Dados (DPO):</p>
                <p className="text-amber-900 font-bold mt-0.5">{resolvedDpo}</p>
              </div>
            </>
          ) : (
            <>
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
                <p className="font-black text-emerald-950">1. Objeto e Licenciamento</p>
                <p>
                  O Escreva+ é uma plataforma pedagógica de diagnóstico e intervenção textual (1º ao 5º ano do Ensino Fundamental), disponível para uso individual de professoras (Plano Professor) ou licenciamento institucional por escolas e redes (Planos Escola Piloto Fundadora, Escola e Rede/Secretaria).
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="font-black text-slate-900">2. Responsabilidade da Escola e Docente</p>
                <p>
                  A escola ou docente contratante declara possuir autorização/consentimento dos responsáveis legais antes de registrar alunos menores de idade no mapeamento, comprometendo-se a utilizar apelidos ou iniciais e nunca inserir dados sensíveis desnecessários.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="font-black text-slate-900">3. Propriedade Intelectual e Materiais A4</p>
                <p>
                  As fichas pedagógicas, jogos coletivos e propostas geradas podem ser impressas e usadas livremente em sala de aula dentro dos limites da licença contratada. É vedada a revenda ou redistribuição comercial do acervo da plataforma a terceiros não licenciados.
                </p>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5">
                <p className="font-black text-amber-950">Canal de Privacidade / DPO:</p>
                <p className="text-amber-900 font-bold mt-0.5">{resolvedDpo}</p>
              </div>
            </>
          )}
        </div>

        <div className="pt-2 border-t border-emerald-100 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl cursor-pointer"
          >
            Entendi e Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   2. MODAL DE CONSENTIMENTO LGPD DO RESPONSÁVEL (ANTES DO 1º ALUNO)
========================================================= */
interface LgpdConsentModalProps {
  isOpen: boolean;
  classNameLabel: string;
  dpoContact?: string;
  onConfirm: (confirmedBy: string) => void;
  onCancel: () => void;
  onOpenPrivacy: (tab: 'privacy' | 'terms') => void;
}

export const LgpdConsentModal: React.FC<LgpdConsentModalProps> = ({
  isOpen,
  classNameLabel,
  dpoContact = '[a preencher]',
  onConfirm,
  onCancel,
  onOpenPrivacy
}) => {
  const [guardianChecked, setGuardianChecked] = useState(false);
  const [responsibleRef, setResponsibleRef] = useState('');

  useEffect(() => {
    if (isOpen) {
      setGuardianChecked(false);
      setResponsibleRef('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const resolvedDpo = dpoContact?.trim() || '[a preencher]';

  return (
    <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border-2 border-emerald-300 space-y-5 my-6">
        <div className="flex items-start justify-between border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center border border-emerald-300 shrink-0">
              <Lock className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                LGPD • Proteção à Criança (Art. 14)
              </span>
              <h3 className="text-lg font-black text-emerald-950 mt-0.5">
                Consentimento do Responsável — {classNameLabel}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-xl hover:bg-emerald-50 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-700 leading-relaxed font-medium">
          Antes de mapear o primeiro aluno desta turma, apresente e confirme as informações abaixo em linguagem simples para os pais ou responsáveis legais:
        </p>

        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2.5 text-xs text-slate-800">
          <div>
            <strong className="text-emerald-950 block">1. O que será coletado:</strong>
            <span>Apenas <strong>apelido ou iniciais do aluno</strong>, <strong>turma</strong>, <strong>hipótese de escrita (Ferreiro)</strong> e <strong>progresso nas fichas</strong>. Nenhum nome completo, foto, e-mail ou telefone de aluno é coletado.</span>
          </div>
          <div>
            <strong className="text-emerald-950 block">2. Para que será usado:</strong>
            <span>Exclusivamente para o diagnóstico pedagógico de escrita e para gerar a trilha adaptativa de atividades da criança.</span>
          </div>
          <div>
            <strong className="text-emerald-950 block">3. Por quanto tempo fica guardado:</strong>
            <span>Durante o período letivo da turma (ou até solicitação de exclusão). Você pode apagar a qualquer momento com um clique.</span>
          </div>
          <div>
            <strong className="text-emerald-950 block">4. Como pedir exclusão:</strong>
            <span>Solicitando diretamente à professora/escola ou escrevendo para o Encarregado de Dados (DPO): <strong className="text-emerald-900">{resolvedDpo}</strong>.</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Nome da professora ou referência da autorização recebida (opcional)
          </label>
          <input
            type="text"
            value={responsibleRef}
            onChange={(e) => setResponsibleRef(e.target.value)}
            placeholder="Ex: Termo impresso assinado pelos responsáveis / Reunião de pais"
            className="w-full px-3.5 py-2 rounded-xl border border-emerald-200 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* CONFIRMAÇÃO ESPECÍFICA E EM DESTAQUE — SEMPRE DESMARCADA INICIALMENTE */}
        <label className="flex items-start gap-3 p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 cursor-pointer hover:bg-emerald-100/70 transition">
          <input
            type="checkbox"
            checked={guardianChecked}
            onChange={(e) => setGuardianChecked(e.target.checked)}
            className="w-5 h-5 mt-0.5 accent-emerald-600 rounded cursor-pointer shrink-0"
          />
          <span className="text-xs font-extrabold text-emerald-950 leading-snug">
            Confirmo que o responsável legal foi informado de forma clara sobre a coleta (apelido/iniciais, turma, hipótese e progresso) e autorizou o registro pedagógico desta turma conforme a LGPD.
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-emerald-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenPrivacy('privacy')}
              className="underline hover:text-emerald-950 cursor-pointer"
            >
              Ler Política de Privacidade
            </button>
            <button
              type="button"
              onClick={() => onOpenPrivacy('terms')}
              className="underline hover:text-emerald-950 cursor-pointer"
            >
              Ler Termo de Uso
            </button>
          </div>
          <span className="text-slate-500">DPO: {resolvedDpo}</span>
        </div>

        <div className="pt-2 border-t border-emerald-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold rounded-xl cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!guardianChecked}
            onClick={() => onConfirm(responsibleRef.trim() || 'Consentimento confirmado antes do mapeamento')}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-black rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirmar Consentimento e Mapear Aluno</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   3. MODAL DE SOLICITAÇÃO DE PROPOSTA / PILOTO B2B
========================================================= */
interface PilotRequestModalProps {
  isOpen: boolean;
  initialPlan?: 'escola_piloto' | 'escola' | 'rede_secretaria';
  onClose: () => void;
  onSubmitRequest: (req: PilotRequest) => Promise<void> | void;
}

export const PilotRequestModal: React.FC<PilotRequestModalProps> = ({
  isOpen,
  initialPlan = 'escola_piloto',
  onClose,
  onSubmitRequest
}) => {
  const [schoolName, setSchoolName] = useState('');
  const [cityState, setCityState] = useState('');
  const [coordinatorName, setCoordinatorName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [planInterest, setPlanInterest] = useState<'escola_piloto' | 'escola' | 'rede_secretaria'>(initialPlan);
  const [classesCount, setClassesCount] = useState('Até 5 turmas (Fund. I)');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState<PilotRequest | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPlanInterest(initialPlan);
      setSubmitted(null);
    }
  }, [isOpen, initialPlan]);

  if (!isOpen) return null;

  const planLabel =
    planInterest === 'escola_piloto'
      ? 'Escola Piloto Fundadora (R$ 297/mês anual - 3 vagas)'
      : planInterest === 'escola'
      ? 'Escola (R$ 497/mês anual)'
      : 'Rede / Secretaria (Sob consulta)';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName.trim() || !coordinatorName.trim() || !email.trim()) return;
    setIsSaving(true);
    const req: PilotRequest = {
      id: `pilot_${Date.now()}`,
      schoolName: schoolName.trim(),
      cityState: cityState.trim(),
      coordinatorName: coordinatorName.trim(),
      email: email.trim().toLowerCase(),
      whatsapp: whatsapp.trim(),
      planInterest,
      classesCount,
      notes: notes.trim(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    try {
      await onSubmitRequest(req);
      setSubmitted(req);
    } finally {
      setIsSaving(false);
    }
  };

  const buildSummaryText = (r: PilotRequest) =>
    `Solicitação Escreva+ B2B (2027)\n` +
    `Plano: ${planLabel}\n` +
    `Instituição: ${r.schoolName} (${r.cityState || 'UF não informada'})\n` +
    `Responsável: ${r.coordinatorName}\n` +
    `E-mail: ${r.email}\n` +
    `WhatsApp: ${r.whatsapp || 'Não informado'}\n` +
    `Turmas: ${r.classesCount}\n` +
    (r.notes ? `Observações: ${r.notes}` : '');

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-emerald-200 space-y-5 my-6">
        <div className="flex items-start justify-between border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center border border-emerald-200">
              <Building2 className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                Atendimento B2B • Escolas &amp; Redes 2027
              </span>
              <h3 className="text-lg font-black text-emerald-950 mt-0.5">
                Solicitar Proposta e Piloto de 7 Dias
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-emerald-50 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-black text-base text-emerald-950">Solicitação Registrada!</h4>
              <p className="text-xs text-slate-700">
                Recebemos os dados da unidade <strong>{submitted.schoolName}</strong> para o plano <strong>{planLabel}</strong>. Você já pode avançar para o Passo 2 (assinar o Termo de 7 Dias) e mapear sua primeira turma.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(buildSummaryText(submitted));
                }}
                className="flex-1 py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>Copiar Resumo</span>
              </button>
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(buildSummaryText(submitted))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl flex items-center justify-center gap-1.5"
              >
                <Phone className="w-4 h-4" />
                <span>Enviar pelo WhatsApp</span>
              </a>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-slate-900 text-white text-xs font-black rounded-xl cursor-pointer"
            >
              Continuar na Plataforma
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-extrabold text-slate-700 mb-1">Modalidade de Interesse *</label>
              <select
                value={planInterest}
                onChange={(e) => setPlanInterest(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl border border-emerald-200 font-bold text-slate-900 bg-emerald-50/40"
              >
                <option value="escola_piloto">Escola Piloto Fundadora — R$ 297/mês (até 5 turmas • 3 vagas)</option>
                <option value="escola">Escola — R$ 497/mês (até 5 turmas no plano anual)</option>
                <option value="rede_secretaria">Rede / Secretaria — Proposta institucional sob consulta</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-extrabold text-slate-700 mb-1">Nome da Escola / Rede *</label>
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Ex: Colégio Horizonte"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block font-extrabold text-slate-700 mb-1">Cidade / UF</label>
                <input
                  type="text"
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  placeholder="Ex: Campinas / SP"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-extrabold text-slate-700 mb-1">Coordenação / Direção *</label>
                <input
                  type="text"
                  required
                  value={coordinatorName}
                  onChange={(e) => setCoordinatorName(e.target.value)}
                  placeholder="Seu nome e cargo"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block font-extrabold text-slate-700 mb-1">Turmas de 1º a 5º Ano</label>
                <select
                  value={classesCount}
                  onChange={(e) => setClassesCount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
                >
                  <option>Até 5 turmas (Fund. I)</option>
                  <option>6 a 10 turmas</option>
                  <option>11 a 25 turmas</option>
                  <option>Rede Municipal / +25 turmas</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-extrabold text-slate-700 mb-1">E-mail Institucional *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="coordenacao@escola.com.br"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block font-extrabold text-slate-700 mb-1">WhatsApp para Implantação</label>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block font-extrabold text-slate-700 mb-1">Observações para 2027 (opcional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Previsão de início das aulas em fevereiro de 2027, interesse no treinamento de 1h para 4 professoras."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSaving ? 'Registrando...' : 'Solicitar Proposta e Iniciar Piloto de 7 Dias'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

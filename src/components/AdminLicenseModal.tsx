import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Users,
  CheckCircle2,
  AlertTriangle,
  X,
  Search,
  Plus,
  Trash2,
  Clock,
  RotateCw,
  Mail,
  Phone,
  MessageSquare,
  Check,
  FileSpreadsheet,
  Ban,
  UserCheck,
  Sparkles,
  LogIn
} from 'lucide-react';
import {
  PlatformUser,
  UserLicense,
  SupportMessage,
  subscribeToAllUsers,
  subscribeToAllLicenses,
  subscribeToSupportMessages,
  saveUserLicense,
  batchGrantHotmartLicenses,
  deleteUserLicense,
  updateSupportMessageStatus,
  deleteSupportMessage,
  normalizeLicenseDocId
} from '../lib/firebase';
import { TRIAL_DURATION_MS, calculateTrialTimeLeft } from './GlobalTrialGate';

interface AdminLicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  notify?: (msg: string) => void;
  isAdminAuthenticated?: boolean;
  adminEmail?: string | null;
}

type PlanType = 'hotmart_anual' | 'hotmart_vitalicio' | 'institucional';

interface CombinedAccountEntry {
  key: string;
  email: string;
  displayName: string;
  photoURL?: string;
  providerId?: string;
  uid?: string;
  user?: PlatformUser;
  license?: UserLicense;
  isLoggedInUser: boolean;
  isAdminAccount: boolean;
  accessCategory: 'admin' | 'active' | 'blocked' | 'trial_active' | 'trial_expired' | 'pending';
  lastActivityIso?: string;
  trialDaysLeft?: number;
}

function formatDateTimePtBr(iso?: string): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (isNaN(dt.getTime())) return '—';
  return `${dt.toLocaleDateString('pt-BR')} às ${dt.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  })}`;
}

function formatProviderLabel(providerId?: string): string {
  if (!providerId) return 'Conta';
  if (providerId.includes('google')) return 'Google';
  if (providerId.includes('password')) return 'E-mail/Senha';
  return providerId;
}

function parseFirestoreErrorMessage(err: Error): string {
  try {
    const parsed = JSON.parse(err.message);
    if (parsed?.error) return String(parsed.error);
  } catch {
    // ignore JSON parse failure
  }
  return err.message || 'Erro de permissão ao consultar o banco de dados.';
}

export const AdminLicenseModal: React.FC<AdminLicenseModalProps> = ({
  isOpen,
  onClose,
  notify = () => {},
  isAdminAuthenticated = true,
  adminEmail
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'batch' | 'messages'>('users');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [platformUsers, setPlatformUsers] = useState<PlatformUser[]>([]);
  const [licenses, setLicenses] = useState<UserLicense[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState<boolean>(true);
  const [isLoadingLicenses, setIsLoadingLicenses] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Quick grant plan
  const [quickGrantPlan, setQuickGrantPlan] = useState<PlanType>('hotmart_anual');
  const [processingEmail, setProcessingEmail] = useState<string | null>(null);

  // Batch activation state
  const [batchEmails, setBatchEmails] = useState<string>('');
  const [batchPlan, setBatchPlan] = useState<PlanType>('hotmart_anual');
  const [batchNotes, setBatchNotes] = useState<string>('Comprador Hotmart');
  const [isSavingBatch, setIsSavingBatch] = useState<boolean>(false);

  // Search filter
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'logged_in' | 'pending_or_trial' | 'active' | 'blocked'>('all');

  // Single add license form
  const [singleEmail, setSingleEmail] = useState<string>('');
  const [singleName, setSingleName] = useState<string>('');
  const [singlePlan, setSinglePlan] = useState<PlanType>('hotmart_anual');

  useEffect(() => {
    if (!isOpen) return;

    setIsLoadingUsers(true);
    setIsLoadingLicenses(true);
    setLoadError(null);

    const unsubUsers = subscribeToAllUsers(
      (data) => {
        setPlatformUsers(data);
        setIsLoadingUsers(false);
      },
      (err) => {
        setIsLoadingUsers(false);
        setLoadError(parseFirestoreErrorMessage(err));
      }
    );

    const unsubLicenses = subscribeToAllLicenses(
      (data) => {
        setLicenses(data);
        setIsLoadingLicenses(false);
      },
      (err) => {
        setIsLoadingLicenses(false);
        setLoadError((prev) => prev || parseFirestoreErrorMessage(err));
      }
    );

    const unsubMessages = subscribeToSupportMessages(
      (data) => {
        setSupportMessages(data);
      },
      (err) => {
        setLoadError((prev) => prev || parseFirestoreErrorMessage(err));
      }
    );

    return () => {
      unsubUsers();
      unsubLicenses();
      unsubMessages();
    };
  }, [isOpen]);

  const combinedEntries = useMemo<CombinedAccountEntry[]>(() => {
    const map = new Map<string, CombinedAccountEntry>();

    // 1. Add all users registered/logged in (/users)
    for (const user of platformUsers) {
      const normalizedEmail = (user.email || '').toLowerCase().trim();
      const key = normalizedEmail ? `email:${normalizedEmail}` : `uid:${user.uid}`;
      const isAdminAccount = normalizedEmail === 'chicojambs@gmail.com';

      let accessCategory: CombinedAccountEntry['accessCategory'] = isAdminAccount ? 'admin' : 'pending';
      let trialDaysLeft: number | undefined;

      if (!isAdminAccount && typeof user.trialStart === 'number') {
        const left = calculateTrialTimeLeft(user.trialStart);
        if (left.isExpired) {
          accessCategory = 'trial_expired';
          trialDaysLeft = 0;
        } else {
          accessCategory = 'trial_active';
          trialDaysLeft = Math.max(1, Math.ceil(left.totalMs / (1000 * 60 * 60 * 24)));
        }
      }

      map.set(key, {
        key,
        email: normalizedEmail,
        displayName: user.displayName || '',
        photoURL: user.photoURL,
        providerId: user.providerId,
        uid: user.uid,
        user,
        isLoggedInUser: true,
        isAdminAccount,
        accessCategory,
        lastActivityIso: user.lastLoginAt || user.updatedAt || user.createdAt,
        trialDaysLeft
      });
    }

    // 2. Merge all licenses (/licenses)
    for (const lic of licenses) {
      const normalizedEmail = (lic.email || '').toLowerCase().trim();
      const key = normalizedEmail ? `email:${normalizedEmail}` : `lic:${lic.id}`;
      const existing = map.get(key);
      const isAdminAccount = normalizedEmail === 'chicojambs@gmail.com';

      if (existing) {
        let accessCategory = existing.accessCategory;
        if (isAdminAccount) {
          accessCategory = 'admin';
        } else if (lic.status === 'active') {
          accessCategory = 'active';
        } else if (lic.status === 'blocked') {
          accessCategory = 'blocked';
        } else if (lic.status === 'trial' && existing.accessCategory === 'pending') {
          accessCategory = 'trial_active';
        }

        map.set(key, {
          ...existing,
          displayName: existing.displayName || lic.displayName || '',
          license: lic,
          accessCategory
        });
      } else {
        let accessCategory: CombinedAccountEntry['accessCategory'] = 'pending';
        if (isAdminAccount) accessCategory = 'admin';
        else if (lic.status === 'active') accessCategory = 'active';
        else if (lic.status === 'blocked') accessCategory = 'blocked';
        else if (lic.status === 'trial') accessCategory = 'trial_active';

        map.set(key, {
          key,
          email: normalizedEmail,
          displayName: lic.displayName || '',
          license: lic,
          isLoggedInUser: false,
          isAdminAccount,
          accessCategory,
          lastActivityIso: lic.updatedAt || lic.createdAt
        });
      }
    }

    const list = Array.from(map.values());
    list.sort((a, b) => {
      // Prioritize logged-in users waiting for approval / active users, sorted by latest activity
      const timeA = new Date(a.lastActivityIso || 0).getTime();
      const timeB = new Date(b.lastActivityIso || 0).getTime();
      if (timeB !== timeA) return timeB - timeA;
      return a.email.localeCompare(b.email);
    });
    return list;
  }, [platformUsers, licenses]);

  if (!isOpen) return null;

  const pendingMessagesCount = supportMessages.filter((m) => m.status === 'pending').length;
  const loggedInCount = combinedEntries.filter((e) => e.isLoggedInUser).length;
  const activeCount = combinedEntries.filter((e) => e.accessCategory === 'active').length;
  const blockedCount = combinedEntries.filter((e) => e.accessCategory === 'blocked').length;
  const pendingOrTrialCount = combinedEntries.filter(
    (e) =>
      e.accessCategory === 'pending' ||
      e.accessCategory === 'trial_active' ||
      e.accessCategory === 'trial_expired'
  ).length;

  const filteredEntries = combinedEntries.filter((entry) => {
    const q = searchTerm.toLowerCase().trim();
    const matchSearch =
      !q ||
      entry.email.toLowerCase().includes(q) ||
      entry.displayName.toLowerCase().includes(q) ||
      (entry.uid && entry.uid.toLowerCase().includes(q)) ||
      (entry.license?.notes && entry.license.notes.toLowerCase().includes(q));

    const matchStatus =
      filterStatus === 'all' ||
      (filterStatus === 'logged_in' && entry.isLoggedInUser) ||
      (filterStatus === 'active' && entry.accessCategory === 'active') ||
      (filterStatus === 'blocked' && entry.accessCategory === 'blocked') ||
      (filterStatus === 'pending_or_trial' &&
        (entry.accessCategory === 'pending' ||
          entry.accessCategory === 'trial_active' ||
          entry.accessCategory === 'trial_expired'));

    return matchSearch && matchStatus;
  });

  const handleGrantAccess = async (entry: CombinedAccountEntry, planOverride?: PlanType) => {
    if (!entry.email) {
      notify('Esta conta não possui um e-mail registrado para vincular a licença.');
      return;
    }

    const planToUse =
      planOverride ||
      (entry.license?.plan && entry.license.plan !== 'trial'
        ? (entry.license.plan as PlanType)
        : quickGrantPlan);

    setProcessingEmail(entry.email);
    try {
      await saveUserLicense({
        ...(entry.license || {}),
        email: entry.email,
        displayName: entry.displayName || entry.license?.displayName || '',
        status: 'active',
        plan: planToUse,
        grantedBy: 'admin',
        notes: entry.license?.notes || 'Acesso liberado pelo Administrador na lista de usuários'
      });
      notify(`✓ Acesso liberado para ${entry.email}! O desbloqueio ocorre em tempo real.`);
    } catch (err) {
      console.error('Erro ao liberar acesso:', err);
      notify('Não foi possível liberar o acesso. Verifique se você está logado como administrador.');
    } finally {
      setProcessingEmail(null);
    }
  };

  const handleBlockAccess = async (entry: CombinedAccountEntry) => {
    if (!entry.email) return;
    setProcessingEmail(entry.email);
    try {
      await saveUserLicense({
        ...(entry.license || {}),
        email: entry.email,
        displayName: entry.displayName || entry.license?.displayName || '',
        status: 'blocked',
        plan: entry.license?.plan || 'trial',
        grantedBy: 'admin',
        notes: entry.license?.notes || 'Acesso bloqueado pelo Administrador'
      });
      notify(`Acesso de ${entry.email} bloqueado.`);
    } catch (err) {
      console.error('Erro ao bloquear acesso:', err);
      notify('Não foi possível bloquear o acesso.');
    } finally {
      setProcessingEmail(null);
    }
  };

  const handleDeleteLicense = async (entry: CombinedAccountEntry) => {
    const targetId = entry.license?.id || (entry.email ? normalizeLicenseDocId(entry.email) : '');
    if (!targetId) return;
    try {
      await deleteUserLicense(targetId);
      setConfirmDeleteId(null);
      notify(`Licença de ${entry.email} removida.`);
    } catch (err) {
      console.error('Erro ao excluir licença:', err);
      notify('Falha ao remover a licença.');
    }
  };

  const handleBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchEmails.trim()) {
      notify('Por favor, cole ao menos um endereço de e-mail.');
      return;
    }

    setIsSavingBatch(true);
    try {
      const res = await batchGrantHotmartLicenses(batchEmails, batchPlan, batchNotes);
      notify(`✓ Sucesso! ${res.added} licenças de compradores ativadas com sucesso.`);
      setBatchEmails('');
      setActiveTab('users');
    } catch (err) {
      console.error('Erro ao liberar licenças em lote:', err);
      notify('Ocorreu um erro ao processar os e-mails.');
    } finally {
      setIsSavingBatch(false);
    }
  };

  const handleAddSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleEmail.trim()) return;

    try {
      await saveUserLicense({
        email: singleEmail.trim(),
        displayName: singleName.trim(),
        status: 'active',
        plan: singlePlan,
        notes: 'Liberado individualmente pelo Administrador'
      });
      notify(`✓ Acesso para ${singleEmail.trim()} liberado com sucesso!`);
      setSingleEmail('');
      setSingleName('');
    } catch (err) {
      console.error('Erro ao adicionar licença:', err);
      notify('Falha ao registrar licença.');
    }
  };

  const handleApproveFromSupport = async (msg: SupportMessage) => {
    try {
      await saveUserLicense({
        email: msg.email,
        displayName: msg.name,
        status: 'active',
        plan: 'hotmart_anual',
        hotmartCode: msg.hotmartCode,
        notes: `Liberado a partir de ticket de suporte (#${msg.id})`
      });
      await updateSupportMessageStatus(msg.id, 'resolved');
      notify(`✓ Licença liberada com sucesso para ${msg.email}! O comprador já pode acessar normalmente.`);
    } catch (err) {
      console.error('Erro ao liberar licença do suporte:', err);
      notify('Falha ao liberar licença do comprador.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-5xl w-full p-5 sm:p-7 shadow-2xl space-y-5 my-6 max-h-[92vh] overflow-y-auto border border-emerald-200">
        {/* CABEÇALHO */}
        <div className="flex items-start justify-between border-b border-emerald-100 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black shadow-inner border border-emerald-300 shrink-0">
              <ShieldCheck className="w-6 h-6 text-emerald-700" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-lg">
                  Painel do Administrador Mestre
                </span>
                <span className="text-xs text-slate-600 font-bold hidden sm:inline">
                  • {adminEmail || 'chicojambs@gmail.com'}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
                Usuários da Plataforma &amp; Liberação de Acesso
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-emerald-50 text-slate-500 hover:text-emerald-900 transition cursor-pointer"
            aria-label="Fechar painel de usuários e licenças"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ALERTA DE AUTENTICAÇÃO / PERMISSÃO FIRESTORE */}
        {(!isAdminAuthenticated || loadError) && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-black text-sm text-amber-950">
                {!isAdminAuthenticated
                  ? 'Entre com a conta Google verificada do Administrador para carregar e liberar usuários'
                  : 'Não foi possível carregar a lista completa do banco de dados'}
              </p>
              <p className="text-slate-700 leading-relaxed">
                {!isAdminAuthenticated
                  ? 'Para listar usuários conectados e gravar licenças no Firestore, é necessário estar autenticado com a conta Google verificada chicojambs@gmail.com.'
                  : `Detalhe técnico: ${loadError}`}
              </p>
            </div>
          </div>
        )}

        {/* NAVEGAÇÃO DE ABAS INTERNAS */}
        <div className="flex flex-wrap items-center gap-2 border-b border-emerald-100 pb-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-2 text-xs font-black rounded-xl transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'users'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Usuários &amp; Acessos ({combinedEntries.length})</span>
            {pendingOrTrialCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-lg text-[10px] font-black ${
                  activeTab === 'users'
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-200 text-emerald-950'
                }`}
              >
                {pendingOrTrialCount} aguardando
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('batch')}
            className={`px-3.5 py-2 text-xs font-black rounded-xl transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'batch'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Liberar em Lote (Hotmart)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className={`px-3.5 py-2 text-xs font-black rounded-xl transition flex items-center gap-2 cursor-pointer relative ${
              activeTab === 'messages'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Mensagens de Suporte ({supportMessages.length})</span>
            {pendingMessagesCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-rose-500 text-white font-black text-[10px] flex items-center justify-center animate-pulse">
                {pendingMessagesCount}
              </span>
            )}
          </button>
        </div>

        {/* ==========================================
            ABA 1: LISTA COMPLETA DE USUÁRIOS E LICENÇAS
        ========================================== */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            {/* CARDS DE RESUMO */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                <div className="text-[11px] font-bold text-emerald-900">Logados na Plataforma</div>
                <div className="text-xl font-black text-emerald-950 mt-0.5">{loggedInCount}</div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <div className="text-[11px] font-bold text-amber-900">Em Teste / Aguardando</div>
                <div className="text-xl font-black text-amber-950 mt-0.5">{pendingOrTrialCount}</div>
              </div>
              <div className="bg-emerald-100/70 border border-emerald-300 rounded-xl p-3">
                <div className="text-[11px] font-bold text-emerald-900">Acesso Liberado</div>
                <div className="text-xl font-black text-emerald-950 mt-0.5">{activeCount}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="text-[11px] font-bold text-slate-700">Bloqueados</div>
                <div className="text-xl font-black text-slate-900 mt-0.5">{blockedCount}</div>
              </div>
            </div>

            {/* LIBERAÇÃO RÁPIDA INDIVIDUAL + PLANO PADRÃO */}
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  Liberar usuário pelo e-mail ou escolher plano para liberação rápida
                </span>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-bold text-emerald-900 whitespace-nowrap">
                    Plano ao clicar em Liberar:
                  </label>
                  <select
                    value={quickGrantPlan}
                    onChange={(e) => setQuickGrantPlan(e.target.value as PlanType)}
                    className="px-2.5 py-1 text-xs bg-white border border-emerald-300 rounded-xl font-bold text-emerald-950 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="hotmart_anual">Plano Anual Hotmart</option>
                    <option value="hotmart_vitalicio">Plano Vitalício Hotmart</option>
                    <option value="institucional">Licença Institucional</option>
                  </select>
                </div>
              </div>

              <form onSubmit={handleAddSingle} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  placeholder="E-mail da usuária ou comprador..."
                  value={singleEmail}
                  onChange={(e) => setSingleEmail(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-white border border-emerald-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                />
                <input
                  type="text"
                  placeholder="Nome (opcional)..."
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  className="w-full sm:w-44 px-3 py-2 text-xs bg-white border border-emerald-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                />
                <select
                  value={singlePlan}
                  onChange={(e) => setSinglePlan(e.target.value as PlanType)}
                  className="px-3 py-2 text-xs bg-white border border-emerald-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                >
                  <option value="hotmart_anual">Anual</option>
                  <option value="hotmart_vitalicio">Vitalício</option>
                  <option value="institucional">Institucional</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Liberar E-mail</span>
                </button>
              </form>
            </div>

            {/* FILTROS E PESQUISA */}
            <div className="flex flex-col lg:flex-row gap-2.5 justify-between items-stretch lg:items-center bg-emerald-50/50 p-3 rounded-2xl border border-emerald-200">
              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-emerald-700 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar por nome, e-mail ou ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-emerald-200 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilterStatus('all')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-xl transition cursor-pointer ${
                    filterStatus === 'all'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white text-emerald-950 border border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  Todos ({combinedEntries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('logged_in')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-xl transition cursor-pointer ${
                    filterStatus === 'logged_in'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white text-emerald-950 border border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  Logados ({loggedInCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('pending_or_trial')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-xl transition cursor-pointer ${
                    filterStatus === 'pending_or_trial'
                      ? 'bg-amber-600 text-white'
                      : 'bg-white text-amber-950 border border-amber-200 hover:bg-amber-50'
                  }`}
                >
                  Aguardando / Teste ({pendingOrTrialCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('active')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-xl transition cursor-pointer ${
                    filterStatus === 'active'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white text-emerald-950 border border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  Liberados ({activeCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('blocked')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-xl transition cursor-pointer ${
                    filterStatus === 'blocked'
                      ? 'bg-rose-700 text-white'
                      : 'bg-white text-rose-900 border border-rose-200 hover:bg-rose-50'
                  }`}
                >
                  Bloqueados ({blockedCount})
                </button>
              </div>
            </div>

            {/* TABELA UNIFICADA DE USUÁRIOS E LICENÇAS */}
            <div className="border border-emerald-200 rounded-2xl overflow-x-auto shadow-xs">
              <table className="w-full text-left text-xs border-collapse min-w-[680px]">
                <thead className="bg-emerald-100/80 border-b border-emerald-200 text-emerald-950 font-black">
                  <tr>
                    <th className="p-3">Usuário / E-mail</th>
                    <th className="p-3">Origem &amp; Último Acesso</th>
                    <th className="p-3">Status de Acesso</th>
                    <th className="p-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100 bg-white">
                  {(isLoadingUsers || isLoadingLicenses) && combinedEntries.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-xs text-slate-600">
                        <div className="inline-flex items-center gap-2 font-bold text-emerald-800">
                          <RotateCw className="w-4 h-4 animate-spin" />
                          <span>Carregando usuários da plataforma...</span>
                        </div>
                      </td>
                    </tr>
                  )}

                  {filteredEntries.map((entry) => {
                    const isBusy = processingEmail !== null && processingEmail === entry.email;
                    return (
                      <tr key={entry.key} className="hover:bg-emerald-50/40 transition">
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            {entry.photoURL ? (
                              <img
                                src={entry.photoURL}
                                alt={entry.displayName || entry.email}
                                className="w-8 h-8 rounded-full border border-emerald-300 shrink-0 object-cover"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center justify-center font-black text-xs shrink-0">
                                {(entry.displayName || entry.email || 'U')[0].toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-extrabold text-slate-900 truncate">
                                {entry.displayName || entry.email || `UID: ${entry.uid}`}
                              </div>
                              {entry.email && (
                                <div className="text-[11px] font-mono font-semibold text-emerald-800 truncate">
                                  {entry.email}
                                </div>
                              )}
                              {entry.license?.notes && (
                                <div className="text-[10px] text-slate-500 italic truncate max-w-[260px]">
                                  {entry.license.notes}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="p-3">
                          <div className="space-y-0.5">
                            {entry.isLoggedInUser ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-200">
                                <LogIn className="w-3 h-3 text-emerald-700" />
                                Conectada ({formatProviderLabel(entry.providerId)})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
                                Pré-cadastrada (ainda não logou)
                              </span>
                            )}
                            <div className="text-[10px] text-slate-500 font-medium">
                              {formatDateTimePtBr(entry.lastActivityIso)}
                            </div>
                          </div>
                        </td>

                        <td className="p-3">
                          {entry.accessCategory === 'admin' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-950 bg-emerald-200 px-2.5 py-0.5 rounded-full border border-emerald-400">
                              <ShieldCheck className="w-3 h-3 text-emerald-800" />
                              Admin Master
                            </span>
                          ) : entry.accessCategory === 'active' ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                                <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                                Acesso Liberado
                              </span>
                              {entry.license?.plan && (
                                <div className="text-[10px] font-bold text-slate-600 uppercase">
                                  {entry.license.plan.replace('_', ' ')}
                                </div>
                              )}
                            </div>
                          ) : entry.accessCategory === 'blocked' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-rose-800 bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-300">
                              <Ban className="w-3 h-3 text-rose-700" />
                              Bloqueado
                            </span>
                          ) : entry.accessCategory === 'trial_active' ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                                <Clock className="w-3 h-3 text-amber-700" />
                                Em Teste ({entry.trialDaysLeft ?? 7}d restantes)
                              </span>
                              {entry.user?.trialStart && (
                                <div className="text-[10px] text-slate-500">
                                  Expira em {new Date(entry.user.trialStart + TRIAL_DURATION_MS).toLocaleDateString('pt-BR')}
                                </div>
                              )}
                            </div>
                          ) : entry.accessCategory === 'trial_expired' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-rose-900 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-300">
                              <AlertTriangle className="w-3 h-3 text-rose-700" />
                              Teste Expirado (Sem Licença)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-300">
                              Aguardando Liberação
                            </span>
                          )}
                        </td>

                        <td className="p-3 text-right">
                          {entry.isAdminAccount ? (
                            <span className="text-[11px] font-bold text-emerald-700">Acesso Total</span>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                              {entry.accessCategory !== 'active' && entry.email && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleGrantAccess(entry)}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black cursor-pointer transition flex items-center gap-1 shadow-2xs disabled:opacity-60"
                                  title="Liberar acesso completo imediatamente"
                                >
                                  <UserCheck className="w-3.5 h-3.5" />
                                  <span>{isBusy ? 'Salvando...' : 'Liberar Acesso'}</span>
                                </button>
                              )}

                              {entry.accessCategory !== 'blocked' && entry.email && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleBlockAccess(entry)}
                                  className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 rounded-xl text-[11px] font-bold cursor-pointer border border-rose-200 transition disabled:opacity-60"
                                  title="Bloquear acesso desta conta"
                                >
                                  Bloquear
                                </button>
                              )}

                              {entry.license && (
                                confirmDeleteId === entry.key ? (
                                  <span className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteLicense(entry)}
                                      className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                                    >
                                      Confirmar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold cursor-pointer"
                                    >
                                      Cancelar
                                    </button>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(entry.key)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                                    title="Remover registro de licença"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {!isLoadingUsers && !isLoadingLicenses && filteredEntries.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-xs text-slate-500 space-y-1">
                        <div className="font-bold text-slate-700">
                          Nenhum usuário ou licença encontrado com os filtros atuais.
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Assim que um usuário acessar a plataforma logado, ele aparecerá automaticamente aqui para liberação.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==========================================
            ABA 2: LIBERAR COMPRADORES EM LOTE
        ========================================== */}
        {activeTab === 'batch' && (
          <div className="space-y-4">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-1">
              <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                Como funciona a liberação automática em lote
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed">
                Copie a coluna de e-mails dos seus compradores na Hotmart e cole no campo abaixo. Ao salvar, qualquer comprador que acessar o aplicativo com aquele e-mail (via Google ou e-mail/senha) terá o acesso premium liberado imediatamente!
              </p>
            </div>

            <form onSubmit={handleBatchSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  E-mails dos Compradores (um por linha ou separados por vírgula)
                </label>
                <textarea
                  required
                  rows={6}
                  value={batchEmails}
                  onChange={(e) => setBatchEmails(e.target.value)}
                  placeholder={'professora.maria@escola.com\njoao.silva@gmail.com\ncoordenacao.pedagogica@colegio.com.br'}
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-300 rounded-2xl font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Plano a Liberar</label>
                  <select
                    value={batchPlan}
                    onChange={(e) => setBatchPlan(e.target.value as PlanType)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="hotmart_anual">Plano Anual Hotmart</option>
                    <option value="hotmart_vitalicio">Plano Vitalício Hotmart</option>
                    <option value="institucional">Licença Escolar / Institucional</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Observação / Lote</label>
                  <input
                    type="text"
                    value={batchNotes}
                    onChange={(e) => setBatchNotes(e.target.value)}
                    placeholder="Ex: Turma Novembro 2026 - Hotmart"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingBatch}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  {isSavingBatch ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin text-white" />
                      <span>Processando Licenças...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 text-emerald-100" />
                      <span>Liberar Acesso Imediato para estes Compradores</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==========================================
            ABA 3: MENSAGENS DE SUPORTE DOS COMPRADORES
        ========================================== */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-950 space-y-1">
              <span className="font-black uppercase flex items-center gap-1.5 text-amber-900">
                <MessageSquare className="w-4 h-4 text-amber-700" />
                Mensagens Enviadas na Tela de Login
              </span>
              <p className="text-slate-700 leading-relaxed">
                Estes são compradores da Hotmart que relataram dificuldades para acessar a plataforma. Você pode aprovar a licença deles com um único clique no botão <strong>"Aprovar Licença Agora"</strong>.
              </p>
            </div>

            <div className="space-y-3">
              {supportMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-4 rounded-2xl border transition space-y-2 ${
                    msg.status === 'pending'
                      ? 'bg-white border-amber-300 shadow-xs ring-1 ring-amber-200'
                      : 'bg-slate-50 border-slate-200 opacity-80'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 text-sm">{msg.name}</span>
                        {msg.status === 'pending' ? (
                          <span className="text-[10px] font-black uppercase text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                            Pendente
                          </span>
                        ) : (
                          <span className="text-[10px] font-black uppercase text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                            ✓ Resolvido
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-mono font-bold text-emerald-800 mt-0.5">{msg.email}</div>
                    </div>

                    <div className="text-right text-[11px] text-slate-500">
                      <div>
                        {new Date(msg.createdAt).toLocaleDateString('pt-BR')} às{' '}
                        {new Date(msg.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {msg.hotmartCode && (
                        <div className="font-mono font-bold text-slate-700">Transação: {msg.hotmartCode}</div>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-800 bg-slate-50/80 p-2.5 rounded-xl border border-slate-200 font-medium leading-relaxed">
                    "{msg.message}"
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <div className="flex items-center gap-2">
                      {msg.phone && (
                        <a
                          href={`https://api.whatsapp.com/send?phone=${msg.phone.replace(/\D/g, '')}&text=${encodeURIComponent(`Olá ${msg.name}, sou o administrador da plataforma Escreva+!`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 rounded-lg font-bold flex items-center gap-1 border border-emerald-300 cursor-pointer"
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-700" />
                          <span>WhatsApp: {msg.phone}</span>
                        </a>
                      )}
                      <a
                        href={`mailto:${msg.email}?subject=${encodeURIComponent('Acesso Liberado - Plataforma Escreva+')}`}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold flex items-center gap-1 border border-slate-300 cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5 text-slate-600" />
                        <span>E-mail</span>
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      {msg.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleApproveFromSupport(msg)}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-98"
                        >
                          <Check className="w-3.5 h-3.5 text-white" />
                          <span>Aprovar Licença Agora</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSupportMessage(msg.id);
                          notify('Mensagem excluída.');
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                        title="Excluir mensagem"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {supportMessages.length === 0 && (
                <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h5 className="text-xs font-bold text-slate-800">Nenhuma mensagem pendente</h5>
                  <p className="text-[11px] text-slate-500">Todas as dúvidas e solicitações de compradores foram atendidas.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

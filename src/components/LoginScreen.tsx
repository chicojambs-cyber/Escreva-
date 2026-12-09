import React, { useState } from 'react';
import { 
  LogIn, 
  UserPlus, 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  Sparkles, 
  ShieldCheck, 
  BookOpen, 
  Gamepad2, 
  FileCheck2, 
  Route, 
  RotateCw, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  HelpCircle,
  ChevronDown,
  Play
} from 'lucide-react';
import { 
  loginWithGoogle, 
  loginWithEmail, 
  registerWithEmail, 
  resetPassword, 
  getAuthErrorMessage 
} from '../lib/firebase';
import { BuyerSupportModal } from './BuyerSupportModal';
import { PrivacyTermsModal } from './LgpdModals';

interface LoginScreenProps {
  onContinueAsGuest: () => void;
  onOpenDemo?: () => void;
  onLoginSuccess?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onContinueAsGuest,
  onOpenDemo,
  onLoginSuccess,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showEmailAccordion, setShowEmailAccordion] = useState<boolean>(false);
  
  // Form fields
  const [displayName, setDisplayName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  
  // Reset password state
  const [isResetOpen, setIsResetOpen] = useState<boolean>(false);
  const [resetEmail, setResetEmail] = useState<string>('');
  const [resetSuccessMsg, setResetSuccessMsg] = useState<string | null>(null);

  // Buyer support & LGPD modal state
  const [isSupportOpen, setIsSupportOpen] = useState<boolean>(false);
  const [legalModalTab, setLegalModalTab] = useState<'privacy' | 'terms' | null>(null);

  // Status and error states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'email' | 'reset' | null>(null);
  const [errorInfo, setErrorInfo] = useState<{
    title: string;
    message: string;
    code?: string;
    isPopupBlocked?: boolean;
  } | null>(null);

  // Handle Google Login
  const handleGoogleAuth = async () => {
    setIsLoading(true);
    setLoadingProvider('google');
    setErrorInfo(null);
    try {
      await loginWithGoogle();
      if (onLoginSuccess) onLoginSuccess();
    } catch (err: unknown) {
      const errFormatted = getAuthErrorMessage(err);
      setErrorInfo(errFormatted);
    } finally {
      setIsLoading(false);
      setLoadingProvider(null);
    }
  };

  // Handle Email/Password Form Submit (Login or Register)
  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorInfo(null);

    if (!email.trim() || !password) {
      setErrorInfo({
        title: 'Campos Obrigatórios',
        message: 'Por favor, preencha o e-mail e a senha para continuar.',
      });
      return;
    }

    if (authMode === 'register') {
      if (password.length < 6) {
        setErrorInfo({
          title: 'Senha Muito Curta',
          message: 'A sua senha de professor deve possuir pelo menos 6 caracteres.',
        });
        return;
      }
      if (password !== confirmPassword) {
        setErrorInfo({
          title: 'Senhas Não Conferem',
          message: 'A confirmação de senha é diferente da senha informada. Digite novamente.',
        });
        return;
      }
    }

    setIsLoading(true);
    setLoadingProvider('email');

    try {
      if (authMode === 'login') {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password, displayName);
      }
      if (onLoginSuccess) onLoginSuccess();
    } catch (err: unknown) {
      const errFormatted = getAuthErrorMessage(err);
      setErrorInfo(errFormatted);
    } finally {
      setIsLoading(false);
      setLoadingProvider(null);
    }
  };

  // Handle Password Reset Request
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      setErrorInfo({
        title: 'E-mail Obrigatório',
        message: 'Informe o e-mail cadastrado para enviarmos as instruções de redefinição.',
      });
      return;
    }

    setIsLoading(true);
    setLoadingProvider('reset');
    setErrorInfo(null);
    setResetSuccessMsg(null);

    try {
      await resetPassword(resetEmail);
      setResetSuccessMsg(
        `Enviamos um e-mail de recuperação para "${resetEmail}". Verifique sua caixa de entrada e pasta de spam para criar uma nova senha.`
      );
    } catch (err: unknown) {
      const errFormatted = getAuthErrorMessage(err);
      setErrorInfo(errFormatted);
    } finally {
      setIsLoading(false);
      setLoadingProvider(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50/50 to-emerald-100 flex flex-col justify-between text-slate-900 font-sans selection:bg-emerald-200">
      
      {/* BARRA SUPERIOR DISCRETA COM IDENTIDADE */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-xs border border-emerald-500">
            E+
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-lg text-emerald-950 tracking-tight">Escreva+</span>
              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 bg-emerald-200/80 text-emerald-900 rounded-md">
                Plataforma do Professor
              </span>
            </div>
            <p className="text-[10px] font-bold text-slate-500">
              Intervenção Textual &amp; Alfabetização Ativa
            </p>
          </div>
        </div>

        <button
          onClick={onContinueAsGuest}
          className="text-xs font-extrabold text-emerald-800 hover:text-emerald-950 px-3 py-1.5 rounded-xl hover:bg-emerald-100/70 transition flex items-center gap-1 cursor-pointer"
          title="Experimentar o aplicativo sem necessidade de login prévio"
        >
          <span>Modo Visitante</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </header>

      {/* ÁREA CENTRAL PRINCIPAL */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-8 flex-1 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          
          {/* COLUNA ESQUERDA: APRESENTAÇÃO PEDAGÓGICA E DESTAQUES */}
          <div className="lg:col-span-6 space-y-5 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black uppercase tracking-wider border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>Educação Baseada em Evidências</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-black text-emerald-950 tracking-tight leading-tight">
                Diagnóstico, trilhas e jogos de alfabetização para sua turma.
              </h1>
              <p className="text-sm text-slate-700 font-medium leading-relaxed">
                Acesse seu painel com turmas isoladas, acompanhamento individual da 
                <strong> Psicogênese da Escrita</strong> e dezenas de atividades 
                <strong> 100% no papel e caneta</strong> prontas para impressão A4.
              </p>
            </div>

            {/* CARTÕES DE VANTAGENS DO PROFESSOR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="bg-white/80 p-3.5 rounded-2xl border border-emerald-100 shadow-2xs space-y-1">
                <div className="flex items-center gap-2 text-emerald-800 font-black text-xs">
                  <Route className="w-4 h-4 text-emerald-600" />
                  <span>Trilhas Adaptativas</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Intervenções personalizadas para cada hipótese de escrita do aluno.
                </p>
              </div>

              <div className="bg-white/80 p-3.5 rounded-2xl border border-emerald-100 shadow-2xs space-y-1">
                <div className="flex items-center gap-2 text-emerald-800 font-black text-xs">
                  <Gamepad2 className="w-4 h-4 text-emerald-600" />
                  <span>Jogos Coletivos</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Bingo Silábico, Cruzadinhas, Stop e Roleta em formato econômico para impressão.
                </p>
              </div>

              <div className="bg-white/80 p-3.5 rounded-2xl border border-emerald-100 shadow-2xs space-y-1">
                <div className="flex items-center gap-2 text-emerald-800 font-black text-xs">
                  <FileCheck2 className="w-4 h-4 text-emerald-600" />
                  <span>Impressão A4 Perfeita</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Folhas organizadas com bordas nítidas e aproveitamento de 1 ou 2 por folha.
                </p>
              </div>

              <div className="bg-white/80 p-3.5 rounded-2xl border border-emerald-100 shadow-2xs space-y-1">
                <div className="flex items-center gap-2 text-emerald-800 font-black text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Banco Seguro e Isolado</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Dados dos seus alunos protegidos no Firestore e sincronizados em qualquer tela.
                </p>
              </div>
            </div>
          </div>

          {/* COLUNA DIREITA: CARD DE LOGIN SIMPLIFICADO (GOOGLE + DEMONSTRAÇÃO + ACORDEÃO) */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl shadow-xl border border-emerald-200 p-6 sm:p-7 space-y-5">
              
              {/* CABEÇALHO DO CARD */}
              <div className="text-center space-y-1.5">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-lg mb-2 shadow-inner border border-emerald-200">
                  <LogIn className="w-6 h-6 text-emerald-700" />
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Comece agora no Escreva+
                </h2>
                <p className="text-xs text-slate-600 font-medium">
                  Entre com sua conta Google para salvar turmas na nuvem ou explore a turma de exemplo em 1 clique.
                </p>
              </div>

              {/* AÇÕES PRINCIPAIS (MAX 2 BOTÕES EM DESTAQUE) */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  disabled={isLoading}
                  className={`w-full min-h-[48px] py-3 px-4 bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm rounded-xl border-2 border-slate-300 shadow-xs flex items-center justify-center gap-3 transition cursor-pointer active:scale-99 ${
                    isLoading && loadingProvider === 'google' ? 'opacity-70 cursor-wait' : ''
                  }`}
                >
                  {isLoading && loadingProvider === 'google' ? (
                    <RotateCw className="w-4 h-4 animate-spin text-emerald-600" />
                  ) : (
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  )}
                  <span>
                    {isLoading && loadingProvider === 'google'
                      ? 'Conectando ao Google...'
                      : 'Continuar com o Google'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onOpenDemo || onContinueAsGuest}
                  className="w-full min-h-[48px] py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Play className="w-4 h-4 shrink-0" />
                  <span>Ver demonstração sem cadastro</span>
                </button>
              </div>

              {/* MENSAGEM DE ERRO AMIGÁVEL */}
              {errorInfo && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 space-y-2.5 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-black text-rose-950">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{errorInfo.title}</span>
                    </div>
                    <p className="leading-relaxed text-rose-800">{errorInfo.message}</p>
                  </div>

                  <div className="border-t border-rose-200/80 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsSupportOpen(true)}
                      className="w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4 text-emerald-200" />
                      <span>Comprou na Hotmart? Falar com o Administrador</span>
                    </button>
                  </div>
                </div>
              )}

              {/* ACORDEÃO RECOLHÍVEL: E-MAIL, CADASTRO E CLIENTES EXISTENTES */}
              <div className="border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setShowEmailAccordion((prev) => !prev)}
                  aria-expanded={showEmailAccordion}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 text-xs font-extrabold text-slate-800 transition cursor-pointer"
                >
                  <span>Entrar com e-mail, criar conta ou já sou cliente</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-600 transition-transform ${
                      showEmailAccordion ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showEmailAccordion && (
                  <div className="mt-3 space-y-4 pt-2">
                    <form onSubmit={handleEmailAuthSubmit} className="space-y-3">
                      {authMode === 'register' && (
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-700 block">
                            Nome Completo do(a) Professor(a)
                          </label>
                          <div className="relative">
                            <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              placeholder="Ex: Profª Ana Maria Souza"
                              value={displayName}
                              onChange={(e) => setDisplayName(e.target.value)}
                              required
                              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition"
                            />
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 block">
                          Endereço de E-mail
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            placeholder="professor@escola.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700 block">
                            Senha
                          </label>
                          {authMode === 'login' && (
                            <button
                              type="button"
                              onClick={() => {
                                setResetEmail(email);
                                setIsResetOpen(true);
                                setResetSuccessMsg(null);
                              }}
                              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                            >
                              Esqueci minha senha
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Mínimo de 6 caracteres"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                            className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                            title={showPassword ? 'Ocultar senha' : 'Ver senha'}
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {authMode === 'register' && (
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-700 block">
                            Confirme sua Senha
                          </label>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              placeholder="Repita a mesma senha"
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              required
                              autoComplete="new-password"
                              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition"
                            />
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer ${
                          isLoading && loadingProvider === 'email' ? 'opacity-70 cursor-wait' : ''
                        }`}
                      >
                        {isLoading && loadingProvider === 'email' ? (
                          <>
                            <RotateCw className="w-4 h-4 animate-spin text-white" />
                            <span>Processando acesso...</span>
                          </>
                        ) : authMode === 'login' ? (
                          <>
                            <LogIn className="w-4 h-4" />
                            <span>Entrar com E-mail</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-4 h-4" />
                            <span>Cadastrar e Começar</span>
                          </>
                        )}
                      </button>
                    </form>

                    <div className="text-center text-xs text-slate-600 font-medium">
                      {authMode === 'login' ? (
                        <p>
                          Ainda não tem conta?{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode('register');
                              setErrorInfo(null);
                            }}
                            className="font-black text-emerald-700 hover:text-emerald-900 underline underline-offset-2 cursor-pointer"
                          >
                            Criar conta com e-mail
                          </button>
                        </p>
                      ) : (
                        <p>
                          Já possui uma conta?{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode('login');
                              setErrorInfo(null);
                            }}
                            className="font-black text-emerald-700 hover:text-emerald-900 underline underline-offset-2 cursor-pointer"
                          >
                            Fazer login
                          </button>
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex flex-col gap-2 text-center">
                      <button
                        type="button"
                        onClick={onContinueAsGuest}
                        className="text-xs font-bold text-slate-700 hover:text-slate-950 underline cursor-pointer"
                      >
                        Abrir espaço vazio sem dados de exemplo (Modo Visitante)
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsSupportOpen(true)}
                        className="text-xs font-bold text-emerald-800 hover:text-emerald-950 inline-flex items-center justify-center gap-1.5 cursor-pointer underline"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Comprou na Hotmart ou é escola piloto? Falar com o Administrador</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* MODAL DE SUPORTE AO COMPRADOR HOTMART */}
      <BuyerSupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
        initialEmail={email || resetEmail}
      />

      {/* MODAL DE RECUPERAÇÃO DE SENHA */}
      {isResetOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-emerald-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  🔑
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">Recuperar Senha</h3>
                  <span className="text-[11px] text-slate-500 font-medium">Enviaremos um link de redefinição</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsResetOpen(false);
                  setResetSuccessMsg(null);
                }}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold px-2 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {resetSuccessMsg ? (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-black text-emerald-950">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>E-mail Enviado com Sucesso!</span>
                </div>
                <p className="leading-relaxed">{resetSuccessMsg}</p>
                <button
                  onClick={() => setIsResetOpen(false)}
                  className="w-full mt-2 py-2 bg-emerald-600 text-white font-bold rounded-lg text-xs hover:bg-emerald-700 cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} className="space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Digite seu e-mail cadastrado. Você receberá um link seguro do Firebase para criar uma nova senha.
                </p>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">
                    Seu E-mail Cadastrado
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="professor@escola.com"
                      required
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsResetOpen(false)}
                    className="px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    {isLoading && loadingProvider === 'reset' ? (
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Mail className="w-3.5 h-3.5" />
                    )}
                    <span>Enviar Link de Redefinição</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* RODAPÉ COM LINKS LGPD */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 text-center text-[11px] text-slate-600 font-medium border-t border-emerald-100/60 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>Escreva+ • Plataforma de Intervenção Textual (1º ao 5º ano EF)</p>
        <div className="flex flex-wrap items-center justify-center gap-3 font-bold text-emerald-800">
          <button
            type="button"
            onClick={() => setLegalModalTab('privacy')}
            className="underline hover:text-emerald-950 cursor-pointer"
          >
            Política de Privacidade (LGPD)
          </button>
          <button
            type="button"
            onClick={() => setLegalModalTab('terms')}
            className="underline hover:text-emerald-950 cursor-pointer"
          >
            Termos de Uso
          </button>
          <span className="text-slate-500">Encarregado de Dados (DPO): [a preencher]</span>
        </div>
      </footer>

      <PrivacyTermsModal
        isOpen={legalModalTab !== null}
        initialTab={legalModalTab || 'privacy'}
        onClose={() => setLegalModalTab(null)}
      />

    </div>
  );
};

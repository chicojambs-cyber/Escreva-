import React, { useState } from 'react';
import {
  MessageSquare,
  Mail,
  Send,
  CheckCircle2,
  AlertTriangle,
  X,
  RotateCw,
  Phone,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  Award
} from 'lucide-react';
import { sendBuyerSupportMessage } from '../lib/firebase';

interface BuyerSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialEmail?: string;
}

const ADMIN_EMAIL = 'chicojambs@gmail.com';

export const BuyerSupportModal: React.FC<BuyerSupportModalProps> = ({
  isOpen,
  onClose,
  initialEmail = ''
}) => {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>(initialEmail);
  const [phone, setPhone] = useState<string>('');
  const [hotmartCode, setHotmartCode] = useState<string>('');
  const [message, setMessage] = useState<string>(
    'Olá! Realizei a compra do Escreva+ na Hotmart e estou com dificuldades para autenticar ou acessar minha conta. Poderiam verificar a liberação do meu acesso?'
  );

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [sentSuccess, setSentSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMessage('Por favor, preencha seu nome, e-mail da compra e mensagem.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      await sendBuyerSupportMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        hotmartCode: hotmartCode.trim(),
        message: message.trim()
      });
      setSentSuccess(true);
    } catch (err) {
      console.error('Erro ao enviar mensagem de suporte:', err);
      setErrorMessage('Não foi possível enviar pelo sistema agora. Você pode enviar diretamente pelo e-mail ou WhatsApp abaixo.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenEmail = () => {
    const subject = encodeURIComponent(`[Suporte Hotmart Escreva+] Liberação de Acesso - ${name || email}`);
    const body = encodeURIComponent(
      `Olá, Administrador do Escreva+!\n\n` +
      `Nome: ${name || 'Não informado'}\n` +
      `E-mail da Compra Hotmart: ${email || 'Não informado'}\n` +
      `Código da Transação (se houver): ${hotmartCode || 'Não informado'}\n` +
      `Telefone/WhatsApp: ${phone || 'Não informado'}\n\n` +
      `Mensagem:\n${message}\n\n` +
      `Aguardo instruções para acessar o aplicativo.`
    );
    window.open(`mailto:${ADMIN_EMAIL}?subject=${subject}&body=${body}`, '_blank');
  };

  const handleOpenWhatsApp = () => {
    const text = encodeURIComponent(
      `*Suporte Escreva+ (Comprador Hotmart)*\n\n` +
      `*Nome:* ${name || 'Comprador'}\n` +
      `*E-mail:* ${email}\n` +
      (hotmartCode ? `*Código Transação:* ${hotmartCode}\n` : '') +
      `*Mensagem:* ${message}`
    );
    // Link direto para WhatsApp Web / App
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 my-6 border border-emerald-200">
        
        {/* CABEÇALHO */}
        <div className="flex items-start justify-between border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black shadow-inner border border-emerald-200">
              <MessageSquare className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Suporte Oficial Hotmart
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">
                Ajuda com Acesso do Comprador
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* FEEDBACK DE SUCESSO */}
        {sentSuccess ? (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-2 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-700" />
              </div>
              <h4 className="text-base font-black text-emerald-900">
                Mensagem Enviada ao Administrador!
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed">
                Sua solicitação foi registrada no painel do administrador. 
                Assim que seus dados da Hotmart forem validados, sua licença será liberada.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <p className="text-[11px] font-bold text-slate-600 text-center">
                Quer acelerar seu atendimento? Envie também por:
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={handleOpenEmail}
                  className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer border border-slate-300"
                >
                  <Mail className="w-4 h-4 text-slate-700" />
                  <span>Enviar por E-mail</span>
                </button>
                <button
                  onClick={handleOpenWhatsApp}
                  className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Phone className="w-4 h-4 text-emerald-100" />
                  <span>Chamar no WhatsApp</span>
                </button>
              </div>
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={onClose}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Fechar e Voltar ao Início
              </button>
            </div>
          </div>
        ) : (
          /* FORMULÁRIO DE ENVIO */
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <p className="text-xs text-slate-600 leading-relaxed">
              Comprou o <strong>Escreva+</strong> na Hotmart e está enfrentando erro de senha, e-mail não reconhecido ou bloqueio? Informe seus dados para que o administrador aprove sua conta manualmente.
            </p>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 block">
                Seu Nome Completo *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Profª Maria Clara"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 block">
                E-mail Utilizado na Compra da Hotmart *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemplo@email.com"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
              <span className="text-[10px] text-slate-500 block">
                Importante: Digite o mesmo e-mail para o qual a Hotmart enviou o recibo.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Código da Compra Hotmart (opcional)
                </label>
                <input
                  type="text"
                  value={hotmartCode}
                  onChange={(e) => setHotmartCode(e.target.value)}
                  placeholder="Ex: HP1234567890"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  WhatsApp / Celular (opcional)
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 block">
                Mensagem ou Descrição do Problema *
              </label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white resize-none"
              />
            </div>

            <div className="pt-2 space-y-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                {isLoading ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin text-white" />
                    <span>Enviando Mensagem...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-emerald-100" />
                    <span>Enviar Mensagem ao Administrador</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={handleOpenEmail}
                  className="text-emerald-800 hover:text-emerald-950 font-bold underline cursor-pointer flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Enviar E-mail Direto</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="text-slate-500 hover:text-slate-800 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

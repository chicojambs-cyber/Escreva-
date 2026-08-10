import React from 'react';
import { X, BookOpen, Lightbulb } from 'lucide-react';

interface PsychogenesisTableModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PsychogenesisTableModal: React.FC<PsychogenesisTableModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl border border-slate-200 my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-purple-800 via-indigo-800 to-blue-800 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
              <BookOpen className="w-6 h-6 text-purple-200" />
            </div>
            <div>
              <h2 className="text-xl font-black font-display tracking-tight">
                Tabela de Evolução da Escrita (Psicogênese)
              </h2>
              <p className="text-xs text-purple-200 font-medium mt-0.5">
                Parâmetros diagnósticos baseados na obra de Emilia Ferreiro & Ana Teberosky
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-xl transition text-white/80 hover:text-white cursor-pointer"
            title="Fechar tabela"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto bg-slate-50">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3 text-amber-900 text-xs shadow-2xs">
            <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Guia de Apoio ao Diagnóstico no Escreva+:</strong> Esta tabela auxilia no mapeamento preciso das fases de apropriação do sistema de escrita alfabética. Utilize sondagens periódicas com palavras do mesmo campo semântico (ex: <i>BRIGADEIRO, PIPOCA, SUCO, BIS</i>) para verificar os avanços dos alunos e selecionar a ficha de intervenção ideal.
            </p>
          </div>

          {/* Detailed Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-300 shadow-xs bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-purple-950 text-white font-extrabold uppercase tracking-wider text-[11px]">
                  <th className="p-3.5 border-b border-purple-800 w-1/5">Nível de Escrita</th>
                  <th className="p-3.5 border-b border-purple-800 w-1/4">Caracterização / Hipótese</th>
                  <th className="p-3.5 border-b border-purple-800 w-2/5">Descrição Pedagógica</th>
                  <th className="p-3.5 border-b border-purple-800 w-1/6">Exemplos Práticos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                {/* PRÉ-SILÁBICA */}
                <tr className="bg-purple-50/80">
                  <td rowSpan={8} className="p-4 border-r border-slate-300 font-black text-purple-950 align-top bg-purple-100/70">
                    <div className="text-sm">PRÉ-SILÁBICA</div>
                    <div className="text-[10px] text-purple-700 font-normal mt-1">Não relaciona fonema e grafema</div>
                  </td>
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Grafismo Primitivo</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Predomínio de rabiscos e pseudo-letras. A utilização de grafias convencionais é um intento para a criança.</td>
                  <td className="p-3 font-mono text-purple-900 text-[11px]">✍️ ~~~ (rabiscos)</td>
                </tr>
                <tr className="bg-purple-50/40">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Escrita Sem Controle de Qtd.</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">A criança escreve ocupando toda a largura da folha ou do espaço destinado à escrita.</td>
                  <td className="p-3 font-mono text-purple-900 text-[10px] break-all">ARMSMOHAO RUI LNMAMTOXAMHN</td>
                </tr>
                <tr className="bg-purple-50/80">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Escrita Unigráfica</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">A criança utiliza somente uma letra para representar a palavra inteira.</td>
                  <td className="p-3 font-mono text-purple-900 text-[11px]">A / L / F / C</td>
                </tr>
                <tr className="bg-purple-50/40">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Escrita Fixa</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">A mesma série de letras numa mesma ordem serve para diferenciar nomes variados.</td>
                  <td className="p-3 font-mono text-purple-900 text-[11px]">ALNI / ALNI / ALNI</td>
                </tr>
                <tr className="bg-purple-50/80">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Qtd. Variável • Repertório Fixo/Parcial</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Algumas letras aparecem na mesma ordem e lugar; outras variam em quantidade.</td>
                  <td className="p-3 font-mono text-purple-900 text-[11px]">SAMT / AMT / AMTSA</td>
                </tr>
                <tr className="bg-purple-50/40">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Qtd. Constante • Repertório Variável</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Quantidade constante para todas as escritas, porém alteram-se as letras ou sua ordem.</td>
                  <td className="p-3 font-mono text-purple-900 text-[11px]">HRUM / ASGK / ONBJ</td>
                </tr>
                <tr className="bg-purple-50/80">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Qtd. Variável • Repertório Variado</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Expressam máxima diferenciação controlada para diferenciar uma escrita de outra.</td>
                  <td className="p-3 font-mono text-purple-900 text-[11px]">RAMQN / ABEAMF / GEPFA</td>
                </tr>
                <tr className="bg-purple-50/40 border-b-2 border-purple-300">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Variáveis + Valor Sonoro Inicial/Final</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Variedade de letras, preocupando-se em usar letras que correspondem ao som inicial e/ou final.</td>
                  <td className="p-3 font-mono text-purple-900 text-[11px]">IMSABRO / IBRNSA</td>
                </tr>

                {/* SILÁBICA */}
                <tr className="bg-amber-50/80">
                  <td rowSpan={4} className="p-4 border-r border-slate-300 font-black text-amber-950 align-top bg-amber-100/70">
                    <div className="text-sm">SILÁBICA</div>
                    <div className="text-[10px] text-amber-800 font-normal mt-1">Atribui uma letra para cada sílaba falada</div>
                  </td>
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Sem Valor Sonoro</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">A criança escreve uma letra para representar a sílaba sem se preocupar com o valor sonoro.</td>
                  <td className="p-3 font-mono text-amber-900 text-[11px]">ROMT / BUD / AS</td>
                </tr>
                <tr className="bg-amber-50/40">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Iniciando Correspondência Sonora</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Escreve uma letra para cada sílaba e começa a utilizar letras que correspondem ao som da sílaba.</td>
                  <td className="p-3 font-mono text-amber-900 text-[11px]">ITMO / PQA / RO</td>
                </tr>
                <tr className="bg-amber-50/80">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Com Valor Sonoro Qualitativo</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Escreve uma letra para cada sílaba utilizando letras que correspondem ao som (só vogais ou com consoantes).</td>
                  <td className="p-3 font-mono text-amber-900 text-[11px]">IAEO / IOA-POK / UO-SC</td>
                </tr>
                <tr className="bg-amber-50/40 border-b-2 border-amber-300">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Silábico em Conflito / Hipótese Falsa</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Momento de conflito cognitivo sobre quantidade mínima de letras (ex: BIS/ISIS) e acrescenta letras.</td>
                  <td className="p-3 font-mono text-amber-900 text-[11px]">BHDULE / IOKEC / ISIS</td>
                </tr>

                {/* SILÁBICA-ALFABÉTICA */}
                <tr className="bg-blue-50/80 border-b-2 border-blue-300">
                  <td className="p-4 border-r border-slate-300 font-black text-blue-950 align-top bg-blue-100/70">
                    <div className="text-sm">SILÁBICA-ALFABÉTICA</div>
                    <div className="text-[10px] text-blue-800 font-normal mt-1">Ponte para o sistema alfabético completo</div>
                  </td>
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Transição Estrutural</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">A criança ora escreve uma letra para representar a sílaba, ora escreve a sílaba completa. Dificuldade mais visível nas sílabas complexas.</td>
                  <td className="p-3 font-mono text-blue-950 text-[11px]">BIHDR O / PIPOK / SUKO / BIZ</td>
                </tr>

                {/* ALFABÉTICA */}
                <tr className="bg-emerald-50/80">
                  <td rowSpan={3} className="p-4 border-r border-slate-300 font-black text-emerald-950 align-top bg-emerald-100/70">
                    <div className="text-sm">ALFABÉTICA</div>
                    <div className="text-[10px] text-emerald-800 font-normal mt-1">Compreende o sistema fonêmico</div>
                  </td>
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Sem Convenções Ortográficas</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Compreende o sistema de escrita: produz escritas alfabéticas, mesmo não observando as convenções ortográficas.</td>
                  <td className="p-3 font-mono text-emerald-900 text-[11px]">BICADERO (Brigadeiro)</td>
                </tr>
                <tr className="bg-emerald-50/40">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Algumas Convenções Ortográficas</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Produz escritas alfabéticas observando algumas convenções ortográficas da língua.</td>
                  <td className="p-3 font-mono text-emerald-900 text-[11px]">BIGADEIRO (Brigadeiro)</td>
                </tr>
                <tr className="bg-emerald-50/80">
                  <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Ortográfica Plena</td>
                  <td className="p-3 border-r border-slate-200 text-slate-700">Produz escritas alfabéticas sempre observando as convenções ortográficas da escrita.</td>
                  <td className="p-3 font-mono text-emerald-900 text-[11px] font-bold">BRIGADEIRO / PIPOCA / SUCO</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-slate-100 rounded-xl border border-slate-300 text-slate-600 text-[11px] italic leading-relaxed">
            * Nota Pedagógica: As crianças são complexas e muitas vezes não se encaixam em gavetinhas fixas; é preciso investigar usando diferentes estratégias para conhecê-las e intencionar atividades no Escreva+.
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-amber-300 hover:bg-amber-200 text-slate-950 border border-amber-400 font-black text-xs rounded-xl transition cursor-pointer shadow-xs"
          >
            Fechar Tabela de Referência
          </button>
        </div>
      </div>
    </div>
  );
};

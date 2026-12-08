import React, { useState, useEffect } from 'react';
import {
  Building2,
  Upload,
  Palette,
  Sparkles,
  CheckCircle2,
  Plus,
  Trash2,
  ShieldCheck,
  Printer,
  Image as ImageIcon,
  Info
} from 'lucide-react';
import { SchoolBranding } from '../types';
import { SchoolPrintHeader, SchoolPrintFooter } from './SchoolPrintHeader';

interface SchoolBrandingViewProps {
  schools: SchoolBranding[];
  activeSchoolId: string;
  onSelectSchool: (schoolId: string) => void;
  onSaveSchool: (school: SchoolBranding) => void;
  onDeleteSchool?: (schoolId: string) => void;
  notify?: (msg: string) => void;
  isLoggedIn: boolean;
}

function generateSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
}

/**
 * Redimensiona a logo enviada para PNG leve (< 100 KB) compatível com Firestore e impressão A4/PDF.
 */
function resizeImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 240;
        let width = img.width;
        let height = img.height;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Falha ao processar imagem no navegador.'));
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Erro ao ler arquivo de imagem.'));
    reader.readAsDataURL(file);
  });
}

export const SchoolBrandingView: React.FC<SchoolBrandingViewProps> = ({
  schools,
  activeSchoolId,
  onSelectSchool,
  onSaveSchool,
  onDeleteSchool,
  notify = () => {},
  isLoggedIn
}) => {
  const activeSchool = schools.find((s) => s.id === activeSchoolId) || schools[0] || null;

  const [form, setForm] = useState<SchoolBranding>(() => {
    if (activeSchool) return { ...activeSchool };
    const now = new Date().toISOString();
    return {
      id: `school_${Date.now()}`,
      slug: '',
      name: '',
      logoDataUrl: '',
      primaryColor: '#047857',
      secondaryColor: '#0f766e',
      slogan: '',
      manifesto: '',
      dpoContact: '[a preencher]',
      createdAt: now,
      updatedAt: now
    };
  });

  const [isCreatingNew, setIsCreatingNew] = useState(schools.length === 0);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (activeSchool && !isCreatingNew) {
      setForm({ ...activeSchool });
      setSlugTouched(Boolean(activeSchool.slug));
    }
  }, [activeSchool?.id, isCreatingNew]);

  const handleStartNewUnit = () => {
    const now = new Date().toISOString();
    setIsCreatingNew(true);
    setSlugTouched(false);
    setForm({
      id: `school_${Date.now()}`,
      slug: '',
      name: '',
      logoDataUrl: '',
      primaryColor: '#047857',
      secondaryColor: '#0f766e',
      slogan: '',
      manifesto: '',
      dpoContact: '[a preencher]',
      createdAt: now,
      updatedAt: now
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      setForm((prev) => ({ ...prev, logoDataUrl: dataUrl }));
      notify('Logotipo carregado e otimizado para impressão A4, PDF e .DOC!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Não foi possível processar o logotipo.');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      notify('Informe o nome da escola ou unidade antes de salvar.');
      return;
    }
    const cleanSlug = generateSlug(form.slug || form.name) || `unidade-${Date.now()}`;
    const saved: SchoolBranding = {
      ...form,
      name: form.name.trim(),
      slug: cleanSlug,
      slogan: form.slogan.trim(),
      manifesto: form.manifesto.trim(),
      dpoContact: form.dpoContact.trim() || '[a preencher]',
      updatedAt: new Date().toISOString()
    };
    onSaveSchool(saved);
    setIsCreatingNew(false);
    notify(`Marca da unidade "${saved.name}" salva e aplicada aos cabeçalhos e rodapés!`);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Cabeçalho Explicativo */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-900 bg-white px-2.5 py-0.5 rounded-lg border border-emerald-200">
            <Building2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>White Label por Unidade Escolar</span>
          </span>
          <h3 className="text-lg sm:text-xl font-black text-emerald-950">
            Escolas / Marca Personalizada
          </h3>
          <p className="text-xs text-slate-700 max-w-2xl leading-relaxed">
            Configure o nome, logotipo, cores, slogan e manifesto pedagógico da escola. Todas as fichas A4, exportações em PDF, arquivos .DOC, jogos impressos e relatórios passam a exibir a marca da unidade selecionada.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartNewUnit}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Nova Escola / Unidade</span>
        </button>
      </div>

      {/* Aviso de isolamento */}
      <div className="bg-white border border-emerald-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-700">
        <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-black text-emerald-950">
            Isolamento de dados por unidade {isLoggedIn ? '(Nuvem Firestore por escola ativa)' : '(Modo Local)'}
          </p>
          <p>
            Turmas, alunos mapeados e fichas da unidade ficam isolados pelo identificador exclusivo da escola. Uma escola não visualiza turmas, alunos ou fichas de outra unidade.
          </p>
        </div>
      </div>

      {/* Seletor de Unidades Cadastradas */}
      {schools.length > 0 && (
        <div className="bg-white border border-emerald-200 rounded-2xl p-4 space-y-2.5">
          <span className="text-xs font-black text-emerald-950 uppercase tracking-wider block">
            Unidades Configuradas ({schools.length}):
          </span>
          <div className="flex flex-wrap gap-2">
            {schools.map((sc) => {
              const isSelected = !isCreatingNew && sc.id === activeSchool?.id;
              return (
                <div
                  key={sc.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-emerald-50/70 text-emerald-950 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingNew(false);
                      onSelectSchool(sc.id);
                    }}
                    className="flex items-center gap-2 cursor-pointer text-left"
                  >
                    {sc.logoDataUrl ? (
                      <img src={sc.logoDataUrl} alt={sc.name} className="w-5 h-5 rounded object-contain bg-white" />
                    ) : (
                      <span
                        className="w-4 h-4 rounded-full border border-white/60 inline-block"
                        style={{ backgroundColor: sc.primaryColor }}
                      />
                    )}
                    <span>{sc.name}</span>
                    <span className={`text-[10px] font-mono ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                      ({sc.slug})
                    </span>
                  </button>
                  {onDeleteSchool && schools.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteSchool(sc.id)}
                      className={`p-1 rounded-lg transition cursor-pointer ${
                        isSelected ? 'hover:bg-emerald-700 text-emerald-100' : 'hover:bg-rose-100 text-slate-400 hover:text-rose-700'
                      }`}
                      title="Remover unidade"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Formulário + Preview A4 em Tempo Real */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSave} className="lg:col-span-7 bg-white border border-emerald-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
            <h4 className="font-black text-sm text-emerald-950">
              {isCreatingNew ? 'Nova Unidade Escolar' : `Editar Unidade: ${form.name || 'Sem nome'}`}
            </h4>
            {isCreatingNew && schools.length > 0 && (
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 underline cursor-pointer"
              >
                Voltar para unidade selecionada
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-slate-800 mb-1">
                Nome da Escola / Unidade *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: val,
                    slug: slugTouched ? prev.slug : generateSlug(val)
                  }));
                }}
                placeholder="Ex: Colégio Horizonte • Unidade Centro"
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-slate-800 mb-1">
                Slug / Identificador da Unidade
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: generateSlug(e.target.value) }));
                }}
                placeholder="ex: colegio-horizonte-centro"
                className="w-full px-3.5 py-2 rounded-xl border border-emerald-200 text-xs font-mono font-bold text-emerald-900 bg-emerald-50/40 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Identificador único para isolar os dados da escola (campo pronto para uso futuro; não habilita subdomínio próprio nesta versão).</span>
              </p>
            </div>

            {/* Logo Upload */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                Logotipo da Escola (Imagem PNG/JPG)
              </label>
              <div className="flex flex-wrap items-center gap-3 bg-emerald-50/50 p-3 rounded-2xl border border-emerald-200">
                {form.logoDataUrl ? (
                  <img
                    src={form.logoDataUrl}
                    alt="Prévia do logo"
                    className="w-14 h-14 object-contain rounded-xl border border-emerald-300 bg-white p-1 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl border border-dashed border-emerald-300 bg-white flex items-center justify-center text-emerald-500 shrink-0">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                )}

                <div className="flex-1 min-w-[180px] space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer shadow-2xs">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{form.logoDataUrl ? 'Trocar Imagem' : 'Enviar Logo'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                    {form.logoDataUrl && (
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, logoDataUrl: '' }))}
                        className="px-3 py-2 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl cursor-pointer"
                      >
                        Remover
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Aparece no cabeçalho e rodapé das folhas A4, PDFs e arquivos .DOC.
                  </p>
                </div>
              </div>
            </div>

            {/* Cores Primária e Secundária */}
            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-emerald-700" />
                <span>Cor Primária</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.primaryColor}
                  onChange={(e) => setForm((prev) => ({ ...prev, primaryColor: e.target.value }))}
                  className="w-10 h-10 rounded-xl border border-emerald-200 cursor-pointer bg-white p-0.5"
                />
                <input
                  type="text"
                  value={form.primaryColor}
                  onChange={(e) => setForm((prev) => ({ ...prev, primaryColor: e.target.value }))}
                  className="flex-1 px-3 py-2 rounded-xl border border-emerald-200 text-xs font-mono font-bold text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-emerald-700" />
                <span>Cor Secundária</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.secondaryColor}
                  onChange={(e) => setForm((prev) => ({ ...prev, secondaryColor: e.target.value }))}
                  className="w-10 h-10 rounded-xl border border-emerald-200 cursor-pointer bg-white p-0.5"
                />
                <input
                  type="text"
                  value={form.secondaryColor}
                  onChange={(e) => setForm((prev) => ({ ...prev, secondaryColor: e.target.value }))}
                  className="flex-1 px-3 py-2 rounded-xl border border-emerald-200 text-xs font-mono font-bold text-slate-900"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-slate-800 mb-1">
                Slogan Institucional (Rodapé e Cabeçalho)
              </label>
              <input
                type="text"
                value={form.slogan}
                onChange={(e) => setForm((prev) => ({ ...prev, slogan: e.target.value }))}
                placeholder="Ex: Educando leitores e autores para o futuro"
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-slate-800 mb-1">
                Manifesto Pedagógico da Unidade
              </label>
              <textarea
                rows={3}
                value={form.manifesto}
                onChange={(e) => setForm((prev) => ({ ...prev, manifesto: e.target.value }))}
                placeholder="Ex: Nossa escola acompanha cada criança no seu ritmo de escrita, unindo psicogênese e intervenção intencional com as famílias."
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-slate-800 mb-1">
                Contato do Encarregado de Dados (DPO - LGPD)
              </label>
              <input
                type="text"
                value={form.dpoContact}
                onChange={(e) => setForm((prev) => ({ ...prev, dpoContact: e.target.value }))}
                placeholder="[a preencher]"
                className="w-full px-3.5 py-2 rounded-xl border border-emerald-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-sm transition flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Salvar Identidade da Escola</span>
            </button>
          </div>
        </form>

        {/* Prévia ao vivo do Cabeçalho/Rodapé A4 White Label */}
        <div className="lg:col-span-5 bg-white border border-emerald-200 rounded-3xl p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5">
            <span className="text-xs font-black uppercase text-emerald-950 flex items-center gap-1.5">
              <Printer className="w-4 h-4 text-emerald-700" />
              <span>Prévia na Folha A4 / PDF / .DOC</span>
            </span>
            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-lg">
              Ao Vivo
            </span>
          </div>

          <div className="border-2 border-slate-900 rounded-2xl p-4 bg-white space-y-3">
            <SchoolPrintHeader
              school={form}
              documentTitle="ATIVIDADE PEDAGÓGICA • BNCC"
              rightMetaTop="DATA: ____/____/2027"
              rightMetaBottom="ANO LETIVO: 2027"
            />

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-[11px] font-bold text-slate-700 flex justify-between">
              <span>ALUNO(A): J.M. (Iniciais)</span>
              <span>TURMA: 3º Ano A</span>
            </div>

            {form.manifesto && (
              <div
                className="p-2.5 rounded-xl border text-[11px] text-slate-700 italic"
                style={{
                  borderColor: `${form.secondaryColor}40`,
                  backgroundColor: `${form.primaryColor}0d`
                }}
              >
                "{form.manifesto}"
              </div>
            )}

            <div className="space-y-1.5 py-2">
              <p className="text-xs font-bold text-slate-800">1. Exemplo de proposta impressa com a identidade da unidade:</p>
              <div className="h-5 border-b border-dashed border-slate-400" />
              <div className="h-5 border-b border-dashed border-slate-400" />
            </div>

            <SchoolPrintFooter
              school={form}
              rightText="BNCC EF03LP09 • Página 1 de 1"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import {
  Database,
  Download,
  Upload,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Search,
  FileJson,
  Users,
  CheckCircle2,
  Trash2,
  History,
  Sparkles,
  X,
  LogIn,
  Layers,
  ArrowRight
} from 'lucide-react';
import { StudentData, ActivityItem } from '../App';
import {
  BackupSnapshot,
  scanEmergencyRecoverableData,
  downloadBackupJSON,
  setItemIndexedDB
} from '../lib/indexedDBStorage';
import { FirebaseUser, saveStudentToFirestore } from '../lib/firebase';

interface DataSafetyBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: StudentData[];
  customActivities: ActivityItem[];
  classesCount?: number;
  activeSchoolName?: string;
  hasPendingLocalData?: boolean;
  onMigrateLocalToCloud?: () => void;
  authUser: FirebaseUser | null;
  onLoginGoogle: () => void;
  onRestoreData: (restoredStudents: StudentData[], restoredActivities?: ActivityItem[], mode?: 'replace' | 'merge') => void;
  onResetData: () => void;
  notify: (msg: string) => void;
}

export const DataSafetyBackupModal: React.FC<DataSafetyBackupModalProps> = ({
  isOpen,
  onClose,
  students,
  customActivities,
  classesCount = 0,
  activeSchoolName = '',
  hasPendingLocalData = false,
  onMigrateLocalToCloud,
  authUser,
  onLoginGoogle,
  onRestoreData,
  onResetData,
  notify
}) => {
  const [activeTab, setActiveTab] = useState<'recuperar' | 'exportar' | 'importar' | 'seguranca'>('recuperar');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [foundSnapshots, setFoundSnapshots] = useState<BackupSnapshot[]>([]);
  const [hasScanned, setHasScanned] = useState<boolean>(false);
  const [importedFileContent, setImportedFileContent] = useState<any | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');
  const [dangerConfirmText, setDangerConfirmText] = useState<string>('');
  const [downloadCompleted, setDownloadCompleted] = useState<boolean>(false);
  const [confirmSnapshotId, setConfirmSnapshotId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Varrer automaticamente o histórico de snapshots sempre que o modal for aberto
  useEffect(() => {
    if (isOpen) {
      handleScanBackups();
      setImportedFileContent(null);
      setImportError(null);
      setDangerConfirmText('');
    }
  }, [isOpen]);

  const handleScanBackups = async () => {
    setIsScanning(true);
    setHasScanned(false);
    try {
      const results = await scanEmergencyRecoverableData();
      setFoundSnapshots(results);
      setHasScanned(true);
    } catch (err) {
      console.error('Erro ao varrer backups:', err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleApplySnapshot = (snapshot: BackupSnapshot) => {
    if (!snapshot.students || snapshot.students.length === 0) {
      notify('⚠️ Nenhum aluno encontrado neste snapshot.');
      return;
    }

    onRestoreData(snapshot.students, snapshot.activities, 'replace');
    setConfirmSnapshotId(null);
    notify(`✅ ${snapshot.students.length} alunos recuperados com sucesso!`);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        // Validar formato
        let candidateStudents: StudentData[] = [];
        let candidateActivities: ActivityItem[] = [];

        if (Array.isArray(parsed)) {
          // Arquivo é um array direto de alunos
          candidateStudents = parsed;
        } else if (parsed && typeof parsed === 'object') {
          if (Array.isArray(parsed.students)) {
            candidateStudents = parsed.students;
          }
          if (Array.isArray(parsed.customActivities)) {
            candidateActivities = parsed.customActivities;
          }
        }

        if (candidateStudents.length === 0 && candidateActivities.length === 0) {
          setImportError('O arquivo JSON selecionado não contém alunos ou atividades válidas da plataforma Escreva+.');
          setImportedFileContent(null);
          return;
        }

        setImportedFileContent({
          filename: file.name,
          date: parsed.exportDateFormatted || 'Data não identificada',
          students: candidateStudents,
          activities: candidateActivities
        });
      } catch (err) {
        setImportError('Erro ao decodificar arquivo JSON. Verifique se o arquivo não está corrompido.');
        setImportedFileContent(null);
      }
    };

    reader.readAsText(file);
    // Limpar o input para permitir selecionar o mesmo arquivo novamente se desejar
    e.target.value = '';
  };

  const handleConfirmImport = () => {
    if (!importedFileContent) return;

    onRestoreData(
      importedFileContent.students,
      importedFileContent.activities,
      importMode
    );

    notify(
      `✅ Importação concluída! ${importedFileContent.students.length} alunos processados (${
        importMode === 'replace' ? 'Substituição' : 'Mesclagem'
      }).`
    );
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-emerald-200/80 flex flex-col max-h-[92vh] overflow-hidden">
        {/* CABEÇALHO */}
        <div className="px-5 py-4 bg-emerald-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/90 border border-emerald-400 flex items-center justify-center shadow-xs">
              <Database className="w-5 h-5 text-emerald-100" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg leading-tight flex items-center gap-2">
                Segurança, Backup &amp; Recuperação
                <span className="text-[10px] bg-emerald-500/60 font-black px-2 py-0.5 rounded-full uppercase tracking-wider text-emerald-100">
                  Resiliência Total
                </span>
              </h3>
              <p className="text-xs text-emerald-100">
                Proteja seus diagnósticos, alunos mapeados e restaure dados a qualquer momento
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-emerald-100 hover:text-white hover:bg-emerald-600 rounded-xl transition cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STATUS BAR (NUVEM FIREBASE VS LOCAL) */}
        <div className="px-5 py-3 bg-emerald-50/70 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-700">Onde seus dados estão agora:</span>
            {authUser ? (
              <span className="inline-flex items-center gap-1 font-bold text-emerald-800 bg-emerald-100/90 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                NUVEM ATIVA ({authUser.email}
                {activeSchoolName ? ` • Escola: ${activeSchoolName}` : ''})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-bold text-amber-900 bg-amber-100/90 px-2.5 py-0.5 rounded-lg border border-amber-200">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                LOCAL (Modo Visitante — apenas neste navegador)
              </span>
            )}
            <span className="text-slate-500">•</span>
            <span className="font-bold text-slate-700">
              {students.length} {students.length === 1 ? 'aluno' : 'alunos'}
              {classesCount > 0 ? ` • ${classesCount} ${classesCount === 1 ? 'turma' : 'turmas'}` : ''}
            </span>
          </div>

          {!authUser ? (
            <button
              onClick={() => {
                onLoginGoogle();
              }}
              className="px-3 py-1.5 text-[11px] font-black bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl transition shadow-2xs flex items-center space-x-1 cursor-pointer"
            >
              <LogIn className="w-3 h-3 text-emerald-200" />
              <span>Conectar Google para salvar na nuvem</span>
            </button>
          ) : (
            hasPendingLocalData &&
            onMigrateLocalToCloud && (
              <button
                onClick={onMigrateLocalToCloud}
                className="px-3 py-1.5 text-[11px] font-black bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition shadow-2xs flex items-center space-x-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Migrar meus dados locais para a nuvem</span>
              </button>
            )
          )}
        </div>

        {/* ABAS DO MODAL */}
        <div className="px-5 pt-3 border-b border-slate-200 flex space-x-2 bg-slate-50/50">
          <button
            onClick={() => setActiveTab('recuperar')}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'recuperar'
                ? 'border-emerald-600 text-emerald-800 font-extrabold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5 text-emerald-600" />
            <span>Recuperação de Emergência</span>
            {foundSnapshots.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-black">
                {foundSnapshots.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('exportar')}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'exportar'
                ? 'border-emerald-600 text-emerald-800 font-extrabold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Fazer Backup (.JSON)</span>
          </button>

          <button
            onClick={() => setActiveTab('importar')}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'importar'
                ? 'border-emerald-600 text-emerald-800 font-extrabold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5 text-emerald-600" />
            <span>Restaurar de Arquivo</span>
          </button>

          <button
            onClick={() => setActiveTab('seguranca')}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'seguranca'
                ? 'border-emerald-600 text-emerald-800 font-extrabold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Como Funciona a Proteção</span>
          </button>
        </div>

        {/* CONTEÚDO DAS ABAS */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* ABA 1: RECUPERAÇÃO DE EMERGÊNCIA */}
          {activeTab === 'recuperar' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-emerald-50 border border-emerald-200/80 p-4 rounded-xl text-slate-800">
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-200/60 text-emerald-900 shrink-0">
                    <History className="w-5 h-5 text-emerald-800" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm text-emerald-950">
                      Perdeu seus alunos ou apagou sem querer?
                    </h4>
                    <p className="text-xs text-emerald-900/90 leading-relaxed">
                      O sistema <strong>Escreva+</strong> mantém cópias silenciosas e snapshots de segurança no seu navegador (IndexedDB e histórico local). Clique abaixo para fazer uma varredura profunda e restaurar seus alunos mapeados instantaneamente.
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-emerald-200/60 flex items-center justify-between flex-wrap gap-2">
                  <button
                    onClick={handleScanBackups}
                    disabled={isScanning}
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center space-x-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                    <span>{isScanning ? 'Varrendo navegador...' : 'Varrer Histórico e Snapshots Locais'}</span>
                  </button>

                  <span className="text-[11px] text-emerald-800 font-semibold">
                    {foundSnapshots.length} {foundSnapshots.length === 1 ? 'versão encontrada' : 'versões encontradas'}
                  </span>
                </div>
              </div>

              {/* LISTA DE VERSÕES ENCONTRADAS */}
              <div className="space-y-2.5">
                <h5 className="font-extrabold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-emerald-600" />
                  Cópias de Segurança Disponíveis no Navegador:
                </h5>

                {isScanning ? (
                  <div className="p-6 text-center text-slate-500 space-y-2 bg-slate-50 rounded-xl border border-slate-200">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-600" />
                    <p className="text-xs font-bold">Examinando banco de dados IndexedDB e memórias residuais...</p>
                  </div>
                ) : foundSnapshots.length === 0 ? (
                  <div className="p-5 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl space-y-2">
                    <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">Nenhuma cópia anterior foi localizada neste navegador.</p>
                    <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                      Se você usava o Escreva+ em outro computador, celular ou aba anônima, os dados permanecem salvos no aparelho original. Se você estava conectado com Google, basta entrar novamente com o mesmo e-mail para restaurar direto da nuvem!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                    {foundSnapshots.map((snap, idx) => {
                      const snapKey = snap.id || `snap-${idx}`;
                      const isConfirming = confirmSnapshotId === snapKey;
                      return (
                        <div
                          key={snapKey}
                          className="p-3.5 bg-white border border-emerald-200/80 rounded-xl shadow-2xs hover:border-emerald-400 transition flex items-center justify-between flex-wrap gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-extrabold text-xs text-slate-900">
                                {snap.dateFormatted}
                              </span>
                              <span className="text-[11px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full">
                                {snap.studentsCount} {snap.studentsCount === 1 ? 'aluno' : 'alunos'}
                              </span>
                              {snap.source && (
                                <span className="text-[11px] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.5 rounded-md">
                                  {snap.source}
                                </span>
                              )}
                            </div>
                            {snap.sampleNames && snap.sampleNames.length > 0 && (
                              <p className="text-[11px] text-slate-600 leading-tight">
                                <strong>Alunos:</strong> {snap.sampleNames.join(', ')}
                                {snap.studentsCount > snap.sampleNames.length ? '...' : ''}
                              </p>
                            )}
                          </div>

                          {isConfirming ? (
                            <div className="flex items-center gap-2 ml-auto">
                              <button
                                onClick={() => setConfirmSnapshotId(null)}
                                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                              >
                                Cancelar
                              </button>
                              <button
                                onClick={() => handleApplySnapshot(snap)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-2xs transition flex items-center space-x-1.5 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-100" />
                                <span>Confirmar ({snap.studentsCount})</span>
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmSnapshotId(snapKey)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-2xs transition flex items-center space-x-1.5 cursor-pointer ml-auto"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-100" />
                              <span>Restaurar Esta Cópia</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ABA 2: EXPORTAR BACKUP */}
          {activeTab === 'exportar' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-emerald-50/80 border border-emerald-200 p-4 rounded-xl space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-200/70 text-emerald-900 shrink-0">
                    <FileJson className="w-5 h-5 text-emerald-800" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm text-emerald-950">
                      Baixar Arquivo de Backup Completo (.JSON)
                    </h4>
                    <p className="text-xs text-emerald-900/90 leading-relaxed">
                      Gera um arquivo seguro contendo todos os seus alunos cadastrados, níveis diagnosticados (BNCC), trilhas de atividades e atividades personalizadas criadas por você.
                    </p>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg border border-emerald-200/80 text-xs space-y-1">
                  <div className="flex justify-between text-slate-700">
                    <span>Total de Alunos no Backup:</span>
                    <strong className="text-emerald-800">{students.length} alunos</strong>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Atividades Personalizadas:</span>
                    <strong className="text-emerald-800">{customActivities.length} itens</strong>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Data do Backup:</span>
                    <strong className="text-slate-900">
                      {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date())}
                    </strong>
                  </div>
                </div>

                <button
                  onClick={() => {
                    downloadBackupJSON(students, customActivities);
                    setDownloadCompleted(true);
                    notify('📥 Arquivo backup-escreva-mais.json baixado com sucesso!');
                  }}
                  data-testid="btn-download-backup-json"
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-xs transition flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-200" />
                  <span>{downloadCompleted ? '✓ Arquivo backup-escreva-mais.json Baixado!' : 'Baixar Arquivo backup-escreva-mais.json'}</span>
                </button>

                {downloadCompleted && (
                  <div
                    className="bg-emerald-100 border-2 border-emerald-400 text-emerald-950 p-3.5 rounded-xl text-xs font-bold flex items-center gap-2.5 animate-fadeIn shadow-2xs"
                    data-testid="backup-download-confirmation"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div>
                      <span className="block font-black text-emerald-950">✓ Download do backup concluído com sucesso!</span>
                      <span className="text-[11px] text-emerald-800 font-medium">Arquivo <strong>backup-escreva-mais.json</strong> gerado com {students.length} alunos e {customActivities.length} atividades salvas.</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1.5">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Dica de Segurança para Educadores:
                </p>
                <p className="leading-relaxed">
                  Você pode guardar este arquivo no seu <strong>Google Drive</strong>, no WhatsApp pessoal ou num pendrive no final de cada bimestre para ter 100% de segurança de que seus relatórios e evoluções jamais serão perdidos.
                </p>
              </div>
            </div>
          )}

          {/* ABA 3: IMPORTAR DE ARQUIVO */}
          {activeTab === 'importar' && (
            <div className="space-y-4 animate-fadeIn">
              <input
                type="file"
                ref={fileInputRef}
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50/80 p-6 rounded-2xl text-center cursor-pointer transition space-y-2"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-2xs">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-emerald-950">
                    Clique aqui para selecionar o arquivo de backup (.JSON)
                  </p>
                  <p className="text-[11px] text-emerald-800">
                    Formatos aceitos: backup-escreva-mais-*.json
                  </p>
                </div>
              </div>

              {importError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{importError}</span>
                </div>
              )}

              {importedFileContent && (
                <div className="bg-white p-4 border border-emerald-300 rounded-xl shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                      <FileJson className="w-4 h-4 text-emerald-600" />
                      {importedFileContent.filename}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Exportado em: {importedFileContent.date}
                    </span>
                  </div>

                  <div className="text-xs text-slate-700 space-y-1">
                    <p>
                      <strong>Alunos encontrados:</strong> {importedFileContent.students.length} alunos
                    </p>
                    {importedFileContent.students.length > 0 && (
                      <p className="text-[11px] text-slate-500 truncate">
                        Exemplos: {importedFileContent.students.slice(0, 4).map((s: any) => s.name).join(', ')}...
                      </p>
                    )}
                    <p>
                      <strong>Atividades personalizadas:</strong> {importedFileContent.activities.length} itens
                    </p>
                  </div>

                  {/* Modo de Importação */}
                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Como deseja aplicar este backup?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setImportMode('replace')}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          importMode === 'replace'
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-extrabold text-xs">Substituir lista atual</div>
                        <div className="text-[10px] text-slate-500">
                          Limpa a lista local e deixa exatamente como no backup
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setImportMode('merge')}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          importMode === 'merge'
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-extrabold text-xs">Mesclar / Adicionar</div>
                        <div className="text-[10px] text-slate-500">
                          Mantém os alunos atuais e acrescenta os do backup
                        </div>
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleConfirmImport}
                    className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                    <span>Confirmar Restauração dos Dados</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ABA 4: COMO FUNCIONA A PROTEÇÃO */}
          {activeTab === 'seguranca' && (
            <div className="space-y-4 text-xs text-slate-700 leading-relaxed animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1.5">
                  <div className="flex items-center space-x-1.5 font-extrabold text-emerald-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>Nuvem Firestore Privada</span>
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    Ao conectar sua conta Google (gratuita), todos os seus alunos e atividades são salvos em tempo real na nuvem do Google sob a rota segura <code>/users/{'{uid}'}/students</code>. Mesmo se formatar o computador ou trocar de celular, basta entrar com a mesma conta e tudo reaparece.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                  <div className="flex items-center space-x-1.5 font-extrabold text-slate-800">
                    <Layers className="w-4 h-4 text-emerald-600" />
                    <span>Armazenamento IndexedDB</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Mesmo no modo offline ou sem login, o Escreva+ grava seus dados em um banco de dados interno de alta capacidade no navegador (IndexedDB), superando a limitação de 5MB do LocalStorage e mantendo snapshots automáticos.
                  </p>
                </div>
              </div>

              {/* ZONA DE RESET COM TOTAL SEGURANÇA */}
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <h5 className="font-extrabold text-xs text-red-900 flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  Zona de Limpeza (Zerar Dados Locais):
                </h5>
                <p className="text-[11px] text-slate-500">
                  Se você realmente deseja recomeçar a lista de alunos do zero, faça o download de um backup antes de confirmar.
                </p>

                <div className="p-3 bg-red-50/80 border border-red-200 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Digite ZERAR para habilitar"
                      value={dangerConfirmText}
                      onChange={(e) => setDangerConfirmText(e.target.value.toUpperCase())}
                      className="px-3 py-1.5 text-xs border border-red-300 rounded-lg bg-white w-52 font-mono"
                    />
                    <button
                      onClick={() => {
                        if (dangerConfirmText === 'ZERAR') {
                          // Faz backup de emergência automático antes de limpar
                          downloadBackupJSON(students, customActivities);
                          onResetData();
                          onClose();
                        }
                      }}
                      disabled={dangerConfirmText !== 'ZERAR'}
                      className={`px-3 py-1.5 text-xs font-black rounded-lg transition ${
                        dangerConfirmText === 'ZERAR'
                          ? 'bg-red-600 hover:bg-red-700 text-white cursor-pointer shadow-xs'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Zerar Lista Local
                    </button>
                  </div>
                  <span className="text-[10px] text-red-600 font-semibold block">
                    * Ao clicar, o sistema fará o download automático de uma cópia de segurança antes de esvaziar a lista.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RODAPÉ */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs shrink-0">
          <span className="text-slate-500 text-[11px]">
            Plataforma Escreva+ • Backup e Proteção Pedagógica
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl transition cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

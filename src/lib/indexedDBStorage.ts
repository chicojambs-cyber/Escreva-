/**
 * IndexedDB Storage Adapter para a Plataforma Escreva+
 * Substitui / complementa o localStorage eliminando a limitação de 5MB do navegador.
 */

const DB_NAME = 'EscrevaPlusLocalDB';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB não suportado neste navegador'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function setItemIndexedDB<T>(key: string, value: T): Promise<boolean> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);

      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`IndexedDB setItem error for key "${key}", fallback to localStorage:`, err);
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('LocalStorage quota exceeded as well:', e);
      return false;
    }
  }
}

export async function getItemIndexedDB<T>(key: string): Promise<T | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);

      req.onsuccess = () => {
        if (req.result !== undefined) {
          resolve(req.result as T);
        } else {
          // Fallback to localStorage if not found in IndexedDB
          try {
            const lsVal = localStorage.getItem(key);
            resolve(lsVal ? JSON.parse(lsVal) : null);
          } catch {
            resolve(null);
          }
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`IndexedDB getItem error for key "${key}", fallback to localStorage:`, err);
    try {
      const lsVal = localStorage.getItem(key);
      return lsVal ? JSON.parse(lsVal) : null;
    } catch {
      return null;
    }
  }
}

export async function removeItemIndexedDB(key: string): Promise<boolean> {
  try {
    localStorage.removeItem(key);
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(key);

      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('IndexedDB removeItem error:', err);
    return false;
  }
}

export interface BackupSnapshot {
  id: string;
  timestamp: number;
  dateFormatted: string;
  studentsCount: number;
  activitiesCount: number;
  students: any[];
  activities: any[];
  source: 'indexedDB' | 'localStorage' | 'snapshot_history' | 'backup_slot';
  sampleNames: string[];
}

/**
 * Salva um snapshot de segurança automático sempre que a lista contiver dados válidos.
 * Garante que se o usuário limpar os dados ou o cache falhar, existam até 3 versões recuperáveis.
 */
export async function saveSafetySnapshot(students: any[], activities: any[]): Promise<void> {
  if (!students || students.length === 0) return;

  const now = Date.now();
  const snapshot: BackupSnapshot = {
    id: `snap_${now}`,
    timestamp: now,
    dateFormatted: new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'medium'
    }).format(new Date(now)),
    studentsCount: students.length,
    activitiesCount: activities?.length || 0,
    students,
    activities: activities || [],
    source: 'snapshot_history',
    sampleNames: students.slice(0, 4).map((s: any) => s.name || 'Aluno Sem Nome')
  };

  try {
    // 1. Salvar snapshot primário no IndexedDB
    await setItemIndexedDB('escreva_plus_students_snapshot', snapshot);

    // 2. Manter histórico rotativo de até 3 snapshots
    const history = (await getItemIndexedDB<BackupSnapshot[]>('escreva_plus_snapshots_history')) || [];
    // Evitar duplicar no mesmo minuto
    const filtered = history.filter((h) => Math.abs(h.timestamp - now) > 60000);
    const updatedHistory = [snapshot, ...filtered].slice(0, 4);
    await setItemIndexedDB('escreva_plus_snapshots_history', updatedHistory);

    // 3. Cópia emergencial de segurança em localStorage (apenas se couber)
    try {
      localStorage.setItem('escreva_plus_students_emergency_bak', JSON.stringify({
        timestamp: now,
        studentsCount: students.length,
        students,
        activities
      }));
    } catch {
      // Ignora se exceder 5MB do localStorage
    }
  } catch (e) {
    console.warn('Falha ao gravar snapshot de segurança:', e);
  }
}

/**
 * Procura exaustivamente no navegador (IndexedDB + localStorage + snapshots anteriores)
 * para identificar qualquer rastro de alunos cadastrados passíveis de recuperação.
 */
export async function scanEmergencyRecoverableData(): Promise<BackupSnapshot[]> {
  const found: BackupSnapshot[] = [];
  const seenSignatures = new Set<string>();

  const registerSnapshot = (snap: BackupSnapshot) => {
    if (!snap || !snap.students || snap.students.length === 0) return;
    const signature = `${snap.studentsCount}_${snap.students.map((s: any) => s.id || s.name).sort().join('_')}`;
    if (!seenSignatures.has(signature)) {
      seenSignatures.add(signature);
      found.push(snap);
    }
  };

  // 1. Verificar IndexedDB direto 'escreva_plus_students'
  try {
    const directStudents = await getItemIndexedDB<any[]>('escreva_plus_students');
    if (directStudents && directStudents.length > 0) {
      registerSnapshot({
        id: 'direct_idb',
        timestamp: Date.now(),
        dateFormatted: 'Registro Atual no IndexedDB',
        studentsCount: directStudents.length,
        activitiesCount: 0,
        students: directStudents,
        activities: [],
        source: 'indexedDB',
        sampleNames: directStudents.slice(0, 4).map((s: any) => s.name || 'Aluno Sem Nome')
      });
    }
  } catch {}

  // 2. Verificar Snapshot mais recente no IndexedDB
  try {
    const snap = await getItemIndexedDB<BackupSnapshot>('escreva_plus_students_snapshot');
    if (snap && snap.students?.length > 0) {
      registerSnapshot({
        ...snap,
        source: 'snapshot_history'
      });
    }
  } catch {}

  // 3. Verificar Histórico de Snapshots
  try {
    const history = await getItemIndexedDB<BackupSnapshot[]>('escreva_plus_snapshots_history');
    if (Array.isArray(history)) {
      for (const item of history) {
        if (item.students?.length > 0) {
          registerSnapshot(item);
        }
      }
    }
  } catch {}

  // 4. Verificar Backup Emergencial no localStorage
  try {
    const emg = localStorage.getItem('escreva_plus_students_emergency_bak');
    if (emg) {
      const parsed = JSON.parse(emg);
      if (parsed.students && parsed.students.length > 0) {
        registerSnapshot({
          id: `emg_ls_${parsed.timestamp || Date.now()}`,
          timestamp: parsed.timestamp || Date.now(),
          dateFormatted: parsed.timestamp
            ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'medium' }).format(new Date(parsed.timestamp))
            : 'Cópia Emergencial do LocalStorage',
          studentsCount: parsed.students.length,
          activitiesCount: parsed.activities?.length || 0,
          students: parsed.students,
          activities: parsed.activities || [],
          source: 'localStorage',
          sampleNames: parsed.students.slice(0, 4).map((s: any) => s.name || 'Aluno Sem Nome')
        });
      }
    }
  } catch {}

  // 5. Verificar localStorage direto se existir
  try {
    const ls = localStorage.getItem('escreva_plus_students');
    if (ls) {
      const parsed = JSON.parse(ls);
      if (Array.isArray(parsed) && parsed.length > 0) {
        registerSnapshot({
          id: 'ls_direct',
          timestamp: Date.now(),
          dateFormatted: 'Registro Atual no LocalStorage',
          studentsCount: parsed.length,
          activitiesCount: 0,
          students: parsed,
          activities: [],
          source: 'localStorage',
          sampleNames: parsed.slice(0, 4).map((s: any) => s.name || 'Aluno Sem Nome')
        });
      }
    }
  } catch {}

  return found.sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Gera e dispara o download de um arquivo JSON estruturado de backup completo da plataforma
 */
export function downloadBackupJSON(students: any[], customActivities: any[]): void {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const data = {
    platform: 'Escreva+',
    version: '2.0',
    exportDate: now.toISOString(),
    exportDateFormatted: new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'medium'
    }).format(now),
    studentsCount: students.length,
    customActivitiesCount: customActivities.length,
    students,
    customActivities
  };

  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'backup-escreva-mais.json';
  a.setAttribute('download', 'backup-escreva-mais.json');
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();

  // Give the browser plenty of time to process the download before cleaning up
  setTimeout(() => {
    try {
      if (document.body.contains(a)) {
        document.body.removeChild(a);
      }
      URL.revokeObjectURL(url);
    } catch {}
  }, 20000);
}


import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query,
  where,
  getDocs,
  getDoc
} from 'firebase/firestore';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser 
} from 'firebase/auth';

export type { FirebaseUser };
import firebaseConfig from '../../firebase-applet-config.json';
import { StudentData, ActivityItem } from '../App';
import { ClassRoom, SchoolBranding, PilotRequest } from '../types';

// Lazy initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Access configured Firestore database ID if provided, otherwise default
export const db = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function testConnection() {
  if (!auth.currentUser?.uid) return true;
  try {
    await getDoc(doc(db, 'users', auth.currentUser.uid));
    return true;
  } catch {
    return false;
  }
}

/**
 * Traduz códigos de erro do Firebase Auth para mensagens amigáveis em português
 */
export function getAuthErrorMessage(err: unknown): { title: string; message: string; code: string; isPopupBlocked: boolean } {
  const code = (err as any)?.code || '';
  const originalMessage = err instanceof Error ? err.message : String(err);

  if (code === 'auth/popup-blocked') {
    return {
      title: 'Janela de Login Bloqueada',
      message: 'O navegador bloqueou a janela pop-up do Google. Por favor, permita pop-ups para este endereço ou abra o aplicativo em uma nova aba para concluir o acesso.',
      code,
      isPopupBlocked: true
    };
  }

  if (code === 'auth/popup-closed-by-user') {
    return {
      title: 'Login Cancelado',
      message: 'A janela de autenticação do Google foi fechada antes de concluir o acesso. Clique em Entrar novamente quando estiver pronto.',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/cancelled-popup-request') {
    return {
      title: 'Tentativa Redirecionada',
      message: 'Uma nova tentativa de login foi iniciada e a anterior foi cancelada.',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/unauthorized-domain') {
    return {
      title: 'Domínio Não Autorizado',
      message: 'O endereço de visualização atual ainda não está na lista de domínios autorizados do Firebase Auth. Autorize este domínio no console do Firebase.',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/network-request-failed') {
    return {
      title: 'Falha de Conexão',
      message: 'Não foi possível conectar aos servidores de autenticação do Google. Verifique sua conexão com a internet.',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/user-disabled') {
    return {
      title: 'Conta Desativada',
      message: 'Esta conta de usuário foi desativada pelo administrador do sistema.',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/email-already-in-use') {
    return {
      title: 'E-mail Já Cadastrado',
      message: 'Este e-mail já possui uma conta no Escreva+. Escolha a opção "Já tenho uma conta" para entrar ou solicite a recuperação de senha.',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/invalid-email') {
    return {
      title: 'E-mail Inválido',
      message: 'O formato do e-mail digitado parece incorreto. Por favor, verifique se digitou o endereço corretamente (ex: professor@escola.com).',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/weak-password') {
    return {
      title: 'Senha Fraca',
      message: 'A senha informada é muito curta. Por favor, utilize pelo menos 6 caracteres para proteger seus dados pedagógicos.',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/user-not-found') {
    return {
      title: 'Usuário Não Encontrado',
      message: 'Nenhuma conta foi encontrada com este endereço de e-mail. Caso seja seu primeiro acesso, clique em "Criar nova conta de Professor".',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return {
      title: 'E-mail ou Senha Incorretos',
      message: 'As credenciais informadas não conferem. Verifique o e-mail e a senha digitados ou clique em "Esqueci minha senha" para recuperá-la.',
      code,
      isPopupBlocked: false
    };
  }

  if (code === 'auth/too-many-requests') {
    return {
      title: 'Muitas Tentativas',
      message: 'O acesso a esta conta foi temporariamente suspenso devido a múltiplas tentativas consecutivas. Aguarde alguns instantes e tente novamente.',
      code,
      isPopupBlocked: false
    };
  }

  return {
    title: 'Erro na Autenticação',
    message: originalMessage || 'Ocorreu uma falha inesperada ao tentar autenticar. Verifique seus dados e tente novamente.',
    code: code || 'auth/unknown',
    isPopupBlocked: false
  };
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Authentication Methods
 */
export async function loginWithGoogle() {
  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (err) {
    console.error('Erro ao realizar login com Google:', err);
    throw err;
  }
}

export async function loginWithEmail(email: string, pass: string) {
  try {
    return await signInWithEmailAndPassword(auth, email.trim(), pass);
  } catch (err) {
    console.error('Erro ao realizar login com e-mail e senha:', err);
    throw err;
  }
}

export async function registerWithEmail(email: string, pass: string, displayName?: string) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
    if (displayName && cred.user) {
      await updateProfile(cred.user, { displayName: displayName.trim() });
    }
    if (cred.user) {
      await syncUserProfileOnAuth(cred.user, Date.now(), {
        displayNameOverride: displayName?.trim() || undefined
      }).catch(() => {});
    }
    return cred;
  } catch (err) {
    console.error('Erro ao criar conta com e-mail e senha:', err);
    throw err;
  }
}

export async function resetPassword(email: string) {
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (err) {
    console.error('Erro ao enviar e-mail de recuperação de senha:', err);
    throw err;
  }
}

export async function logoutUser() {
  try {
    await signOut(auth);
  } catch (err) {
    console.error('Erro ao realizar logout:', err);
  }
}

export function subscribeToAuth(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Real-time listener for User's isolated Students collection
 * Path: /users/{userId}/students
 */
export function subscribeToStudents(userId: string, callback: (students: StudentData[]) => void) {
  if (!userId) return () => {};
  const path = `users/${userId}/students`;
  const studentsCol = collection(db, 'users', userId, 'students');
  
  return onSnapshot(studentsCol, (snapshot) => {
    const list: StudentData[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as StudentData);
    });
    callback(list);
  }, (err) => {
    handleFirestoreError(err, OperationType.LIST, path);
  });
}

/**
 * Save or Update a Student in user's isolated collection
 */
export async function saveStudentToFirestore(userId: string, student: StudentData) {
  if (!userId) return;
  const path = `users/${userId}/students/${student.id}`;
  try {
    const docRef = doc(db, 'users', userId, 'students', student.id);
    await setDoc(docRef, { ...student, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Delete a Student from user's isolated collection
 */
export async function deleteStudentFromFirestore(userId: string, studentId: string) {
  if (!userId) return;
  const path = `users/${userId}/students/${studentId}`;
  try {
    const docRef = doc(db, 'users', userId, 'students', studentId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * Real-time listener for User's isolated Custom Activities collection
 * Path: /users/{userId}/custom_activities
 */
export function subscribeToCustomActivities(userId: string, callback: (activities: ActivityItem[]) => void) {
  if (!userId) return () => {};
  const path = `users/${userId}/custom_activities`;
  const activitiesCol = collection(db, 'users', userId, 'custom_activities');
  
  return onSnapshot(activitiesCol, (snapshot) => {
    const list: ActivityItem[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as ActivityItem);
    });
    callback(list);
  }, (err) => {
    handleFirestoreError(err, OperationType.LIST, path);
  });
}

/**
 * Save Custom Activity in user's isolated collection
 */
export async function saveCustomActivityToFirestore(userId: string, activity: ActivityItem) {
  if (!userId) return;
  const path = `users/${userId}/custom_activities/${activity.id}`;
  try {
    const docRef = doc(db, 'users', userId, 'custom_activities', activity.id);
    await setDoc(docRef, activity, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Delete Custom Activity from user's isolated collection
 */
export async function deleteCustomActivityFromFirestore(userId: string, activityId: string) {
  if (!userId) return;
  const path = `users/${userId}/custom_activities/${activityId}`;
  try {
    const docRef = doc(db, 'users', userId, 'custom_activities', activityId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * Seed initial students to User's Firestore collection if empty
 */
export async function seedInitialStudentsIfEmpty(userId: string, initialStudents: StudentData[]) {
  if (!userId) return;
  const path = `users/${userId}/students`;
  try {
    const studentsCol = collection(db, 'users', userId, 'students');
    const snapshot = await getDocs(query(studentsCol));
    if (snapshot.empty && initialStudents.length > 0) {
      for (const st of initialStudents) {
        await saveStudentToFirestore(userId, st);
      }
    }
  } catch (err) {
    console.warn('Sincronização inicial do usuário ignorada:', err);
  }
}

/**
 * ==========================================
 * GESTÃO DE LICENÇAS E COMPRADORES HOTMART
 * ==========================================
 */
export interface PlatformUser {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  providerId?: string;
  trialStart?: number;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserLicense {
  id: string; // normalizado (email em minúsculas)
  email: string;
  displayName?: string;
  status: 'active' | 'trial' | 'blocked';
  plan: 'hotmart_anual' | 'hotmart_vitalicio' | 'institucional' | 'trial';
  hotmartCode?: string;
  grantedBy: 'admin' | 'hotmart';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  hotmartCode?: string;
  message: string;
  status: 'pending' | 'resolved';
  createdAt: string;
}

export function normalizeLicenseDocId(email: string): string {
  return email.toLowerCase().trim().replace(/[/.]/g, '_');
}

function buildFirestoreError(error: unknown, operationType: OperationType, path: string | null): Error {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return new Error(JSON.stringify(errInfo));
}

/**
 * Escuta em tempo real o status de licença do usuário logado
 */
export function subscribeToUserLicense(email: string, callback: (license: UserLicense | null) => void) {
  if (!email) {
    callback(null);
    return () => {};
  }
  const cleanEmail = normalizeLicenseDocId(email);
  const path = `licenses/${cleanEmail}`;
  const licenseDocRef = doc(db, 'licenses', cleanEmail);

  return onSnapshot(licenseDocRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as UserLicense);
    } else {
      callback(null);
    }
  }, (err) => {
    buildFirestoreError(err, OperationType.GET, path);
    callback(null);
  });
}

/**
 * Escuta em tempo real todos os usuários conectados/registrados na plataforma (Exclusivo Administrador)
 */
export function subscribeToAllUsers(
  callback: (users: PlatformUser[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'users';
  const usersCol = collection(db, path);
  return onSnapshot(
    usersCol,
    (snapshot) => {
      const list: PlatformUser[] = [];
      snapshot.forEach((snap) => {
        const data = snap.data() || {};
        list.push({
          uid: typeof data.uid === 'string' && data.uid ? data.uid : snap.id,
          email: typeof data.email === 'string' ? data.email.toLowerCase().trim() : '',
          displayName: typeof data.displayName === 'string' ? data.displayName : '',
          photoURL: typeof data.photoURL === 'string' ? data.photoURL : '',
          providerId: typeof data.providerId === 'string' ? data.providerId : '',
          trialStart: typeof data.trialStart === 'number' ? data.trialStart : undefined,
          lastLoginAt: typeof data.lastLoginAt === 'string' ? data.lastLoginAt : '',
          createdAt: typeof data.createdAt === 'string' ? data.createdAt : '',
          updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : ''
        });
      });
      list.sort((a, b) => {
        const timeA = new Date(a.lastLoginAt || a.updatedAt || a.createdAt || 0).getTime();
        const timeB = new Date(b.lastLoginAt || b.updatedAt || b.createdAt || 0).getTime();
        return timeB - timeA;
      });
      callback(list);
    },
    (err) => {
      const structuredErr = buildFirestoreError(err, OperationType.LIST, path);
      if (onError) onError(structuredErr);
    }
  );
}

/**
 * Escuta em tempo real todas as licenças cadastradas (Exclusivo Administrador)
 */
export function subscribeToAllLicenses(
  callback: (licenses: UserLicense[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'licenses';
  const licensesCol = collection(db, path);
  return onSnapshot(licensesCol, (snapshot) => {
    const list: UserLicense[] = [];
    snapshot.forEach((snap) => {
      list.push(snap.data() as UserLicense);
    });
    // Ordena por data decrescente
    list.sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
    callback(list);
  }, (err) => {
    const structuredErr = buildFirestoreError(err, OperationType.LIST, path);
    if (onError) onError(structuredErr);
  });
}

/**
 * Salva ou atualiza a licença de um usuário
 */
export async function saveUserLicense(license: Partial<UserLicense> & { email: string }) {
  const cleanEmail = normalizeLicenseDocId(license.email);
  const path = `licenses/${cleanEmail}`;
  const licenseRef = doc(db, 'licenses', cleanEmail);
  const now = new Date().toISOString();

  const fullLicense: UserLicense = {
    id: cleanEmail,
    email: license.email.toLowerCase().trim(),
    displayName: license.displayName || '',
    status: license.status || 'active',
    plan: license.plan || 'hotmart_anual',
    hotmartCode: license.hotmartCode || '',
    grantedBy: license.grantedBy || 'admin',
    notes: license.notes || '',
    createdAt: license.createdAt || now,
    updatedAt: now
  };

  try {
    await setDoc(licenseRef, fullLicense, { merge: true });
    return fullLicense;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
    throw err;
  }
}

/**
 * Libera licença em lote para uma lista de e-mails de compradores Hotmart
 */
export async function batchGrantHotmartLicenses(
  emailsText: string,
  plan: 'hotmart_anual' | 'hotmart_vitalicio' | 'institucional' = 'hotmart_anual',
  notes = 'Importado via Painel do Administrador'
): Promise<{ added: number; errors: number }> {
  // Separa por quebra de linha, vírgula ou ponto-e-vírgula
  const rawEmails = emailsText.split(/[\n,;]+/);
  let added = 0;
  let errors = 0;

  for (const raw of rawEmails) {
    const email = raw.trim().toLowerCase();
    // Validação básica de e-mail
    if (email && email.includes('@') && email.includes('.')) {
      try {
        await saveUserLicense({
          email,
          status: 'active',
          plan,
          notes,
          grantedBy: 'admin'
        });
        added++;
      } catch (e) {
        console.error(`Erro ao salvar licença para ${email}:`, e);
        errors++;
      }
    }
  }

  return { added, errors };
}

/**
 * Exclui a licença de um usuário
 */
export async function deleteUserLicense(licenseId: string) {
  const docRef = doc(db, 'licenses', licenseId);
  await deleteDoc(docRef);
}

/**
 * ==========================================
 * MENSAGENS DE SUPORTE DE COMPRADORES
 * ==========================================
 */

/**
 * Envia mensagem de suporte de um comprador em caso de falha de login ou dúvidas de acesso
 */
export async function sendBuyerSupportMessage(data: {
  name: string;
  email: string;
  phone?: string;
  hotmartCode?: string;
  message: string;
}) {
  const id = `sup_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const messageRef = doc(db, 'support_messages', id);
  const now = new Date().toISOString();

  const fullMsg: SupportMessage = {
    id,
    name: data.name.trim(),
    email: data.email.toLowerCase().trim(),
    phone: data.phone?.trim() || '',
    hotmartCode: data.hotmartCode?.trim() || '',
    message: data.message.trim(),
    status: 'pending',
    createdAt: now
  };

  await setDoc(messageRef, fullMsg);
  return fullMsg;
}

/**
 * Escuta mensagens de suporte recebidas dos compradores (Exclusivo Administrador)
 */
export function subscribeToSupportMessages(
  callback: (messages: SupportMessage[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'support_messages';
  const msgCol = collection(db, path);
  return onSnapshot(msgCol, (snapshot) => {
    const list: SupportMessage[] = [];
    snapshot.forEach((snap) => {
      list.push(snap.data() as SupportMessage);
    });
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    callback(list);
  }, (err) => {
    const structuredErr = buildFirestoreError(err, OperationType.LIST, path);
    if (onError) onError(structuredErr);
  });
}

/**
 * Atualiza o status de uma mensagem de suporte (ex: 'resolved')
 */
export async function updateSupportMessageStatus(messageId: string, status: 'pending' | 'resolved') {
  const docRef = doc(db, 'support_messages', messageId);
  await setDoc(docRef, { status }, { merge: true });
}

/**
 * Exclui uma mensagem de suporte
 */
export async function deleteSupportMessage(messageId: string) {
  const docRef = doc(db, 'support_messages', messageId);
  await deleteDoc(docRef);
}

/**
 * Sincroniza o perfil completo do usuário autenticado e o início do período de teste no Firestore (/users/{userId})
 */
export async function syncUserProfileOnAuth(
  user: FirebaseUser,
  localTrialStart: number,
  options?: { forceReset?: boolean; displayNameOverride?: string }
): Promise<number> {
  if (!user?.uid) return localTrialStart;
  const userId = user.uid;
  const path = `users/${userId}`;
  const userDocRef = doc(db, 'users', userId);
  const now = new Date().toISOString();

  let existingTrialStart: number | null = null;
  let existingCreatedAt: string | null = null;
  let existingDisplayName = '';
  let existingPhotoURL = '';

  try {
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      const data = snap.data();
      if (typeof data?.trialStart === 'number' && !isNaN(data.trialStart)) {
        existingTrialStart = data.trialStart;
      }
      if (typeof data?.createdAt === 'string' && data.createdAt) {
        existingCreatedAt = data.createdAt;
      }
      if (typeof data?.displayName === 'string') {
        existingDisplayName = data.displayName;
      }
      if (typeof data?.photoURL === 'string') {
        existingPhotoURL = data.photoURL;
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  const resolvedTrialStart =
    options?.forceReset || existingTrialStart === null ? localTrialStart : existingTrialStart;

  const payload: PlatformUser = {
    uid: userId,
    email: (user.email || '').toLowerCase().trim(),
    displayName: options?.displayNameOverride || user.displayName || existingDisplayName || '',
    photoURL: user.photoURL || existingPhotoURL || '',
    providerId: user.providerData?.[0]?.providerId || 'password',
    trialStart: resolvedTrialStart,
    lastLoginAt: now,
    createdAt: existingCreatedAt || now,
    updatedAt: now
  };

  try {
    await setDoc(userDocRef, payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }

  return resolvedTrialStart;
}

/**
 * Sincroniza o início do período de teste de 7 dias do usuário no Firestore (/users/{userId})
 */
export async function syncUserTrialStart(
  userId: string,
  localTrialStart: number,
  email?: string | null,
  forceReset = false
): Promise<number> {
  if (!userId) return localTrialStart;
  if (auth.currentUser && auth.currentUser.uid === userId) {
    return syncUserProfileOnAuth(auth.currentUser, localTrialStart, { forceReset });
  }

  const path = `users/${userId}`;
  const userDocRef = doc(db, 'users', userId);
  const now = new Date().toISOString();

  if (forceReset) {
    try {
      await setDoc(
        userDocRef,
        {
          uid: userId,
          trialStart: localTrialStart,
          email: (email || '').toLowerCase().trim(),
          lastLoginAt: now,
          updatedAt: now
        },
        { merge: true }
      );
      return localTrialStart;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  let existingTrialStart: number | null = null;
  try {
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      const data = snap.data();
      if (typeof data?.trialStart === 'number' && !isNaN(data.trialStart)) {
        existingTrialStart = data.trialStart;
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (existingTrialStart !== null) {
    return existingTrialStart;
  }

  try {
    await setDoc(
      userDocRef,
      {
        uid: userId,
        trialStart: localTrialStart,
        email: (email || '').toLowerCase().trim(),
        lastLoginAt: now,
        createdAt: now,
        updatedAt: now
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }

  return localTrialStart;
}

/**
 * ==========================================
 * TURMAS DO USUÁRIO (/users/{userId}/classes)
 * ==========================================
 */
export function subscribeToClasses(userId: string, callback: (classes: ClassRoom[]) => void) {
  if (!userId) return () => {};
  const path = `users/${userId}/classes`;
  const classesCol = collection(db, 'users', userId, 'classes');

  return onSnapshot(
    classesCol,
    (snapshot) => {
      const list: ClassRoom[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as ClassRoom);
      });
      callback(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function saveClassToFirestore(userId: string, classRoom: ClassRoom) {
  if (!userId) return;
  const path = `users/${userId}/classes/${classRoom.id}`;
  try {
    const docRef = doc(db, 'users', userId, 'classes', classRoom.id);
    await setDoc(docRef, { ...classRoom, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteClassFromFirestore(userId: string, classId: string) {
  if (!userId) return;
  const path = `users/${userId}/classes/${classId}`;
  try {
    const docRef = doc(db, 'users', userId, 'classes', classId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * ==========================================
 * WHITE LABEL & ISOLAMENTO POR ESCOLA (/schools/{schoolId})
 * ==========================================
 */
export function subscribeToUserSchools(userId: string, callback: (schools: SchoolBranding[]) => void) {
  if (!userId) return () => {};
  const path = 'schools';
  const schoolsQuery = query(
    collection(db, 'schools'),
    where('memberUids', 'array-contains', userId)
  );

  return onSnapshot(
    schoolsQuery,
    (snapshot) => {
      const list: SchoolBranding[] = [];
      snapshot.forEach((snap) => {
        list.push(snap.data() as SchoolBranding);
      });
      list.sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
      callback(list);
    },
    (err) => {
      console.warn('Escolas isoladas aguardando permissão ou rede:', path, err);
    }
  );
}

export async function saveSchoolToFirestore(userId: string, school: SchoolBranding) {
  if (!userId) return;
  const path = `schools/${school.id}`;
  const now = new Date().toISOString();
  const memberUids = Array.from(new Set([...(school.memberUids || []), school.ownerUid || userId, userId]));
  const payload: SchoolBranding = {
    ...school,
    ownerUid: school.ownerUid || userId,
    memberUids,
    createdAt: school.createdAt || now,
    updatedAt: now
  };
  try {
    await setDoc(doc(db, 'schools', school.id), payload, { merge: true });
    await setDoc(
      doc(db, 'schools', school.id, 'members', userId),
      { uid: userId, role: 'coordinator', updatedAt: now },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteSchoolFromFirestore(schoolId: string) {
  if (!schoolId) return;
  const path = `schools/${schoolId}`;
  try {
    await deleteDoc(doc(db, 'schools', schoolId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeToSchoolStudents(schoolId: string, callback: (students: StudentData[]) => void) {
  if (!schoolId) return () => {};
  const path = `schools/${schoolId}/students`;
  return onSnapshot(
    collection(db, 'schools', schoolId, 'students'),
    (snapshot) => {
      const list: StudentData[] = [];
      snapshot.forEach((docSnap) => list.push(docSnap.data() as StudentData));
      callback(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function saveSchoolStudentToFirestore(schoolId: string, student: StudentData) {
  if (!schoolId) return;
  const path = `schools/${schoolId}/students/${student.id}`;
  try {
    await setDoc(
      doc(db, 'schools', schoolId, 'students', student.id),
      { ...student, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteSchoolStudentFromFirestore(schoolId: string, studentId: string) {
  if (!schoolId) return;
  const path = `schools/${schoolId}/students/${studentId}`;
  try {
    await deleteDoc(doc(db, 'schools', schoolId, 'students', studentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeToSchoolClasses(schoolId: string, callback: (classes: ClassRoom[]) => void) {
  if (!schoolId) return () => {};
  const path = `schools/${schoolId}/classes`;
  return onSnapshot(
    collection(db, 'schools', schoolId, 'classes'),
    (snapshot) => {
      const list: ClassRoom[] = [];
      snapshot.forEach((docSnap) => list.push(docSnap.data() as ClassRoom));
      callback(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function saveSchoolClassToFirestore(schoolId: string, classRoom: ClassRoom) {
  if (!schoolId) return;
  const path = `schools/${schoolId}/classes/${classRoom.id}`;
  try {
    await setDoc(
      doc(db, 'schools', schoolId, 'classes', classRoom.id),
      { ...classRoom, schoolId, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteSchoolClassFromFirestore(schoolId: string, classId: string) {
  if (!schoolId) return;
  const path = `schools/${schoolId}/classes/${classId}`;
  try {
    await deleteDoc(doc(db, 'schools', schoolId, 'classes', classId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeToSchoolCustomActivities(schoolId: string, callback: (activities: ActivityItem[]) => void) {
  if (!schoolId) return () => {};
  const path = `schools/${schoolId}/custom_activities`;
  return onSnapshot(
    collection(db, 'schools', schoolId, 'custom_activities'),
    (snapshot) => {
      const list: ActivityItem[] = [];
      snapshot.forEach((docSnap) => list.push(docSnap.data() as ActivityItem));
      callback(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function saveSchoolCustomActivityToFirestore(schoolId: string, activity: ActivityItem) {
  if (!schoolId) return;
  const path = `schools/${schoolId}/custom_activities/${activity.id}`;
  try {
    await setDoc(doc(db, 'schools', schoolId, 'custom_activities', activity.id), activity, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteSchoolCustomActivityFromFirestore(schoolId: string, activityId: string) {
  if (!schoolId) return;
  const path = `schools/${schoolId}/custom_activities/${activityId}`;
  try {
    await deleteDoc(doc(db, 'schools', schoolId, 'custom_activities', activityId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * ==========================================
 * SOLICITAÇÕES DE PILOTO & PROPOSTA B2B (/pilot_requests)
 * ==========================================
 */
export async function sendPilotRequest(requestData: PilotRequest) {
  const docRef = doc(db, 'pilot_requests', requestData.id);
  await setDoc(docRef, requestData);
  return requestData;
}

/**
 * ==========================================
 * MIGRAÇÃO EXPLÍCITA DE DADOS LOCAIS PARA A NUVEM
 * ==========================================
 */
export async function migrateLocalDataToCloud(
  userId: string,
  payload: {
    students: StudentData[];
    customActivities: ActivityItem[];
    classes: ClassRoom[];
    schools: SchoolBranding[];
  },
  activeSchoolId?: string
): Promise<{ migratedCount: number }> {
  if (!userId) return { migratedCount: 0 };
  let migratedCount = 0;

  for (const sc of payload.schools) {
    await saveSchoolToFirestore(userId, sc);
    migratedCount++;
  }

  for (const cls of payload.classes) {
    await saveClassToFirestore(userId, cls);
    if (activeSchoolId && cls.schoolId === activeSchoolId) {
      await saveSchoolClassToFirestore(activeSchoolId, cls);
    }
    migratedCount++;
  }

  for (const st of payload.students) {
    await saveStudentToFirestore(userId, st);
    if (activeSchoolId) {
      await saveSchoolStudentToFirestore(activeSchoolId, st);
    }
    migratedCount++;
  }

  for (const act of payload.customActivities) {
    await saveCustomActivityToFirestore(userId, act);
    if (activeSchoolId) {
      await saveSchoolCustomActivityToFirestore(activeSchoolId, act);
    }
    migratedCount++;
  }

  return { migratedCount };
}

/**
 * ==========================================
 * RASCUNHOS DE DIAGNÓSTICO E FEEDBACK RÁPIDO
 * ==========================================
 */
export async function saveDiagnosticDraftToFirestore(
  userId: string,
  draft: Record<string, any>
) {
  if (!userId) return;
  const path = `users/${userId}/drafts/diagnostic`;
  try {
    await setDoc(doc(db, 'users', userId, 'drafts', 'diagnostic'), draft, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadDiagnosticDraftFromFirestore(userId: string) {
  if (!userId) return null;
  const path = `users/${userId}/drafts/diagnostic`;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'drafts', 'diagnostic'));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
    return null;
  }
}

export async function deleteDiagnosticDraftFromFirestore(userId: string) {
  if (!userId) return;
  const path = `users/${userId}/drafts/diagnostic`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'drafts', 'diagnostic'));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveQuickFeedbackToFirestore(
  userId: string,
  entry: {
    id: string;
    contextType: 'game' | 'sheet' | 'lesson';
    contextId: string;
    contextTitle: string;
    rating: 'worked' | 'partial' | 'hard';
    createdAt: string;
  }
) {
  if (!userId) return;
  const path = `users/${userId}/feedback/${entry.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'feedback', entry.id), entry);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}


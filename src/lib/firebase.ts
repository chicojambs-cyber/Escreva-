import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query,
  getDocs
} from 'firebase/firestore';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser 
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { StudentData, ActivityItem } from '../App';

// Lazy initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Access configured Firestore database ID if provided, otherwise default
export const db = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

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

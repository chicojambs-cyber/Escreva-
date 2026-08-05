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
import firebaseConfig from '../../firebase-applet-config.json';
import { StudentData, ActivityItem } from '../App';

// Lazy initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Access configured Firestore database ID if provided, otherwise default
export const db = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

/**
 * Real-time listener for Students collection
 */
export function subscribeToStudents(callback: (students: StudentData[]) => void) {
  const studentsCol = collection(db, 'students');
  return onSnapshot(studentsCol, (snapshot) => {
    const list: StudentData[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as StudentData);
    });
    callback(list);
  }, (err) => {
    console.error('Erro na sincronização Firestore Alunos:', err);
  });
}

/**
 * Save or Update a Student in Firestore
 */
export async function saveStudentToFirestore(student: StudentData) {
  try {
    const docRef = doc(db, 'students', student.id);
    await setDoc(docRef, { ...student, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.error('Erro ao salvar aluno no Firestore:', err);
  }
}

/**
 * Delete a Student from Firestore
 */
export async function deleteStudentFromFirestore(studentId: string) {
  try {
    const docRef = doc(db, 'students', studentId);
    await deleteDoc(docRef);
  } catch (err) {
    console.error('Erro ao deletar aluno no Firestore:', err);
  }
}

/**
 * Real-time listener for Custom Activities collection
 */
export function subscribeToCustomActivities(callback: (activities: ActivityItem[]) => void) {
  const activitiesCol = collection(db, 'custom_activities');
  return onSnapshot(activitiesCol, (snapshot) => {
    const list: ActivityItem[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as ActivityItem);
    });
    callback(list);
  }, (err) => {
    console.error('Erro na sincronização Firestore Atividades:', err);
  });
}

/**
 * Save Custom Activity in Firestore
 */
export async function saveCustomActivityToFirestore(activity: ActivityItem) {
  try {
    const docRef = doc(db, 'custom_activities', activity.id);
    await setDoc(docRef, activity, { merge: true });
  } catch (err) {
    console.error('Erro ao salvar atividade no Firestore:', err);
  }
}

/**
 * Seed initial students to Firestore if empty
 */
export async function seedInitialStudentsIfEmpty(initialStudents: StudentData[]) {
  try {
    const studentsCol = collection(db, 'students');
    const snapshot = await getDocs(query(studentsCol));
    if (snapshot.empty && initialStudents.length > 0) {
      for (const st of initialStudents) {
        await saveStudentToFirestore(st);
      }
    }
  } catch (err) {
    console.warn('Sincronização inicial de semente ignorada:', err);
  }
}

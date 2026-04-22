
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy,
  setDoc,
  serverTimestamp,
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Task, Person, PredefinedActivity } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Authentication Helpers
export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google", error);
    throw error;
  }
};

export const logout = () => signOut(auth);

// Firestore Error Helper
interface FirestoreErrorInfo {
  error: string;
  operationType: 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';
  path: string | null;
  authInfo: {
    userId: string;
    email: string;
    emailVerified: boolean;
    isAnonymous: boolean;
    providerInfo: { providerId: string; displayName: string; email: string; }[];
  }
}

const handleFirestoreError = (error: any, operationType: any, path: string | null = null) => {
  const user = auth.currentUser;
  const errorInfo: FirestoreErrorInfo = {
    error: error.message || String(error),
    operationType,
    path,
    authInfo: {
      userId: user?.uid || 'anonymous',
      email: user?.email || 'none',
      emailVerified: user?.emailVerified || false,
      isAnonymous: user?.isAnonymous || true,
      providerInfo: user?.providerData.map(p => ({
        providerId: p.providerId,
        displayName: p.displayName || '',
        email: p.email || ''
      })) || []
    }
  };
  console.error("Firestore Error:", errorInfo);
  throw new Error(JSON.stringify(errorInfo));
};

// Data Transformation Helpers
const transformTask = (id: string, data: any): Task => ({
  ...data,
  id,
  start: new Date(data.start),
  end: new Date(data.end)
});

// Task Service
export const taskService = {
  async getTasks(): Promise<Task[]> {
    if (!auth.currentUser) return [];
    try {
      const q = query(
        collection(db, 'tasks'), 
        where('ownerId', '==', auth.currentUser.uid),
        orderBy('start', 'asc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => transformTask(doc.id, doc.data()));
    } catch (error) {
      handleFirestoreError(error, 'list', 'tasks');
      return [];
    }
  },

  async upsertTask(task: Omit<Task, 'id'> & { id?: string }): Promise<Task> {
    if (!auth.currentUser) throw new Error("User must be signed in");
    
    const ownerId = auth.currentUser.uid;
    const taskData = {
      ...task,
      ownerId,
      // Convert Dates to ISO strings for storage if they are Date objects
      start: task.start instanceof Date ? task.start.toISOString() : task.start,
      end: task.end instanceof Date ? task.end.toISOString() : task.end,
      created_at: task.created_at || new Date().toISOString()
    };

    try {
      if (task.id) {
        const docRef = doc(db, 'tasks', task.id);
        const { id, ...dataToUpdate } = taskData;
        await updateDoc(docRef, dataToUpdate);
        return transformTask(task.id, taskData);
      } else {
        const docRef = await addDoc(collection(db, 'tasks'), taskData);
        return transformTask(docRef.id, taskData);
      }
    } catch (error) {
      handleFirestoreError(error, task.id ? 'update' : 'create', `tasks/${task.id || 'new'}`);
      throw error;
    }
  },

  async deleteTask(id: string): Promise<void> {
    if (!auth.currentUser) throw new Error("User must be signed in");
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (error) {
      handleFirestoreError(error, 'delete', `tasks/${id}`);
    }
  },

  // People
  async getPeople(): Promise<Person[]> {
    if (!auth.currentUser) return [];
    try {
      const q = query(collection(db, 'people'), where('ownerId', '==', auth.currentUser.uid));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Person));
    } catch (error) {
      handleFirestoreError(error, 'list', 'people');
      return [];
    }
  },

  async upsertPerson(person: Omit<Person, 'id'> & { id?: string }): Promise<Person> {
    if (!auth.currentUser) throw new Error("User must be signed in");
    const personData = { ...person, ownerId: auth.currentUser.uid };
    try {
      if (person.id) {
        const docRef = doc(db, 'people', person.id);
        const { id, ...dataToUpdate } = personData;
        await updateDoc(docRef, dataToUpdate as any);
        return { ...personData, id: person.id } as Person;
      } else {
        const docRef = await addDoc(collection(db, 'people'), personData);
        return { ...personData, id: docRef.id } as Person;
      }
    } catch (error) {
      handleFirestoreError(error, person.id ? 'update' : 'create', `people/${person.id || 'new'}`);
      throw error;
    }
  },

  // Activities
  async getActivities(): Promise<PredefinedActivity[]> {
    if (!auth.currentUser) return [];
    try {
      const q = query(collection(db, 'predefined_activities'), where('ownerId', '==', auth.currentUser.uid));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as PredefinedActivity));
    } catch (error) {
      handleFirestoreError(error, 'list', 'predefined_activities');
      return [];
    }
  },

  async upsertActivity(activity: Omit<PredefinedActivity, 'id'> & { id?: string }): Promise<PredefinedActivity> {
    if (!auth.currentUser) throw new Error("User must be signed in");
    const activityData = { ...activity, ownerId: auth.currentUser.uid };
    try {
      if (activity.id) {
        const docRef = doc(db, 'predefined_activities', activity.id);
        const { id, ...dataToUpdate } = activityData;
        await updateDoc(docRef, dataToUpdate as any);
        return { ...activityData, id: activity.id } as PredefinedActivity;
      } else {
        const docRef = await addDoc(collection(db, 'predefined_activities'), activityData);
        return { ...activityData, id: docRef.id } as PredefinedActivity;
      }
    } catch (error) {
      handleFirestoreError(error, activity.id ? 'update' : 'create', `predefined_activities/${activity.id || 'new'}`);
      throw error;
    }
  }
};

// Test Connection
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error: any) {
    if (error.message && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  User as FirebaseUser,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';
import { User, Problem } from '../types';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAVCVnuV4l9uEdAhWPFXVkkOKn5DzfbORA",
  authDomain: "problemsolver-f7515.firebaseapp.com",
  projectId: "problemsolver-f7515",
  storageBucket: "problemsolver-f7515.firebasestorage.app",
  messagingSenderId: "3682526345",
  appId: "1:3682526345:web:bd4f07e7943986e956d258"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);

// Authentication functions
export const firebaseAuth = {
  signUp: async (email: string, password: string, username: string): Promise<FirebaseUser | null> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Save additional user data to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        username: username,
        createdAt: new Date()
      });
      
      return user;
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    }
  },

  signIn: async (email: string, password: string): Promise<FirebaseUser | null> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  },

  signOut: async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  },

  onAuthStateChanged: (callback: (user: FirebaseUser | null) => void) => {
    return onAuthStateChanged(auth, callback);
  }
};

// Database functions for problems
export const firebaseDB = {
  saveProblem: async (userId: string, problem: Problem): Promise<void> => {
    try {
      const problemRef = doc(db, 'users', userId, 'problems', problem.id);
      await setDoc(problemRef, problem);
    } catch (error) {
      console.error('Error saving problem:', error);
      throw error;
    }
  },

  loadProblems: async (userId: string): Promise<Problem[]> => {
    try {
      const problemsRef = collection(db, 'users', userId, 'problems');
      const querySnapshot = await getDocs(problemsRef);
      return querySnapshot.docs.map(doc => doc.data() as Problem);
    } catch (error) {
      console.error('Error loading problems:', error);
      throw error;
    }
  },

  deleteProblem: async (userId: string, problemId: string): Promise<void> => {
    try {
      const problemRef = doc(db, 'users', userId, 'problems', problemId);
      await deleteDoc(problemRef);
    } catch (error) {
      console.error('Error deleting problem:', error);
      throw error;
    }
  },

  updateProblem: async (userId: string, problem: Problem): Promise<void> => {
    try {
      const problemRef = doc(db, 'users', userId, 'problems', problem.id);
      // Convert problem to a plain object for Firestore
      const problemData = { ...problem };
      await updateDoc(problemRef, problemData);
    } catch (error) {
      console.error('Error updating problem:', error);
      throw error;
    }
  },

  // Get user data
  getUserData: async (userId: string): Promise<User | null> => {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return userSnap.data() as User;
      }
      return null;
    } catch (error) {
      console.error('Error getting user data:', error);
      throw error;
    }
  }
};

export { auth, db };
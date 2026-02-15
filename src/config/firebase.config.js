import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  validatePassword,
  sendEmailVerification, 
  GoogleAuthProvider, 
  sendPasswordResetEmail, 
  signInWithPopup 
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  serverTimestamp ,
  collection,
   addDoc
} from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyB9jLdtYTPekjJr15iUgHCuTUE4olbNM-I",
  authDomain: "student-portal-535b2.firebaseapp.com",
  projectId: "student-portal-535b2",
  storageBucket: "student-portal-535b2.firebasestorage.app",
  messagingSenderId: "311274032797",
  appId: "1:311274032797:web:1170791edf4e36180d8e74"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export { 
  auth, 
  db, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  validatePassword,
  sendEmailVerification, 
  GoogleAuthProvider, 
  googleProvider,
  sendPasswordResetEmail, 
  signInWithPopup,
  doc,
  setDoc,
  serverTimestamp,
  collection,
   addDoc
};
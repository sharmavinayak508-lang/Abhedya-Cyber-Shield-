import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCQilWZIBkHNXPgb2SyEkEItjL6Syhug_c",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "cyber-shield-11c28.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "cyber-shield-11c28",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "cyber-shield-11c28.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1078658729202",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1078658729202:web:2a9028ca291d600dbbbc6b"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);
export const storage = getStorage(app);

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Default public Firebase Web App configuration for Triveni Secondary School.
// Optional VITE_FIREBASE_* environment variables can override these values at build time.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAcR-oWNr9ul5CL8QibfFDH4irNRySeF_s",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "school-6c401.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "school-6c401",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "school-6c401.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "559316531287",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:559316531287:web:9aff4925cd5c117cb64b12"
};

const app = initializeApp(firebaseConfig);

export const firebaseReady = true;
export const firebaseMissingKeys = [];
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

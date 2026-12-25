import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase Web App configuration for the Triveni Secondary School project.
// These are public client configuration values; access is protected by Firebase rules.
const firebaseConfig = {
  apiKey: "AIzaSyAcR-oWNr9ul5CL8QibfFDH4irNRySeF_s",
  authDomain: "school-6c401.firebaseapp.com",
  projectId: "school-6c401",
  storageBucket: "school-6c401.firebasestorage.app",
  messagingSenderId: "559316531287",
  appId: "1:559316531287:web:9aff4925cd5c117cb64b12"
};

const app = initializeApp(firebaseConfig);

export const firebaseReady = true;
export const firebaseMissingKeys = [];
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

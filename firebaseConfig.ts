// firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCYey1FEGEMNh-hjpCNG8qeq4IVWDGIFhA",
  authDomain: "skillbridge-app-2025.firebaseapp.com",
  projectId: "skillbridge-app-2025",
  storageBucket: "skillbridge-app-2025.appspot.com",
  messagingSenderId: "629287826085",
  appId: "1:629287826085:web:0d74a27d130e8071dc534c",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase services
export const auth = getAuth(app);  // ❌ persistence will be memory-only on RN
export const db = getFirestore(app);
export const storage = getStorage(app);





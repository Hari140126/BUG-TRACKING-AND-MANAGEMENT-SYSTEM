// firebase.ts

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC0QPiKCDSnILDMgbxx7ibnfkR0IXN_ruM",
  authDomain: "bug-tracking-system-44047.firebaseapp.com",
  projectId: "bug-tracking-system-44047",
  storageBucket: "bug-tracking-system-44047.firebasestorage.app",
  messagingSenderId: "581189537484",
  appId: "1:581189537484:web:1f6656354f38021cb17c69",
};

// Initialize Firebase only once
const app = initializeApp(firebaseConfig);

// Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;

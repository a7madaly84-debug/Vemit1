
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// إعدادات Firebase الحقيقية لمشروع Vemit
const firebaseConfig = {
  apiKey: "AIzaSyCCJL2kSuM8wshy3j7fxCxs3haRpHNyjhQ",
  authDomain: "vemit-e268b.firebaseapp.com",
  projectId: "vemit-e268b",
  storageBucket: "vemit-e268b.firebasestorage.app",
  messagingSenderId: "305840759770",
  appId: "1:305840759770:web:097cb00ccb4a9e9facd6e3",
  measurementId: "G-N8NT81LMJ8"
};

// التحقق من وجود إعدادات
export const isFirebaseConfigured = !!firebaseConfig.apiKey;

let db: any = null;
let auth: any = null;
let googleProvider: any = null;

if (isFirebaseConfigured) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    console.log("🚀 Firebase Initialized for vemit-e268b");
  } catch (error) {
    console.error("❌ Firebase Init Error:", error);
  }
}

export { db, auth, googleProvider };

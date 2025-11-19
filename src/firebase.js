import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAwx98_sNYuz3K1IljD3-MPU73f9bGqBts",
  authDomain: "finance-app-fb5c9.firebaseapp.com",
  projectId: "finance-app-fb5c9",
  storageBucket: "finance-app-fb5c9.appspot.com",
  messagingSenderId: "727091542936",
  appId: "1:727091542936:web:2e752ce9320ff6a1c889ed",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

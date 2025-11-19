import { db } from "../firebase";
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";

// Salvar perfil do usuário após cadastro
export const createUserProfile = async (user) => {
  if (!user) return;
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) {
    await setDoc(userRef, {
      name: user.displayName || "",
      email: user.email,
      createdAt: new Date().toISOString(),
      coupleId: null,
    });
  }
};

// Atualizar perfil do usuário
export const updateUserProfile = async (uid, data) => {
  const userRef = doc(db, "users", uid);
  const snap = await getDoc(userRef);
  if (snap.exists()) {
    await updateDoc(userRef, data);
  } else {
    await setDoc(userRef, { ...data, createdAt: new Date().toISOString() });
  }
};

// Buscar perfil do usuário
export const getUserProfile = async (uid) => {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  return userSnap.exists() ? userSnap.data() : null;
};

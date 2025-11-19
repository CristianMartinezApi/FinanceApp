// firebaseAccountService.js
// Serviço para gerenciar contas bancárias no Firestore
import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";

const ACCOUNTS_COLLECTION = "accounts";

// Cria uma nova conta
export async function createAccount({ userId, coupleId, name, type, balance }) {
  return await addDoc(collection(db, ACCOUNTS_COLLECTION), {
    userId: userId || null, // pode ser individual ou de casal
    coupleId: coupleId || null,
    name,
    type, // ex: 'corrente', 'poupança', 'cartão'
    balance: balance || 0,
    createdAt: new Date(),
  });
}

// Busca contas por usuário ou casal
export async function getAccounts({ userId, coupleId }) {
  let q;
  if (coupleId) {
    q = query(
      collection(db, ACCOUNTS_COLLECTION),
      where("coupleId", "==", coupleId)
    );
  } else {
    q = query(
      collection(db, ACCOUNTS_COLLECTION),
      where("userId", "==", userId)
    );
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

// Atualiza uma conta
export async function updateAccount(accountId, data) {
  const ref = doc(db, ACCOUNTS_COLLECTION, accountId);
  await updateDoc(ref, data);
}

// Remove uma conta
export async function deleteAccount(accountId) {
  const ref = doc(db, ACCOUNTS_COLLECTION, accountId);
  await deleteDoc(ref);
}

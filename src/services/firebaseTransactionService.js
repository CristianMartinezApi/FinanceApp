// firebaseTransactionService.js
// Serviço para gerenciar transações no Firestore
import { db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";

const TRANSACTIONS_COLLECTION = "transactions";

// Cria uma nova transação
export async function createTransaction({
  userId,
  coupleId,
  amount,
  description,
  type, // 'income' ou 'expense'
  date,
  categoryId,
  isShared = false,
  payerName = null,
}) {
  return await addDoc(collection(db, TRANSACTIONS_COLLECTION), {
    userId: userId || null,
    coupleId: coupleId || null,
    amount: parseFloat(amount),
    description: description || "",
    type,
    date: date || new Date().toISOString().split("T")[0],
    categoryId,
    isShared,
    payerName,
    createdAt: new Date(),
  });
}

// Busca transações por usuário ou casal, com filtros
export async function getTransactions({
  userId,
  coupleId,
  type,
  month,
  year,
  isShared,
}) {
  let q = collection(db, TRANSACTIONS_COLLECTION);
  const filters = [];
  if (coupleId) filters.push(where("coupleId", "==", coupleId));
  else filters.push(where("userId", "==", userId));
  if (type) filters.push(where("type", "==", type));
  if (typeof isShared === "boolean")
    filters.push(where("isShared", "==", isShared));
  if (month && year) {
    // Filtra por mês/ano (assume campo 'date' no formato YYYY-MM-DD)
    const monthStr = month.toString().padStart(2, "0");
    filters.push(where("date", ">=", `${year}-${monthStr}-01`));
    filters.push(where("date", "<=", `${year}-${monthStr}-31`));
  }
  q = query(q, ...filters, orderBy("date", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

// Atualiza uma transação
export async function updateTransaction(transactionId, data) {
  const ref = doc(db, TRANSACTIONS_COLLECTION, transactionId);
  await updateDoc(ref, data);
}

// Remove uma transação
export async function deleteTransaction(transactionId) {
  const ref = doc(db, TRANSACTIONS_COLLECTION, transactionId);
  await deleteDoc(ref);
}

// Busca transações recentes (limitado)
export async function getRecentTransactions({
  userId,
  coupleId,
  limitCount = 5,
}) {
  let q = collection(db, TRANSACTIONS_COLLECTION);
  if (coupleId) q = query(q, where("coupleId", "==", coupleId));
  else q = query(q, where("userId", "==", userId));
  q = query(q, orderBy("date", "desc"), limit(limitCount));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

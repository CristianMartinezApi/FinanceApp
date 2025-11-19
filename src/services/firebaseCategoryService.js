// firebaseCategoryService.js
// Serviço para gerenciar categorias no Firestore
import { db } from "../firebase.js";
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
} from "firebase/firestore";

const CATEGORIES_COLLECTION = "categories";

// Cria uma nova categoria
export async function createCategory({
  userId,
  coupleId,
  name,
  icon,
  color,
  type,
}) {
  return await addDoc(collection(db, CATEGORIES_COLLECTION), {
    userId: userId || null, // pode ser individual ou de casal
    coupleId: coupleId || null,
    name,
    icon: icon || "📂",
    color: color || "#888",
    type, // 'income' ou 'expense'
    createdAt: new Date(),
  });
}

// Busca categorias por usuário ou casal
export async function getCategories({ userId, coupleId, type }) {
  let q = collection(db, CATEGORIES_COLLECTION);
  const filters = [];
  if (coupleId) filters.push(where("coupleId", "==", coupleId));
  else filters.push(where("userId", "==", userId));
  if (type) filters.push(where("type", "==", type));
  q = query(q, ...filters, orderBy("name", "asc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

// Atualiza uma categoria
export async function updateCategory(categoryId, data) {
  const ref = doc(db, CATEGORIES_COLLECTION, categoryId);
  await updateDoc(ref, data);
}

// Remove uma categoria
export async function deleteCategory(categoryId) {
  const ref = doc(db, CATEGORIES_COLLECTION, categoryId);
  await deleteDoc(ref);
}

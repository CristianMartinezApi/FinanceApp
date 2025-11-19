import { db } from "../firebase";
import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  query,
  where,
  getDocs,
} from "firebase/firestore";

// Gera um código de convite simples (8 caracteres)
function generateInviteCode() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

// Criar convite de casal
export const createCoupleInvite = async (userId) => {
  const inviteCode = generateInviteCode();
  const coupleRef = doc(collection(db, "couples"));
  await setDoc(coupleRef, {
    user1Id: userId,
    user2Id: null,
    inviteCode,
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  return { coupleId: coupleRef.id, inviteCode };
};

// Buscar status do casal do usuário
export const getCoupleStatus = async (userId) => {
  const couplesRef = collection(db, "couples");
  const q = query(couplesRef, where("user1Id", "==", userId));
  const q2 = query(couplesRef, where("user2Id", "==", userId));
  const [snap1, snap2] = await Promise.all([getDocs(q), getDocs(q2)]);
  const doc1 = snap1.docs[0];
  const doc2 = snap2.docs[0];
  const coupleDoc = doc1 || doc2;
  if (!coupleDoc) return { hasPartner: false };
  return {
    hasPartner: true,
    couple: { id: coupleDoc.id, ...coupleDoc.data() },
  };
};

// Vincular parceiro usando código de convite
export const joinCoupleByInvite = async (userId, inviteCode) => {
  const couplesRef = collection(db, "couples");
  const q = query(
    couplesRef,
    where("inviteCode", "==", inviteCode),
    where("status", "==", "pending")
  );
  const snap = await getDocs(q);
  if (snap.empty) throw new Error("Código de convite inválido ou expirado");
  const coupleDoc = snap.docs[0];
  if (coupleDoc.data().user1Id === userId)
    throw new Error("Você não pode usar seu próprio código");
  await updateDoc(doc(db, "couples", coupleDoc.id), {
    user2Id: userId,
    status: "active",
  });
  return { coupleId: coupleDoc.id };
};

// Desvincular casal (marca como inativo)
export const unlinkCouple = async (coupleId) => {
  await updateDoc(doc(db, "couples", coupleId), { status: "inactive" });
};

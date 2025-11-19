// firebaseBalanceService.js
// Serviço para cálculo de balanço e registro de acertos no Firestore
import { getTransactions } from "./firebaseTransactionService";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
} from "firebase/firestore";

const SETTLEMENTS_COLLECTION = "settlements";

// Calcula o balanço entre dois usuários do casal
export async function getBalance({ user, partner, coupleId }) {
  if (!coupleId || !user || !partner) return null;
  // Busca transações compartilhadas do casal
  const sharedTxs = await getTransactions({ coupleId, isShared: true });
  let user1Paid = 0;
  let user2Paid = 0;
  sharedTxs.forEach((tx) => {
    if (
      tx.payerName === user.name ||
      tx.payerName === user.displayName ||
      tx.payerName === user.email
    ) {
      user1Paid += tx.amount;
    } else {
      user2Paid += tx.amount;
    }
  });
  const totalSharedExpenses = user1Paid + user2Paid;
  const shouldPayEach = totalSharedExpenses / 2;
  let owes = null;
  if (user1Paid > user2Paid) {
    owes = {
      debtorName: partner.name,
      creditorName: user.name,
      amount: (user1Paid - user2Paid) / 2,
    };
  } else if (user2Paid > user1Paid) {
    owes = {
      debtorName: user.name,
      creditorName: partner.name,
      amount: (user2Paid - user1Paid) / 2,
    };
  }
  return {
    owes,
    totals: {
      totalSharedExpenses,
      shouldPayEach,
      user1Paid,
      user2Paid,
    },
    couple: {
      user1: user,
      user2: partner,
    },
  };
}

// Busca histórico de acertos
export async function getSettlements({ coupleId }) {
  if (!coupleId) return [];
  const q = query(
    collection(db, SETTLEMENTS_COLLECTION),
    where("coupleId", "==", coupleId),
    orderBy("date", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

// Registra um novo acerto
export async function settle({
  coupleId,
  payerName,
  receiverName,
  amount,
  description,
  date,
}) {
  return await addDoc(collection(db, SETTLEMENTS_COLLECTION), {
    coupleId,
    payer_name: payerName,
    receiver_name: receiverName,
    amount,
    description,
    date,
    createdAt: new Date(),
  });
}

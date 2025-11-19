// firebaseDashboardService.js
// Serviço para calcular/resumir dados do dashboard a partir do Firestore
import { getTransactions } from "./firebaseTransactionService";
import { getCategories } from "./firebaseCategoryService";

// Função principal para obter dados do dashboard
export async function getDashboardData({ userId, coupleId, month, year }) {
  // Busca transações do mês
  const transactions = await getTransactions({
    userId,
    coupleId,
    month,
    year,
  });

  // Busca categorias
  const categories = await getCategories({ userId, coupleId });

  // Resumo pessoal
  const personal = {
    income: 0,
    expense: 0,
    balance: 0,
  };
  // Resumo compartilhado
  const shared = {
    total: 0,
    myShare: 0,
  };

  // Agrupar categorias por nome+tipo+cor+ícone (elimina duplicidade visual)
  const categoryMap = new Map();
  categories.forEach((cat) => {
    const key = `${cat.name}|${cat.type}|${cat.color}|${cat.icon}`;
    if (!categoryMap.has(key)) {
      categoryMap.set(key, {
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        type: cat.type,
        total: 0,
      });
    }
  });

  transactions.forEach((t) => {
    // Pessoal
    if (!t.isShared) {
      if (t.type === "income") personal.income += t.amount;
      else personal.expense += t.amount;
    }
    // Compartilhado
    if (t.isShared) {
      shared.total += t.amount;
      shared.myShare += t.amount / 2;
    }
    // Por categoria (agora por nome+tipo+cor+ícone)
    const cat = categories.find((c) => c.id === t.categoryId);
    if (cat) {
      const key = `${cat.name}|${cat.type}|${cat.color}|${cat.icon}`;
      if (categoryMap.has(key)) {
        categoryMap.get(key).total += t.amount;
      }
    }
  });
  personal.balance = personal.income - personal.expense;

  // Transações recentes enriquecidas com nome e ícone da categoria
  const recentTransactions = transactions.slice(0, 5).map((t) => {
    const cat = categories.find((c) => c.id === t.categoryId);
    return {
      ...t,
      category_name: cat ? cat.name : null,
      category_icon: cat ? cat.icon : null,
    };
  });

  return {
    personal,
    shared,
    categories: Array.from(categoryMap.values()),
    recentTransactions,
    hasPartner: !!coupleId,
  };
}

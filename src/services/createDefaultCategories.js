// Função utilitária para criar categorias padrão para um novo usuário
import { createCategory, getCategories } from "./firebaseCategoryService";

const defaultCategories = [
  // Despesas
  { name: "Mercado", icon: "🛒", color: "#f59e42", type: "expense" },
  { name: "Alimentação", icon: "🍽️", color: "#e67e22", type: "expense" },
  { name: "Transporte", icon: "🚗", color: "#3498db", type: "expense" },
  { name: "Moradia", icon: "🏠", color: "#9b59b6", type: "expense" },
  { name: "Saúde", icon: "💊", color: "#e74c3c", type: "expense" },
  { name: "Lazer", icon: "🎉", color: "#f1c40f", type: "expense" },
  { name: "Educação", icon: "📚", color: "#2ecc71", type: "expense" },
  { name: "Outros", icon: "📂", color: "#95a5a6", type: "expense" },
  // Receitas
  { name: "Salário", icon: "💼", color: "#27ae60", type: "income" },
  { name: "Freelance", icon: "🧑‍💻", color: "#2980b9", type: "income" },
  { name: "Investimentos", icon: "📈", color: "#16a085", type: "income" },
  { name: "Outros", icon: "📂", color: "#95a5a6", type: "income" },
];

export async function createDefaultCategories(userId) {
  // Busca categorias já existentes do usuário
  const existing = await getCategories({ userId });
  // Cria apenas as que não existem (por nome+tipo+cor+ícone)
  const toCreate = defaultCategories.filter((cat) => {
    return !existing.some(
      (ex) =>
        ex.name === cat.name &&
        ex.type === cat.type &&
        ex.color === cat.color &&
        ex.icon === cat.icon
    );
  });
  if (toCreate.length === 0) return;
  const promises = toCreate.map((cat) =>
    createCategory({
      userId,
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
      type: cat.type,
    })
  );
  await Promise.all(promises);
}

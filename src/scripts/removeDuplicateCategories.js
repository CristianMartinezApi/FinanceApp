// Script para remover categorias duplicadas do Firestore (por nome+tipo+cor+ícone)
// Execute manualmente em ambiente seguro!
import {
  getCategories,
  deleteCategory,
} from "../services/firebaseCategoryService.js";

/**
 * Remove categorias duplicadas para um usuário (mantém só uma de cada combinação)
 * @param {string} userId
 */
export async function removeDuplicateCategories(userId) {
  const all = await getCategories({ userId });
  const seen = new Map();
  const toDelete = [];
  all.forEach((cat) => {
    const key = `${cat.name}|${cat.type}|${cat.color}|${cat.icon}`;
    if (seen.has(key)) {
      toDelete.push(cat.id);
    } else {
      seen.set(key, cat.id);
    }
  });
  for (const id of toDelete) {
    await deleteCategory(id);
  }
  return toDelete.length;
}

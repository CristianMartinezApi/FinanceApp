import { removeDuplicateCategories } from "./removeDuplicateCategories.js";

// Cole seu userId entre as aspas abaixo:
const userId = "YosFffhzQwap3H84RHl9MiTPZc02";

removeDuplicateCategories(userId)
  .then((qtd) => console.log(`Removidas ${qtd} duplicadas!`))
  .catch((err) => console.error("Erro ao remover duplicadas:", err));

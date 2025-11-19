import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createTransaction } from "../services/firebaseTransactionService";
import { getCategories } from "../services/firebaseCategoryService";
import { useAuth } from "../context/AuthContext";
import { createDefaultCategories } from "../services/createDefaultCategories";
import "./TransactionForm.css";

const NewTransaction = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Função para criar categorias padrão manualmente
  const handleCreateDefaultCategories = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await createDefaultCategories(user.uid);
      await fetchCategories();
    } catch (err) {
      alert("Erro ao criar categorias padrão");
    } finally {
      setLoading(false);
    }
  };

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    description: "",
    type: "expense",
    date: new Date().toISOString().split("T")[0],
    categoryId: "",
    isShared: false,
  });

  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchCategories = async () => {
    try {
      const cats = await getCategories({
        userId: user?.uid,
        coupleId: user?.coupleId || null,
      });
      setCategories(cats);
      // Selecionar primeira categoria do tipo por padrão
      const firstExpense = cats.find((cat) => cat.type === "expense");
      if (firstExpense && !formData.categoryId) {
        setFormData((prev) => ({ ...prev, categoryId: firstExpense.id }));
      }
    } catch (error) {
      console.error("Erro ao buscar categorias:", error);
    }
  };

  // Função para formatar valor como moeda brasileira
  const formatCurrency = (value) => {
    let clean = String(value).replace(/\D/g, "");
    if (!clean) clean = "0";
    while (clean.length < 3) clean = "0" + clean;
    const cents = clean.slice(-2);
    let int = clean.slice(0, -2);
    int = int.replace(/^0+/, "") || "0";
    int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return `R$ ${int},${cents}`;
  };

  // Função para manter valor numérico no estado, mas mostrar formatado
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "type") {
      // Ao mudar tipo, atualizar categoria padrão
      const firstCategory = categories.find((cat) => cat.type === value);
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        categoryId: firstCategory ? firstCategory.id : "",
      }));
    } else if (name === "amount") {
      // Permitir apenas números e vírgula/ponto
      let raw = value.replace(/\D/g, "");
      if (!raw) raw = "0";
      // Limita tamanho máximo (ex: 999.999.999,99)
      if (raw.length > 11) raw = raw.slice(0, 11);
      setFormData((prev) => ({
        ...prev,
        [name]: raw,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Validações
      if (!formData.amount || parseFloat(formData.amount) <= 0) {
        setError("Valor deve ser maior que zero");
        setLoading(false);
        return;
      }

      if (!formData.categoryId) {
        setError("Selecione uma categoria");
        setLoading(false);
        return;
      }

      if (formData.isShared && !user.hasPartner) {
        setError(
          "Você precisa estar vinculado a um parceiro para gastos compartilhados"
        );
        setLoading(false);
        return;
      }

      // Converter valor para float (BRL para número)
      let amountNum = 0;
      if (typeof formData.amount === "string") {
        const clean = formData.amount.replace(/\D/g, "");
        amountNum = parseInt(clean, 10) / 100;
      } else {
        amountNum = formData.amount;
      }
      await createTransaction({
        userId: user?.uid,
        coupleId: user?.coupleId || null,
        amount: amountNum,
        description: formData.description || null,
        type: formData.type,
        date: formData.date,
        categoryId: formData.categoryId,
        isShared: formData.isShared,
        payerName: user?.displayName || user?.name || user?.email || "Usuário",
      });

      // Redirecionar para dashboard
      navigate("/");
    } catch (error) {
      console.error("Erro ao criar transação:", error);
      setError(error.response?.data?.error || "Erro ao criar transação");
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter(
    (cat) => cat.type === formData.type
  );

  return (
    <div className="container">
      <div className="form-container">
        <div className="form-header">
          <h1>➕ Nova Transação</h1>
          <button onClick={() => navigate("/")} className="btn-close">
            ✕
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="transaction-form">
          {/* Tipo de Transação */}
          <div className="form-group">
            <label className="form-label">Tipo</label>
            <div className="type-selector">
              <button
                type="button"
                className={`type-btn ${
                  formData.type === "expense" ? "active expense" : ""
                }`}
                onClick={() =>
                  setFormData((prev) => ({ ...prev, type: "expense" }))
                }
              >
                💸 Despesa
              </button>
              <button
                type="button"
                className={`type-btn ${
                  formData.type === "income" ? "active income" : ""
                }`}
                onClick={() =>
                  setFormData((prev) => ({ ...prev, type: "income" }))
                }
              >
                💰 Receita
              </button>
            </div>
          </div>

          {/* Valor */}
          <div className="form-group">
            <label className="form-label">Valor (R$)</label>
            <div className="amount-input-group">
              <span className="amount-input-icon">
                {formData.type === "income" ? "💰" : "💸"}
              </span>
              <input
                type="text"
                name="amount"
                className={`amount-input ${formData.type}`}
                value={formatCurrency(formData.amount)}
                onChange={handleChange}
                placeholder="R$ 0,00"
                inputMode="numeric"
                required
                maxLength={15}
                autoComplete="off"
              />
            </div>
          </div>

          {/* Categoria */}
          <div className="form-group">
            <label className="form-label">Categoria</label>
            <div className="category-chips-group">
              {filteredCategories.length === 0 && (
                <span className="empty-categories">
                  Nenhuma categoria disponível
                </span>
              )}
              {filteredCategories.map((category) => {
                let showIcon = category.icon;
                if (
                  !showIcon ||
                  typeof showIcon !== "string" ||
                  ["?", "????", "❓"].includes(showIcon.trim()) ||
                  /^\?+$/.test(showIcon.trim()) ||
                  /^\!+$/.test(showIcon.trim()) ||
                  /^\.+$/.test(showIcon.trim()) ||
                  showIcon.trim() === ""
                ) {
                  showIcon = "📂";
                }
                const selected = formData.categoryId === category.id;
                return (
                  <button
                    type="button"
                    key={category.id}
                    className={`category-chip${selected ? " selected" : ""}`}
                    style={{
                      background: selected ? category.color : "#f7f8fa",
                      borderColor: selected ? category.color : "#ececec",
                      color: selected ? "#fff" : "#333",
                    }}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        categoryId: category.id,
                      }))
                    }
                  >
                    <span className="chip-icon">{showIcon}</span>
                    <span className="chip-label">{category.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Descrição */}
          <div className="form-group">
            <label className="form-label">Descrição (opcional)</label>
            <input
              type="text"
              name="description"
              className="form-input"
              value={formData.description}
              onChange={handleChange}
              placeholder="Ex: Mercado do mês"
              maxLength={255}
            />
          </div>

          {/* Data */}
          <div className="form-group">
            <label className="form-label">Data</label>
            <input
              type="date"
              name="date"
              className="form-input"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          {/* Compartilhado (só aparece se tiver parceiro) */}
          {user?.hasPartner && (
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="isShared"
                  checked={formData.isShared}
                  onChange={handleChange}
                />
                <span>👫 Gasto compartilhado (dividir 50/50)</span>
              </label>
            </div>
          )}

          {/* Botões */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/")}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`btn ${
                formData.type === "income" ? "btn-success" : "btn-primary"
              }`}
              disabled={loading}
            >
              {loading ? "Salvando..." : "Salvar Transação"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewTransaction;

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  getTransactions,
  deleteTransaction,
} from "../services/firebaseTransactionService";
import { useAuth } from "../context/AuthContext";
import "./Transactions.css";

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: "",
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    isShared: "",
  });

  useEffect(() => {
    if (!user) return;
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, user]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = {
        userId: user?.uid,
        coupleId: user?.coupleId || null,
        type: filters.type || undefined,
        month: filters.month,
        year: filters.year,
      };
      if (filters.isShared !== "") {
        params.isShared = filters.isShared === "true";
      }
      const txs = await getTransactions(params);
      setTransactions(txs);
    } catch (error) {
      console.error("Erro ao buscar transações:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Tem certeza que deseja deletar esta transação?")) {
      return;
    }
    try {
      await deleteTransaction(id);
      setTransactions(transactions.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Erro ao deletar transação:", error);
      alert("Erro ao deletar transação");
    }
  };

  const formatCurrency = (value) => {
    return parseFloat(value).toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  const totals = transactions.reduce(
    (acc, t) => {
      if (t.type === "income") {
        acc.income += parseFloat(t.amount);
      } else {
        acc.expense += parseFloat(t.amount);
      }
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const balance = totals.income - totals.expense;

  const months = [
    { value: 1, label: "Janeiro" },
    { value: 2, label: "Fevereiro" },
    { value: 3, label: "Março" },
    { value: 4, label: "Abril" },
    { value: 5, label: "Maio" },
    { value: 6, label: "Junho" },
    { value: 7, label: "Julho" },
    { value: 8, label: "Agosto" },
    { value: 9, label: "Setembro" },
    { value: 10, label: "Outubro" },
    { value: 11, label: "Novembro" },
    { value: 12, label: "Dezembro" },
  ];

  return (
    <div className="container">
      <div className="transactions-header">
        <h1>📝 Transações</h1>
        <Link to="/transactions/new" className="btn btn-primary">
          ➕ Nova Transação
        </Link>
      </div>

      {/* Resumo */}
      <div className="transactions-summary">
        <div className="summary-item income">
          <span className="summary-label">Receitas</span>
          <span className="summary-value">
            R$ {formatCurrency(totals.income)}
          </span>
        </div>
        <div className="summary-item expense">
          <span className="summary-label">Despesas</span>
          <span className="summary-value">
            R$ {formatCurrency(totals.expense)}
          </span>
        </div>
        <div
          className={`summary-item balance ${
            balance >= 0 ? "positive" : "negative"
          }`}
        >
          <span className="summary-label">Saldo</span>
          <span className="summary-value">R$ {formatCurrency(balance)}</span>
        </div>
      </div>

      {/* Filtros */}
      <div className="filters-card">
        <h3>🔍 Filtros</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Tipo</label>
            <select
              className="form-select"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="">Todos</option>
              <option value="income">Receitas</option>
              <option value="expense">Despesas</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Mês</label>
            <select
              className="form-select"
              value={filters.month}
              onChange={(e) =>
                setFilters({ ...filters, month: e.target.value })
              }
            >
              {months.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Ano</label>
            <select
              className="form-select"
              value={filters.year}
              onChange={(e) => setFilters({ ...filters, year: e.target.value })}
            >
              {[2025, 2024, 2023].map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Tipo de Gasto</label>
            <select
              className="form-select"
              value={filters.isShared}
              onChange={(e) =>
                setFilters({ ...filters, isShared: e.target.value })
              }
            >
              <option value="">Todos</option>
              <option value="false">Pessoal</option>
              <option value="true">Compartilhado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lista de Transações */}
      <div className="transactions-list-card">
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <p>📭 Nenhuma transação encontrada</p>
            <Link to="/transactions/new" className="btn btn-primary">
              Adicionar primeira transação
            </Link>
          </div>
        ) : (
          <div className="transactions-table modern">
            {transactions.map((transaction) => {
              const isIncome = transaction.type === "income";
              return (
                <div
                  key={transaction.id}
                  className={`transaction-row modern${
                    isIncome ? " income" : " expense"
                  }`}
                  style={{
                    borderLeft: `5px solid ${isIncome ? "#10b981" : "#ef4444"}`,
                    boxShadow: "0 2px 8px 0 rgba(60,60,120,0.06)",
                    background: isIncome
                      ? "linear-gradient(90deg, #f0fdf4 60%, #e0f7ef 100%)"
                      : "linear-gradient(90deg, #fef2f2 60%, #fce7ee 100%)",
                  }}
                >
                  <div className="transaction-icon modern">
                    {transaction.icon || (isIncome ? "💰" : "💸")}
                  </div>
                  <div className="transaction-info modern">
                    <div className="transaction-category modern">
                      <span
                        className="category-chip mini"
                        style={{
                          background: isIncome ? "#10b981" : "#ef4444",
                          color: "#fff",
                          borderRadius: 12,
                          padding: "2px 10px",
                          fontWeight: 700,
                          fontSize: 13,
                          marginRight: 8,
                        }}
                      >
                        {transaction.category_icon || (isIncome ? "💰" : "💸")}{" "}
                        {transaction.category_name || "Sem categoria"}
                      </span>
                      {transaction.is_shared && (
                        <span className="badge-shared">👫 Compartilhado</span>
                      )}
                    </div>
                    <div className="transaction-details modern">
                      {transaction.description && (
                        <span className="transaction-description modern">
                          {transaction.description}
                        </span>
                      )}
                      <span className="transaction-date modern">
                        {formatDate(transaction.date)}
                      </span>
                      {transaction.is_shared && transaction.payer_name && (
                        <span className="transaction-payer modern">
                          Pago por: {transaction.payer_name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="transaction-right modern">
                    <span
                      className={`transaction-amount modern ${transaction.type}`}
                    >
                      {isIncome ? "+" : "-"} R${" "}
                      {formatCurrency(transaction.amount)}
                    </span>
                    <button
                      className="btn-delete modern"
                      onClick={() => handleDelete(transaction.id)}
                      title="Deletar"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;

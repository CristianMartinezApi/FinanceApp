import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getDashboardData } from "../services/firebaseDashboardService";
import { useAuth } from "../context/AuthContext";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import { Pie } from "react-chartjs-2";
import "./Dashboard.css";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    if (!user) return;
    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchDashboard = async () => {
    try {
      const dashboardData = await getDashboardData({
        userId: user?.uid,
        coupleId: user?.coupleId || null,
        month: currentMonth,
        year: currentYear,
      });
      setData(dashboardData);
    } catch (error) {
      console.error("Erro ao carregar dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container">
        <p>Erro ao carregar dados do dashboard</p>
      </div>
    );
  }

  // Saudação com nome ou e-mail do usuário logado
  const displayName =
    user?.displayName || user?.name || user?.email || "Usuário";

  const chartData = {
    labels: data.categories?.map((cat) => cat.name) || [],
    datasets: [
      {
        data: data.categories?.map((cat) => cat.total) || [],
        backgroundColor: data.categories?.map((cat) => cat.color) || [],
        borderWidth: 3,
        borderColor: "#fff",
        hoverOffset: 10,
      },
    ],
  };

  const chartOptions = {
    cutout: "70%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          boxWidth: 18,
          font: { size: 14, weight: "bold" },
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || "";
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percent = total ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: R$ ${value.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
            })} (${percent}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="container">
      <div
        style={{
          marginBottom: 16,
          fontSize: 15,
          color: "#444",
          fontWeight: 500,
        }}
      >
        Bem-vindo, {displayName}!
      </div>
      <div className="dashboard-header modern">
        <h1>🏠 Dashboard</h1>
        <Link to="/transactions/new" className="btn btn-primary">
          ➕ Nova Transação
        </Link>
      </div>

      <div className="dashboard-grid modern">
        {/* Card: Finanças Pessoais */}
        <div className="stat-card personal modern">
          <div className="stat-header">
            <span className="stat-icon big">💼</span>
            <h3>Pessoal</h3>
          </div>
          <div className="stat-content">
            <div className="stat-item">
              <span className="stat-label">Receitas</span>
              <span className="stat-value income highlight">
                R${" "}
                {parseFloat(data.personal.income).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Despesas</span>
              <span className="stat-value expense highlight">
                R${" "}
                {parseFloat(data.personal.expense).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-label">Saldo</span>
              <span
                className={`stat-value highlight ${
                  parseFloat(data.personal.balance) >= 0
                    ? "positive"
                    : "negative"
                }`}
              >
                R${" "}
                {parseFloat(data.personal.balance).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Card: Gastos Compartilhados (se tiver parceiro) */}
        {data.hasPartner && data.shared && (
          <div className="stat-card shared modern">
            <div className="stat-header">
              <span className="stat-icon big">👫</span>
              <h3>Compartilhado</h3>
            </div>
            <div className="stat-content">
              <div className="stat-item">
                <span className="stat-label">Total Gasto</span>
                <span className="stat-value expense highlight">
                  R${" "}
                  {parseFloat(data.shared.total).toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Minha Parte (50%)</span>
                <span className="stat-value highlight">
                  R${" "}
                  {parseFloat(data.shared.myShare).toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
              <Link
                to="/balance"
                className="btn btn-secondary btn-small modern"
              >
                Ver Quem Deve
              </Link>
            </div>
          </div>
        )}

        {/* Card: Gráfico de Categorias */}
        {data.categories && data.categories.length > 0 && (
          <div className="chart-card modern">
            <h3>📊 Gastos por Categoria</h3>
            <div className="chart-container modern">
              <Pie data={chartData} options={chartOptions} />
            </div>
            <div className="category-cards-grid">
              {Array.from(
                new Map(
                  data.categories.map((cat) => [
                    cat.name + cat.icon + cat.color,
                    cat,
                  ])
                ).values()
              ).map((cat) => (
                <div
                  key={cat.name + cat.icon + cat.color}
                  className="category-card"
                >
                  <div
                    className="category-card-icon"
                    style={{ background: cat.color }}
                  >
                    <span>{cat.icon || "📂"}</span>
                  </div>
                  <div className="category-card-info">
                    <span className="category-card-name">{cat.name}</span>
                    <span className="category-card-value">
                      R${" "}
                      {parseFloat(cat.total).toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Card: Transações Recentes */}
        <div className="transactions-card modern">
          <div className="card-header-flex">
            <h3>📝 Transações Recentes</h3>
            <Link to="/transactions" className="link-view-all">
              Ver todas
            </Link>
          </div>

          {!data.recentTransactions || data.recentTransactions.length === 0 ? (
            <p className="empty-state">Nenhuma transação ainda</p>
          ) : (
            <div className="transactions-list modern">
              {data.recentTransactions.slice(0, 5).map((transaction) => {
                const isIncome = transaction.type === "income";
                return (
                  <div
                    key={transaction.id}
                    className={`transaction-item modern${
                      isIncome ? " income" : " expense"
                    }`}
                    style={{
                      borderLeft: `5px solid ${
                        isIncome ? "#10b981" : "#ef4444"
                      }`,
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
                          {transaction.category_icon ||
                            (isIncome ? "💰" : "💸")}{" "}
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
                          {new Date(transaction.date).toLocaleDateString(
                            "pt-BR"
                          )}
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
                        {parseFloat(transaction.amount).toLocaleString(
                          "pt-BR",
                          { minimumFractionDigits: 2 }
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

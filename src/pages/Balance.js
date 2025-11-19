import React, { useState, useEffect } from "react";
import {
  getBalance,
  getSettlements,
  settle,
} from "../services/firebaseBalanceService";
import { useAuth } from "../context/AuthContext";
import { getUserProfile } from "../services/firebaseUserService";
import "./Balance.css";

const Balance = () => {
  const { user } = useAuth();
  const [balanceData, setBalanceData] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSettleForm, setShowSettleForm] = useState(false);
  const [settleAmount, setSettleAmount] = useState("");
  const [settleDescription, setSettleDescription] = useState("");
  const [partner, setPartner] = useState(null);

  useEffect(() => {
    if (!user || !user.coupleId) return;
    fetchPartnerAndBalance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchPartnerAndBalance = async () => {
    setLoading(true);
    try {
      // Busca perfil do parceiro
      // Supondo que user.coupleId existe e user.uid é o atual
      // Busca o outro usuário do casal
      let partnerProfile = null;
      // Busca dados do casal
      // Aqui, para simplificar, tentamos buscar o outro usuário pelo campo coupleId
      // (No futuro, pode-se criar um serviço para buscar o parceiro corretamente)
      // Para agora, tentamos buscar user2 se user é user1, e vice-versa
      // Supondo que user.partnerId está disponível, senão, buscar por exclusão
      // (Ajuste conforme seu modelo de dados)
      // Aqui, tentamos buscar o parceiro pelo campo partnerId, se existir
      if (user.partnerId) {
        partnerProfile = await getUserProfile(user.partnerId);
      } else {
        // fallback: buscar todos usuários do casal e filtrar
        // (ideal: criar um serviço para isso)
        // Por enquanto, não implementado
      }
      setPartner(partnerProfile);
      const balance = await getBalance({
        user,
        partner: partnerProfile,
        coupleId: user.coupleId,
      });
      setBalanceData(balance);
      const settlementsList = await getSettlements({ coupleId: user.coupleId });
      setSettlements(settlementsList);
    } catch (error) {
      console.error("Erro ao buscar balanço ou acertos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettle = async (e) => {
    e.preventDefault();
    if (!settleAmount || parseFloat(settleAmount) <= 0) {
      alert("Valor inválido");
      return;
    }
    try {
      await settle({
        coupleId: user.coupleId,
        payerName: user.name || user.displayName || user.email,
        receiverName: partner?.name || partner?.displayName || partner?.email,
        amount: parseFloat(settleAmount),
        description: settleDescription || "Acerto de contas",
        date: new Date().toISOString().split("T")[0],
      });
      setShowSettleForm(false);
      setSettleAmount("");
      setSettleDescription("");
      // Recarregar dados
      fetchPartnerAndBalance();
    } catch (error) {
      console.error("Erro ao registrar acerto:", error);
      alert("Erro ao registrar acerto");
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

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (!balanceData) {
    return (
      <div className="container">
        <div className="empty-state-card">
          <h2>❌ Erro ao carregar dados</h2>
          <p>
            Você precisa estar vinculado a um parceiro para ver esta página.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">⚖️ Quem Deve Quem</h1>

      {/* Card Principal - Saldo */}
      <div className="balance-main-card">
        {balanceData.owes ? (
          <>
            <div className="balance-icon">
              {balanceData.owes.amount > 0 ? "💸" : "✅"}
            </div>
            <div className="balance-message">
              <strong>{balanceData.owes.debtorName}</strong> deve{" "}
              <span className="balance-amount">
                R$ {balanceData.owes.amount}
              </span>{" "}
              para <strong>{balanceData.owes.creditorName}</strong>
            </div>
            {parseFloat(balanceData.owes.amount) > 0 && (
              <button
                className="btn btn-primary btn-large"
                onClick={() => setShowSettleForm(!showSettleForm)}
              >
                💳 Registrar Pagamento
              </button>
            )}
          </>
        ) : (
          <>
            <div className="balance-icon">✅</div>
            <div className="balance-message">
              <strong>Tudo certo!</strong> Vocês estão quites! 🎉
            </div>
          </>
        )}
      </div>

      {/* Formulário de Acerto */}
      {showSettleForm && (
        <div className="settle-form-card">
          <h3>💳 Registrar Pagamento</h3>
          <form onSubmit={handleSettle}>
            <div className="form-group">
              <label className="form-label">Valor (R$)</label>
              <input
                type="number"
                className="form-input"
                value={settleAmount}
                onChange={(e) => setSettleAmount(e.target.value)}
                placeholder="0,00"
                step="0.01"
                min="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Descrição (opcional)</label>
              <input
                type="text"
                className="form-input"
                value={settleDescription}
                onChange={(e) => setSettleDescription(e.target.value)}
                placeholder="Ex: Pix de acerto"
                maxLength={255}
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowSettleForm(false)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-success">
                Confirmar Pagamento
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Detalhes */}
      <div className="balance-details-grid">
        <div className="detail-card">
          <h4>💰 Total Compartilhado</h4>
          <p className="detail-value">
            R$ {formatCurrency(balanceData.totals.totalSharedExpenses)}
          </p>
          <span className="detail-label">Total gasto pelo casal</span>
        </div>

        <div className="detail-card">
          <h4>📊 Divisão Justa</h4>
          <p className="detail-value">
            R$ {formatCurrency(balanceData.totals.shouldPayEach)}
          </p>
          <span className="detail-label">Cada um deveria pagar</span>
        </div>

        <div className="detail-card">
          <h4>👤 {balanceData.couple.user1.name}</h4>
          <p className="detail-value">
            R$ {formatCurrency(balanceData.totals.user1Paid)}
          </p>
          <span className="detail-label">Pagou pelo casal</span>
        </div>

        <div className="detail-card">
          <h4>👤 {balanceData.couple.user2.name}</h4>
          <p className="detail-value">
            R$ {formatCurrency(balanceData.totals.user2Paid)}
          </p>
          <span className="detail-label">Pagou pelo casal</span>
        </div>
      </div>

      {/* Histórico de Acertos */}
      {settlements.length > 0 && (
        <div className="settlements-card">
          <h3>📜 Histórico de Acertos</h3>
          <div className="settlements-list">
            {settlements.map((settlement) => (
              <div key={settlement.id} className="settlement-item">
                <div className="settlement-icon">💳</div>
                <div className="settlement-info">
                  <div className="settlement-description">
                    {settlement.description || "Acerto de contas"}
                  </div>
                  <div className="settlement-details">
                    <span>
                      {settlement.payer_name} → {settlement.receiver_name}
                    </span>
                    <span>{formatDate(settlement.date)}</span>
                  </div>
                </div>
                <div className="settlement-amount">
                  R$ {formatCurrency(settlement.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Balance;

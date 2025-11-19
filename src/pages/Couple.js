import React, { useState, useEffect } from "react";
import {
  createCoupleInvite,
  getCoupleStatus,
  joinCoupleByInvite,
  unlinkCouple,
} from "../services/firebaseCoupleService";
import { useAuth } from "../context/AuthContext";
import "./Couple.css";

const Couple = () => {
  const { user, updateUser } = useAuth();
  const [coupleStatus, setCoupleStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inviteCode, setInviteCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchCoupleStatus();
    // eslint-disable-next-line
  }, []);

  const fetchCoupleStatus = async () => {
    try {
      if (!user) return;
      const status = await getCoupleStatus(user.uid);
      setCoupleStatus(status);
    } catch (error) {
      console.error("Erro ao buscar status do casal:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvite = async () => {
    try {
      setError("");
      setSuccess("");
      const result = await createCoupleInvite(user.uid);
      setInviteCode(result.inviteCode);
      setSuccess("Código gerado com sucesso!");
      fetchCoupleStatus();
    } catch (error) {
      setError(error.message || "Erro ao gerar código");
    }
  };

  const handleJoinCouple = async (e) => {
    e.preventDefault();

    if (!joinCode.trim()) {
      setError("Digite um código válido");
      return;
    }

    try {
      setError("");
      setSuccess("");
      await joinCoupleByInvite(user.uid, joinCode.trim());
      setSuccess("Vinculado com sucesso! 🎉");
      setJoinCode("");
      updateUser({ ...user, hasPartner: true });
      fetchCoupleStatus();
    } catch (error) {
      setError(error.message || "Erro ao vincular");
    }
  };

  const handleUnlink = async () => {
    if (
      !window.confirm(
        "Tem certeza que deseja desvincular? Isso não deletará o histórico de gastos."
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      if (coupleStatus?.couple?.id) {
        await unlinkCouple(coupleStatus.couple.id);
        setSuccess("Desvinculado com sucesso");
        updateUser({ ...user, hasPartner: false });
        fetchCoupleStatus();
      }
    } catch (error) {
      setError(error.message || "Erro ao desvincular");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteCode);
    setSuccess("Código copiado! 📋");
    setTimeout(() => setSuccess(""), 2000);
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

  return (
    <div className="container">
      <h1 className="page-title">👫 Gerenciar Casal</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Se já está vinculado */}
      {coupleStatus?.hasPartner && coupleStatus.couple?.status === "active" ? (
        <div className="couple-active-card">
          <div className="couple-icon">💑</div>
          <h2>Vocês estão vinculados!</h2>
          <div className="couple-info">
            <div className="partner-badge">
              👤 <strong>{coupleStatus.couple.partnerName}</strong>
            </div>
            <p className="couple-date">
              Vinculados desde{" "}
              {new Date(coupleStatus.couple.createdAt).toLocaleDateString(
                "pt-BR"
              )}
            </p>
          </div>

          <div className="couple-features">
            <h3>✨ Funcionalidades disponíveis:</h3>
            <ul>
              <li>✅ Registrar gastos compartilhados</li>
              <li>✅ Divisão automática 50/50</li>
              <li>✅ Ver "Quem deve quem"</li>
              <li>✅ Dashboard do casal</li>
            </ul>
          </div>

          <button className="btn btn-danger" onClick={handleUnlink}>
            💔 Desvincular
          </button>
        </div>
      ) : coupleStatus?.hasPartner &&
        coupleStatus.couple?.status === "pending" ? (
        /* Se tem código mas está aguardando */
        <div className="couple-pending-card">
          <div className="couple-icon">⏳</div>
          <h2>Aguardando parceiro...</h2>

          <div className="invite-code-display">
            <p>Compartilhe este código com seu parceiro(a):</p>
            <div className="code-box">
              <span className="code">{coupleStatus.couple.inviteCode}</span>
              <button
                className="btn-copy"
                onClick={copyToClipboard}
                title="Copiar"
              >
                📋
              </button>
            </div>
          </div>

          <div className="instructions">
            <h4>📝 Como funciona:</h4>
            <ol>
              <li>Envie este código para seu parceiro(a)</li>
              <li>Ele(a) deve criar uma conta (se não tiver)</li>
              <li>Na página "Gerenciar Casal", usar o código para vincular</li>
              <li>Pronto! Vocês estarão conectados 🎉</li>
            </ol>
          </div>
        </div>
      ) : (
        /* Se não está vinculado - mostrar opções */
        <div className="couple-options-grid">
          {/* Opção 1: Gerar Convite */}
          <div className="option-card">
            <div className="option-icon">🎟️</div>
            <h3>Criar Novo Vínculo</h3>
            <p>Gere um código de convite e compartilhe com seu parceiro(a)</p>

            <button className="btn btn-primary" onClick={handleGenerateInvite}>
              🔗 Gerar Código de Convite
            </button>

            {inviteCode && (
              <div className="invite-code-result">
                <p>
                  <strong>Seu código:</strong>
                </p>
                <div className="code-box">
                  <span className="code">{inviteCode}</span>
                  <button className="btn-copy" onClick={copyToClipboard}>
                    📋
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Opção 2: Usar Código */}
          <div className="option-card">
            <div className="option-icon">🔑</div>
            <h3>Usar Código de Convite</h3>
            <p>Se você recebeu um código, digite-o aqui para vincular</p>

            <form onSubmit={handleJoinCouple}>
              <div className="form-group">
                <input
                  type="text"
                  className="form-input code-input"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Digite o código"
                  maxLength={10}
                />
              </div>
              <button type="submit" className="btn btn-success">
                ✅ Vincular Agora
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Informações sobre o sistema */}
      <div className="info-card">
        <h3>ℹ️ Como funciona o sistema de casais</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-emoji">🔐</span>
            <div>
              <h4>Privacidade</h4>
              <p>
                Seus gastos pessoais continuam privados. Apenas os gastos
                marcados como "compartilhados" são visíveis.
              </p>
            </div>
          </div>

          <div className="info-item">
            <span className="info-emoji">⚖️</span>
            <div>
              <h4>Divisão Justa</h4>
              <p>
                O sistema calcula automaticamente quem gastou mais pelo casal e
                mostra quem deve quem.
              </p>
            </div>
          </div>

          <div className="info-item">
            <span className="info-emoji">📊</span>
            <div>
              <h4>Dashboard Duplo</h4>
              <p>
                Visualize seus gastos pessoais e do casal separadamente, com
                gráficos e relatórios.
              </p>
            </div>
          </div>

          <div className="info-item">
            <span className="info-emoji">💳</span>
            <div>
              <h4>Acertos</h4>
              <p>
                Registre quando um transferir dinheiro para o outro, mantendo
                tudo organizado.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Couple;

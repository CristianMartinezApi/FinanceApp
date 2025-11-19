import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { changePassword, deleteAccount } from "../services/firebaseAuthService";
import { updateProfile } from "firebase/auth";
import { auth } from "../firebase";
import { uploadAvatar } from "../services/firebaseAvatarService";
import {
  updateUserProfile,
  getUserProfile,
} from "../services/firebaseUserService";
import "./Profile.css";

const Profile = () => {
  const [avatarError, setAvatarError] = useState(false);
  const { user, updateUser, logout } = useAuth();
  const isGoogleUser = user?.providerData?.some(
    (p) => p.providerId === "google.com"
  );
  const [name, setName] = useState(user?.displayName || "");
  const [email] = useState(user?.email || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setAvatarError(false);
  }, [user?.photoURL, avatarFile, user?.uid]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (user && name !== user.displayName) {
        await updateProfile(auth.currentUser, { displayName: name });
        await updateUserProfile(user.uid, { name });
        updateUser({ ...user, displayName: name });
      }
      if (avatarFile) {
        const url = await uploadAvatar(user.uid, avatarFile);
        await updateProfile(auth.currentUser, { photoURL: url });
        await updateUserProfile(user.uid, { photoURL: url });
        updateUser({ ...user, photoURL: url });
        setAvatarFile(null);
      }
      setMessage("Perfil atualizado com sucesso!");
    } catch (error) {
      setMessage("Erro ao atualizar perfil.");
    }
    setLoading(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setMessage("Senha alterada com sucesso!");
      setShowPasswordForm(false);
      setCurrentPassword("");
      setNewPassword("");
    } catch (error) {
      setMessage("Erro ao trocar senha.");
    }
    setLoading(false);
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await deleteAccount(deletePassword);
      setMessage("Conta excluída com sucesso!");
    } catch (error) {
      setMessage("Erro ao excluir conta.");
    }
    setLoading(false);
  };

  return (
    <div
      className="profile-container"
      style={{
        minHeight: "70vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        className="profile-card"
        style={{
          maxWidth: 480,
          width: "100%",
          padding: 20,
          borderRadius: 14,
          boxShadow: "0 2px 16px rgba(60,60,120,0.08)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 18,
            flexWrap: "wrap",
          }}
        >
          <div
            className="profile-avatar"
            style={{
              position: "relative",
              width: 72,
              height: 72,
              minWidth: 72,
              marginBottom: 0,
            }}
          >
            {avatarFile ? (
              <img
                src={URL.createObjectURL(avatarFile)}
                alt="Avatar"
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid #e0e7ff",
                }}
              />
            ) : user?.photoURL && !avatarError ? (
              <img
                src={user.photoURL}
                alt="Avatar"
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid #e0e7ff",
                }}
                onError={() => setAvatarError(true)}
              />
            ) : (
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: "#fff",
                  background:
                    "linear-gradient(135deg, var(--primary-color), var(--primary-dark))",
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)}
              </span>
            )}
            <button
              type="button"
              className="btn btn-edit-avatar"
              style={{
                position: "absolute",
                bottom: -10,
                right: -10,
                background: "#fff",
                borderRadius: "50%",
                border: "1px solid #e0e7ff",
                padding: 6,
                cursor: isGoogleUser ? "not-allowed" : "pointer",
                zIndex: 3,
                opacity: isGoogleUser ? 0.5 : 1,
              }}
              onClick={() => {
                if (!isGoogleUser) setEditing((v) => !v);
              }}
              title={
                isGoogleUser
                  ? "Perfil Google não editável"
                  : editing
                  ? "Cancelar edição"
                  : "Editar avatar"
              }
              disabled={isGoogleUser}
            >
              {editing ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19.5 3 21l1.5-4L16.5 3.5z" />
                </svg>
              )}
            </button>
            {editing && !isGoogleUser && (
              <input
                type="file"
                accept="image/*"
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: "100%",
                  height: "100%",
                  opacity: 0,
                  cursor: "pointer",
                  zIndex: 2,
                }}
                title="Trocar foto"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setAvatarFile(e.target.files[0]);
                  }
                }}
              />
            )}
            {editing && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: "100%",
                  height: "100%",
                  background: "rgba(0,0,0,0.22)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 1,
                  pointerEvents: "none",
                }}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="13" r="3.5" />
                  <path d="M5 7h2l2-3h6l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
                </svg>
              </div>
            )}
          </div>
          <form
            onSubmit={handleSave}
            style={{
              flex: 1,
              minWidth: 180,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!editing || isGoogleUser}
              maxLength={40}
              style={{
                fontSize: 15,
                padding: 8,
                borderRadius: 7,
                border: "1.2px solid #ececec",
                background: !editing || isGoogleUser ? "#f3f3f3" : "#f7f8fa",
                color: isGoogleUser ? "#aaa" : "#222",
                fontWeight: 500,
                marginBottom: 2,
              }}
              placeholder="Nome"
            />
            <input
              type="email"
              value={email}
              disabled
              style={{
                fontSize: 15,
                padding: 8,
                borderRadius: 7,
                border: "1.2px solid #ececec",
                background: "#f3f3f3",
                color: "#aaa",
                fontWeight: 500,
                marginBottom: 2,
              }}
              placeholder="Email"
            />
            {isGoogleUser && (
              <div style={{ color: "#888", fontSize: 13, margin: "8px 0" }}>
                Perfil gerenciado pelo Google. Para alterar nome ou foto, edite
                sua conta Google.
              </div>
            )}
            {!isGoogleUser && editing && (
              <button
                type="submit"
                className="btn btn-primary"
                style={{ marginTop: 8, alignSelf: "flex-end" }}
                disabled={loading}
              >
                {loading ? "Salvando..." : "Salvar"}
              </button>
            )}
          </form>
        </div>
        {/* Removido fechamento extra de div */}
        <div style={{ marginTop: 18 }}>
          <button
            className="btn btn-outline"
            style={{ marginBottom: 8, width: "100%" }}
            onClick={() => setShowPasswordForm((v) => !v)}
          >
            Trocar senha
          </button>
          {showPasswordForm && (
            <form
              onSubmit={handleChangePassword}
              className="profile-form-inline"
              style={{ display: "flex", flexDirection: "column", gap: 8 }}
            >
              <input
                type="password"
                placeholder="Senha atual"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                minLength={6}
              />
              <input
                type="password"
                placeholder="Nova senha"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "Salvando..." : "Salvar senha"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowPasswordForm(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
        <div style={{ marginTop: 10 }}>
          <button
            className="btn btn-outline btn-danger"
            style={{ marginBottom: 8, width: "100%" }}
            onClick={() => setShowDeleteForm((v) => !v)}
          >
            Excluir conta
          </button>
          {showDeleteForm && (
            <form
              onSubmit={handleDeleteAccount}
              className="profile-form-inline"
              style={{ display: "flex", flexDirection: "column", gap: 8 }}
            >
              <input
                type="password"
                placeholder="Confirme sua senha"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                required
                minLength={6}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="submit"
                  className="btn btn-danger"
                  disabled={loading}
                >
                  {loading ? "Excluindo..." : "Confirmar exclusão"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDeleteForm(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
        <button
          className="btn btn-logout"
          onClick={logout}
          style={{ marginTop: 32, width: "100%" }}
        >
          Sair da conta
        </button>
        {message && <div className="profile-message">{message}</div>}
      </div>
    </div>
  );
};

export default Profile;

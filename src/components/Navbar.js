import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Navbar tradicional para desktop/tablet */}
      <nav className="navbar navbar-desktop">
        <div className="navbar-container">
          <Link to="/" className="navbar-logo">
            💰 Finance App
          </Link>
          <div className="navbar-menu">
            <Link
              to="/"
              className={`navbar-link ${isActive("/") ? "active" : ""}`}
            >
              🏠 Home
            </Link>
            <Link
              to="/transactions"
              className={`navbar-link ${
                isActive("/transactions") ? "active" : ""
              }`}
            >
              📝 Transações
            </Link>
            {user?.hasPartner && (
              <Link
                to="/balance"
                className={`navbar-link ${
                  isActive("/balance") ? "active" : ""
                }`}
              >
                ⚖️ Quem Deve
              </Link>
            )}
            <Link
              to="/couple"
              className={`navbar-link ${isActive("/couple") ? "active" : ""}`}
            >
              👫 Casal
            </Link>
            <div className="navbar-user">
              <Link
                to="/profile"
                className={`navbar-link ${
                  isActive("/profile") ? "active" : ""
                }`}
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                {user?.photoURL ? (
                  <span className="user-avatar">
                    <img
                      src={user.photoURL}
                      alt="Avatar"
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                    />
                  </span>
                ) : (
                  <span className="user-avatar">
                    {(() => {
                      const name =
                        user?.name ||
                        user?.displayName ||
                        user?.email ||
                        "Usuário";
                      const initials = name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2);
                      return initials;
                    })()}
                  </span>
                )}
                <span className="user-name">
                  {user?.name || user?.displayName || user?.email || "Usuário"}
                </span>
              </Link>
              <button onClick={handleLogout} className="btn-logout">
                Sair
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Bottom navigation para mobile */}
      <nav className="bottom-nav">
        <Link
          to="/"
          className={`bottom-nav-link${isActive("/") ? " active" : ""}`}
        >
          🏠<span>Home</span>
        </Link>
        <Link
          to="/transactions"
          className={`bottom-nav-link${
            isActive("/transactions") ? " active" : ""
          }`}
        >
          📝<span>Transações</span>
        </Link>
        {user?.hasPartner && (
          <Link
            to="/balance"
            className={`bottom-nav-link${
              isActive("/balance") ? " active" : ""
            }`}
          >
            ⚖️<span>Quem Deve</span>
          </Link>
        )}
        <Link
          to="/couple"
          className={`bottom-nav-link${isActive("/couple") ? " active" : ""}`}
        >
          👫<span>Casal</span>
        </Link>
        <Link
          to="/profile"
          className={`bottom-nav-link${isActive("/profile") ? " active" : ""}`}
        >
          👤<span>Perfil</span>
        </Link>
      </nav>
    </>
  );
};

export default Navbar;

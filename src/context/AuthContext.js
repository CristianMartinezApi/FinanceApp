import React, { createContext, useState, useContext, useEffect } from "react";
import {
  register as firebaseRegister,
  login as firebaseLogin,
  logout as firebaseLogout,
  loginWithGoogle as firebaseLoginWithGoogle,
} from "../services/firebaseAuthService";
import { createUserProfile } from "../services/firebaseUserService";
import { createDefaultCategories } from "../services/createDefaultCategories";
import { auth } from "../firebase";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    const user = await firebaseLogin(email, password);
    setUser(user);
    return user;
  };

  const register = async (name, email, password) => {
    const user = await firebaseRegister(email, password, name);
    await createUserProfile(user);
    await createDefaultCategories(user.uid);
    setUser(user);
    return user;
  };

  const logout = async () => {
    await firebaseLogout();
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const loginWithGoogle = async () => {
    const user = await firebaseLoginWithGoogle();
    setUser(user);
    return user;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    loginWithGoogle, // novo método
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

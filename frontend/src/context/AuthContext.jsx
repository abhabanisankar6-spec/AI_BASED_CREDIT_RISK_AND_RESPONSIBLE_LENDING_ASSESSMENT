import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [officer, setOfficer] = useState(() => {
    const saved = localStorage.getItem("finexa_officer");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (employeeId, password) => {
    setLoading(true);
    try {
      const data = await api.login({ employee_id: employeeId, password });
      setOfficer(data);
      localStorage.setItem("finexa_officer", JSON.stringify(data));
      return { success: true, officer: data };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const updateOfficerProfile = (updatedData) => {
    setOfficer((prev) => {
      const merged = { ...prev, ...updatedData };
      localStorage.setItem("finexa_officer", JSON.stringify(merged));
      return merged;
    });
  };

  const logout = () => {
    setOfficer(null);
    localStorage.removeItem("finexa_officer");
  };

  return (
    <AuthContext.Provider value={{ officer, login, logout, updateOfficerProfile, loading, isAuthenticated: !!officer }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

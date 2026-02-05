import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tokenRefreshInterval, setTokenRefreshInterval] = useState(null);

  const clearAuthData = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const refreshTokens = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken") || localStorage.getItem("refresh_token");
      
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const response = await authAPI.refreshToken(refreshToken);
      const { access } = response.data;

      localStorage.setItem("accessToken", access);
      localStorage.setItem("access_token", access);
      
      console.log("Tokens refreshed successfully");
      return true;
    } catch (error) {
      console.error("Token refresh failed:", error);
      clearAuthData();
      return false;
    }
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = localStorage.getItem("user");
        const accessToken = localStorage.getItem("accessToken");
        const refreshToken = localStorage.getItem("refreshToken");

        if (accessToken && refreshToken && storedUser) {
          setUser(JSON.parse(storedUser));
        } else if (accessToken && refreshToken && !storedUser) {
          try {
            const profileResponse = await authAPI.profile();
            const userData = profileResponse.data;
            localStorage.setItem("user", JSON.stringify(userData));
            setUser(userData);
          } catch (profileError) {
            if (profileError.response?.status === 401) {
              const refreshed = await refreshTokens();
              if (refreshed) {
                const profileResponse = await authAPI.profile();
                const userData = profileResponse.data;
                localStorage.setItem("user", JSON.stringify(userData));
                setUser(userData);
              }
            }
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        clearAuthData();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [refreshTokens]);

  useEffect(() => {
    if (user) {
      if (tokenRefreshInterval) {
        clearInterval(tokenRefreshInterval);
      }

      const interval = setInterval(async () => {
        await refreshTokens();
      }, 50 * 60 * 1000); // 50 minutes

      setTokenRefreshInterval(interval);

      return () => {
        if (interval) clearInterval(interval);
      };
    }
  }, [user, refreshTokens]);

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({
        email,
        password,
      });

      const { user, access, refresh } = response.data;

      localStorage.setItem("accessToken", access);
      localStorage.setItem("refreshToken", refresh);
      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);
      localStorage.setItem("user", JSON.stringify(user));

      setUser(user);

      setTimeout(() => {
        refreshTokens();
      }, 55 * 60 * 1000); // Refresh after 55 minutes

      return { user, access, refresh };
    } catch (error) {
      clearAuthData();
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.warn("Logout API call completed:", err.message || "No error");
    } finally {
      if (tokenRefreshInterval) {
        clearInterval(tokenRefreshInterval);
        setTokenRefreshInterval(null);
      }

      clearAuthData();
      window.location.href = '/login';
    }
  };

  const isTokenExpiringSoon = useCallback(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) return true;

    try {
      const payload = JSON.parse(atob(accessToken.split('.')[1]));
      const expirationTime = payload.exp * 1000;
      const currentTime = Date.now();
      const fiveMinutes = 5 * 60 * 1000;

      return (expirationTime - currentTime) < fiveMinutes;
    } catch (error) {
      console.error("Error decoding token:", error);
      return true;
    }
  }, []);

  const forceTokenRefresh = async () => {
    return await refreshTokens();
  };

  const getTokens = () => ({
    accessToken: localStorage.getItem("accessToken"),
    refreshToken: localStorage.getItem("refreshToken"),
    access_token: localStorage.getItem("access_token"),
    refresh_token: localStorage.getItem("refresh_token"),
  });

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
        isAuthenticated: !!user,
        isTokenExpiringSoon,
        forceTokenRefresh,
        getTokens,
        clearAuthData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
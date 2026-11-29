import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
  googleAuthUser,
  logoutUser,
  updateUserProfile,
  linkGoogleAccount,
  setAccountPassword,
  toggleSavedVenueApi,
  saveAiPlanApi,
  deleteAiPlanApi,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetchCurrentUser();
      if (res?.success && res.data?.user) {
        setUser(res.data.user);
        return res.data.user;
      }
      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchCurrentUser()
      .then((res) => {
        if (mounted && res?.success && res.data?.user) {
          setUser(res.data.user);
        }
      })
      .catch(() => {
        if (mounted) setUser(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await loginUser(credentials);
    if (res?.success && res.data?.user) {
      setUser(res.data.user);
    }
    return res;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await registerUser(payload);
    if (res?.success && res.data?.user) {
      setUser(res.data.user);
    }
    return res;
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    const res = await googleAuthUser(credential);
    if (res?.success && res.data?.user) {
      setUser(res.data.user);
    }
    return res;
  }, []);

  const linkGoogle = useCallback(async (credential) => {
    const res = await linkGoogleAccount(credential);
    if (res?.success && res.data?.user) {
      setUser(res.data.user);
    }
    return res;
  }, []);

  const setPassword = useCallback(async (password) => {
    const res = await setAccountPassword(password);
    if (res?.success && res.data?.user) {
      setUser(res.data.user);
    }
    return res;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const res = await updateUserProfile(payload);
    if (res?.success && res.data?.user) {
      setUser(res.data.user);
    }
    return res;
  }, []);

  const toggleSavedVenue = useCallback(async (venueId) => {
    const res = await toggleSavedVenueApi(venueId);
    if (res?.success && res.data?.user) {
      setUser(res.data.user);
    }
    return res;
  }, []);

  const saveAiPlan = useCallback(async (planPayload) => {
    const res = await saveAiPlanApi(planPayload);
    if (res?.success && res.data?.user) {
      setUser(res.data.user);
    }
    return res;
  }, []);

  const deleteAiPlan = useCallback(async (planId) => {
    const res = await deleteAiPlanApi(planId);
    if (res?.success && res.data?.user) {
      setUser(res.data.user);
    }
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      if (window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect();
      }
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        loginWithGoogle,
        linkGoogle,
        setPassword,
        updateProfile,
        toggleSavedVenue,
        saveAiPlan,
        deleteAiPlan,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export default AuthContext;

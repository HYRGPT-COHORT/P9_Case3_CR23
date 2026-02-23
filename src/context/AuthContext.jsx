import React, { createContext, useMemo, useState, useCallback } from "react";
import { validateAndLoginUserApi } from "../services/userService";
import { normalizeRole } from "../utils/userHelpers";

const AuthContext = createContext(null);
export { AuthContext };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("its_user");
    return raw ? JSON.parse(raw) : null;
  });

  //user stays logged in even after page refresh because of localStorage.
  const login = (userObj) => {
    setUser(userObj);
    localStorage.setItem("its_user", JSON.stringify(userObj));
  };

  const validateAndLoginUser = useCallback(async (credentials) => {
    try {
      const data = await validateAndLoginUserApi(credentials);

      if (data?.status && data.status !== "success") {
        return { ok: false, message: data.message || "Login failed", raw: data };
      }

      const rawUser = data?.data ?? data?.user ?? data;

      const normalizedUser = {
        id: rawUser?.id ?? rawUser?.userId ?? null,
        name: rawUser?.fullName ?? rawUser?.name ?? "-",
        email: rawUser?.email ?? credentials?.email ?? "-",
        role: normalizeRole(rawUser?.role ?? credentials?.role ?? ""),
        imageUrl: rawUser?.imageUrl ?? rawUser?.profile ?? rawUser?.profile_url ?? "",
        profile: rawUser?.profile ?? rawUser?.imageUrl ?? rawUser?.profile_url ?? "",
        raw: rawUser,
      };

      login(normalizedUser);

      if (data?.token) localStorage.setItem("its_token", data.token);

      return { ok: true, user: normalizedUser, raw: data };
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        `Login failed (${err?.response?.status || "network"})`;
      console.error("Login error:", err?.response?.status, err?.response?.data);
      return { ok: false, message: msg, raw: err?.response?.data };
    }
  }, []);

  const logout = () => {
    setUser(null);
    localStorage.removeItem("its_user");
    localStorage.removeItem("its_token");
  };

  const value = useMemo(() => ({ user, login, validateAndLoginUser, logout }), [user, validateAndLoginUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

import { useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import * as authService from "../services/authService";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true); // "are we still asking /me?"

  // On app start: ask the server whether the cookie is still a valid login
  useEffect(() => {
    authService.getMe()
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))      // 401 = not logged in, which is fine
      .finally(() => setChecking(false));
  }, []);

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    setUser(res.data.user);
  };

  const register = async (username, email, password) => {
    const res = await authService.register(username, email, password);
    setUser(res.data.user);          // your backend logs you in on register
  };

  const logout = async () => {
    try {
      await authService.logout();       // server deletes the session + clears the cookie
    } finally {
      setUser(null);                    // log out on screen even if the session had already expired (401)
    }
  };

  return (
    <AuthContext.Provider value={{ user, checking, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
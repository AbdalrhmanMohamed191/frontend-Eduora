
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";

import {
  loginUser,
  logoutUser
} from "../../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // RESTORE SESSION
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("user");
      const savedToken = localStorage.getItem("accessToken");

      if (savedUser && savedToken) {
        setUser(JSON.parse(savedUser));
        setAccessToken(savedToken);
      } else {
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        setUser(null);
        setAccessToken(null);
      }
    } catch (error) {
      console.error("Session restoration failed:", error);

      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");

      setUser(null);
      setAccessToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // LOGIN
  const login = useCallback(async (credentials) => {
    const response = await loginUser(credentials);

    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("accessToken");

    if (!savedUser || !savedToken) {
      throw new Error("Login succeeded but session data is missing.");
    }

    setUser(JSON.parse(savedUser));
    setAccessToken(savedToken);

    return response;
  }, []);

  // LOGOUT
  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");

      setUser(null);
      setAccessToken(null);
    }
  }, []);

  // UPDATE USER DATA
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  }, []);

  const value = {
    user,
    accessToken,
    loading,
    isAuthenticated: Boolean(user && accessToken),
    role: user?.role || null,
    login,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// CUSTOM HOOK
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};

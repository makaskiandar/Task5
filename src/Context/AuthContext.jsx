
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { ID } from "appwrite";
import { account } from "../lib/appwrite";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing login session
  useEffect(() => {
    const checkSession = async () => {
      try {
        const currentUser = await account.get();
        setUser(currentUser);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  // Register new user
  const signup = async (name, email, password) => {
    await account.create(
      ID.unique(),
      email,
      password,
      name
    );

    await account.createEmailPasswordSession(
      email,
      password
    );

    const currentUser = await account.get();
    setUser(currentUser);

    return currentUser;
  };

  // Login existing user
  const login = async (email, password) => {
    await account.createEmailPasswordSession(
      email,
      password
    );

    const currentUser = await account.get();
    setUser(currentUser);

    return currentUser;
  };

  // Logout user
  const logout = async () => {
    await account.deleteSession("current");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

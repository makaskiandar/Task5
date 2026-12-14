
import { createContext, useContext, useEffect, useState } from "react";
import { ID } from "appwrite";
import { account, teams, ADMIN_TEAM_ID } from "../lib/appwrite";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoading, setAdminLoading] = useState(true);

  const checkAdminAccess = async () => {
    try {
      const response = await teams.list();

      const adminMembership = response.teams.find(
        (team) => team.$id === ADMIN_TEAM_ID
      );

      const admin = Boolean(adminMembership);
      setIsAdmin(admin);
      return admin;
    } catch (error) {
      console.error("Admin access check failed:", error);
      setIsAdmin(false);
    } finally {
      setAdminLoading(false);
    }
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const currentUser = await account.get();
        setUser(currentUser);
        await checkAdminAccess();
      } catch (error) {
        setUser(null);
        setIsAdmin(false);
        setAdminLoading(false);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const signup = async (name, email, password) => {
    await account.create(ID.unique(), email, password, name);
    await account.createEmailPasswordSession(email, password);

    const currentUser = await account.get();
    setUser(currentUser);
    await checkAdminAccess();

    return currentUser;
  };

  const login = async (email, password) => {
  await account.createEmailPasswordSession(email, password);

  const currentUser = await account.get();
  setUser(currentUser);

  let admin = false;

  try {
    const response = await teams.list();

    admin = response.teams.some(
      (team) => team.$id === ADMIN_TEAM_ID
    );
  } catch (error) {
    console.error("Team check failed:", error);
  }

  setIsAdmin(admin);

  return {
    currentUser,
    isAdmin: admin,
  };
};

  const logout = async () => {
    await account.deleteSession("current");
    setUser(null);
    setIsAdmin(false);
    setAdminLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        adminLoading,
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

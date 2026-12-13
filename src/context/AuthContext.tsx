import { createContext, useContext, useState, ReactNode } from "react";

export type UserRole = "customer" | "admin" | "staff" | "sysadmin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  address?: string;
  idVerified?: boolean;
  activeReservations?: number;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role?: UserRole) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isCustomer: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const MOCK_CUSTOMER: User = {
  id: "cust-001",
  name: "Maria Santos",
  email: "maria@example.com",
  role: "customer",
  phone: "+63 917 123 4567",
  address: "123 Mango Street, Quezon City",
  idVerified: true,
  activeReservations: 1,
};

const MOCK_ADMIN: User = {
  id: "admin-001",
  name: "Kerwin Noha",
  email: "admin@eceproperties.ph",
  role: "admin",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = async (_email: string, _password: string, role: UserRole = "customer") => {
    await new Promise((r) => setTimeout(r, 600));
    if (role === "admin" || role === "staff" || role === "sysadmin") {
      setUser({ ...MOCK_ADMIN, role });
    } else {
      setUser(MOCK_CUSTOMER);
    }
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAdmin: user?.role === "admin" || user?.role === "staff" || user?.role === "sysadmin",
        isCustomer: user?.role === "customer",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

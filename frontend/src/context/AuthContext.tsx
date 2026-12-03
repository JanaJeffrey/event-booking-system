import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import api from "../lib/api";

export type UserRole =
  | "ADMIN"
  | "ORGANIZER"
  | "ORGANIZER_APPLICANT"
  | "ATTENDEE";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status:
    | "ACTIVE"
    | "PENDING_APPROVAL"
    | "SUSPENDED"
    | "DEACTIVATED";
  createdAt?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get<{
        success: boolean;
        data: { user: AuthUser };
      }>("/auth/me");

      setUser(response.data.data.user);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        await refreshUser();
      } finally {
        setIsLoading(false);
      }
    };

    void restoreSession();
  }, [refreshUser]);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, refreshUser, logout }}
    >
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

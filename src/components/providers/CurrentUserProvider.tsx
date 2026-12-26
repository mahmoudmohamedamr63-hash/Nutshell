"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { apiRequest } from "@/lib/api";
import type { CurrentUser } from "@/lib/mock/user";
import { getInitials } from "@/lib/utils";

interface MeResponse {
  name?: string;
  full_name?: string;
  email?: string;
  grade?: string | number | null;
  role?: string;
}

interface CurrentUserContextValue {
  user: CurrentUser;
  loading: boolean;
  refresh: () => Promise<void>;
}

const fallbackUser: CurrentUser = {
  name: "Student",
  firstName: "Student",
  email: "",
  grade: "",
  initials: "S",
};

const CurrentUserContext = createContext<CurrentUserContextValue | null>(null);

function mapUser(data: MeResponse): CurrentUser {
  const name = (data.name ?? data.full_name ?? "").trim() || "Student";
  const rawGrade = String(data.grade ?? "").trim();

  return {
    name,
    firstName: name.split(/\s+/)[0],
    email: data.email ?? "",
    grade: rawGrade
      ? rawGrade.toLowerCase().startsWith("grade")
        ? rawGrade
        : `Grade ${rawGrade}`
      : "",
    initials: getInitials(name),
  };
}

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser>(fallbackUser);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await apiRequest<MeResponse>("/me");
      setUser(mapUser(data));
    } catch (error) {
      console.error("Could not load the signed-in user:", error);
      setUser(fallbackUser);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <CurrentUserContext.Provider value={{ user, loading, refresh }}>
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser() {
  const context = useContext(CurrentUserContext);

  if (!context) {
    throw new Error("useCurrentUser must be used inside CurrentUserProvider");
  }

  return context;
}

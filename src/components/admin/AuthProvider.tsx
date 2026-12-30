"use client";

import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";

interface AuthState {
  loading: boolean;
  user: User | null;
  isAdmin: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  loading: true,
  user: null,
  isAdmin: false,
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Omit<AuthState, "logout">>({
    loading: true,
    user: null,
    isAdmin: false,
  });

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        if (!user) {
          setState({ loading: false, user: null, isAdmin: false });
          return;
        }
        setState((s) => ({ ...s, loading: true }));
        let isAdmin = false;
        try {
          // The security rules let a signed-in user read only their own admin doc.
          isAdmin = (await getDoc(doc(db, "admins", user.uid))).exists();
        } catch (err) {
          console.error("Admin check failed", err);
        }
        setState({ loading: false, user, isAdmin });
      }),
    [],
  );

  return (
    <AuthContext.Provider value={{ ...state, logout: () => signOut(auth) }}>
      {children}
    </AuthContext.Provider>
  );
}

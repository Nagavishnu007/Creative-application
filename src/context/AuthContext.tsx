import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';

// ─────────────────────────────────────────────────────────────────────────────
//  AuthContext — provides the Firebase current user to all child components.
//  Replaces the old localStorage 'realestate_session' pattern entirely.
// ─────────────────────────────────────────────────────────────────────────────

interface AuthContextValue {
  currentUser: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  currentUser: null,
  loading: true,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Subscribe to Firebase auth state changes.
    // This fires immediately with null (logged out) or a User object (logged in).
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    // Cleanup the listener when this provider unmounts
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, loading }}>
      {/* Render children only after the auth state is known to avoid flash */}
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

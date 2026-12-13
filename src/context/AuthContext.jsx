import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { ADMIN_UID, auth } from '../lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        if (ADMIN_UID && firebaseUser.uid !== ADMIN_UID) {
          await signOut(auth);
          setUser(null);
          setAuthError('Access denied: this account is not authorized as administrator.');
        } else {
          setUser(firebaseUser);
          setAuthError('');
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  async function login(email, password) {
    setAuthError('');
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (ADMIN_UID && credential.user.uid !== ADMIN_UID) {
      await signOut(auth);
      throw new Error('Access denied: unauthorized account.');
    }
    return credential.user;
  }

  async function logout() {
    setAuthError('');
    await signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, loading, authError, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

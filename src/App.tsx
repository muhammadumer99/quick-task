import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { AuthUserSummary, Dashboard } from './components/Dashboard';
import { SplashScreen } from './components/SplashScreen';
import { auth } from './firebase';

function toAuthSummary(user: User): AuthUserSummary {
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUserSummary | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setCurrentUser((prev) => {
          const next = toAuthSummary(firebaseUser);
          // Preserve freshly updated displayName if onAuthStateChanged fires mid-signup before updateProfile resolves
          if (
            prev &&
            prev.uid === next.uid &&
            prev.displayName &&
            !next.displayName
          ) {
            return { ...next, displayName: prev.displayName };
          }
          return next;
        });
      } else {
        setCurrentUser(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const handleSplashFinish = useCallback(() => {
    setSplashDone(true);
  }, []);

  const handleAuthSuccess = useCallback((user: User) => {
    setCurrentUser(toAuthSummary(user));
    setAuthReady(true);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
    } catch {
      // Auth state listener will sync if signOut fails transiently
    }
  }, []);

  const activeScreen = !splashDone
    ? 'splash'
    : !authReady
    ? 'loading'
    : currentUser
    ? 'dashboard'
    : 'auth';

  return (
    <AnimatePresence mode="wait">
      {activeScreen === 'splash' && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <SplashScreen onFinish={handleSplashFinish} />
        </motion.div>
      )}

      {activeScreen === 'loading' && (
        <motion.div
          key="loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="min-h-screen flex items-center justify-center bg-slate-50"
        >
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        </motion.div>
      )}

      {activeScreen === 'auth' && (
        <motion.div
          key="auth"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <AuthScreen onAuthSuccess={handleAuthSuccess} />
        </motion.div>
      )}

      {activeScreen === 'dashboard' && currentUser && (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <Dashboard user={currentUser} onLogout={handleLogout} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

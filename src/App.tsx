import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { AuthUserSummary, Dashboard } from './components/Dashboard';
import { SplashScreen } from './components/SplashScreen';
import { getCurrentSession, logoutLocalSession } from './utils/auth';

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUserSummary | null>(() =>
    getCurrentSession()
  );

  const handleSplashFinish = useCallback(() => {
    setSplashDone(true);
  }, []);

  const handleAuthSuccess = useCallback((user: AuthUserSummary) => {
    setCurrentUser(user);
  }, []);

  const handleLogout = useCallback(() => {
    logoutLocalSession();
    setCurrentUser(null);
  }, []);

  const activeScreen = !splashDone
    ? 'splash'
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

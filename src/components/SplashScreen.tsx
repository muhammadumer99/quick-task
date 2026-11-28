import { CheckSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onFinish();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      role="status"
      aria-label="Loading QuickTask"
      className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-white via-blue-50/80 to-blue-100 flex flex-col items-center justify-center px-6"
    >
      {/* Subtle architectural blue ambient shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center max-w-sm w-full"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-600/25 mb-6"
        >
          <CheckSquare className="h-8 w-8" strokeWidth={2.25} />
        </motion.div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          QuickTask
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Focused daily planning, priorities, and clarity.
        </p>

        {/* Smooth 2-second loading bar */}
        <div className="mt-8 w-48 space-y-2">
          <div className="h-1.5 w-full rounded-full bg-blue-100 overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full rounded-full bg-blue-600"
            />
          </div>
          <p className="text-xs font-medium text-slate-400">Loading workspace...</p>
        </div>
      </motion.div>
    </div>
  );
}

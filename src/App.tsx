import { Suspense, lazy, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LandingPage from './components/LandingPage';

const CommunityPage = lazy(() => import('./components/CommunityPage'));
const MembersPage = lazy(() => import('./components/MembersPage'));

const TRANSITION = { duration: 1.2, ease: [0.16, 1, 0.3, 1] as const };

// Hidden path for members area — not linked anywhere in the public UI.
const isMembersRoute = () => {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/members';
};

function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'community'>('landing');

  if (isMembersRoute()) {
    return (
      <div className="min-h-screen bg-black text-white font-sans selection:bg-indigo-500/40 antialiased">
        <Suspense fallback={<div className="min-h-screen bg-black" />}>
          <MembersPage />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden font-sans selection:bg-indigo-500/40 antialiased">
      <AnimatePresence mode="wait">
        {currentView === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
            transition={TRANSITION}
            className="h-full relative z-30"
          >
            <LandingPage onEnterCommunity={() => setCurrentView('community')} />
          </motion.div>
        ) : (
          <motion.div
            key="community"
            initial={{ opacity: 0, scale: 0.98, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0 }}
            transition={TRANSITION}
            className="h-full relative z-30"
          >
            <Suspense fallback={<div className="min-h-screen bg-black" />}>
              <CommunityPage onBack={() => setCurrentView('landing')} />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

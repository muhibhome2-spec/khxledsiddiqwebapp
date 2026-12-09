import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const PLAYLIST_URL = 'https://www.youtube.com/playlist?list=PLRVzPMyIaLoY';
const FAKE_PW_LEN = 12;

const EASE = [0.22, 1, 0.36, 1] as const;

type Stage = 'typing' | 'auth' | 'granted' | 'welcome';

// Stage timings (ms since mount).
const TIMINGS: Record<Exclude<Stage, 'typing'>, number> = {
  auth: 1600,
  granted: 2800,
  welcome: 3500,
};
const REDIRECT_AT = 5000;

export default function MembersPage() {
  const [stage, setStage] = useState<Stage>('typing');
  const [typed, setTyped] = useState(0);

  // Auto-type the password dots during the typing stage.
  useEffect(() => {
    if (stage !== 'typing') return;
    const t = setInterval(() => {
      setTyped((c) => (c >= FAKE_PW_LEN ? c : c + 1));
    }, 80);
    return () => clearInterval(t);
  }, [stage]);

  // Drive the whole sequence off a single mount effect.
  useEffect(() => {
    const timers = [
      setTimeout(() => setStage('auth'), TIMINGS.auth),
      setTimeout(() => setStage('granted'), TIMINGS.granted),
      setTimeout(() => setStage('welcome'), TIMINGS.welcome),
      setTimeout(() => {
        window.location.href = PLAYLIST_URL;
      }, REDIRECT_AT),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="min-h-[100dvh] bg-black flex items-center justify-center px-6 relative overflow-hidden">
      {/* Thin amber progress bar runs the whole 5s to signal pacing. */}
      <motion.div
        className="absolute top-0 left-0 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent"
        initial={{ width: '0%' }}
        animate={{ width: '100%' }}
        transition={{ duration: REDIRECT_AT / 1000, ease: 'linear' }}
      />

      <div className="w-full max-w-sm relative z-10 min-h-[8rem] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {stage === 'typing' && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
              transition={{ duration: 0.45, ease: EASE }}
              className="w-full flex flex-col items-stretch gap-4"
            >
              <div
                className="text-center text-[10px] tracking-[0.4em] text-zinc-500 font-semibold uppercase"
                style={{ fontVariantCaps: 'small-caps' }}
              >
                members access
              </div>
              <div className="relative w-full border-b border-white/20 text-center py-3 min-h-[2.75rem]">
                {typed === 0 ? (
                  <span className="text-zinc-700 text-[11px] tracking-[0.3em] lowercase">
                    password
                  </span>
                ) : (
                  <span className="text-zinc-100 text-sm tracking-[0.4em]">
                    {'•'.repeat(typed)}
                  </span>
                )}
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  className="inline-block w-px h-4 bg-white/70 ml-0.5 align-middle"
                />
              </div>
              <motion.div
                animate={
                  typed >= FAKE_PW_LEN
                    ? { scale: [1, 0.96, 1], backgroundColor: ['#ffffff', '#fcd34d', '#ffffff'] }
                    : {}
                }
                transition={{ duration: 0.5, ease: EASE }}
                className="mt-2 py-3 text-[11px] tracking-[0.3em] text-black bg-white rounded-md font-semibold lowercase text-center"
              >
                enter
              </motion.div>
            </motion.div>
          )}

          {stage === 'auth' && (
            <motion.div
              key="auth"
              initial={{ opacity: 0, filter: 'blur(6px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(6px)' }}
              transition={{ duration: 0.5, ease: EASE }}
              className="flex flex-col items-center gap-4"
            >
              <motion.span
                animate={{ opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="text-[10px] tracking-[0.4em] text-zinc-400 font-semibold uppercase"
                style={{ fontVariantCaps: 'small-caps' }}
              >
                verifying membership
              </motion.span>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="w-1 h-1 rounded-full bg-zinc-400"
                    animate={{ opacity: [0.2, 1, 0.2] }}
                    transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {stage === 'granted' && (
            <motion.div
              key="granted"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04, filter: 'blur(6px)' }}
              transition={{ duration: 0.55, ease: EASE }}
              className="flex flex-col items-center gap-3 text-center"
            >
              <div className="text-[11px] tracking-[0.5em] text-amber-300/90 font-bold uppercase">
                access granted
              </div>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
                className="h-px w-28 bg-gradient-to-r from-transparent via-amber-300/70 to-transparent origin-left"
              />
            </motion.div>
          )}

          {stage === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="flex flex-col items-center gap-3 text-center"
            >
              <div
                className="text-xl md:text-2xl font-black tracking-tight text-zinc-100 lowercase"
                style={{ fontVariantCaps: 'small-caps' }}
              >
                welcome to the vault
              </div>
              <div className="text-xs text-zinc-400 lowercase tracking-wide max-w-[20rem]">
                thank you for joining. enjoy the unreleased music and members-only vlogs.
              </div>
              <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="mt-6 text-[9px] tracking-[0.45em] text-zinc-600 font-semibold uppercase"
              >
                redirecting
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const PLAYLIST_URL = 'https://www.youtube.com/playlist?list=PLRVzPMyIaLoY';
const FAKE_PW_LEN = 12;
const EASE = [0.22, 1, 0.36, 1] as const;

type Stage = 'typing' | 'auth' | 'granted' | 'welcome';

// Stage transitions, ms from mount.
const AT = {
  auth: 1500,
  granted: 2700,
  welcome: 3400,
  redirect: 7500, // welcome stage sits for ~4.1s so people can read the bookmark reminder
};

export default function MembersPage() {
  const [stage, setStage] = useState<Stage>('typing');
  const [typed, setTyped] = useState(0);

  // Auto-type the password dots.
  useEffect(() => {
    if (stage !== 'typing') return;
    const t = setInterval(() => {
      setTyped((c) => (c >= FAKE_PW_LEN ? c : c + 1));
    }, 80);
    return () => clearInterval(t);
  }, [stage]);

  // Drive the sequence off one mount effect.
  useEffect(() => {
    const timers = [
      setTimeout(() => setStage('auth'), AT.auth),
      setTimeout(() => setStage('granted'), AT.granted),
      setTimeout(() => setStage('welcome'), AT.welcome),
      setTimeout(() => {
        window.location.href = PLAYLIST_URL;
      }, AT.redirect),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div
      className="min-h-[100dvh] bg-black flex items-center justify-center relative overflow-hidden"
      style={{ padding: 'clamp(1rem, 5vw, 3rem)' }}
    >
      {/* Thin amber progress bar runs the entire sequence. */}
      <motion.div
        className="absolute top-0 left-0 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent"
        initial={{ width: '0%' }}
        animate={{ width: '100%' }}
        transition={{ duration: AT.redirect / 1000, ease: 'linear' }}
      />

      <div
        className="w-full relative z-10 flex items-center justify-center"
        style={{
          maxWidth: 'clamp(18rem, 48vw, 32rem)',
          minHeight: 'clamp(10rem, 28vh, 16rem)',
        }}
      >
        <AnimatePresence mode="wait">
          {stage === 'typing' && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
              transition={{ duration: 0.45, ease: EASE }}
              className="w-full flex flex-col items-stretch"
              style={{ gap: 'clamp(0.75rem, 2vw, 1.25rem)' }}
            >
              <div
                className="text-center font-semibold uppercase text-zinc-500"
                style={{
                  fontSize: 'clamp(0.6rem, 1.2vw, 0.75rem)',
                  letterSpacing: '0.4em',
                  fontVariantCaps: 'small-caps',
                }}
              >
                members access
              </div>
              <div
                className="relative w-full border-b border-white/20 text-center"
                style={{ paddingTop: '0.75rem', paddingBottom: '0.75rem' }}
              >
                {typed === 0 ? (
                  <span
                    className="text-zinc-700 lowercase"
                    style={{ fontSize: 'clamp(0.65rem, 1.2vw, 0.8rem)', letterSpacing: '0.3em' }}
                  >
                    password
                  </span>
                ) : (
                  <span
                    className="text-zinc-100"
                    style={{ fontSize: 'clamp(0.9rem, 2vw, 1.1rem)', letterSpacing: '0.4em' }}
                  >
                    {'•'.repeat(typed)}
                  </span>
                )}
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  className="inline-block w-px bg-white/70 ml-0.5 align-middle"
                  style={{ height: '1rem' }}
                />
              </div>
              <motion.div
                animate={
                  typed >= FAKE_PW_LEN
                    ? { scale: [1, 0.96, 1], backgroundColor: ['#ffffff', '#fcd34d', '#ffffff'] }
                    : {}
                }
                transition={{ duration: 0.5, ease: EASE }}
                className="text-black bg-white rounded-md font-semibold lowercase text-center"
                style={{
                  marginTop: '0.5rem',
                  paddingTop: 'clamp(0.75rem, 1.5vw, 1rem)',
                  paddingBottom: 'clamp(0.75rem, 1.5vw, 1rem)',
                  fontSize: 'clamp(0.65rem, 1.3vw, 0.8rem)',
                  letterSpacing: '0.3em',
                }}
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
              className="flex flex-col items-center"
              style={{ gap: 'clamp(0.75rem, 2vw, 1.25rem)' }}
            >
              <motion.span
                animate={{ opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="text-zinc-400 font-semibold uppercase text-center"
                style={{
                  fontSize: 'clamp(0.6rem, 1.2vw, 0.75rem)',
                  letterSpacing: '0.4em',
                  fontVariantCaps: 'small-caps',
                }}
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
              className="flex flex-col items-center text-center"
              style={{ gap: 'clamp(0.5rem, 1.5vw, 1rem)' }}
            >
              <div
                className="text-amber-300/90 font-bold uppercase"
                style={{
                  fontSize: 'clamp(0.7rem, 1.4vw, 0.9rem)',
                  letterSpacing: '0.5em',
                }}
              >
                access granted
              </div>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
                className="h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent origin-left"
                style={{ width: 'clamp(5rem, 15vw, 9rem)' }}
              />
            </motion.div>
          )}

          {stage === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="flex flex-col items-center text-center w-full"
              style={{ gap: 'clamp(0.75rem, 2vw, 1.25rem)' }}
            >
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.05 }}
                className="font-black tracking-tight text-zinc-100 lowercase leading-tight"
                style={{
                  fontSize: 'clamp(1.5rem, 4.5vw, 2.5rem)',
                  fontVariantCaps: 'small-caps',
                }}
              >
                welcome to the vault
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.25 }}
                className="text-zinc-400 lowercase tracking-wide"
                style={{
                  fontSize: 'clamp(0.75rem, 1.4vw, 0.9rem)',
                  maxWidth: 'clamp(16rem, 36vw, 24rem)',
                  lineHeight: 1.55,
                }}
              >
                thank you for joining. enjoy the unreleased music and members-only vlogs.
              </motion.div>

              {/* Bookmark reminder — stands out so slower / less tech-savvy
                  members understand they need to save the YouTube page that
                  opens next. Framed by two amber hairlines, not a hard box. */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.55 }}
                className="w-full flex flex-col items-center"
                style={{ gap: 'clamp(0.5rem, 1.2vw, 0.75rem)', marginTop: 'clamp(0.5rem, 1.5vw, 1rem)' }}
              >
                <div
                  className="h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent"
                  style={{ width: 'clamp(6rem, 20vw, 12rem)' }}
                />
                <div
                  className="text-amber-300/90 font-semibold uppercase"
                  style={{
                    fontSize: 'clamp(0.6rem, 1.1vw, 0.7rem)',
                    letterSpacing: '0.35em',
                  }}
                >
                  important
                </div>
                <div
                  className="text-zinc-300 lowercase"
                  style={{
                    fontSize: 'clamp(0.75rem, 1.4vw, 0.9rem)',
                    maxWidth: 'clamp(16rem, 38vw, 26rem)',
                    lineHeight: 1.55,
                  }}
                >
                  <span className="text-zinc-100 font-semibold">bookmark the page that opens next.</span>{' '}
                  this is your private link — save it so you can come back anytime.
                </div>
                <div
                  className="h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent"
                  style={{ width: 'clamp(6rem, 20vw, 12rem)' }}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.4, 1, 0.4] }}
                transition={{
                  opacity: { duration: 1.4, repeat: Infinity, delay: 1 },
                }}
                className="text-zinc-600 font-semibold uppercase"
                style={{
                  marginTop: 'clamp(0.75rem, 2vw, 1.5rem)',
                  fontSize: 'clamp(0.55rem, 1vw, 0.65rem)',
                  letterSpacing: '0.45em',
                }}
              >
                redirecting to youtube
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

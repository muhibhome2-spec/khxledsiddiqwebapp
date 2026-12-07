import { useEffect, useState } from 'react';

const PASSWORD = 'membersonly';
const STORAGE_KEY = 'kh_members_ok';
const PLAYLIST_EMBED = 'https://www.youtube.com/embed/videoseries?list=PLRVzPMyIaLoY';

export default function MembersPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === '1') setUnlocked(true);
    } catch {
      /* private window etc. — ignore */
    }
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().toLowerCase() === PASSWORD) {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        /* ignore */
      }
      setUnlocked(true);
      setError(false);
    } else {
      setError(true);
      setInput('');
    }
  };

  if (unlocked) {
    return (
      <div className="fixed inset-0 bg-black">
        <iframe
          title="members playlist"
          src={PLAYLIST_EMBED}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-black flex items-center justify-center px-6">
      <form onSubmit={submit} className="w-full max-w-xs flex flex-col items-stretch gap-4">
        <div
          className="text-center text-[10px] tracking-[0.4em] text-zinc-500 font-semibold uppercase"
          style={{ fontVariantCaps: 'small-caps' }}
        >
          members access
        </div>
        <input
          type="password"
          autoFocus
          autoComplete="off"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError(false);
          }}
          placeholder="password"
          className="w-full bg-transparent border-b border-white/15 focus:border-white/50 text-zinc-100 text-center text-sm tracking-[0.2em] py-3 outline-none transition-colors duration-300 placeholder:text-zinc-700 placeholder:tracking-[0.3em] placeholder:lowercase"
        />
        <button
          type="submit"
          className="mt-2 py-3 text-[11px] tracking-[0.3em] text-black bg-white hover:bg-zinc-100 rounded-md font-semibold lowercase transition-colors duration-300"
        >
          enter
        </button>
        <div
          className={`text-center text-[10px] tracking-[0.25em] lowercase transition-opacity duration-300 ${
            error ? 'opacity-100 text-red-400/80' : 'opacity-0 text-transparent'
          }`}
          aria-live="polite"
        >
          incorrect password
        </div>
      </form>
    </div>
  );
}

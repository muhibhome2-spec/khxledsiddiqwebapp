import { useEffect, useState } from 'react';

const PASSWORD = 'membersonly';
const STORAGE_KEY = 'kh_members_ok';
const PLAYLIST_ID = 'PLRVzPMyIaLoY';
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST_ID}`;
const CORS_PROXY = 'https://api.allorigins.win/raw?url=';

type Video = { id: string; title: string; thumbnail: string };

function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().toLowerCase() === PASSWORD) {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        /* ignore */
      }
      onUnlock();
    } else {
      setError(true);
      setInput('');
    }
  };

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

function Playlist() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'empty' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;
    fetch(CORS_PROXY + encodeURIComponent(RSS_URL))
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((xml) => {
        if (cancelled) return;
        const doc = new DOMParser().parseFromString(xml, 'text/xml');
        const entries = Array.from(doc.getElementsByTagName('entry'));
        const parsed: Video[] = entries
          .map((e) => {
            const id = e.getElementsByTagName('yt:videoId')[0]?.textContent?.trim() || '';
            const title = e.getElementsByTagName('title')[0]?.textContent?.trim() || '';
            return { id, title, thumbnail: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` };
          })
          .filter((v) => v.id);
        if (parsed.length === 0) {
          setStatus('empty');
          return;
        }
        setVideos(parsed);
        setSelectedId(parsed[0].id);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = videos.find((v) => v.id === selectedId);

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] bg-black text-white overflow-hidden">
      {/* Mobile player — top, 16:9 */}
      <div className="md:hidden w-full aspect-video bg-black flex-shrink-0">
        {selectedId ? (
          <iframe
            key={selectedId}
            title={selected?.title || 'video'}
            src={`https://www.youtube.com/embed/${selectedId}?rel=0`}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : null}
      </div>

      {/* Playlist strip */}
      <aside className="order-2 md:order-1 flex-1 md:flex-initial md:w-80 md:h-full overflow-y-auto border-t md:border-t-0 md:border-r border-white/10 bg-black">
        <div
          className="px-4 py-3 text-[10px] tracking-[0.35em] text-zinc-500 font-semibold uppercase border-b border-white/10 sticky top-0 bg-black/95 backdrop-blur z-10"
          style={{ fontVariantCaps: 'small-caps' }}
        >
          playlist {videos.length > 0 && <span className="text-zinc-700">· {videos.length}</span>}
        </div>

        {status === 'loading' && (
          <div className="p-6 text-zinc-500 text-xs tracking-wide lowercase">loading playlist…</div>
        )}
        {status === 'error' && (
          <div className="p-6 text-zinc-500 text-xs tracking-wide lowercase">
            couldn't load playlist. try refreshing.
          </div>
        )}
        {status === 'empty' && (
          <div className="p-6 text-zinc-500 text-xs tracking-wide lowercase">no videos yet.</div>
        )}

        {videos.map((v, i) => (
          <button
            key={v.id}
            onClick={() => setSelectedId(v.id)}
            className={`w-full flex gap-3 px-3 py-3 text-left transition-colors border-b border-white/[0.04] ${
              selectedId === v.id ? 'bg-white/10' : 'hover:bg-white/5'
            }`}
          >
            <div className="relative w-28 h-16 flex-shrink-0 bg-zinc-900 rounded overflow-hidden">
              <img src={v.thumbnail} alt="" loading="lazy" className="w-full h-full object-cover" />
              <span className="absolute top-1 left-1 text-[9px] font-semibold tracking-wider text-zinc-400 bg-black/70 px-1.5 py-0.5 rounded">
                {String(i + 1).padStart(2, '0')}
              </span>
            </div>
            <span className="text-xs leading-snug text-zinc-200 line-clamp-3 self-center">
              {v.title}
            </span>
          </button>
        ))}
      </aside>

      {/* Desktop player — right, fills */}
      <div className="hidden md:block md:order-2 md:flex-1 md:h-full bg-black">
        {selectedId ? (
          <iframe
            key={selectedId}
            title={selected?.title || 'video'}
            src={`https://www.youtube.com/embed/${selectedId}?rel=0`}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <div className="flex items-center justify-center h-full text-zinc-600 text-xs tracking-[0.3em] lowercase">
            select a video
          </div>
        )}
      </div>
    </div>
  );
}

export default function MembersPage() {
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === '1') setUnlocked(true);
    } catch {
      /* ignore */
    }
  }, []);

  return unlocked ? <Playlist /> : <Gate onUnlock={() => setUnlocked(true)} />;
}

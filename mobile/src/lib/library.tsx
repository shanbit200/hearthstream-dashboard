import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from "react";
import { AppState } from "react-native";
import { API_URL } from "./config";
import { useSession } from "./session";

export type Video = {
  id: string;
  title: string;
  description: string;
  categoryId: string | null;
  categoryName: string;
  featured: boolean;
  duration: number | null;
  createdAt: string;
  coverUrl: string | null;
  favorite: boolean;
  /** Percent watched, 0–100. */
  progress: number;
  /** Seconds to resume from, 0 when finished or never started. */
  resumeAt: number;
  lastWatched: string | null;
};

export type Library = {
  user: { name: string; email: string; role: "viewer" | "admin" };
  libraryName: string;
  categories: { id: string; name: string }[];
  videos: Video[];
};

type Value = {
  library: Library | null;
  error: string;
  refreshing: boolean;
  refresh(): Promise<void>;
  setFavorite(id: string, on: boolean): Promise<void>;
  saveProgress(id: string, position: number, duration: number): Promise<void>;
  playbackLink(id: string): Promise<{ src: string; hls: boolean }>;
  deleteAccount(): Promise<void>;
};

const Context = createContext<Value | null>(null);

export function useLibraryState(): Value {
  const value = use(Context);
  if (!value) throw new Error("useLibraryState must be used inside LibraryProvider");
  return value;
}

/** The website returns some addresses without a host in its local mode. */
const absolute = (url: string) => (url.startsWith("/") ? API_URL + url : url);

const TIMEOUT_MS = 20_000;
/** Cover links last an hour, so reload before then when the app is reopened. */
const STALE_MS = 10 * 60_000;

export function LibraryProvider({ children }: PropsWithChildren) {
  const { signedIn, getToken, signOut } = useSession();
  const [library, setLibrary] = useState<Library | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const loadedAt = useRef(0);
  // Rises on every local change, so a slower refresh can't undo a newer tap.
  const edits = useRef(0);

  const call = useCallback(
    async <T,>(path: string, method = "GET", body?: unknown): Promise<T> => {
      if (!API_URL) throw new Error("The app isn't connected to a library yet. Set EXPO_PUBLIC_API_URL.");
      const token = await getToken();
      const abort = new AbortController();
      const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
      let res: Response;
      try {
        res = await fetch(`${API_URL}/api/mobile/${path}`, {
          method,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: abort.signal,
        });
      } catch {
        throw new Error("Couldn't reach your library. Check your internet connection.");
      } finally {
        clearTimeout(timer);
      }
      const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
      if (res.status === 401) await signOut();
      if (!res.ok || !data) throw new Error(data?.error || "Your library isn't responding. Please try again.");
      return data;
    },
    [getToken, signOut],
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    const before = edits.current;
    try {
      const next = await call<Library>("library");
      next.videos = next.videos.map((v) => ({ ...v, coverUrl: v.coverUrl && absolute(v.coverUrl) }));
      if (before === edits.current) {
        setLibrary(next);
        loadedAt.current = Date.now();
      }
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRefreshing(false);
    }
  }, [call]);

  useEffect(() => {
    if (!signedIn) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the website and shows the spinner while it does
    void refresh();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active" && Date.now() - loadedAt.current > STALE_MS) void refresh();
    });
    return () => {
      sub.remove();
      // Signed out: forget this person's library, and ignore a load still under way.
      // eslint-disable-next-line react-hooks/exhaustive-deps -- a counter, and its latest value is wanted
      edits.current++;
      setLibrary(null);
      setError("");
    };
  }, [signedIn, refresh]);

  const patch = useCallback((id: string, change: Partial<Video>) => {
    edits.current++;
    setLibrary((lib) => lib && { ...lib, videos: lib.videos.map((v) => (v.id === id ? { ...v, ...change } : v)) });
  }, []);

  const value = useMemo<Value>(
    () => ({
      library,
      error,
      refreshing,
      refresh,
      async setFavorite(id, on) {
        patch(id, { favorite: on });
        try {
          await call(`videos/${id}/favorite`, "PUT", { on });
        } catch (e) {
          patch(id, { favorite: !on });
          throw e;
        }
      },
      async saveProgress(id, position, duration) {
        const progress = Math.min(100, (100 * position) / duration);
        patch(id, { progress, resumeAt: progress < 97 ? position : 0, lastWatched: new Date().toISOString() });
        // A missed save isn't worth interrupting the video for; the next one catches up.
        await call(`videos/${id}/progress`, "PUT", { position, duration }).catch(() => {});
      },
      async playbackLink(id) {
        const link = await call<{ src: string; hls: boolean }>(`videos/${id}/play`);
        return { ...link, src: absolute(link.src) };
      },
      async deleteAccount() {
        await call("account", "DELETE");
        await signOut();
      },
    }),
    [library, error, refreshing, refresh, patch, call, signOut],
  );

  return <Context value={value}>{children}</Context>;
}

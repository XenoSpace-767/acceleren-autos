"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./auth-provider";

export const FAVORITES_STORAGE_KEY = "acceleron:favorites";

function readLocalFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((x): x is string => typeof x === "string");
    }
  } catch {
    /* corrupted storage — start fresh */
  }
  return [];
}

function writeLocalFavorites(ids: string[]) {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable */
  }
}

interface FavoritesContextValue {
  ids: string[];
  count: number;
  hydrated: boolean;
  isFavorite: (id: string) => boolean;
  toggle: (id: string) => void;
  setIds: (ids: string[]) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user, hydrated: authHydrated } = useAuth();
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Sync favorites: DB when signed in, localStorage when guest
  useEffect(() => {
    if (!authHydrated) return;

    let cancelled = false;

    async function syncFavorites() {
      if (!user) {
        const local = readLocalFavorites();
        if (!cancelled) {
          setIds(local);
          setHydrated(true);
        }
        return;
      }

      try {
        const local = readLocalFavorites();
        let serverIds: string[] = [];

        if (local.length > 0) {
          const res = await fetch("/api/favorites", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ vehicleIds: local }),
          });
          if (res.ok) {
            const data = (await res.json()) as { ids?: string[] };
            serverIds = data.ids ?? [];
            writeLocalFavorites([]);
          }
        } else {
          const res = await fetch("/api/favorites", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as { ids?: string[] };
            serverIds = data.ids ?? [];
          }
        }

        if (!cancelled) {
          setIds(serverIds);
          setHydrated(true);
        }
      } catch {
        if (!cancelled) {
          setIds(readLocalFavorites());
          setHydrated(true);
        }
      }
    }

    void syncFavorites();

    return () => {
      cancelled = true;
    };
  }, [user, authHydrated]);

  const toggle = useCallback(
    (id: string) => {
      let optimisticNext: string[] = [];
      setIds((prev) => {
        optimisticNext = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [...prev, id];
        if (!user) {
          writeLocalFavorites(optimisticNext);
        }
        return optimisticNext;
      });

      if (user) {
        void fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vehicleId: id }),
        })
          .then(async (res) => {
            if (!res.ok) return;
            const data = (await res.json()) as { ids?: string[] };
            if (Array.isArray(data.ids)) {
              setIds(data.ids);
            }
          })
          .catch(() => {
            /* keep optimistic state on transient error */
          });
      }
    },
    [user],
  );

  const value = useMemo<FavoritesContextValue>(
    () => ({
      ids,
      count: ids.length,
      hydrated,
      isFavorite: (id: string) => ids.includes(id),
      toggle,
      setIds,
    }),
    [ids, hydrated, toggle],
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used inside FavoritesProvider");
  return ctx;
}

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "tasteclip_view_history";
const MAX_HISTORY = 15;

export interface ViewedRestaurant {
  shopId: string;
  name: string;
  image: string;
  area: string;
  rating: number;
  price: string;
  viewedAt: number;
}

function readHistory(): ViewedRestaurant[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeHistory(history: ViewedRestaurant[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function useViewHistory() {
  const [history, setHistory] = useState<ViewedRestaurant[]>(readHistory);

  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setHistory(readHistory());
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const addView = useCallback(
    (restaurant: { shopId: string; name: string; image: string; area: string; rating: number; price: string }) => {
      setHistory((prev) => {
        // Remove existing entry for this shop, then prepend
        const filtered = prev.filter((h) => h.shopId !== restaurant.shopId);
        const next = [{ ...restaurant, viewedAt: Date.now() }, ...filtered].slice(0, MAX_HISTORY);
        writeHistory(next);
        return next;
      });
    },
    []
  );

  return { history, addView };
}

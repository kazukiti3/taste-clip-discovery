import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "tasteclip_likes";

export interface LikedRestaurant {
  shopId: string;
  name: string;
  image: string;
  area: string;
  rating: number;
  price: string;
  likedAt: number;
}

function readLikes(): LikedRestaurant[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLikes(likes: LikedRestaurant[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(likes));
}

export function useLikes() {
  const [likes, setLikes] = useState<LikedRestaurant[]>(readLikes);

  // Sync across tabs
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLikes(readLikes());
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const isLiked = useCallback(
    (shopId: string) => likes.some((l) => l.shopId === shopId),
    [likes]
  );

  const toggleLike = useCallback(
    (restaurant: { shopId: string; name: string; image: string; area: string; rating: number; price: string }) => {
      setLikes((prev) => {
        const exists = prev.some((l) => l.shopId === restaurant.shopId);
        const next = exists
          ? prev.filter((l) => l.shopId !== restaurant.shopId)
          : [...prev, { ...restaurant, likedAt: Date.now() }];
        writeLikes(next);
        return next;
      });
    },
    []
  );

  return { likes, isLiked, toggleLike };
}

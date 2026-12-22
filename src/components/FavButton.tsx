"use client";

import { useOptimistic, useTransition } from "react";
import { toggleFavorite } from "@/app/actions/viewer";

export function FavButton({ id, on, title, variant = "icon" }: { id: string; on: boolean; title: string; variant?: "icon" | "button" | "tile" }) {
  const [fav, setFav] = useOptimistic(on);
  const [, start] = useTransition();
  const click = () =>
    start(async () => {
      setFav(!fav);
      await toggleFavorite(id, !fav);
    });

  if (variant === "button") {
    return (
      <button className="btn secondary" onClick={click} aria-pressed={fav}>
        {fav ? "♥ Saved" : "♡ My list"}
      </button>
    );
  }
  return (
    <button className={(variant === "tile" ? "gallery-fav" : "fav") + (fav ? " on" : "")} onClick={click} aria-pressed={fav} aria-label={(fav ? "Remove " : "Save ") + title + (fav ? " from favorites" : " to favorites")}>
      {fav ? "♥" : "♡"}
    </button>
  );
}

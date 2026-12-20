"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDuration } from "@/lib/format";
import { FavButton } from "./FavButton";

export type HeroSlide = {
  id: string;
  title: string;
  description: string;
  categoryName: string;
  duration: number | null;
  coverUrl: string | null;
  favorite: boolean;
};

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 8000);
    return () => clearInterval(t);
  }, [slides.length]);

  const v = slides[i % slides.length];
  if (!v) return null;
  return (
    <section className="hero" aria-roledescription="carousel" aria-label="Featured videos">
      <div className="hero-image" style={v.coverUrl ? { backgroundImage: `url("${v.coverUrl}")` } : undefined} />
      <div className="hero-content">
        <div className="eyebrow">★ Featured</div>
        <h1>{v.title}</h1>
        <div className="meta">
          <span className="tag">{v.categoryName}</span>
          {v.duration ? <span>{formatDuration(v.duration)}</span> : null}
        </div>
        {v.description && <p className="hero-desc">{v.description}</p>}
        <div className="hero-actions">
          <Link className="btn" href={`/watch/${v.id}`}>
            ▶ Play video
          </Link>
          <FavButton key={v.id} id={v.id} on={v.favorite} title={v.title} variant="button" />
        </div>
      </div>
      {slides.length > 1 && (
        <div className="hero-index">
          {slides.map((s, n) => (
            <button key={s.id} className={"dot" + (n === i ? " selected" : "")} aria-label={`Show ${s.title}`} aria-current={n === i} onClick={() => setI(n)} />
          ))}
        </div>
      )}
    </section>
  );
}

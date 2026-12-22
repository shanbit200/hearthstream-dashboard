"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { signOut } from "@/app/actions/auth";
import { initials } from "@/lib/format";
import type { Theme } from "@/lib/themes";
import type { User } from "@/lib/types";
import { ThemePicker } from "./ThemePicker";

const viewerNav = [
  ["/", "⌂", "Home"],
  ["/videos", "▦", "All videos"],
  ["/categories", "▤", "Categories"],
  ["/favorites", "♡", "My favorites"],
  ["/history", "◴", "Watch history"],
] as const;

const studioNav = [
  ["/studio", "▥", "Overview"],
  ["/studio/videos", "▦", "Manage videos"],
  ["/studio/categories", "▤", "Categories"],
  ["/studio/settings", "⚙", "Settings"],
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/" || href === "/studio") return pathname === href;
  return pathname === href || pathname.startsWith(href + "/");
}

function titleFor(pathname: string, nav: readonly (readonly [string, string, string])[]) {
  if (pathname.startsWith("/watch/")) return "Now playing";
  if (pathname === "/studio/videos/new") return "Add video";
  if (/^\/studio\/videos\/[^/]+$/.test(pathname)) return "Edit video";
  return [...nav].reverse().find(([href]) => isActive(pathname, href))?.[2] ?? "Home";
}

function Search({ studio }: { studio: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const target = studio ? "/studio/videos" : "/videos";
  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
        router.push(q ? `${target}?q=${encodeURIComponent(q)}` : target);
      }}
    >
      <span aria-hidden="true">⌕</span>
      <input name="q" defaultValue={params.get("q") ?? ""} placeholder={studio ? "Search all videos" : "Search your videos"} aria-label="Search videos" />
    </form>
  );
}

export function Shell({ user, theme, localMode, children }: { user: User; theme: Theme; localMode: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const studio = pathname.startsWith("/studio");
  const nav = studio ? studioNav : viewerNav;

  return (
    <>
      {localMode && (
        <div className="local-banner">
          Local development mode: data is stored in <code>.data/</code> on this computer. Add Supabase settings to <code>.env.local</code> for real accounts.
        </div>
      )}
      <div className="shell">
        <aside className={"side" + (open ? " open" : "")} onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          <div className="brand">
            <span className="logo">▶</span>
            <strong>
              Hearth<b>Stream</b>
              {studio && <small className="studio-label">Studio</small>}
            </strong>
          </div>
          <nav className="sidegroup" aria-label={studio ? "Studio" : "Library"}>
            <div className="sidehead">{studio ? "Manage" : "Library"}</div>
            {nav.map(([href, icon, label]) => (
              <Link key={href} href={href} className={"nav" + (isActive(pathname, href) ? " active" : "")} aria-current={isActive(pathname, href) ? "page" : undefined}>
                <span className="ico" aria-hidden="true">{icon}</span>
                <span>{label}</span>
              </Link>
            ))}
          </nav>
          <div className="sidebottom">
            <ThemePicker initial={theme} />
            {user.role === "admin" &&
              (studio ? (
                <Link href="/" className="nav">
                  <span className="ico" aria-hidden="true">←</span>
                  <span>Back to library</span>
                </Link>
              ) : (
                <Link href="/studio" className="nav">
                  <span className="ico" aria-hidden="true">✦</span>
                  <span>Open Studio</span>
                </Link>
              ))}
            <form action={signOut}>
              <button className="nav logout-nav" type="submit">
                <span className="ico" aria-hidden="true">⇥</span>
                <span>Sign out</span>
              </button>
            </form>
            <div className="profile">
              <span className="avatar">{initials(user.name)}</span>
              <div>
                <b className="auth-profile-name">{user.name}</b>
                <small className="auth-role">{user.role === "admin" ? "Admin" : "Viewer"}</small>
              </div>
            </div>
            <div className="side-links">
              <Link href="/privacy">Privacy</Link>
              <Link href="/delete-account">Delete account</Link>
            </div>
          </div>
        </aside>
        <main className="workspace">
          <header className="top">
            <div className="top-title">
              <button className="mobile-menu" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
                ☰
              </button>
              {titleFor(pathname, nav)}
            </div>
            <div className="top-actions">
              <Suspense fallback={<div className="search" />}>
                <Search studio={studio} />
              </Suspense>
              {studio && (
                <Link className="btn" href="/studio/videos/new">
                  ＋ Add video
                </Link>
              )}
            </div>
          </header>
          <div className="page">{children}</div>
        </main>
      </div>
    </>
  );
}

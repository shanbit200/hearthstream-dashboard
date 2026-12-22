import Link from "next/link";
import "./public.css";

/** Pages anyone can open without signing in. App stores link to them. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="public-page">
      <header>
        <Link href="/" className="auth-lockup">
          <span className="logo" aria-hidden="true">▶</span>
          <strong>
            Hearth<b>Stream</b>
          </strong>
        </Link>
      </header>
      <main>{children}</main>
      <footer>
        <Link href="/privacy">Privacy policy</Link>
        <Link href="/delete-account">Delete your account</Link>
      </footer>
    </div>
  );
}

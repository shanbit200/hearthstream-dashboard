import Link from "next/link";

function Lockup() {
  return (
    <div className="auth-lockup">
      <span className="logo">▶</span>
      <strong>
        Hearth<b>Stream</b>
      </strong>
    </div>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="auth-portal">
      <div className="auth-image" style={{ backgroundImage: 'url("/samples/cover-0.jpg")' }}>
        <Lockup />
        <div className="auth-image-copy">
          <div className="eyebrow">Your personal video vault</div>
          <h1>Your stories. Your screen.</h1>
          <p>A private place to organise, watch and relive the videos that matter most.</p>
          <div className="auth-private">
            <span aria-hidden="true">🔒</span>
            <span>Only people you invite can see your library.</span>
          </div>
        </div>
      </div>
      <div className="auth-main">
        <div className="auth-panel">
          <div className="auth-mobile-brand">
            <Lockup />
          </div>
          {children}
          <p className="auth-switch">
            <Link className="auth-guest" href="/privacy">Privacy policy</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

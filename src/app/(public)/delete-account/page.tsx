import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/actions/auth";
import { ContactLine } from "@/components/ContactLine";
import { DeleteAccountForm } from "@/components/DeleteAccountForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Delete your account",
  description: "Permanently delete your HearthStream account and the information stored with it.",
};

async function Account({ searchParams }: { searchParams: PageProps<"/delete-account">["searchParams"] }) {
  const user = await getCurrentUser();
  if (user) {
    return (
      <div className="account-box">
        <p>
          You&apos;re signed in as <strong className="account-email">{user.email || user.name}</strong>.
        </p>
        <DeleteAccountForm />
        <form action={signOut} style={{ marginTop: 16 }}>
          <button className="auth-link" type="submit">Not you? Sign out</button>
        </form>
      </div>
    );
  }
  if ((await searchParams).deleted) {
    return (
      <div className="account-box" role="status">
        <p><strong>Your account has been deleted.</strong></p>
        <p>You&apos;ve been signed out. You can remove the app from your phone if you still have it.</p>
      </div>
    );
  }
  return (
    <div className="account-box">
      <p>Sign in first, so we know the account is yours. You&apos;ll come straight back to this page.</p>
      <Link className="btn" href="/login?next=/delete-account">Sign in to delete your account</Link>
    </div>
  );
}

export default function DeleteAccount({ searchParams }: PageProps<"/delete-account">) {
  return (
    <>
      <h1>Delete your account</h1>
      <p>Permanently delete your HearthStream account and the information stored with it. You don&apos;t need the app installed.</p>

      <Suspense fallback={<div className="account-box quiet">Checking whether you&apos;re signed in…</div>}>
        <Account searchParams={searchParams} />
      </Suspense>

      <h2>What gets deleted</h2>
      <ul>
        <li>Your name, email address and sign-in details</li>
        <li>Your favorites</li>
        <li>Your watch history and saved places in videos</li>
      </ul>
      <p>
        This happens straight away and can&apos;t be undone. Copies in our providers&apos; backups and technical records can remain
        for a limited time before they expire. Videos in the library aren&apos;t affected.
      </p>

      <h2>Delete it in the app instead</h2>
      <ol>
        <li>Open HearthStream and go to <strong>Profile</strong>.</li>
        <li>Choose <strong>Delete account</strong>, then confirm.</li>
      </ol>

      <h2>Can&apos;t sign in?</h2>
      <ContactLine about="To have your account deleted for you" />
      <p>See the <Link href="/privacy">privacy policy</Link> for what we store and why.</p>
    </>
  );
}

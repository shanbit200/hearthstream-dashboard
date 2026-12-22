import type { Metadata } from "next";
import { Suspense } from "react";
import { LocalLogin, LoginForm } from "@/components/AuthForms";
import { afterLogin } from "@/lib/after-login";
import { localMode } from "@/lib/config";

export const metadata: Metadata = { title: "Sign in" };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { error, next } = await searchParams;
  const target = afterLogin(next);
  return localMode ? <LocalLogin next={target} /> : <LoginForm googleError={Boolean(error)} next={target} />;
}

export default function Login({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <div className="auth-header">
        <h1>Welcome back</h1>
        <p>Sign in to your personal video vault.</p>
      </div>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </>
  );
}

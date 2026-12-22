import { Suspense } from "react";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { localMode } from "@/lib/config";
import { getTheme } from "@/lib/theme-server";

async function SignedInShell({ children }: { children: React.ReactNode }) {
  const [user, theme] = await Promise.all([requireUser(), getTheme()]);
  return (
    <Shell user={user} theme={theme} localMode={localMode}>
      {children}
    </Shell>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="page" aria-busy="true" />}>
      <SignedInShell>{children}</SignedInShell>
    </Suspense>
  );
}

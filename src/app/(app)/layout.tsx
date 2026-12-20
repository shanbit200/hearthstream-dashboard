import { Suspense } from "react";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { localMode } from "@/lib/config";

async function SignedInShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <Shell user={user} localMode={localMode}>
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

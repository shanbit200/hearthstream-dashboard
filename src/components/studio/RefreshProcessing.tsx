"use client";

import { useEffect } from "react";
import { refreshProcessing } from "@/app/actions/studio";

/** While uploads are still processing on Stream, checks every 15 seconds. */
export function RefreshProcessing({ pending }: { pending: number }) {
  useEffect(() => {
    if (!pending) return;
    void refreshProcessing();
    const t = setInterval(() => void refreshProcessing(), 15000);
    return () => clearInterval(t);
  }, [pending]);
  return null;
}

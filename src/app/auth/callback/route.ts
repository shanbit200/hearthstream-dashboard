import { NextResponse, type NextRequest } from "next/server";
import { localMode } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Google sign-in and email confirmation links land here. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (localMode || !code) return NextResponse.redirect(new URL("/login", request.url));
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return NextResponse.redirect(new URL(error ? "/login?error=callback" : "/", request.url));
}

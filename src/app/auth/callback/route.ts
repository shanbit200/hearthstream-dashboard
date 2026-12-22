import { NextResponse, type NextRequest } from "next/server";
import { AFTER_LOGIN_COOKIE, afterLogin } from "@/lib/after-login";
import { localMode } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Google sign-in and email confirmation links land here. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (localMode || !code) return NextResponse.redirect(new URL("/login", request.url));
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  const next = afterLogin(request.cookies.get(AFTER_LOGIN_COOKIE)?.value) ?? "/";
  const response = NextResponse.redirect(new URL(error ? "/login?error=callback" : next, request.url));
  response.cookies.delete(AFTER_LOGIN_COOKIE);
  return response;
}

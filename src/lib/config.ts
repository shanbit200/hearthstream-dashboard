import "server-only";

/** Supabase handles sign-in and the database when both values are set. */
export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

/** Cloudflare Stream handles uploads and playback when these values are set. */
export const streamConfigured = Boolean(
  process.env.CF_ACCOUNT_ID &&
    process.env.CF_STREAM_API_TOKEN &&
    process.env.CF_STREAM_CUSTOMER_CODE &&
    process.env.CF_STREAM_SIGNING_KEY_ID &&
    process.env.CF_STREAM_SIGNING_KEY_JWK,
);

/**
 * Local mode keeps data in .data/ on this machine and offers one-click
 * sign-in. It is for development only and refuses to run on Vercel.
 */
export const localMode = !supabaseConfigured;

if (localMode && process.env.VERCEL) {
  throw new Error(
    "HearthStream: Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  );
}

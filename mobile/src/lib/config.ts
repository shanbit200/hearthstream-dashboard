/** Set in .env.local (see .env.example). Expo needs each name written out in full. */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
export const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? "").trim();
export const SUPABASE_KEY = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
export const APPLE_SIGN_IN = process.env.EXPO_PUBLIC_APPLE_SIGN_IN === "1";

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

/**
 * Development only: signs in to a website running in its own local mode with
 * one tap. The website ignores these sign-ins once Supabase is configured.
 */
export const localMode = __DEV__ && !supabaseConfigured;

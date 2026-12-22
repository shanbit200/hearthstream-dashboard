# HearthStream

A private video library: viewers browse and watch, admins manage videos in **Studio**.
This is the lean MVP: four themes (Cinema, Journal, Gallery, Theatre), email + Google sign-in.

**Stack:** Next.js 16 (App Router) · Supabase (Postgres, Auth, Storage for covers) · Cloudflare Stream (uploads, adaptive streaming, signed playback) · hls.js · Vercel.

## Run it locally (no accounts needed)

```bash
npm install
npm run dev
```

Open http://localhost:3000 and choose **Continue as admin** or **Continue as viewer**.
With no Supabase settings the app runs in **local development mode**: data lives in `.data/`, uploaded videos are saved to disk, and six sample videos are seeded. Delete `.data/` to start over. Local mode refuses to run on Vercel.

## Connect the real services

1. Copy `.env.example` to `.env.local`.
2. **Supabase**: create a project, then run `supabase/schema.sql` in its SQL editor. Copy the project URL and anon key into `.env.local`.
   - Authentication → Providers: enable **Email** and **Google** (needs a Google OAuth client).
   - Authentication → URL configuration: add `http://localhost:3000/auth/callback` and your production `/auth/callback` URL as redirect URLs.
   - Sign up in the app, then make yourself admin with the SQL at the end of `schema.sql`.
3. **Cloudflare Stream**: create an API token with *Stream: Edit*. Fill in `CF_ACCOUNT_ID`, `CF_STREAM_API_TOKEN` and `CF_STREAM_CUSTOMER_CODE`, then create a signing key (command in `.env.example`) for `CF_STREAM_SIGNING_KEY_ID` / `CF_STREAM_SIGNING_KEY_JWK`.
   Without Stream, Studio can still add videos by link (direct MP4/WebM/HLS URLs).
4. **Deploy**: import the repo into Vercel and add the same environment variables.

## How it fits together

| Area | Where |
|---|---|
| Viewer pages (home, all videos, categories, favorites, history, watch) | `src/app/(app)/` |
| Studio (overview, manage videos, categories, settings) | `src/app/(app)/studio/` |
| Sign-in / sign-up | `src/app/(auth)/`, `src/app/actions/auth.ts` |
| Data access (Supabase or local files, same interface) | `src/lib/data/` |
| Roles | `profiles.role` (`viewer`/`admin`); enforced by row level security and `requireAdmin()` |
| Uploads | Browser → Cloudflare Stream in resumable 50 MB chunks (tus, `/api/uploads/tus`), up to 30 GB; Studio polls until processed |
| Mobile app (Expo, viewers only) | `mobile/`, see [its README](mobile/README.md); served by `src/app/api/mobile/` |
| Public pages for app stores (privacy policy, account deletion) | `src/app/(public)/`; set `CONTACT_EMAIL` to show how to reach you |
| Playback | `src/lib/stream.ts` signs short-lived tokens; `src/components/Player.tsx` plays HLS and saves progress |

## Known limits of this MVP

- The chosen theme is saved per browser (cookie `hs_theme`), not per account. Themes are listed in `src/lib/themes.ts`.
- Phone and one-time-code sign-in are not included yet.
- Anyone who signs up gets viewer access. Restrict sign-ups in Supabase (or add an invite list) before sharing the link.

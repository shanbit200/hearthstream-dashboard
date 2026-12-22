# HearthStream mobile app

The iPhone and Android app for viewers: browse, search, watch, favorites, history and the four themes. Videos are managed in Studio on the website.

**Stack:** Expo SDK 58, React Native, expo-router, expo-video, Supabase sign-in.

The app signs in with Supabase, then gets everything else from the website under `/api/mobile/*`. The Cloudflare signing key stays on the website, and the database's row level security applies as it does on the web.

## Try it on this computer (no accounts needed)

1. In the main folder, start the website in local mode on port 3100: `npm run dev -- --port 3100`
2. Create `mobile/.env.local` containing `EXPO_PUBLIC_API_URL=http://localhost:3100`
3. In `mobile`, run `npm install`, then `npm run android` with an emulator open.
4. If the emulator can't reach the website, run `adb reverse tcp:3100 tcp:3100`.

## Connect it to the live library

1. **Website first.** Deploy the version that includes `src/app/api/mobile/`.
2. **Supabase, SQL editor:** run `supabase/schema.sql` again. It adds `delete_my_account()`, which "Delete account" needs.
3. **Supabase, Authentication, URL configuration:** add `hearthstream://auth-callback` to the redirect URLs. Google sign-in in the installed app needs it.
4. Copy `.env.example` to `.env.local` and fill in the Supabase URL and anon key. They are the website's `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Run `npm start` and scan the code with the Expo Go app. Email sign-in works there as it is. Google sign-in in Expo Go returns to an `exp://…/--/auth-callback` address instead, so to try it there, add that address to the Supabase redirect URLs too.

## Build an installable Android app

Needs Android Studio, but no Expo account. Fill in `.env.local` with the live values first (see above), then run `npm run build:apk`. The first build downloads several Android tools and is the slowest.

The result is `dist/HearthStream.apk`. Send it to an Android phone, open it, and allow installs from that source when asked.

**Back up `credentials/`.** It holds the signing key made by the first build and is never committed. Android only installs an update signed with the same key.

For each new version, raise `version` and `android.versionCode` in `app.json`.

## Build for the stores or iPhone

Needs an Expo account. Add the `EXPO_PUBLIC_` values to the EAS project first, because `.env.local` isn't uploaded.

- `npx eas-cli@latest build --platform android` makes the file Google Play needs. Use the key in `credentials/` if people should be able to update from the APK.
- `npx eas-cli@latest build --platform ios` needs a paid Apple Developer account.

Before the first store release:

- Check the app ID, `com.hearthstream.app` in `app.json`. It can't change after publishing.
- iPhone: Apple requires a privacy-focused sign-in option next to Google. Turn on the Apple provider in Supabase, then set `EXPO_PUBLIC_APPLE_SIGN_IN=1`.

## Checks

`npm run typecheck`, `npm run lint`, `npx expo-doctor`

## Known limits

- Tested on an Android emulator only. Not yet run on an iPhone.
- The short WebM sample clips don't resume from a saved position on Android. HLS streams, which Cloudflare uses, do.
- No downloads or offline viewing, and no iPad layout.

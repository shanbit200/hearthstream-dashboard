// Builds the signed Android app on this computer.
//   npm run build:apk   a file to install directly on a phone
//   npm run build:play  the file to upload to Google Play
// Needs Android Studio. The signing key is made once and kept in credentials/.
import { execFileSync } from "node:child_process";
import { Buffer } from "node:buffer";
import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
process.chdir(root);
const play = process.argv.includes("--play");
const stop = (message) => {
  console.error(`\n${message}\n`);
  process.exit(1);
};

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const api = process.env.EXPO_PUBLIC_API_URL ?? "";
const supabase = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";
if (!api.startsWith("https://")) stop("Set EXPO_PUBLIC_API_URL in mobile/.env.local to your live website (https://…).");
if (!supabase.startsWith("https://") || !key) stop("Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in mobile/.env.local.");
let role = "";
try {
  role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role;
} catch {}
if (key.startsWith("sb_secret_") || role === "service_role") stop("That is a secret Supabase key. Use the anon (publishable) key: everything in the app can be read by anyone who has it.");

const javaHome = process.env.JAVA_HOME || "/Applications/Android Studio.app/Contents/jbr/Contents/Home";
const sdk = process.env.ANDROID_HOME || join(homedir(), "Library/Android/sdk");
if (!existsSync(javaHome) || !existsSync(sdk)) stop("Install Android Studio first, or set JAVA_HOME and ANDROID_HOME.");
const env = { ...process.env, JAVA_HOME: javaHome, ANDROID_HOME: sdk, NODE_ENV: "production", EXPO_NO_TELEMETRY: "1" };
const run = (command, args, options = {}) => execFileSync(command, args, { stdio: "inherit", env, ...options });

// Android only accepts an update signed with the same key, so never replace it.
const store = join(root, "credentials/hearthstream.jks");
const passwordFile = join(root, "credentials/password.txt");
if (existsSync(store) !== existsSync(passwordFile)) stop("credentials/ is incomplete. Restore hearthstream.jks and password.txt from your backup.");
if (!existsSync(store)) {
  mkdirSync("credentials", { recursive: true, mode: 0o700 });
  writeFileSync(passwordFile, randomBytes(24).toString("hex"), { mode: 0o600 });
  run(join(javaHome, "bin/keytool"), ["-genkeypair", "-keystore", store, "-storepass:file", passwordFile, "-alias", "hearthstream", "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000", "-dname", "CN=HearthStream"]);
}
const password = readFileSync(passwordFile, "utf8").trim();

run("npx", ["expo", "prebuild", "--platform", "android", "--no-install", "--no-clean"]);

// The bundler can reuse work made with older settings, so start it afresh.
rmSync(join(tmpdir(), "metro-cache"), { recursive: true, force: true });
run("./gradlew", [":app:createBundleReleaseJsAndAssets", "--rerun", play ? ":app:bundleRelease" : ":app:assembleRelease", "-PreactNativeArchitectures=arm64-v8a,armeabi-v7a", "--console=plain"], {
  cwd: join(root, "android"),
  env: {
    ...env,
    "ORG_GRADLE_PROJECT_android.injected.signing.store.file": store,
    "ORG_GRADLE_PROJECT_android.injected.signing.store.password": password,
    "ORG_GRADLE_PROJECT_android.injected.signing.key.alias": "hearthstream",
    "ORG_GRADLE_PROJECT_android.injected.signing.key.password": password,
  },
});

const built = join(root, "android/app/build/outputs", play ? "bundle/release/app-release.aab" : "apk/release/app-release.apk");
const bundle = execFileSync("unzip", ["-p", built, play ? "base/assets/index.android.bundle" : "assets/index.android.bundle"], { maxBuffer: 1 << 28 });
for (const value of [api, supabase, key]) if (!bundle.includes(value.trim().replace(/\/+$/, ""))) stop("The app was built without the current settings. Run this again.");
mkdirSync("dist", { recursive: true });
const output = `dist/HearthStream.${play ? "aab" : "apk"}`;
copyFileSync(built, output);
console.log(`\nDone: mobile/${output}\nBack up mobile/credentials/ somewhere safe. Without it you can't update the app.\n`);

import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine } from "@/components/ContactLine";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What the HearthStream website and app store about you, who can see it, and how to delete it.",
};

export default function Privacy() {
  return (
    <>
      <h1>Privacy policy</h1>
      <p className="quiet">For the HearthStream website and mobile app. Last updated 22 December 2026.</p>
      <p>
        HearthStream is a private video library. We keep only what it needs to work: your account, your list and your place in
        each video. There are no ads and no tracking tools, and we don&apos;t sell your information.
      </p>

      <h2>What we store</h2>
      <ul>
        <li><strong>Your account:</strong> your name and email address. If you sign up with a password, it is stored in a scrambled form that we can&apos;t read.</li>
        <li><strong>Google sign-in:</strong> if you use it, Google gives us your name, email address and profile picture link. We never see your Google password.</li>
        <li><strong>What you watch:</strong> the videos you&apos;ve started, how far you got and when, so you can carry on where you stopped.</li>
        <li><strong>Your list:</strong> the videos you&apos;ve saved as favorites.</li>
        <li><strong>Technical records:</strong> the companies that run our service record details such as your IP address, device type and the time of each request, to keep it secure and working.</li>
      </ul>
      <p>
        Your browser or phone also keeps you signed in and remembers your chosen theme. On the website this uses cookies, and only
        for these purposes. The app doesn&apos;t ask for your location, contacts, photos, camera or microphone.
      </p>

      <h2>Who can see it</h2>
      <p>
        The people who run this library can see your name, email address and watch history. Other viewers can&apos;t see anything
        about you.
      </p>
      <p>These companies process information for us so the service can run:</p>
      <ul>
        <li><strong>Supabase</strong> stores accounts, favorites and watch history.</li>
        <li><strong>Cloudflare</strong> stores and streams the videos.</li>
        <li><strong>Vercel</strong> runs the website that the app connects to.</li>
        <li><strong>Google</strong> confirms who you are, only if you choose Google sign-in.</li>
      </ul>
      <p>
        They may process information in countries other than yours. We don&apos;t share it with anyone else unless the law
        requires it.
      </p>

      <h2>How it&apos;s protected</h2>
      <p>
        Information is encrypted while it travels between your device and our service. Database rules stop viewers from reading each
        other&apos;s records, and links to uploaded videos expire.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep your information until you delete your account. Deleting it removes your name, email address, sign-in details,
        favorites and watch history from our database straight away. Copies in our providers&apos; backups and technical records can
        remain for a limited time before they expire.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>Delete your account at any time in the app, under Profile, or on the <Link href="/delete-account">account deletion page</Link>.</li>
        <li>Ask for a copy of your information, or for a correction, using the contact details below.</li>
      </ul>

      <h2>Changes</h2>
      <p>If we change this policy, we&apos;ll update this page and the date at the top.</p>

      <h2>Contact</h2>
      <ContactLine about="For questions about your privacy" />
    </>
  );
}

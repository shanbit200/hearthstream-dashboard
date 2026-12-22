import "server-only";

/** How to reach whoever runs this library. Set CONTACT_EMAIL to show an address. */
export function ContactLine({ about }: { about: string }) {
  const email = process.env.CONTACT_EMAIL?.trim();
  return email ? (
    <p>
      {about}, email <a href={`mailto:${email}`}>{email}</a>.
    </p>
  ) : (
    <p>{about}, contact the person who shared this library with you.</p>
  );
}

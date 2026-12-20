import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "HearthStream", template: "%s · HearthStream" },
  description: "A private place to organise, watch and relive the videos that matter most.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body data-concept="cinema">{children}</body>
    </html>
  );
}

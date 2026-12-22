import type { Metadata } from "next";
import { DEFAULT_THEME, THEME_SCRIPT } from "@/lib/themes";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "HearthStream", template: "%s · HearthStream" },
  description: "A private place to organise, watch and relive the videos that matter most.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-concept={DEFAULT_THEME} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

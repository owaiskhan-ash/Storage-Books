import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/caprasimo/400.css";
import "@fontsource-variable/atkinson-hyperlegible-next/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Book Storage",
  description: "A picture book cover archive. Explore the day and night shelves, keep your favourite covers and download original images.",
  icons: { icon: "/book.svg" },
};
export const viewport: Viewport = { themeColor: "#081929", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

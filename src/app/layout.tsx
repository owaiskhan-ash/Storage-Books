import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/caprasimo/400.css";
import "@fontsource-variable/atkinson-hyperlegible-next/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Book Storage",
  description: "Eighty-nine picture books in a paper-cut sky. Fly through the night and day shelves, open a book, and download the covers.",
  icons: { icon: "/icon.png" },
};
export const viewport: Viewport = { themeColor: "#123a5e", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

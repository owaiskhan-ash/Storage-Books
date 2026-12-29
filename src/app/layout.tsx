import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/space-grotesk/300.css";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "./glass-folder.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Book Storage",
  description: "A growing home for storybooks, picture books, and the little discoveries worth keeping.",
  icons: { icon: "/book.svg" },
};

export const viewport: Viewport = {
  themeColor: "#f7f7f5",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

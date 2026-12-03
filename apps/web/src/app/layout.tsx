import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Surf-inc | Interactive PixiJS Workspace",
  description:
    "Next.js, Tailwind CSS, PixiJS, and Express TypeScript monorepo.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import Mascot from "@/components/Mascot";
import BottomNav from "@/components/BottomNav";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "SurfTrace – Surfe, note, protège l’eau",
  description:
    "Prévisions, suivi de session et observations de la qualité de l’eau, partagés avec Surfrider Foundation Europe.",
  appleWebApp: { capable: true, title: "SurfTrace" },
  icons: { apple: "/icon-192.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // utilise tout l'écran (encoche, barre du bas)
  themeColor: "#0A3B52",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body className="bg-[#F2F7F5] font-[family-name:var(--font-body)] text-[#0A3B52] antialiased">
        {children}
        <Mascot />
        <BottomNav />
      </body>
    </html>
  );
}

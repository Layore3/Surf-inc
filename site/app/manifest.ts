import type { MetadataRoute } from "next";

// Rend l'app installable sur l'écran d'accueil (plein écran, sans barre d'adresse).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SurfTrace",
    short_name: "SurfTrace",
    description: "Prévisions et suivi de session pour surfeurs, au service de Surfrider.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "fr",
    background_color: "#0A3B52",
    theme_color: "#0A3B52",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

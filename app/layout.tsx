import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mivoraly — Espace numérique tout-en-un",
  description: "Un espace tout-en-un pour vos notes, tâches, calendrier, documents, projets et outils du quotidien.",
  applicationName: "Mivoraly",
  themeColor: "#090a10",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

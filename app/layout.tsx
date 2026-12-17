import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mivoraly — Donnez de l'espace à vos idées",
  description: "Un espace élégant pour rédiger, organiser, retrouver et exporter vos documents.",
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

import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Mivoraly — Faites de vos idées votre meilleur travail", description: "L'espace de travail intelligent qui transforme vos idées en résultats.", applicationName: "Mivoraly" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="fr"><body>{children}</body></html>; }
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blauwhoed Studio — Buiten Gewoon Wijk",
  description: "Forma → AI sfeerimpressies → output",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}

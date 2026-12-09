import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NITE.NRDR | Fortnite Database",
  description: "NITE.NRDR, seu espaço para explorar o universo Fortnite."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}

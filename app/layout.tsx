import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rick & Morty Explorer | Conexa Challenge",
  description:
    "Explora personajes de Rick and Morty y descubrí los episodios que comparten dos personajes seleccionados.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col lg:h-full lg:overflow-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

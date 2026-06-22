import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClientShell } from "@/components/client-shell";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JanPath — CM Governance Intelligence",
  description:
    "Chief Minister Governance Intelligence Platform. Civic Intelligence Engine for Delhi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-gov-bg">
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}

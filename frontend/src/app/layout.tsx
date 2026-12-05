import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const heading = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-heading" });
const body = Figtree({ subsets: ["latin"], variable: "--f-body" });

export const metadata: Metadata = {
  title: "SolvoDesk",
  description: "Interview preparation workspace",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
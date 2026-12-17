import SiteFooter from "@/components/SiteFooter";
import type { Metadata } from "next";
import { Anton, Poppins } from "next/font/google";
import EmailLinkForwarder from "@/components/EmailLinkForwarder";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const poppins = Poppins({
  weight: ["300", "400", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "RECONNECT · Formations", template: "%s · RECONNECT" },
  description: "Les formations RECONNECT d'Alexandre Heinrichs.",
  icons: { icon: "/brand/lotus.png" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${anton.variable} ${poppins.variable}`}>
      <body>
        <EmailLinkForwarder />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

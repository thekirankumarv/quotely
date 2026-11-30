import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Manrope, Newsreader, Schibsted_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const ui = Schibsted_Grotesk({ variable: "--font-ui", subsets: ["latin"] });
const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Quotely — Quotations and invoices that win work", template: "%s · Quotely" },
  description:
    "Branded quotations and GST invoices in a minute. Save your letterhead, items and clients once, then share a link or a print-ready PDF.",
};

export const viewport: Viewport = {
  themeColor: "#131B2E",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${ui.variable} ${plex.variable} ${manrope.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        {children}
        <Toaster position="bottom-center" toastOptions={{ className: "toast" }} />
      </body>
    </html>
  );
}

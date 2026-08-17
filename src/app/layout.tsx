import type { Metadata } from "next";
import { Toaster } from "sonner";
// Self-hosted fonts via @fontsource, rather than next/font/google, so
// the production build has no external network dependency on Google's
// font CDN — more reliable CI/CD builds (Netlify or otherwise) and one
// fewer third-party request at runtime.
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/600.css";
import "@fontsource/source-serif-4/700.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "PAF-IAST Welfare Society";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | PWS`,
    template: `%s | ${siteName}`,
  },
  description:
    "PAF-IAST Welfare Society (PWS) supports students through welfare programs, mentorship, events, and community outreach at Pak-Austria Fachhochschule Institute of Applied Sciences and Technology.",
  openGraph: {
    type: "website",
    siteName,
    title: siteName,
    description:
      "Supporting the PAF-IAST student community through welfare, mentorship, and outreach programs.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-pws-white text-pws-charcoal">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}

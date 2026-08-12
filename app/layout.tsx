import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://freakyapple.peaceno.de";
const OG_IMAGE_URL = `${SITE_URL}/og-v2.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "The Original Freaky Apple",
  description: "The original freaky apple. An expressive v2 pet for Codex.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "The Original Freaky Apple",
    description: "The original freaky apple. An expressive v2 pet for Codex.",
    type: "website",
    url: SITE_URL,
    siteName: "The Original Freaky Apple",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "FreakyAhh centered on a white background",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Original Freaky Apple",
    description: "The original freaky apple. An expressive v2 pet for Codex.",
    images: [OG_IMAGE_URL],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link href="https://use.typekit.net/nqn1mwt.css" rel="stylesheet" />
        <link href="https://rsms.me/inter/inter.css" rel="stylesheet" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}

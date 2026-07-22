import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import PwaRegister from "./pwa-register";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#071f6b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Glam's Content & Product Command Center",
  description: "A focused content, product, prayer, and affirmation planner for Glam.",
  manifest: "/manifest.webmanifest",
  applicationName: "Glam Command Center",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Glam Command",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: "/glam-app-icon.svg",
    shortcut: "/glam-app-icon.svg",
    apple: "/glam-app-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}

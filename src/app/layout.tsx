import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Multimodal Learning Assistant | For Deaf and Mute Students",
  description: "AI-powered learning platform using Gemini API for voice-to-text, sign language analysis, emotion monitoring, and adaptive tutorials for deaf and mute students.",
  keywords: ["deaf education", "mute students", "sign language", "AI learning", "accessibility", "Gemini API"],
  authors: [{ name: "Multimodal Learning Team" }],
  openGraph: {
    title: "Multimodal Learning Assistant",
    description: "AI-powered accessible education for deaf and mute students",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-900 text-white`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

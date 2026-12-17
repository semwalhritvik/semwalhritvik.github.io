import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://semwalhritvik.github.io/"),
  title: "Hritvik Semwal — Data Science & ML Infrastructure",
  description:
    "Hritvik Semwal: Data Scientist with 3 years of production fintech experience, building real-time inference services, scalable pipelines and drift-monitored ML systems.",
};

export const viewport: Viewport = { themeColor: "#06080B" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans min-h-screen"><Providers>{children}</Providers></body>
    </html>
  );
}

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ServicesProvider } from "./store";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Services - Harness",
  description: "Harness CD services mock",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body suppressHydrationWarning className="min-h-full flex flex-col"><ServicesProvider>{children}</ServicesProvider></body>
    </html>
  );
}

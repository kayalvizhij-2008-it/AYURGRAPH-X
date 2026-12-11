import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "AYURGRAPH-X | BioCultural Intelligence & Discovery Platform",
  description:
    "Where Ancient Wisdom Meets Molecular Intelligence. Connecting traditional medicinal knowledge with phytochemical compounds, molecular targets, biological pathways, and biodiversity conservation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=IBM+Plex+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#091A13] text-[#151D19] font-sans selection:bg-[#C8833E]/30 selection:text-[#F7F5EE]">
        <Navigation>{children}</Navigation>
      </body>
    </html>
  );
}

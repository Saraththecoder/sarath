import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";

import SplashScreen from "@/components/SplashScreen";
import Chatbot from "@/components/Chatbot";
import AppearanceSwitcher from "@/components/AppearanceSwitcher";
import FeedbackController from "@/components/FeedbackController";
import CustomCursor from "@/components/CustomCursor";
import ScrollChoreography from "@/components/ScrollChoreography";

export const metadata: Metadata = {
  title: "Sarath Kumar Bhasa | Frontend Developer & UI/UX Designer",
  description: "Awwwards-worthy portfolio of Sarath Kumar Bhasa — a frontend developer, UI/UX designer, and AI/ML student from Tirupati, India. Focused on dark brutalist luxury craft.",
  icons: {
    icon: "/favicon.ico",
  },
  keywords: [
    "Sarath Kumar Bhasa",
    "Frontend Developer",
    "UI/UX Designer",
    "AI/ML Student",
    "Tirupati Portfolio",
    "Brutalist Website",
    "Next.js Portfolio",
  ],
  authors: [{ name: "Sarath Kumar Bhasa" }],
  openGraph: {
    title: "Sarath Kumar Bhasa | Frontend Developer & UI/UX Designer",
    description: "Personal portfolio focusing on high-performance, visually gorgeous web products.",
    type: "website",
    locale: "en_US",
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@300;400;500;600;700;800&family=Tiro+Devanagari+Hindi&family=Tiro+Tamil&family=Tiro+Telugu&display=swap" rel="stylesheet" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var raw=localStorage.getItem("portfolio-theme-vars");if(!raw)return;var vars=JSON.parse(raw);var r=document.documentElement;for(var k in vars){if(k==="colorScheme"){r.style.colorScheme=vars[k];}else{r.style.setProperty(k,vars[k]);}}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased relative min-h-screen bg-background text-foreground font-mono">
        {/* Background Grid Texture */}
        <div className="grid-bg" />

        {/* Global Grain/Noise Overlay */}
        <div className="grain-overlay" />



        {/* Difference Crosshair Telemetry Cursor */}
        <CustomCursor />

        {/* Multilingual splash screen on load */}
        <SplashScreen />

        {/* Appearance Theme Switcher */}
        <AppearanceSwitcher />

        {/* Interactive Sound & Haptics Controller */}
        <FeedbackController />

        {/* Interactive Chatbot */}
        <Chatbot />

        {/* Lenis global smooth scroll */}
        <SmoothScroll>
          <ScrollChoreography />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}

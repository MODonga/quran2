import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Amiri, IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google";

import ThemeProvider from "@/components/ui/ThemeProvider";
import SalawatReminder from "@/components/ui/SalawatReminder";
import SessionBootstrapper from "@/components/ui/SessionBootstrapper";
import "./globals.css";

/* UI and body: geometric Arabic sans. */
const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ar",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

/* Display: Naskh serif for headlines and the Qur'an text. */
const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  display: "swap",
});

/* Labels, eyebrows, counters. */
const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "منصة حفظ القرآن الكريم",
  description: "منصة ذكية لمساعدتك على حفظ ومراجعة القرآن الكريم باستخدام التكرار المتباعد",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#EFEAD7",
};

/** Runs before first paint so a stored dark theme never flashes light. */
const themeScript = `(function(){try{var raw=localStorage.getItem('theme-storage');var theme=raw?JSON.parse(raw).state.theme:'light';var root=document.documentElement;root.classList.toggle('dark',theme==='dark');root.style.colorScheme=theme;}catch(e){}})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The middleware mints one nonce per request; every inline script must carry it.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${plexArabic.variable} ${amiri.variable} ${jetbrains.variable} bg-paper text-ink font-ui antialiased`}
      >
        <ThemeProvider>
          <SessionBootstrapper />
          {children}
          <SalawatReminder />
        </ThemeProvider>
      </body>
    </html>
  );
}

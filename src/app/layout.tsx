import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Amiri_Quran, Noto_Naskh_Arabic, Scheherazade_New } from "next/font/google";

import ThemeProvider from "@/components/ui/ThemeProvider";
import SalawatReminder from "@/components/ui/SalawatReminder";
import SessionBootstrapper from "@/components/ui/SessionBootstrapper";
import "./globals.css";

/* Qur'an text: Amiri Quran, an OFL mushaf face built for Uthmani marks. */
const quran = Amiri_Quran({
  variable: "--font-amiri-quran",
  subsets: ["arabic"],
  weight: ["400"],
  display: "swap",
});

/* Headlines and the second link in the ayah chain. */
const display = Scheherazade_New({
  variable: "--font-scheherazade",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

/* Interface: Noto Naskh Arabic, so the UI speaks the same calligraphic language. */
const uiArabic = Noto_Naskh_Arabic({
  variable: "--font-ui-ar",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "منصة حفظ القرآن الكريم",
  description: "منصة ذكية لمساعدتك على حفظ ومراجعة القرآن الكريم باستخدام التكرار المتباعد",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F6EFE3",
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
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${quran.variable} ${display.variable} ${uiArabic.variable}`}
    >
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className="bg-paper text-ink font-ui antialiased"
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

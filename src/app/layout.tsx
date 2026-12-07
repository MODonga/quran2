import type { Metadata, Viewport } from "next";
import { Amiri, Scheherazade_New } from "next/font/google";

import ThemeProvider from "@/components/ui/ThemeProvider";
import SalawatReminder from "@/components/ui/SalawatReminder";
import "./globals.css";

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

const scheherazade = Scheherazade_New({
  variable: "--font-scheherazade",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "منصة حفظ القرآن الكريم",
  description: "منصة ذكية لمساعدتك على حفظ ومراجعة القرآن الكريم باستخدام التكرار المتباعد",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1E6F5C",
};

/** Runs before first paint so a stored dark theme never flashes light. */
const themeScript = `(function(){try{var raw=localStorage.getItem('theme-storage');var theme=raw?JSON.parse(raw).state.theme:'light';var root=document.documentElement;root.classList.toggle('dark',theme==='dark');root.style.colorScheme=theme;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${amiri.variable} ${scheherazade.variable} font-ui`}>
        <ThemeProvider>
          {children}
          <SalawatReminder />
        </ThemeProvider>
      </body>
    </html>
  );
}

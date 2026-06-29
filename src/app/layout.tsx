import type { Metadata } from "next";
import { Amiri, Scheherazade_New } from "next/font/google";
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

import ThemeProvider from "@/components/ui/ThemeProvider";
import SalawatReminder from "@/components/ui/SalawatReminder";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${amiri.variable} ${scheherazade.variable} font-ui`} suppressHydrationWarning={true}>
        <ThemeProvider>
          {children}
          <SalawatReminder />
        </ThemeProvider>
      </body>
    </html>
  );
}

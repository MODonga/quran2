import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
    darkMode: "class",
    content: [
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#1E6F5C",
                primaryHover: "#185a4e",
                secondary: "#D4AF37",
                accent: "#F4D03F",
                success: "#2ECC71",
                error: "#E74C3C",
                muted: "#6B7280",
                "muted-foreground": "#6B7280",
                foreground: "var(--foreground)",
                bg: "#F9FAFB",
                surface: "#FFFFFF",
            },
            fontFamily: {
                quran: ["var(--font-scheherazade)", "serif"],
                ui: ["var(--font-amiri)", "serif"],
                hadith: ["var(--font-amiri)", "serif"],
            },
            fontSize: {
                "ui-title": ["2.25rem", { lineHeight: "1.3", fontWeight: "700" }],
            },
        },
    },
    plugins: [tailwindcssAnimate],
};
export default config;

import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: "class",
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#1E6F5C",
                primaryHover: "#185a4e", // Added for hover states
                secondary: "#D4AF37",    // Gold for Quranic elements
                accent: "#F4D03F",
                success: "#2ECC71",
                error: "#E74C3C",
                muted: "#6B7280",
                bg: "#F9FAFB",
                surface: "#FFFFFF",
            },
            fontFamily: {
                quran: ["var(--font-scheherazade)", "serif"],
                ui: ["var(--font-amiri)", "serif"],
            }
        },
    },
    plugins: [],
};
export default config;

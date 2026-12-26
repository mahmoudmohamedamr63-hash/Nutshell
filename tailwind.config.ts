import type { Config } from "tailwindcss";

/**
 * Nutshell design tokens.
 *
 * One unified palette for the whole product. Surfaces come in three families:
 *   - dark   (landing, app, exams, admin)  -> inkDark / inkRaised / panel / panelSoft
 *   - cream  (landing sections, lessons)   -> cream / creamDeep / paperInk / paperDim
 *   - paper  (auth, legal)                 -> paper / surface / ink / inkMuted
 *
 * Semantic status accents are warm and editorial (botanical sage, terracotta clay, antique ochre)
 * so no screen ever falls back to neon green or harsh default red.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        serif: ["var(--font-serif)", "Georgia", "Cambria", "Times New Roman", "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      colors: {
        // Brand (Walnut & Copper)
        brand: "#8a1f18",
        brandHover: "#6f1711",
        brandSoft: "#a63229",
        brandDeep: "#4a100c",

        // Dark surfaces (Warm Charcoal & Walnut)
        inkDark: "#fbf6ee",
        inkRaised: "#f3ece0",
        panel: "#ffffff",
        panelSoft: "#efe6d8",

        // Cream surfaces (Archival Warm Paper for reading & directories)
        cream: "#fbf6ee",
        creamDeep: "#f3ece0",
        paperInk: "#1a110e",
        paperDim: "#6b5b50",
        paperText: "#4d3f37",
        sand: "#efe6d8",

        // Paper surfaces (Auth & Legal)
        paper: "#fbf6ee",
        surface: "#ffffff",
        ink: "#1a110e",
        inkMuted: "#5c4d43",
        borderSubtle: "#e5d9c8",
        borderWarm: "#e5d9c8",
        blush: "#f7efe4",
        mist: "#f3ece0",

        // Harmonized Semantic Tokens (Botanical Sage, Terracotta Clay, Antique Ochre)
        sage: "#2d6a4f",
        sageSoft: "#2d6a4f",
        sageBg: "#e8f3ee",
        clay: "#9e2a22",
        claySoft: "#9e2a22",
        clayBg: "#fbeceb",
        ochre: "#b76e22",
        ochreSoft: "#c97d32",
        ochreBg: "#fdf4e7",
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }], // 11px: badges, meta
        caption: ["0.8125rem", { lineHeight: "1.25rem" }], // 13px: secondary UI text
        body: ["0.9375rem", { lineHeight: "1.6rem" }], // 15px: long-form UI copy
        headline: ["clamp(1.875rem, 3.2vw, 2.75rem)", { lineHeight: "1.12", letterSpacing: "-0.018em" }], // section titles
        display: ["clamp(2.5rem, 5.2vw, 4.25rem)", { lineHeight: "1.05", letterSpacing: "-0.022em" }], // hero
      },
      spacing: {
        nav: "4.5rem", // fixed navbar height (72px)
      },
      maxWidth: {
        page: "80rem", // 1280px content column shared by navbar, sections and footer
      },
      zIndex: {
        skip: "100",
        toast: "110",
      },
      minWidth: {
        table: "40rem",
      },
      boxShadow: {
        card: "0 1px 2px rgb(17 14 12 / 0.05), 0 12px 24px -12px rgb(17 14 12 / 0.12)",
        pop: "0 20px 44px -16px rgb(26 17 14 / 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;

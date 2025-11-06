import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        vibePrimary: "var(--vibe-primary)",
        vibeSecondary: "var(--vibe-secondary)",
        vibeAccent: "var(--vibe-accent)",
        vibeSurface: "var(--vibe-surface)",
        vibeText: "var(--vibe-text)"
      },
      fontFamily: {
        vibeHeading: "var(--vibe-font-heading)",
        vibeBody: "var(--vibe-font-body)"
      },
      borderRadius: {
        vibe: "var(--vibe-radius)"
      },
      boxShadow: {
        vibe: "var(--vibe-shadow)"
      }
    }
  },
  plugins: []
};

export default config;

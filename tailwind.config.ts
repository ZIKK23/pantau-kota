import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

// Tailwind 3 tidak bisa memberi opacity (mis. bg-primary/10) ke var() polos.
const token = (name: string) =>
  `color-mix(in srgb, var(--${name}) calc(<alpha-value> * 100%), transparent)`;

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    // STATUS_CONFIG menyimpan nama class badge
    "./src/types/**/*.ts",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: token("border"),
        input: token("input"),
        ring: token("ring"),
        background: token("background"),
        foreground: token("foreground"),
        surface: token("surface"),
        'surface-container-low': token("surface-container-low"),
        'surface-container-lowest': token("surface-container-lowest"),
        'surface-container-high': token("surface-container-high"),
        'surface-container-highest': token("surface-container-highest"),
        'outline-variant': token("outline-variant"),
        'primary-dim': token("primary-dim"),
        tertiary: token("tertiary"),
        error: token("error"),
        'on-surface': token("on-surface"),
        primary: {
          DEFAULT: token("primary"),
          foreground: token("primary-foreground"),
        },
        secondary: {
          DEFAULT: token("secondary"),
          foreground: token("secondary-foreground"),
        },
        destructive: {
          DEFAULT: token("destructive"),
          foreground: token("destructive-foreground"),
        },
        muted: {
          DEFAULT: token("muted"),
          foreground: token("muted-foreground"),
        },
        accent: {
          DEFAULT: token("accent"),
          foreground: token("accent-foreground"),
        },
        popover: {
          DEFAULT: token("popover"),
          foreground: token("popover-foreground"),
        },
        card: {
          DEFAULT: token("card"),
          foreground: token("card-foreground"),
        },
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "sans-serif"],
        display: ["var(--font-jakarta)", "sans-serif"],
      },
      boxShadow: {
        ambient: "0 8px 30px rgba(42, 52, 57, 0.06)",
      },
    },
  },
  plugins: [animate],
};
export default config;

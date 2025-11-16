import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      screens: {
        xs: "480px",
      },
      fontFamily: {
        heading: ["Plus Jakarta Sans", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#C8A2C8", // Lavender Base
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#E6E6FA", // Light Lavender
          foreground: "#4B0082", // Deep purple text
        },
        destructive: {
          DEFAULT: "#E63946",
          foreground: "#ffffff",
        },
        muted: {
          DEFAULT: "#F3E8FF",
          foreground: "#5B21B6",
        },
        accent: {
          DEFAULT: "#D8BFD8", // Thistle tone accent
          foreground: "#4B0082",
        },
        popover: {
          DEFAULT: "#F5F3FF",
          foreground: "#4C1D95",
        },
        card: {
          DEFAULT: "#FAF5FF",
          foreground: "#4B0082",
        },

        /* 🌸 Lavender Brand Colors */
        brand: {
          lavender: "#C8A2C8",
          "lavender-light": "#E6E6FA",
          "lavender-dark": "#A678A6",
          "purple-soft": "#D8BFD8",
          "soft-grey": "#F4F4F4",
        },

        sidebar: {
          DEFAULT: "#F5F3FF",
          foreground: "#3B0764",
          primary: "#C8A2C8",
          "primary-foreground": "#ffffff",
          accent: "#E9D5FF",
          "accent-foreground": "#4B0082",
          border: "#EDE9FE",
          ring: "#C4B5FD",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "pulse-slow": {
          "0%, 100%": { opacity: "0.2" },
          "50%": { opacity: "0.35" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-slow": "pulse-slow 6s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;

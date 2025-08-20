import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/**/*.{ts,tsx}"],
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
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        // Healthcare Medical Colors
        medical: {
          50: "hsl(var(--medical-50))",
          100: "hsl(var(--medical-100))",
          500: "hsl(var(--medical-500))",
          600: "hsl(var(--medical-600))",
          700: "hsl(var(--medical-700))",
          900: "hsl(var(--medical-900))",
        },
        // Health/Success indicators
        health: {
          50: "hsl(var(--health-50))",
          100: "hsl(var(--health-100))",
          500: "hsl(var(--health-500))",
          600: "hsl(var(--health-600))",
          700: "hsl(var(--health-700))",
        },
        // Blockchain accent colors
        blockchain: {
          primary: "hsl(var(--blockchain-primary))",
          secondary: "hsl(var(--blockchain-secondary))",
        },
        // Status colors
        critical: "hsl(var(--critical))",
        warning: "hsl(var(--warning))",
        success: "hsl(var(--success))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        // Healthcare specific radius
        card: "0.75rem",
        button: "0.5rem",
        input: "0.375rem",
      },
      spacing: {
        // Healthcare-specific spacing
        card: "1.5rem",
        section: "2.5rem",
        page: "3rem",
      },
      fontFamily: {
        // Clean, medical-grade typography
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      fontSize: {
        // Healthcare hierarchy
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
      },
      boxShadow: {
        // Medical UI shadows
        card: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        "card-hover": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        modal: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
        medical: "0 2px 4px -1px rgb(59 130 246 / 0.1), 0 1px 2px -1px rgb(59 130 246 / 0.06)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "pulse-medical": {
          "0%, 100%": {
            opacity: "1",
            backgroundColor: "hsl(var(--medical-50))",
          },
          "50%": {
            opacity: "0.8",
            backgroundColor: "hsl(var(--medical-100))",
          },
        },
        "blockchain-glow": {
          "0%, 100%": {
            boxShadow: "0 0 5px hsl(var(--blockchain-primary) / 0.3)",
          },
          "50%": {
            boxShadow: "0 0 20px hsl(var(--blockchain-primary) / 0.5)",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-medical": "pulse-medical 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "blockchain-glow": "blockchain-glow 3s ease-in-out infinite",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("@tailwindcss/typography"),
  ],
} satisfies Config;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    screens: {
      compact: "400px",
      mobile: "480px",
      sm: "640px",
      tablet: "721px",
      "admin-wide": "731px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      borderRadius: {
        control: "var(--radius)",
        panel: "var(--radius-panel)",
      },
      colors: {
        paper: "var(--paper)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        outline: "var(--line)",
        surface: "var(--surface)",
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--on-primary)",
        },
        "primary-hover": "var(--primary-hover)",
        "on-primary": "var(--on-primary)",
        "control-line": "var(--control-line)",
        subtle: "var(--subtle)",
        "tinted-surface": "var(--tinted-surface)",
        "photo-surface": "var(--photo-surface)",
        "error-text": "var(--error-text)",
        "error-surface": "var(--error-surface)",
        "success-text": "var(--success-text)",
        "success-surface": "var(--success-surface)",
        background: "var(--paper)",
        foreground: "var(--ink)",
        input: "var(--control-line)",
        ring: "var(--primary)",
        "muted-foreground": "var(--muted)",
        accent: {
          DEFAULT: "var(--subtle)",
          foreground: "var(--ink)",
        },
        secondary: {
          DEFAULT: "var(--subtle)",
          foreground: "var(--ink)",
        },
        destructive: {
          DEFAULT: "var(--error-text)",
          foreground: "var(--paper)",
        },
      },
    },
  },
};

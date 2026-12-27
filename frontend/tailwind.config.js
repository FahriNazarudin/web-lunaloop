/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    container: {
      center: true,
      padding: "var(--gutter)",
      screens: { "2xl": "90rem" },
    },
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
      fontSize: {
        heading: "clamp(1.85rem, 4vw, 3rem)",
      },
      spacing: {
        gutter: "var(--gutter)",
        header: "var(--store-header-height)",
        section: "clamp(2.5rem, 5.5vw, 5rem)",
      },
      transitionDuration: {
        control: "var(--control-duration)",
        panel: "var(--panel-duration)",
      },
      transitionTimingFunction: { motion: "var(--motion-ease)" },
      keyframes: {
        reveal: {
          from: { clipPath: "inset(0 var(--gutter))" },
          to: { clipPath: "inset(0)" },
        },
      },
      animation: { reveal: "reveal linear both" },
      borderRadius: {
        control: "var(--radius)",
        panel: "var(--radius-panel)",
      },
      textColor: {
        primary: { DEFAULT: "var(--primary-text)" },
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
        "control-text": "var(--control-text)",
        "control-muted": "var(--control-muted)",
        "control-line": "var(--control-line)",
        subtle: "var(--subtle)",
        "tinted-surface": "var(--tinted-surface)",
        "photo-surface": "var(--photo-surface)",
        "warning-text": "var(--warning-text)",
        "warning-surface": "var(--warning-surface)",
        "error-text": "var(--error-text)",
        "error-surface": "var(--error-surface)",
        "success-text": "var(--success-text)",
        "success-surface": "var(--success-surface)",
        background: "var(--paper)",
        foreground: "var(--ink)",
        input: "var(--control-line)",
        ring: "var(--control-text)",
        "muted-foreground": "var(--muted)",
        accent: {
          DEFAULT: "var(--subtle)",
          foreground: "var(--control-text)",
        },
        secondary: {
          DEFAULT: "var(--subtle)",
          foreground: "var(--ink)",
        },
        destructive: {
          DEFAULT: "var(--error-text)",
          foreground: "var(--paper)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
      },
    },
  },
};

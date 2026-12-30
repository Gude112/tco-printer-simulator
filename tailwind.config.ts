import type { Config } from "tailwindcss";

const withOpacity = (variable: string) => `rgb(var(${variable}) / <alpha-value>)`;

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
        canvas: withOpacity("--bg-canvas"),
        header: withOpacity("--bg-header"),
        surface: {
          DEFAULT: withOpacity("--bg-surface"),
          elevated: withOpacity("--bg-surface-elevated"),
          hover: withOpacity("--bg-surface-hover"),
          inset: withOpacity("--bg-surface-inset"),
        },
        line: {
          subtle: withOpacity("--border-subtle"),
          strong: withOpacity("--border-strong"),
          divider: withOpacity("--border-divider"),
        },
        ink: {
          primary: withOpacity("--text-primary"),
          secondary: withOpacity("--text-secondary"),
          muted: withOpacity("--text-muted"),
          faint: withOpacity("--text-faint"),
        },
        accent: {
          DEFAULT: withOpacity("--accent"),
          hover: withOpacity("--accent-hover"),
          soft: withOpacity("--accent-soft"),
          border: withOpacity("--accent-border"),
          text: withOpacity("--accent-text"),
        },
        rank: {
          gold: withOpacity("--rank-gold"),
          "gold-ink": withOpacity("--rank-gold-ink"),
          silver: withOpacity("--rank-silver"),
          "silver-ink": withOpacity("--rank-silver-ink"),
          bronze: withOpacity("--rank-bronze"),
          "bronze-ink": withOpacity("--rank-bronze-ink"),
        },
        pr: {
          bg: withOpacity("--pr-bg"),
          border: withOpacity("--pr-border"),
          "badge-bg": withOpacity("--pr-badge-bg"),
          "badge-text": withOpacity("--pr-badge-text"),
          text: withOpacity("--pr-text"),
        },
        cost: {
          upfront: withOpacity("--cost-upfront"),
          "upfront-bg": withOpacity("--cost-upfront-bg"),
          "upfront-border": withOpacity("--cost-upfront-border"),
          "upfront-text": withOpacity("--cost-upfront-text"),
          ink: withOpacity("--cost-consumable"),
          "ink-bg": withOpacity("--cost-consumable-bg"),
          "ink-border": withOpacity("--cost-consumable-border"),
          "ink-text": withOpacity("--cost-consumable-text"),
          electricity: withOpacity("--cost-electricity"),
          "electricity-bg": withOpacity("--cost-electricity-bg"),
          "electricity-border": withOpacity("--cost-electricity-border"),
          "electricity-text": withOpacity("--cost-electricity-text"),
        },
        tone: {
          "pos-bg": withOpacity("--tone-pos-bg"),
          "pos-border": withOpacity("--tone-pos-border"),
          "pos-text": withOpacity("--tone-pos-text"),
          "neg-bg": withOpacity("--tone-neg-bg"),
          "neg-border": withOpacity("--tone-neg-border"),
          "neg-text": withOpacity("--tone-neg-text"),
          "warn-text": withOpacity("--tone-warn-text"),
        },
        cta: {
          amazon: withOpacity("--btn-amazon"),
          "amazon-hover": withOpacity("--btn-amazon-hover"),
          "amazon-ink": withOpacity("--btn-amazon-ink"),
          rakuten: withOpacity("--btn-rakuten"),
          "rakuten-hover": withOpacity("--btn-rakuten-hover"),
          yahoo: withOpacity("--btn-yahoo"),
          "yahoo-hover": withOpacity("--btn-yahoo-hover"),
        },
      },
      boxShadow: {
        card: "var(--shadow-card)",
        "card-top": "var(--shadow-card-top)",
      },
    },
  },
  plugins: [],
};

export default config;

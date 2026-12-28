import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cost: {
          upfront: "#2563EB",
          ink: "#F59E0B",
          electricity: "#10B981",
        },
      },
    },
  },
  plugins: [],
};

export default config;

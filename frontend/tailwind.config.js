import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        light: {             // you can give any name
          primary: "#9810fa", // violet
          secondary: "#db2777", // pink
          accent: "#37cdbe",   // optional accent color
          neutral: "#3d4451",  // text or neutral elements
          "base-100": "#ffffff", // main background
          "base-200": "#f9fafb", // card background
          info: "#3b82f6",
          success: "#22c55e",
          warning: "#f59e0b",
          error: "#ef4444",
        },
      },
      {
        dark: {
          primary: "#9810fa",
          secondary: "#db2777",
          accent: "#37cdbe",
          neutral: "#f3f4f6",
          "base-100": "#111827",
          "base-200": "#1f2937",
          info: "#60a5fa",
          success: "#34d399",
          warning: "#fbbf24",
          error: "#f87171",
        },
      },
    ],
    darkTheme: "dark", // you can set your custom dark theme
  },
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08111f",
        panel: "#0f172a",
        line: "#1e293b",
        brand: "#14b8a6",
        glow: "#f59e0b",
      },
      boxShadow: {
        soft: "0 30px 80px rgba(8, 17, 31, 0.35)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
};

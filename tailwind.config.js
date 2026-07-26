/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0F1115",
          surface: "#171A21",
          raised: "#1F232C",
          overlay: "#262B36",
        },
        border: {
          DEFAULT: "#2A2F3A",
          subtle: "#20242E",
        },
        ink: {
          DEFAULT: "#E8E9ED",
          muted: "#8D93A3",
          faint: "#5B6072",
        },
        beacon: {
          DEFAULT: "#E8A33D",
          dim: "#8A6326",
          glow: "#F5C877",
        },
        signal: {
          DEFAULT: "#5B8DEF",
        },
        good: "#4ADE80",
        bad: "#F0554B",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      keyframes: {
        pulse_beacon: {
          "0%, 100%": { opacity: 1, boxShadow: "0 0 0 0 rgba(232,163,61,0.45)" },
          "50%": { opacity: 0.85, boxShadow: "0 0 0 6px rgba(232,163,61,0)" },
        },
        rise: {
          "0%": { opacity: 0, transform: "translateY(6px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        blink: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.2 },
        },
      },
      animation: {
        beacon: "pulse_beacon 2.2s ease-in-out infinite",
        rise: "rise 0.25s ease-out",
        blink: "blink 1.1s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

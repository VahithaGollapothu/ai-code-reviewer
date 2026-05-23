/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {

      colors: {
        brand: {
          bg: 'var(--brand-bg)',
          panel: 'var(--brand-panel)',
          panelLight: 'var(--brand-panel-light)',
          panelSoft: "#f7f7f7",
          border: 'var(--brand-border)',
          accentBlue: 'var(--brand-accent-blue)',
          accentPurple: 'var(--brand-accent-purple)',
          accentPink: 'var(--brand-accent-pink)',
          textMuted: 'var(--brand-text-muted)',
          textBright: 'var(--brand-text-bright)',

          primary: "#1f6f5f",
          secondary: "#2fa084",
          accent: "#6fcf97",

          text: "#10231f",
          muted: "#526763",
          lightText: "#7d8b88",
        }
      },

      fontFamily: {
        sans: [
          "Outfit",
          "Inter",
          "system-ui",
          "sans-serif"
        ],

        mono: [
          "Fira Code",
          "JetBrains Mono",
          "monospace"
        ],
      },

      backgroundImage: {
        'gradient-neon': 'linear-gradient(135deg, var(--brand-accent-blue) 0%, var(--brand-accent-purple) 100%)',
        'gradient-dark': 'linear-gradient(180deg, var(--brand-bg) 0%, var(--brand-panel) 100%)',
        'gradient-glass': 'linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)',

        "gradient-main":
          "linear-gradient(135deg, #1f6f5f 0%, #2fa084 100%)",

        "gradient-soft":
          "linear-gradient(135deg, rgba(111,207,151,0.18), rgba(47,160,132,0.08))",

        "gradient-card":
          "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(255,255,255,0.82))",
      },

      boxShadow: {
        'glow-blue': '0 0 15px var(--brand-glow-border-blue)',
        'glow-purple': '0 0 15px var(--brand-glow-border-purple)',
        'glow-pink': '0 0 15px var(--brand-glow-border-pink)',
        'glow-card': '0 8px 32px 0 rgba(0, 0, 0, 0.08)',

        elegant:
          "0 10px 40px rgba(31,111,95,0.08)",

        soft:
          "0 4px 20px rgba(31,111,95,0.06)",

        glow:
          "0 0 25px rgba(47,160,132,0.18)",

        card:
          "0 8px 30px rgba(0,0,0,0.04)",
      },

      borderRadius: {
        xl2: "1.25rem",
      },

      animation: {
        float: "float 6s ease-in-out infinite",
        glow: "glow 3s ease-in-out infinite alternate",
      },

      keyframes: {

        float: {
          "0%,100%": {
            transform: "translateY(0px)"
          },

          "50%": {
            transform: "translateY(-8px)"
          }
        },

        glow: {
          "0%": {
            boxShadow: "0 0 12px rgba(47,160,132,0.12)"
          },

          "100%": {
            boxShadow: "0 0 28px rgba(47,160,132,0.22)"
          }
        }
      }
    },
  },

  plugins: [],
}
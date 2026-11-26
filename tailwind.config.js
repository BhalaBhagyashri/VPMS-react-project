/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],

  theme: {
    extend: {

      /* =====================================
         COLORS
      ====================================== */

      colors: {

        primary: {
          dark: "#162F6A",
          DEFAULT: "#214AAB",
          light: "#5279D7",
          sky: "#A3BBF3",
          pale: "#D2DFFF",
        },

        navy: {
          950: "#081320",
          900: "#0A1626",
          800: "#0F2942",
          700: "#163A5C",
          600: "#214AAB",
        },

        steel: {
          700: "#35485C",
          500: "#4C6178",
          300: "#8496A8",
          200: "#C7D0D9",
          100: "#DDE3E9",
        },

        fog: {
          100: "#F4F6F8",
          50: "#FAFBFC",
        },

        success: {
          DEFAULT: "#198754",
          light: "#EAF8F0",
        },

        danger: {
          DEFAULT: "#DC3545",
          light: "#FCEBEC",
        },

        warning: {
          DEFAULT: "#FFC107",
          light: "#FFF6D8",
        },

        info: {
          DEFAULT: "#0D6EFD",
          light: "#EAF2FF",
        },

        gate: {
          DEFAULT: "#D98A2B",
          light: "#F3D9B5",
        },

        access: {
          DEFAULT: "#146B65",
          light: "#DCEEEC",
        },

        gold: {
          DEFAULT: "#C9A227",
        },

        neutral: {
          dark: "#150202",
          linen: "#545454",
          100: "#F8F9FA",
          200: "#E9ECEF",
          300: "#DEE2E6",
          400: "#CED4DA",
          500: "#ADB5BD",
          600: "#6C757D",
          700: "#495057",
        },
      },

      /* =====================================
         FONTS
      ====================================== */

      fontFamily: {
        display: ["Noto Sans", "IBM Plex Sans", "sans-serif"],
        body: ["Noto Sans", "Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },

      /* =====================================
         FONT SIZE
      ====================================== */

      fontSize: {

        xs: ["12px", "18px"],
        sm: ["14px", "20px"],
        base: ["15px", "24px"],
        lg: ["18px", "28px"],
        xl: ["20px", "30px"],
        "2xl": ["24px", "34px"],
        "3xl": ["30px", "40px"],
        "4xl": ["36px", "46px"],

      },

      /* =====================================
         BORDER RADIUS
      ====================================== */

      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "10px",
        lg: "14px",
        xl: "18px",
        "2xl": "24px",
      },

      /* =====================================
         BOX SHADOWS
      ====================================== */

      boxShadow: {

        card:
          "0 4px 12px rgba(15,23,42,.06)",

        hover:
          "0 14px 35px rgba(15,23,42,.12)",

        button:
          "0 8px 20px rgba(33,74,171,.25)",

        modal:
          "0 25px 60px rgba(0,0,0,.18)",

        soft:
          "0 2px 8px rgba(0,0,0,.05)",

      },

      /* =====================================
         SPACING
      ====================================== */

      spacing: {

        18: "4.5rem",
        22: "5.5rem",
        26: "6.5rem",
        30: "7.5rem",

      },

      /* =====================================
         ANIMATION
      ====================================== */

      keyframes: {

        fadeUp: {

          "0%": {
            opacity: "0",
            transform: "translateY(25px)",
          },

          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },

        },

        fadeIn: {

          "0%": {
            opacity: "0",
          },

          "100%": {
            opacity: "1",
          },

        },

        pulseSoft: {

          "0%,100%": {
            opacity: "1",
          },

          "50%": {
            opacity: ".7",
          },

        },

      },

      animation: {

        fadeUp: "fadeUp .4s ease",
        fadeIn: "fadeIn .3s ease",
        pulseSoft: "pulseSoft 2s infinite",

      },

      /* =====================================
         BACKGROUND
      ====================================== */

      backgroundImage: {

        primary:
          "linear-gradient(135deg,#162F6A,#214AAB)",

        blue:
          "linear-gradient(90deg,#214AAB,#5279D7)",

        card:
          "linear-gradient(180deg,#FFFFFF,#F8FAFD)",

      },

    },
  },

  plugins: [],
};
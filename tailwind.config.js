module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      spacing: {
        15: "3.75rem", // 60px
        18: "4.5rem", // 72px
      },
      fontFamily: {
        geist: ["Geist", "sans-serif"],
        geistMono: ["Geist Mono", "monospace"],
        inter: ["Inter", "sans-serif"],
        vt323: ["VT323", "monospace"],
        code: ["Source Code Pro", "monospace"], // Source Code Pro
        gothic: ['"Century Gothic"', "sans-serif"], // Century Gothic
        bohme: ["Bohme", "sans-serif"], 
        bohmeRounded: ["BohmeRounded", "sans-serif"],
      },
    },
  },
  plugins: [],
};

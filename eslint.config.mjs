import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/ban-ts-comment": "off",
      "@typescript-eslint/no-var-requires": "off",
      "@typescript-eslint/no-inferrable-types": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/no-empty-function": "off",
      "@typescript-eslint/ban-types": "off",
      
      // Next.js Specific Rules
      "@next/next/no-page-custom-font": "off",
      "@next/next/no-img-element": "off", // Often useful to disable for custom setups
      "@next/next/no-html-link-for-pages": "off",

      // React Rules
      "react/no-unescaped-entities": "off",
      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off", // Not needed with Next.js 17+ but good to have off
      "react-hooks/rules-of-hooks": "off", // Disables checks for rules of Hooks
      "react-hooks/exhaustive-deps": "off", // Disables checks for dependency arrays
      
      // Core ESLint Rules
      "no-unused-vars": "off",
      "no-undef": "off",
      "no-console": "off", // Turns off warnings for //console.log etc.
      "no-empty-pattern": "off",
      "no-case-declarations": "off",
    },
  },
];

export default eslintConfig;

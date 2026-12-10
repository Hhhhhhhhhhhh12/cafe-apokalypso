import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default tseslint.config(
  {
    ignores: ["dist", "coverage", "node_modules"]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true }
      ]
    }
  },
  {
    // The standalone sprite review runs in a browser, outside the TypeScript app.
    files: ["asset-inbox/reviews/2026-12-09-sprites/review.js"],
    languageOptions: {
      globals: globals.browser
    }
  },
  {
    // Tests and Node-side config run in a Node environment.
    files: ["tests/**/*.{ts,tsx}", "*.config.{ts,js}"],
    languageOptions: {
      globals: { ...globals.node }
    }
  },
  {
    // Repository tools are Node scripts, not browser code.
    files: ["tools/**/*.mjs"],
    languageOptions: {
      globals: { ...globals.node }
    }
  }
);

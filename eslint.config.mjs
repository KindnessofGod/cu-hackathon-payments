import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".claude/**",
    // Vendored Cognizant agent runtime and plain static agent files.
    "public/agent/**",
    "public/agent-shop/**",
  ]),
  {
    // Reading localStorage and the URL once after mount needs a setState in an effect.
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
]);

export default eslintConfig;

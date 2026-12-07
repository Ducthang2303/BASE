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
    // Project native do Capacitor sinh ra (có native-bridge.js được chép vào), không phải code của mình.
    "android/**",
    "ios/**",
    // Sinh tự động bởi capacitor.config.ts.
    "mobile/www/server-url.js",
  ]),
]);

export default eslintConfig;

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": import.meta.dirname } },
  test: {
    setupFiles: ["./tests/setup.ts"],
    env: { SESSION_SECRET: "test-secret", GEMINI_API_KEY: "" },
  },
});

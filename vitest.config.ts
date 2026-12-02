import { configDefaults, defineConfig } from "vitest/config";

// public/agent-shop/tests use node:test (run with `node --test`), not vitest.
export default defineConfig({ test: { exclude: [...configDefaults.exclude, "public/**"] } });

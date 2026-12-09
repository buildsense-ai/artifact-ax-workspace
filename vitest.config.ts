import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Tests resolve workspace packages from source, so `pnpm test` works on a fresh
// clone without `pnpm build` first (17/18 eval runs tripped on the dist-only exports).
const packages = readdirSync(new URL('./packages', import.meta.url));
const alias = Object.fromEntries(
  packages.map((dir) => [`@artifact-ax/${dir}`, fileURLToPath(new URL(`./packages/${dir}/src/index.ts`, import.meta.url))]),
);

export default defineConfig({
  resolve: { alias },
  test: {
    include: ['packages/*/src/**/*.test.ts', 'apps/*/src/**/*.test.{ts,tsx}', 'apps/*/test/**/*.test.ts'],
    environment: 'node',
  },
});

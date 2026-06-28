import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Resolve `obsidian` to the parseYaml-only stub so the pure layer (parse.ts) runs
// without the app (T7/AD8/U8). The cdp.test.ts integration test talks to a live
// Obsidian over CDP and is not part of this aliased unit run.
export default defineConfig({
  resolve: {
    alias: {
      obsidian: fileURLToPath(new URL('./tests/obsidian-stub.ts', import.meta.url)),
    },
  },
});

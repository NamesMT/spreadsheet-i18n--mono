import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      // Test against the workspace core's source, it may not be built.
      'spreadsheet-i18n': fileURLToPath(new URL('../spreadsheet-i18n/src/index.ts', import.meta.url)),
    },
  },
})

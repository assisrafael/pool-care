import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages serves the app under the repository name.
  base: '/pool-care/',
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  resolve: { dedupe: ['preact'] },
  test: { environment: 'happy-dom', setupFiles: ['./src/test-setup.ts'] },
});

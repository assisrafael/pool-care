import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** The date and short id of the commit being built, or null without the repository history. */
function appVersion(): { date: string; commit: string } | null {
  const root = import.meta.dirname;
  // Without this, git would answer for a repository that merely contains this folder.
  if (!existsSync(join(root, '.git'))) return null;
  try {
    const output = execFileSync('git', ['log', '-1', '--abbrev=7', '--format=%cs %h'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const [date, commit] = output.trim().split(' ');
    return date && commit ? { date, commit } : null;
  } catch {
    return null;
  }
}

/** Writes sw.js after the build: the list of built files, a version for them and src/sw.js. */
function serviceWorker(): Plugin {
  let root = '';
  let outDir = '';
  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = resolve(root, config.build.outDir);
    },
    writeBundle: {
      order: 'post',
      handler() {
        const worker = readFileSync(resolve(root, 'src/sw.js'), 'utf8');
        const paths = readdirSync(outDir, { recursive: true, withFileTypes: true })
          .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
          .map((entry) => relative(outDir, join(entry.parentPath, entry.name)).split(sep).join('/'))
          .filter((path) => path !== 'sw.js')
          .sort();
        // Any change to a file, its name or the worker gives a new version.
        const hash = createHash('sha256').update(worker);
        for (const path of paths) {
          const content = readFileSync(join(outDir, path));
          hash.update(`${path}\0${content.length}\0`).update(content);
        }
        const version = hash.digest('hex').slice(0, 12);
        // The page is saved under the address people open, not as index.html.
        const files = paths.map((path) => (path === 'index.html' ? './' : path));
        writeFileSync(
          join(outDir, 'sw.js'),
          `const VERSION = ${JSON.stringify(version)};\nconst FILES = ${JSON.stringify(files)};\n${worker}`,
        );
      },
    },
  };
}

export default defineConfig({
  // GitHub Pages serves the app under the repository name.
  base: '/pool-care/',
  plugins: [serviceWorker()],
  // Fixed at build time, so the version shows with no connection.
  define: { __APP_VERSION__: JSON.stringify(appVersion()) },
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  resolve: { dedupe: ['preact'] },
  test: { environment: 'happy-dom', setupFiles: ['./src/test-setup.ts'] },
});

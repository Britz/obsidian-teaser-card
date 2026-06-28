// Production/dev bundler (T1/T10) with a live vault deployment.
//
//   node esbuild.config.mjs                          production: minified main.js at repo root
//   node esbuild.config.mjs --dev                    debug build (source map, not minified)
//   node esbuild.config.mjs --watch                  debug build, kept rebuilding on change
//   OBSIDIAN_PLUGIN_DIR=<vault-plugin> … --watch     debug build straight into a vault + hot-reload
//
// `obsidian` and the Electron/CodeMirror externals stay out of the bundle so no
// third-party runtime library is shipped (T2). Type-checking is a separate
// `tsc --noEmit` pass (see package.json `build`).
import esbuild from 'esbuild';
import process from 'node:process';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const watch = process.argv.includes('--watch');
const debug = watch || process.argv.includes('--dev');
const prod = !debug;

// In dev/watch, deploy straight into a vault plugin folder when OBSIDIAN_PLUGIN_DIR
// is set; a production build always emits the repo-root main.js for packaging.
const pluginDir = !prod ? process.env.OBSIDIAN_PLUGIN_DIR : undefined;
const outfile = pluginDir ? path.join(pluginDir, 'main.js') : 'main.js';

// manifest.json and styles.css live outside esbuild's JS dependency graph, so a JS
// rebuild never touches them — without an explicit copy the vault would keep a stale
// styles.css/manifest.json. Sync them whenever they differ from the deployed copy.
const ASSETS = ['manifest.json', 'styles.css'];

/** Copy changed non-JS assets into the vault. Returns whether anything changed. No-op without a vault. */
function syncAssets() {
  if (!pluginDir) return false;
  let changed = false;
  for (const name of ASSETS) {
    const src = path.resolve(name);
    if (!fs.existsSync(src)) continue;
    const dest = path.join(pluginDir, name);
    const from = fs.readFileSync(src);
    const to = fs.existsSync(dest) ? fs.readFileSync(dest) : null;
    if (!to || !from.equals(to)) {
      fs.writeFileSync(dest, from);
      changed = true;
    }
  }
  return changed;
}

// Ask a debug-mode Obsidian to reload so the freshly synced files take effect.
// Fire-and-forget: if no CDP debug port is reachable (Obsidian not running, or not
// launched with --remote-debugging-port), the child exits quietly and the error is
// swallowed — the watcher must never crash on a missing Obsidian.
function forceReload() {
  const child = spawn(
    process.execPath,
    [path.resolve('scripts/obsidian-debug.mjs'), '--eval', 'location.reload()'],
    { stdio: 'ignore' },
  );
  child.on('error', () => {});
}

// After every (re)build, pull the non-JS assets along so they can never lag the bundle.
const syncAssetsPlugin = {
  name: 'teaser-sync-assets',
  setup(build) {
    build.onEnd(() => {
      syncAssets();
    });
  },
};

const context = await esbuild.context({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'cjs',
  target: 'es2018',
  platform: 'browser',
  external: ['obsidian', 'electron', '@codemirror/*', '@lezer/*'],
  outfile,
  sourcemap: debug ? 'inline' : false,
  minify: prod,
  treeShaking: true,
  logLevel: 'info',
  plugins: [syncAssetsPlugin],
});

if (pluginDir) {
  fs.mkdirSync(pluginDir, { recursive: true });
  syncAssets();
  console.log(`[teaser] live deployment → ${pluginDir}`);
}

if (watch) {
  await context.watch();

  // The asset files are outside esbuild's graph: watch them directly so an edit
  // syncs into the vault and reloads Obsidian, keeping the dev vault from drifting
  // from the source. Debounced — editors often write in several bursts.
  let timer = null;
  const onAssetChange = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (syncAssets()) {
        console.log('[teaser] asset changed → synced to vault, reloading Obsidian');
        forceReload();
      }
    }, 100);
  };
  for (const name of ASSETS) {
    if (fs.existsSync(name)) fs.watch(name, onAssetChange);
  }
} else {
  await context.rebuild();
  await context.dispose();
}

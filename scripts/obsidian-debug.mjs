#!/usr/bin/env node
// Drive the Obsidian renderer from the devcontainer over the Chrome DevTools
// Protocol. Used by the dev watcher's hot-reload (`location.reload()`), but handy
// for any one-off renderer evaluation.
//
//   node scripts/obsidian-debug.mjs --eval "<javascript>"
//
// Connects to Obsidian's remote-debugging port (CDP). Defaults match the project's
// devcontainer relay (host.containers.internal:9222, see scripts/obsidian-dev.command);
// override with CDP_HOST / CDP_PORT. chrome-remote-interface is a devDependency — this
// is a dev-only script and never ships in the bundle.
//
// IMPORTANT: if no debug port is reachable (Obsidian not running, or launched without
// --remote-debugging-port), this exits 0 with a quiet note so callers like the watcher
// can fire-and-forget without crashing.
import process from 'node:process';
import CDP from 'chrome-remote-interface';

const HOST = process.env.CDP_HOST || 'host.containers.internal';
const PORT = Number(process.env.CDP_PORT || 9222);

function flag(name) {
  const i = process.argv.indexOf(name);
  return i !== -1 ? process.argv[i + 1] : undefined;
}

const expression = flag('--eval');
if (!expression) {
  console.error('Usage: obsidian-debug.mjs --eval "<javascript>"');
  process.exit(2);
}

let client;
try {
  client = await CDP({ host: HOST, port: PORT });
  const { Runtime } = client;
  const { result, exceptionDetails } = await Runtime.evaluate({
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails) {
    console.error('Renderer threw:', exceptionDetails.text);
    process.exitCode = 1;
  } else if (result && result.value !== undefined) {
    console.log(result.value);
  }
} catch {
  // Expected during normal dev when Obsidian isn't up in debug mode — stay quiet,
  // succeed, so the watcher's forceReload() is a harmless no-op.
  console.error(`(obsidian-debug) no CDP target at ${HOST}:${PORT} — skipping.`);
} finally {
  if (client) await client.close();
}

import { describe, it, expect } from 'vitest';
import CDP from 'chrome-remote-interface';
import { lookup } from 'dns/promises';

const CDP_HOST = process.env.CDP_HOST || 'host.containers.internal';
const CDP_PORT = process.env.CDP_PORT || '9222';
const NOTE_PATH = '01 — Single card.md';

// Resolve the host to an IP. Chromium's CDP HTTP endpoint rejects a `Host` header
// that is neither an IP nor `localhost` (DNS-rebinding guard), and the WebSocket
// URLs it returns mirror the requested host — so connecting via the IP yields both
// an accepted request and a connectable `ws://` URL from inside the container.
async function resolveHost(host: string): Promise<string> {
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host === 'localhost') return host;
  const { address } = await lookup(host, { family: 4 });
  return address;
}

interface Target {
  type: string;
  webSocketDebuggerUrl?: string;
}

async function listTargets(ip: string): Promise<Target[]> {
  const url = `http://${ip}:${CDP_PORT}/json`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`CDP not available at ${url} (status ${res.status})`);
  return res.json() as Promise<Target[]>;
}

// Point a page target's ws URL at the resolved IP (in case the endpoint reports a
// non-routable host like `localhost`).
function wsFor(target: Target, ip: string): string {
  return (target.webSocketDebuggerUrl ?? '').replace(/\/\/[^/]+\//, `//${ip}:${CDP_PORT}/`);
}

// `<a-or-div class="teaser-card">` exists only once the plugin has rendered. The
// renderer exposes `app` globally; the right window is the one whose vault holds the
// test note (several vaults may be open at once).
async function evalIn(ws: string, expression: string, awaitPromise = false): Promise<unknown> {
  const client = await CDP({ target: ws });
  try {
    const { Runtime } = client;
    await Runtime.enable();
    const res = await Runtime.evaluate({ expression, awaitPromise, returnByValue: true });
    return res.result.value;
  } finally {
    await client.close();
  }
}

// The ws URL of the open Obsidian window whose vault contains the test note, or null.
async function findVaultWindow(ip: string, targets: Target[]): Promise<string | null> {
  const probe = `typeof app !== 'undefined' && !!app.vault.getAbstractFileByPath(${JSON.stringify(NOTE_PATH)})`;
  for (const t of targets.filter((t) => t.type === 'page' && t.webSocketDebuggerUrl)) {
    const ws = wsFor(t, ip);
    try {
      if (await evalIn(ws, probe)) return ws;
    } catch {
      // Not an Obsidian app window (no `app`), or a transient target — skip it.
    }
  }
  return null;
}

describe('CDP live test', () => {
  it('opens note and finds teaser card in renderer', async () => {
    const ip = await resolveHost(CDP_HOST);
    const targets = await listTargets(ip);
    const ws = await findVaultWindow(ip, targets);
    if (!ws) throw new Error(`No open Obsidian window holds the test note: ${NOTE_PATH}`);

    // Open the note via the Obsidian app API in the matching renderer.
    const openScript = `(async () => { const file = app.vault.getAbstractFileByPath(${JSON.stringify(NOTE_PATH)}); if (!file) return { err: 'not-found' }; await app.workspace.getLeaf(false).openFile(file); return { ok: true }; })()`;
    const openRes = (await evalIn(ws, openScript, true)) as { err?: string } | null;
    if (openRes?.err === 'not-found') throw new Error('Test note not found in vault: ' + NOTE_PATH);

    // Poll for the rendered teaser element.
    const checkScript = `!!document.querySelector('.teaser-card')`;
    const start = Date.now();
    const timeout = 10000;
    let found = false;
    while (Date.now() - start < timeout) {
      if (await evalIn(ws, checkScript)) {
        found = true;
        break;
      }
      await new Promise((r) => setTimeout(r, 300));
    }
    expect(found).toBe(true);
  }, 30000);
});

import { describe, it, expect } from 'vitest';
import CDP from 'chrome-remote-interface';

const CDP_HOST = process.env.CDP_HOST || 'host.containers.internal';
const CDP_PORT = process.env.CDP_PORT || '9222';
const NOTE_PATH = '01 — Single card.md';

async function getWebSocketUrl() {
  const url = `http://${CDP_HOST}:${CDP_PORT}/json/version`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`CDP not available at ${url} (status ${res.status})`);
  const j = await res.json();
  return j.webSocketDebuggerUrl || j.webSocketUrl;
}

describe('CDP live test', () => {
  it('opens note and finds teaser card in renderer', async () => {
    const ws = await getWebSocketUrl();
    const client = await CDP({ target: ws });
    try {
      const { Runtime } = client;

      // Open the test note via Obsidian app API in the renderer
      const openScript = `(async ()=>{const file = app.vault.getAbstractFileByPath("${NOTE_PATH}"); if(!file) return {err:'not-found'}; await app.workspace.getLeaf(true).openFile(file); return {ok:true};})()`;
      const openRes = await Runtime.evaluate({ expression: openScript, awaitPromise: true, returnByValue: true });
      if (openRes && openRes.result && openRes.result.value && openRes.result.value.err === 'not-found') {
        throw new Error('Test note not found in vault: ' + NOTE_PATH);
      }

      // Poll for the teaser element in the DOM
      const checkScript = `(() => {
        const el = document.querySelector('.teaser-card');
        return !!el;
      })()`;

      const start = Date.now();
      const timeout = 10000;
      let found = false;
      while (Date.now() - start < timeout) {
        const res = await Runtime.evaluate({ expression: checkScript, awaitPromise: true, returnByValue: true });
        if (res && res.result && res.result.value) { found = true; break; }
        await new Promise(r => setTimeout(r, 300));
      }
      expect(found).toBe(true);
    } finally {
      await client.close();
    }
  }, 20000);
});

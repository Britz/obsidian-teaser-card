// Minimal `obsidian` stub for the unit suite (T7/U8): the pure parser only needs
// `parseYaml`, so the tests resolve `obsidian` to this single export (backed by the
// `yaml` dev dependency — not part of the shipped bundle, T2). Proves parse.ts has
// no app/DOM dependency: nothing else from the API is provided here.
import { parse } from 'yaml';

export function parseYaml(text: string): unknown {
  return parse(text);
}

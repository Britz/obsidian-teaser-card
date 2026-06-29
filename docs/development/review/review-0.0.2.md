# Reviews

Date: Jun 28, 2026
Version: 0.0.2
Commit: 85e9c97
Completed

## Manifest

- **Warning**: Manifest contains unknown fields
  - css
  - main
  - manifest.json:10, manifest.json:11

## Releases

- **Recommendation**: Missing GitHub artifact attestations for release assets
  - main.js
  - styles.css
  - Artifact attestations let users cryptographically verify the provenance of the release assets, proving they were built from the source repository. https://docs.github.com/en/actions/security-for-github-actions/using-artifact-attestations/using-artifact-attestations-to-establish-provenance-for-builds

## Network requests

- **Pass**: No suspicious network patterns found.

## Behavior

- **Recommendation**: **Local Storage**: Persists data in `localStorage` or `sessionStorage` instead of the Obsidian plugin data APIs

## Source code

- **Warning**: "js-yaml" should be replaced with an alternative package.
  - https://github.com/es-tooling/module-replacements/blob/main/docs/modules/js-yaml.md
  - package.json:21
- **Warning**: Use Obsidian's 'getLanguage()' instead of 'localStorage.getItem("language")' to detect the user's language.
  - src/i18n.ts:76
- **Warning**: Unsafe assignment of an `error` or `any` typed value
  - @typescript-eslint/no-unsafe-assignment
  - src/main.ts:37, src/parse.ts:45
- **Warning**: Use 'activeDocument' instead of 'document' for popout window compatibility.
  - src/main.ts:49, src/main.ts:50, src/main.ts:54
- **Warning**: Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator.
  - src/render.ts:74, src/resolve.ts:31

## Dependencies

- **Pass**: No vulnerable dependencies found.

## Code obfuscation

- **Pass**: No obfuscation detected.

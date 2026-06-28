# Development Docs

The design docs for **Teaser Card** — one source of truth per altitude. Each artifact sits at
a fixed level of abstraction; ground any research or change on the artifact at the right
altitude, not on prose elsewhere. (The repo-root `CLAUDE.md` is the build & debug guide only.)

## Read in this order (high → low altitude)

| Artifact | Altitude | What it answers |
| --- | --- | --- |
| [methodology.md](methodology.md) | Process | The core principles / R0 (think-first, ground-up, elegance — served by DRY & KISS), the abstraction-level model, and how the levels derive from one another. The foundation everything else aligns to. |
| [requirements.md](requirements.md) | What | The **F/D/T** requirements (functional / design / technical): what it does, how it looks, how it must be built. |
| [architecture.md](architecture.md) | How (concept) | Mid-level decisions (`AD1–AD9`) and building blocks (`AB1–AB6`); the data flow; the **uniform card-render** model (AD3) and the CSS-property contract (AD4). |
| [implementation-plan.md](implementation-plan.md) | How (code) | Low-level: the card syntax, the module map (file → block → exports), data shapes, and per-layer realization. |
| [test-plan.md](test-plan.md) | Verification | The test strategy — unit / integration / acceptance (draft). |
| [issues.md](issues.md) | Backlog + lessons | OPEN registry items (`Decision`/`Feature`/`Bug`) + the unnumbered Meta level (verifications, refactoring, housekeeping, lessons). |

## Conventions

- Cross-references between these files use the bare filename (e.g. `requirements.md`); they all
  live in this folder, so the links resolve as siblings.
- Tags: **Fn / Dn / Tn** (requirements), **ADn / ABn** (architecture), **Ln** (lessons).
- Altitude discipline: code may change at most `implementation-plan.md`; `methodology.md`,
  `requirements.md`, `architecture.md` and `test-plan.md` are inviolable — only the user
  decides to change one (see the repo-root `CLAUDE.md` gate, once present).

## Developing

All build, test, lint and scripts run **inside the devcontainer** (never on the host). The
toolchain is the standard Obsidian-plugin set: esbuild bundle, `tsc -noEmit` type-check, Vitest
units, ESLint. See the repo-root `CLAUDE.md` for the full guide once the plugin is scaffolded.

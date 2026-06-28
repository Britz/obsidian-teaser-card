# CLAUDE.md

> ## ⛔ NON-NEGOTIABLE GATE — APPLIES TO EVERY CODE CHANGE, NO EXCEPTIONS
>
> This is the **single highest-priority rule in this repository.** It OVERRIDES any urge to "just fix it", any time pressure, any apparent obviousness of a patch. It is not advice; it is a hard precondition for touching code.
>
> **Code (a bugfix or *anything* else) may change AT MOST the lowest altitude: `docs/development/implementation-plan.md` and the source it maps.** The four higher artifacts are **INVIOLABLE — they may NEVER be broken, bent, or "temporarily" worked around:**
>
> 1. `docs/development/methodology.md`
> 2. `docs/development/requirements.md` (F/D/T)
> 3. `docs/development/architecture.md` (AD/AB)
> 4. `docs/development/test-plan.md`
>
> **MANDATORY before you write or edit a single line of code — every time:**
>
> - State which of the four artifacts your change touches. The required answer is **none.**
> - If a candidate fix would violate any F/D/T requirement, any AD/AB decision, the test plan, or the methodology, **it is NOT a valid fix. Discard it and find one that honours all four.** A fix that breaks a higher rule is worse than no fix.
> - Verify a behaviour is a real defect and not a deliberate design before "fixing" it.
>
> **ORDER IS TOP-DOWN — never code before plan.** Code that says something different from the plan — or any higher altitude — is **by definition a defect**, not a shortcut. So always work top-down: when a change needs the plan (or a higher artifact) to change too, change that **document FIRST** — with the required ask for anything above `implementation-plan.md` — and only **THEN** write or adjust the code to match it. This binds **every** change, including a small correction made mid-implementation.
>
> **STOP CONDITION — the user decides, never you:** If, and only if, *no* valid fix exists without changing one of the four inviolable artifacts, **do not change it and do not proceed.** Stop, explain why every compliant fix fails, and ask the user to make the call.

## Project

Obsidian plugin: **Teaser Card** (id `teaser-card`; GitHub repo `obsidian-teaser-card`).
Renders an image-filled, clickable **teaser card** (background image, centred title + text,
4/5 portrait tile, dark gradient overlay, hover-lift, scroll parallax) from a fenced `teaser`
code block — in both reading view and live preview. The authoring model follows the **Markdown
Media Card** plugin; the visual target is the Ratatöskr website's `.rt-teaser`. The plugin
follows Obsidian's locale and its central "Use [[Wikilinks]]" setting; it adds no language or
link-format setting of its own.

## Interaction style

Work conversationally — short, back-and-forth replies in the user's language (German). Don't charge ahead or make changes on a whim, and don't dump walls of text or big tables: surface the decision in a sentence or two and wait for direction. (Recurring user preference.)

**Write natural, idiomatic German — never a calque (word-for-word translation) of an English idiom.** IT/programming jargon and anglicisms that are clearly understood in context are fine, but not when the word already exists in German with a different meaning.

**Only do what was asked — nothing beyond it.** No unrequested "improvements", renames, or side cleanups. If the task strictly requires another change (dependency, conflict), **ask first** and describe what and why; implement only after approval.

> ### 🛑 STOP before acting — think first, then act
>
> A hard precondition before **every** action (any Edit/Write, command, or outward step), no exceptions:
>
> 1. **What exactly am I about to do?** State it in one line.
> 2. **Did the user clearly approve THIS specific thing?** A principle-confirmation, a related remark, or an ambiguous "ok" that may belong to another open item is **not** a yes. If I asked for consent, I **wait** for a clear, specific yes.
> 3. **Sure, or guessing?** If I'm inferring intent or only "pretty sure" — **STOP and ask.** Default to asking, not acting.
>
> **Let the user finish; don't run on half-typed input.** Rapid follow-up messages are usually ONE unfinished thought (the user hit Enter early), not separate finished commands — gather the complete intent and reconcile before acting.
> - **If an instruction isn't yet clearly formulated, wait for clarification** — and if nothing more comes, **ask**. Don't fill the gap by guessing.
> - A comment on what I DID (past tense) is an **observation, not a command to instantly undo it** — acknowledge and ask what they want NOW. Never delete-then-recreate on the fly.

## SSoT · DRY · KISS (mandatory)

Every solution follows: one source, one logic, no duplicated code — and as simple as possible. Applies to TypeScript, styles (CSS) and conventions alike (see [methodology.md](docs/development/methodology.md) — the core principles / R0).

- **SSoT.** Every value/fact lives in exactly **one** place and is referenced everywhere else, never copied (sizes/colours via CSS custom properties; the version only in `package.json`).
- **DRY.** Reuse existing helpers/classes; before writing something new, check it does not already exist. The same result reached two different ways violates DRY as much as copied code.
- **KISS.** The simplest solution that truly solves the problem. One uniform path beats several special-case branches (see AD3 — one render path for one card and many).

## Documentation

This file is the **build & debug guide** and the behaviour rules only. The design — requirements, architecture, plan, tests, backlog — lives in `docs/development/`, one source of truth per altitude (see its [`README.md`](docs/development/README.md) for the index and read order). Ground any research or change on the artifact at the right altitude, not on this file's prose.

- **`docs/development/methodology.md`** — the core principles / R0 (think-first, ground-up, elegance — served by DRY & KISS), the abstraction-level model, and how we work.
- **`docs/development/requirements.md`** — the F/D/T requirements (functional / design / technical): what it does, how it looks, how it must be built.
- **`docs/development/architecture.md`** — mid-level decisions (`AD1–AD9`) and building blocks (`AB1–AB6`); data flow; the uniform card-render model (AD3) and the CSS-property contract (AD4).
- **`docs/development/implementation-plan.md`** — low-level: the card syntax, module map (file → block → exports), data shapes, per-layer realization.
- **`docs/development/test-plan.md`** — the test strategy (draft).
- **`docs/development/issues.md`** — the backlog (`Decision`/`Feature`/`Bug`) + the unnumbered Meta level (verifications, refactoring, housekeeping, lessons).

**Altitude discipline is governed by the [⛔ NON-NEGOTIABLE GATE](#-non-negotiable-gate--applies-to-every-code-change-no-exceptions):** code may change at most `implementation-plan.md`; the four higher artifacts are inviolable, and only the user may decide to change one. Re-read that gate before every code change. Each document also states **rules about its own content** (what belongs at its altitude versus below); those self-rules bind too.

## Build & Test

> **No code yet.** The plugin is not scaffolded — the docs in `docs/development/` define it top-down. The commands below are the intended toolchain once `package.json` / `src/` exist (per the implementation plan).

All commands run **inside the devcontainer** (never on the host — T10). Open the repo in VS Code → *Dev Containers: Reopen in Container*.

```bash
npm install        # first time only
npm run build      # tsc -noEmit + esbuild production bundle (main.js)
npm run dev        # esbuild watch mode
npm test           # vitest run (the pure parse.ts units)
npm run lint       # eslint src/  (the SHIPPED gate — kept exactly as-is, T9; do NOT add rules)
```

## Versioning, changelog & commits

After every **larger code change or fix**, bump the version and record it — part of finishing the work, not a release-only step. **Documentation-only changes do not bump the version.**

- **Version — patch bumps only** (`0.0.1 → 0.0.2 → …`); **never** bump minor/major (leaving 0.x is a deliberate, separate decision). `package.json` is the single source of truth; `manifest.json` and `versions.json` are **generated** from it — never hand-edit those.
- **Changelog** — record each change in `CHANGELOG.md` as exactly **one** typed, numbered list item (`- **<Type> <N> — <title>.**`, Type ∈ Decision/Change/Feature/Bug). No ungrouped prose blocks.
- **Commits** — commit **regularly**, and **always** on a version change. The agent **never commits itself**: it **reminds** the user when a commit is due; the user makes all git commits.

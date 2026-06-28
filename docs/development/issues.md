# Issues — Backlog & Lessons

**OPEN** items at the top: numbered registry items (`Decision N` / `Feature N` / `Bug N`),
each assigned its number when opened and **keeping it** when it ships (→ moves to
`CHANGELOG.md`); plus an unnumbered **Meta level** (verifications, refactoring, housekeeping,
and hard-won **Lessons**). The solved registry lives in `CHANGELOG.md`. Keep the per-category
counters in each header in sync with reality.

> The project has no code yet — the registry is opened with the work that the
> [implementation plan](implementation-plan.md) defines. Solved entries graduate to
> `CHANGELOG.md`.

---

## Open decisions — 1 total

- **Decision 1 — Overlay-Text passt nicht ins Tile (Fit/Überlauf).** Titel und Text liegen als
  Overlay über dem Bild (heute Klasse `teaser-card__cap`) und behalten ihre natürliche,
  umgebrochene Höhe; ist der Block höher als das fixe Tile (Breite × D1-Verhältnis), wird er
  mittig zentriert und oben/unten vom `overflow: hidden` der Karte abgeschnitten — bei einer
  schmalen Karte mit langem Titel/Text laufen **beide** symmetrisch über (oberste Titelzeile +
  unterste Textzeilen verdeckt). Heute gibt es **keine** Anpassung — weder Schrumpfen noch
  Kürzen, und keine Policy, wer von Titel/Text weicht. Offen ist der Ansatz: (a) Schrift
  schrumpfen (alles sichtbar, kleiner) vs. (b) Kürzen mit `…`/`-webkit-line-clamp` (volle Größe,
  Inhalt fehlt) — je nachdem mit fester Zeilenzahl (rein CSS, nicht adaptiv) oder gemessen (JS,
  adaptiv an die Kartenhöhe; reines CSS kann „mehrzeiliges Fit an die verfügbare Höhe" nicht).
  Reicht bis **D-Altitude** hoch (neue Design-Regel „Overlay passt ins Tile", das D1-Verhältnis
  bleibt fix) und braucht einen Architektur-Entscheid (gemessener Fit-Pass), daher hier als
  Decision geparkt. *Auslöser:* schmale Beispiel-Karte (`width: 100`) im Vault, deren Titel/Text
  überliefen — die Karte wurde vorerst auf Default-Breite gestellt, das Problem bleibt offen.

## Planned features — 4 total

Deferred from the requirements *Out of scope* — recorded so they are deliberate, not lost:

- **Feature 1 — General settings tab.** Global configuration *beyond* the live-preview
  click-action toggle and the default-card-width setting (default aspect, accent, motion). Held
  back to keep the card self-contained (T3); only added if a real need appears. *Note:* the
  settings tab itself is introduced for the click-action toggle adopted as **F9** and the
  default-width setting — this entry covers only the remaining, still-deferred options.
- **Feature 2 — Insertion command / editor helper.** A command or modal that inserts a `teaser`
  block skeleton.
- **Feature 3 — Broader media.** Video/animated backdrops (toward Markdown Media Card's wider
  media scope) — currently out of scope (still-image teaser only).
- **Feature 4 — Per-card colour themes.** Bespoke per-card palettes beyond the documented
  custom-property overrides.

## Known open bugs — 0 total

*(none yet)*

---

## Meta level (unnumbered)

### Verifications
*(none yet)*

### Refactoring
*(none yet)*

### Housekeeping

- Scaffold the plugin (`manifest.json`, `package.json`, esbuild + tsc, `styles.css`, `src/`)
  per the [implementation plan](implementation-plan.md) module map, inside the devcontainer
  (T10).
- Add an `vault-teaser-card/` for the acceptance tests (test plan A-series).

### Lessons
*(none yet — recorded as they are learned, per [methodology.md](methodology.md))*

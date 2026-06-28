// i18n for the settings UI (T6 — follow Obsidian's locale). A small locale-keyed
// string table; the active language is Obsidian's UI language (stored under the
// `language` key in localStorage), defaulting to English. Settings-UI strings only —
// the rendered card carries no fixed UI text, and parser/error messages stay in the
// pure layer (AD7/AD8), out of scope here.

export interface Strings {
  clickSettingName: string;
  clickSettingDesc: string;
  defaultWidthName: string;
  defaultWidthDesc: string;
  storeLink: string;
  syntaxHeading: string;
  intro1: string;
  intro2: string;
  singleCardLabel: string;
  multipleCardsLabel: string;
  fieldsLabel: string;
  fieldTitle: string;
  fieldText: string;
  fieldImage: string;
  fieldLink: string;
  fieldAlt: string;
  fieldClass: string;
  fieldWidth: string;
}

const en: Strings = {
  clickSettingName: 'Open block for editing on click (live preview)',
  clickSettingDesc:
    'In live preview, clicking a teaser card places the cursor in the block source instead of opening its link. Reading view always opens the link.',
  defaultWidthName: 'Default width of a single card',
  defaultWidthDesc:
    'The default width each card uses (a bare number is pixels, e.g. 240, or any CSS length like 15rem or 100%). A per-card width field overrides it. Leave empty for the built-in default.',
  storeLink: 'View in community plugins',
  syntaxHeading: 'Syntax',
  intro1: 'A teaser card is a fenced code block with the language ',
  intro2: ' whose body is YAML. A single mapping renders one card; a YAML sequence renders a grid of cards.',
  singleCardLabel: 'Single card:',
  multipleCardsLabel: 'Multiple cards — a YAML sequence:',
  fieldsLabel: 'Fields (per card):',
  fieldTitle: 'required — the card heading; also the alt-text fallback.',
  fieldText: 'a short line under the title.',
  fieldImage: 'background image: a [[wikilink]], an attachment path/name, or an external URL.',
  fieldLink: 'click target: an internal [[wikilink]] or an external URL. Without a link the card is non-interactive.',
  fieldAlt: 'image alt text; falls back to the title.',
  fieldClass: 'extra CSS class(es) on the card so a snippet can style specific cards.',
  fieldWidth: 'card width — a bare number is pixels (e.g. 240) or any CSS length; it controls how many cards fit per row.',
};

const de: Strings = {
  clickSettingName: 'Bei Klick den Block zum Bearbeiten öffnen (Live-Vorschau)',
  clickSettingDesc:
    'In der Live-Vorschau setzt ein Klick auf eine Teaser-Karte den Cursor in den Block-Quelltext, statt den Link zu öffnen. In der Leseansicht wird immer der Link geöffnet.',
  defaultWidthName: 'Standardbreite einer einzelnen Karte',
  defaultWidthDesc:
    'Die Standardbreite, die jede Karte verwendet (eine reine Zahl sind Pixel, z. B. 240, oder eine beliebige CSS-Länge wie 15rem oder 100%). Ein width-Feld pro Karte überschreibt sie. Leer lassen für die eingebaute Standardbreite.',
  storeLink: 'In den Community-Plugins ansehen',
  syntaxHeading: 'Syntax',
  intro1: 'Eine Teaser-Karte ist ein Code-Block mit der Sprache ',
  intro2: ', dessen Inhalt YAML ist. Ein einzelnes Mapping ergibt eine Karte; eine YAML-Sequenz ergibt ein Raster aus Karten.',
  singleCardLabel: 'Einzelne Karte:',
  multipleCardsLabel: 'Mehrere Karten — eine YAML-Sequenz:',
  fieldsLabel: 'Felder (pro Karte):',
  fieldTitle: 'Pflichtfeld — die Überschrift der Karte; zugleich der Fallback für den Alt-Text.',
  fieldText: 'eine kurze Zeile unter dem Titel.',
  fieldImage: 'Hintergrundbild: ein [[Wikilink]], ein Anhang-Pfad/-Name oder eine externe URL.',
  fieldLink: 'Klickziel: ein interner [[Wikilink]] oder eine externe URL. Ohne Link ist die Karte nicht anklickbar.',
  fieldAlt: 'Alt-Text des Bildes; fällt auf den Titel zurück.',
  fieldClass: 'zusätzliche CSS-Klasse(n) an der Karte, damit ein Snippet einzelne Karten gezielt stylen kann.',
  fieldWidth: 'Kartenbreite — eine reine Zahl sind Pixel (z. B. 240) oder eine beliebige CSS-Länge; sie steuert, wie viele Karten in eine Zeile passen.',
};

/** Strings for Obsidian's current UI language (German when set to German, else English). */
export function getStrings(): Strings {
  const lang = window.localStorage.getItem('language') ?? '';
  return lang.startsWith('de') ? de : en;
}

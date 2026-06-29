// AB6 — Plugin entry / registration. Registers the `teaser` code-block processor
// and wires the parse → render pipeline. The single registration serves both
// reading view and live preview (AD1/T4). It also loads the plugin settings and
// mounts the setting tab (the F9 click-action toggle + a read-only syntax reference).
import { App, Plugin, PluginSettingTab, Setting, setIcon } from 'obsidian';
import { parseTeaserBlock } from './parse';
import { renderTeasers, cssWidth } from './render';
import { getStrings, type Strings } from './i18n';
import type { TeaserSettings } from './types';

const DEFAULT_SETTINGS: TeaserSettings = { livePreviewClick: 'link', defaultWidth: '' };

// The plugin's entry in the Obsidian community-plugins directory (id `teaser-card`).
const STORE_URL = 'https://obsidian.md/plugins?id=teaser-card';

export default class TeaserCardPlugin extends Plugin {
  settings: TeaserSettings = DEFAULT_SETTINGS;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.applyDefaultWidth();
    this.addSettingTab(new TeaserCardSettingTab(this.app, this));

    this.registerMarkdownCodeBlockProcessor('teaser', (source, el, ctx) => {
      renderTeasers(el, parseTeaserBlock(source), {
        app: this.app,
        sourcePath: ctx.sourcePath,
        mdCtx: ctx,
        // The current settings object is read at click time (F9); onChange mutates
        // it in place, so already-rendered cards see the new value too.
        settings: this.settings,
      });
    });
  }

  async loadSettings(): Promise<void> {
    const data = (await this.loadData()) as Partial<TeaserSettings> | null;
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  // Apply the default card width (D7) globally so every card adapts live: set the
  // `--teaser-card-width` custom property on activeDocument.body (empty → clear it,
  // the stylesheet default applies). A per-card `width` still overrides it on its card.
  applyDefaultWidth(): void {
    const width = this.settings.defaultWidth.trim();
    if (width) activeDocument.body.style.setProperty('--teaser-card-width', cssWidth(width));
    else activeDocument.body.style.removeProperty('--teaser-card-width');
  }

  onunload(): void {
    activeDocument.body.style.removeProperty('--teaser-card-width');
  }
}

// The plugin's setting tab: the F9 click-action toggle plus a read-only reference
// for the `teaser` block syntax (the authoring help, not configuration — T3).
class TeaserCardSettingTab extends PluginSettingTab {
  private plugin: TeaserCardPlugin;

  constructor(app: App, plugin: TeaserCardPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    const s = getStrings();

    new Setting(containerEl)
      .setName(s.clickSettingName)
      .setDesc(s.clickSettingDesc)
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.livePreviewClick === 'edit').onChange(async (value) => {
          this.plugin.settings.livePreviewClick = value ? 'edit' : 'link';
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName(s.defaultWidthName)
      .setDesc(s.defaultWidthDesc)
      .addText((text) =>
        text
          .setPlaceholder('15rem')
          .setValue(this.plugin.settings.defaultWidth)
          .onChange(async (value) => {
            this.plugin.settings.defaultWidth = value;
            await this.plugin.saveSettings();
            this.plugin.applyDefaultWidth();
          }),
      );

    this.renderSyntaxHelp(containerEl, s);
  }

  // A read-only reference for the `teaser` block syntax — authoring help only; it
  // adds no configuration, so cards stay self-contained (T3).
  private renderSyntaxHelp(containerEl: HTMLElement, s: Strings): void {
    // Header row: the book-iconed heading on the left (native Obsidian icon via
    // setIcon), a link to the store entry on the right.
    const header = containerEl.createDiv({ cls: 'teaser-card-help-header' });
    const heading = header.createDiv({ cls: 'teaser-card-help-title' });
    setIcon(heading.createSpan({ cls: 'teaser-card-help-icon' }), 'book');
    heading.createSpan({ text: s.syntaxHeading });
    const store = header.createEl('a', {
      cls: 'teaser-card-help-store',
      href: STORE_URL,
      text: s.storeLink,
    });
    store.setAttribute('target', '_blank');
    store.setAttribute('rel', 'noopener');

    const intro = containerEl.createEl('p');
    intro.appendText(s.intro1);
    intro.createEl('code', { text: 'teaser' });
    intro.appendText(s.intro2);

    containerEl.createEl('p', { text: s.singleCardLabel });
    containerEl.createEl('pre').createEl('code', {
      text: [
        '```teaser',
        'title: About us',
        'text: A short line under the title.',
        'image: cover.png',
        'link: "[[Another note]]"',
        'alt: Optional image description',
        '```',
      ].join('\n'),
    });

    containerEl.createEl('p', { text: s.multipleCardsLabel });
    containerEl.createEl('pre').createEl('code', {
      text: [
        '```teaser',
        '- title: First',
        '  image: one.png',
        '  link: "[[Note one]]"',
        '- title: Second',
        '  image: two.png',
        '  link: "[[Note two]]"',
        '```',
      ].join('\n'),
    });

    containerEl.createEl('p', { text: s.fieldsLabel });
    const list = containerEl.createEl('ul');
    const field = (name: string, desc: string): void => {
      const li = list.createEl('li');
      li.createEl('code', { text: name });
      li.appendText(` — ${desc}`);
    };
    field('title', s.fieldTitle);
    field('text', s.fieldText);
    field('image', s.fieldImage);
    field('link', s.fieldLink);
    field('alt', s.fieldAlt);
    field('class', s.fieldClass);
    field('width', s.fieldWidth);
  }
}

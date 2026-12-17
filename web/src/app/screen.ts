import { Injectable, computed, inject } from '@angular/core';
import { buildFeed } from './feed';
import { list, mediaUrl, openUrl, readHandover } from './handover';
import { I18nService } from './i18n';
import { rotator } from './rotator';
import { applyTheme } from './theme';

@Injectable({ providedIn: 'root' })
export class ScreenData {
  private readonly handover = readHandover();
  private readonly i18n = inject(I18nService);
  private readonly language = languageTag(this.handover.language);
  private readonly relative = new Intl.RelativeTimeFormat(this.language, { numeric: 'auto' });

  readonly config = this.handover.config ?? {};
  readonly name = this.config.Branding?.Name ?? '';
  readonly tagline = this.config.Branding?.Tagline ?? '';
  readonly logo = mediaUrl(this.config.Branding?.Logo);
  readonly players = this.handover.server?.players ?? 0;
  readonly maxPlayers = this.handover.server?.maxPlayers ?? 0;
  readonly links = list(this.config.Links);
  readonly rules = list(this.config.Rules).filter((rule) => !!rule?.title);
  readonly keybinds = list(this.config.Keybinds).map((bind) => ({
    ...bind,
    keys: list(bind.keys),
  }));
  readonly hasMusic =
    this.config.Music?.Enabled !== false &&
    list(this.config.Music?.Tracks).some((track) => !!track.url);

  readonly posts = buildFeed(this.handover.discord, this.config);
  readonly news = rotator(
    () => this.posts.length,
    () => this.config.News?.Interval ?? 12,
  );
  readonly post = computed(() => this.posts[this.news.index()]);

  constructor() {
    this.i18n.load(this.handover.locale);
    applyTheme(this.config.Theme?.Primary);
  }

  open(url: string): void {
    openUrl(url);
  }

  /** "2 hours ago" / "yesterday" for the last week, then "8 Dec". Anything that isn't a date is shown as written. */
  when(value: string | undefined): string {
    if (!value) return '';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    const minutes = Math.round((Date.now() - date.getTime()) / 60_000);
    // config dates have no time of day
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);

    if (!dateOnly && minutes >= 0 && minutes < 60 * 24 * 7) {
      if (minutes < 60) return this.relative.format(-minutes, 'minute');
      if (minutes < 60 * 24) return this.relative.format(-Math.round(minutes / 60), 'hour');
      return this.relative.format(-Math.round(minutes / 1440), 'day');
    }

    return date.toLocaleDateString(this.language, { day: 'numeric', month: 'short' });
  }
}

function languageTag(value: string | undefined): string | undefined {
  if (!value) return undefined;

  try {
    return Intl.getCanonicalLocales(value.trim().replace(/_/g, '-'))[0];
  } catch {
    return undefined;
  }
}

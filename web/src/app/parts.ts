import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmItemImports } from '@spartan-ng/helm/item';
import { HlmKbd } from '@spartan-ng/helm/kbd';
import { HlmSeparator } from '@spartan-ng/helm/separator';
import { LinkIcon } from './handover';
import { I18nService, TranslatePipe } from './i18n';
import { ICONS, LINK_ICONS } from './icons';
import { LoadingStore, STAGES } from './loading.store';
import { Music } from './music';
import { Rules } from './rules';
import { ScreenData } from './screen';

@Component({
  selector: 'app-section-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex items-baseline justify-between px-4 text-xs font-medium text-muted-foreground',
  },
  template: `<ng-content /><span class="tabular-nums"><ng-content select="[value]" /></span>`,
})
export class SectionLabel {}

@Component({
  selector: 'app-brand-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCardImports, HlmBadge],
  host: { class: 'contents' },
  template: `
    <header hlmCardHeader>
      <h2
        hlmCardTitle
        class="flex min-w-0 items-center gap-2.5 text-lg font-semibold tracking-tight"
      >
        @if (data.logo) {
          <img class="h-8 w-auto max-w-24 shrink-0 object-contain" [src]="data.logo" alt="" />
        }
        <span class="truncate">{{ data.name }}</span>
      </h2>
      @if (data.tagline) {
        <p hlmCardDescription class="line-clamp-2 text-pretty">{{ data.tagline }}</p>
      }
      @if (data.maxPlayers) {
        <span hlmCardAction hlmBadge variant="secondary" class="gap-1.5 tabular-nums">
          <span class="size-1.5 rounded-full bg-success"></span>{{ data.players }} /
          {{ data.maxPlayers }}
        </span>
      }
    </header>
  `,
})
export class BrandHeader {
  protected readonly data = inject(ScreenData);
}

@Component({
  selector: 'app-feed-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, HlmItemImports, TranslatePipe],
  providers: [provideIcons(ICONS)],
  host: { class: 'block' },
  template: `
    <ol hlmItemGroup class="gap-0.5 px-2" [attr.aria-label]="'ui.announcements' | t">
      @for (post of data.posts; track post.id; let i = $index) {
        @let active = i === data.news.index();
        <li>
          <button
            hlmItem
            size="sm"
            type="button"
            class="hl w-full text-left"
            [attr.data-active]="active"
            [attr.aria-current]="active"
            (click)="data.news.go(i)"
          >
            <div hlmItemMedia>
              <span
                class="grid size-9 place-items-center rounded-full text-base transition-colors duration-150"
                [class]="
                  active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                "
              >
                <ng-icon [name]="channelIcon(post.tag)" />
              </span>
            </div>
            <div hlmItemContent class="min-w-0">
              <span hlmItemTitle class="truncate">{{ post.title }}</span>
              <span hlmItemDescription class="line-clamp-1 text-xs">
                {{ post.tag }}
                @if (post.tag && post.date) {
                  ·
                }
                {{ data.when(post.date) }}
              </span>
            </div>
          </button>
        </li>
      }
    </ol>
  `,
})
export class FeedList {
  protected readonly data = inject(ScreenData);

  protected channelIcon(tag: string): string {
    if (/announce|news|info/i.test(tag)) return 'lucideMegaphone';
    if (/change|patch|update|log|release/i.test(tag)) return 'lucideScrollText';
    if (/event|race|meet/i.test(tag)) return 'lucideCalendarDays';
    return 'lucideHash';
  }
}

@Component({
  selector: 'app-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  host: {
    class: 'flex flex-col gap-3 rounded-lg bg-muted p-3.5',
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    '[attr.aria-valuenow]': 'percent()',
    '[attr.aria-valuetext]': 'label()',
  },
  styles: `
    .waiting-dots::after {
      content: '';
      display: inline-block;
      width: 1.2em;
      text-align: left;
      animation: dots 1.4s steps(4, end) infinite;
    }
    @keyframes dots {
      0% {
        content: '';
      }
      25% {
        content: '.';
      }
      50% {
        content: '..';
      }
      75% {
        content: '...';
      }
    }
  `,
  template: `
    <div class="flex items-baseline justify-between gap-3">
      @for (text of [label()]; track text) {
        <span class="truncate font-medium animate-in fade-in-0 duration-200 ease-out">
          {{ text }}
          @if (store.waiting()) {
            <span class="waiting-dots" aria-hidden="true"></span>
          }
        </span>
      }
      <span class="shrink-0 font-medium tabular-nums">{{ percent() }}%</span>
    </div>

    <div class="relative mx-1.5 h-3.5">
      <div
        class="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-foreground/10"
      ></div>
      <div
        class="absolute inset-x-0 top-1/2 h-0.5 origin-left -translate-y-1/2 rounded-full bg-primary transition-transform duration-700 ease-out"
        [style.transform]="'scaleX(' + trackFill() + ')'"
      ></div>

      @for (stage of stages; track stage.id; let i = $index) {
        @let state = stateOf(i);
        <span
          class="absolute top-1/2 -translate-1/2 rounded-full transition-[width,height,background-color,box-shadow] duration-300 ease-out"
          [style.left.%]="(i / (stages.length - 1)) * 100"
          [class]="
            state === 'active'
              ? 'size-3.5 bg-primary ring-4 ring-primary/20'
              : state === 'done'
                ? 'size-2.5 bg-primary'
                : 'size-2.5 bg-muted ring-1 ring-foreground/25 ring-inset'
          "
        ></span>
      }
    </div>

    <div class="flex items-baseline gap-2 text-xs">
      <span class="shrink-0 text-muted-foreground tabular-nums">
        {{
          'ui.stage_count' | t: (store.ready() ? stages.length : store.stage() + 1) : stages.length
        }}
      </span>
      @if (store.logLine() && !store.ready()) {
        <span class="min-w-0 truncate font-mono text-[0.7rem] text-subtle">{{
          store.logLine()
        }}</span>
      }
    </div>
  `,
})
export class Stepper {
  protected readonly store = inject(LoadingStore);
  private readonly i18n = inject(I18nService);
  protected readonly stages = STAGES;
  protected readonly percent = computed(() => Math.round(this.store.percent()));
  protected readonly label = computed(() => {
    if (this.store.waiting()) return this.i18n.t('ui.stage_waiting');
    return this.i18n.t(
      this.store.ready() ? 'ui.stage_ready' : this.stages[this.store.stage()].label,
    );
  });

  /** Up to the current node, plus how far its phase has got towards the next one. */
  protected readonly trackFill = computed(() => {
    if (this.store.ready()) return 1;

    return Math.min(
      1,
      (this.store.stage() + this.store.stageFraction()) / (this.stages.length - 1),
    );
  });

  protected stateOf(i: number): 'done' | 'active' | 'waiting' {
    if (this.store.ready() || i < this.store.stage()) return 'done';
    return i === this.store.stage() ? 'active' : 'waiting';
  }
}

const TICKER_PX_PER_SECOND = 28;

@Component({
  selector: 'app-key-hints',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCardImports, HlmKbd],
  host: { class: 'contents' },
  template: `
    @if (data.keybinds.length) {
      <footer
        hlmCardFooter
        class="ticker text-xs text-subtle"
        [class.scrolling]="scrolling()"
        #viewport
      >
        <div class="track" [style.--ticker-duration.s]="duration()">
          @for (copy of scrolling() ? [0, 1] : [0]; track copy) {
            <div class="copy" [attr.aria-hidden]="copy === 1 ? 'true' : null" #copy>
              @for (bind of data.keybinds; track $index) {
                @if (bind.category) {
                  <span class="category">{{ bind.category }}</span>
                }
                <span class="bind">
                  @for (key of bind.keys; track key) {
                    <kbd hlmKbd>{{ key }}</kbd>
                  }
                  {{ bind.label }}
                </span>
              }
            </div>
          }
        </div>
      </footer>
    }
  `,
  styles: `
    .ticker {
      overflow: hidden;
    }
    .ticker.scrolling {
      mask-image: linear-gradient(
        to right,
        transparent,
        #000 1.5rem,
        #000 calc(100% - 1.5rem),
        transparent
      );
    }
    .track {
      display: flex;
      width: max-content;
    }
    .scrolling .track {
      animation: ticker var(--ticker-duration) linear 2s infinite;
    }
    .scrolling:hover .track {
      animation-play-state: paused;
    }
    .copy {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .scrolling .copy {
      padding-right: 1rem;
    }
    .bind {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      gap: 0.375rem;
      white-space: nowrap;
    }
    .category {
      flex-shrink: 0;
      font-size: 0.625rem;
      font-weight: 500;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      opacity: 0.7;
    }
    .category:not(:first-child) {
      padding-left: 1rem;
      border-left: 1px solid var(--border);
    }
    @keyframes ticker {
      to {
        transform: translateX(-50%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .scrolling .track {
        animation: none;
      }
    }
  `,
})
export class KeyHints {
  protected readonly data = inject(ScreenData);

  private readonly viewport = viewChild<ElementRef<HTMLElement>>('viewport');
  private readonly copy = viewChild<ElementRef<HTMLElement>>('copy');

  /** Only scrolls when the binds don't fit in the footer. */
  protected readonly scrolling = signal(false);
  protected readonly duration = signal(30);

  constructor() {
    afterNextRender(() => {
      const viewport = this.viewport()?.nativeElement;
      const copy = this.copy()?.nativeElement;
      if (!viewport || !copy) return;

      const width = copy.scrollWidth;
      this.scrolling.set(width > viewport.clientWidth);
      this.duration.set(Math.max(10, (width + 16) / TICKER_PX_PER_SECOND));
    });
  }
}

@Component({
  selector: 'app-dock',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, HlmButton, HlmSeparator, Music, Rules],
  providers: [provideIcons(ICONS)],
  host: {
    class:
      'flex flex-wrap items-center justify-end gap-1.5 rounded-xl bg-card p-1.5 text-card-foreground shadow-xs ring-1 ring-foreground/10',
  },
  template: `
    @for (link of data.links; track $index) {
      @if (link.icon === 'rules' && data.rules.length) {
        <app-rules [label]="link.label" [url]="link.url" />
      } @else {
        <button hlmBtn variant="ghost" type="button" class="gap-1.5" (click)="data.open(link.url)">
          <ng-icon [name]="icon(link.icon)" />{{ link.label }}
        </button>
      }
    }
    @if (data.hasMusic) {
      @if (data.links.length) {
        <hlm-separator orientation="vertical" class="mx-1 h-4 data-vertical:self-center" />
      }
      <app-music [config]="data.config.Music" />
    }
  `,
})
export class Dock {
  protected readonly data = inject(ScreenData);

  protected icon(name: LinkIcon | undefined): string {
    return LINK_ICONS[name ?? 'website'] ?? 'lucideGlobe';
  }
}

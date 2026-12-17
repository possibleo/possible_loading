import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmScrollArea } from '@spartan-ng/helm/scroll-area';
import { NgScrollbar } from 'ngx-scrollbar';
import { list, LoadingConfig, mediaUrl } from './handover';
import { TranslatePipe } from './i18n';
import { ICONS } from './icons';
import { popoverState } from './popover';

const DEFAULT_VOLUME = 0.35;

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

@Component({
  selector: 'app-music',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, NgTemplateOutlet, HlmButton, HlmScrollArea, NgScrollbar, TranslatePipe],
  providers: [provideIcons(ICONS)],
  host: { class: 'relative flex items-center gap-2' },
  template: `
    <ng-template #nowPlaying>
      <span class="flex min-w-0 flex-1 flex-col leading-tight">
        <span class="truncate text-sm font-medium">{{ track()?.title || ('ui.play' | t) }}</span>
        @if (track()?.artist) {
          <span class="truncate text-xs text-muted-foreground">{{ track()?.artist }}</span>
        }
      </span>
    </ng-template>

    <!-- src is set in code: a [src] binding would reset it after next() and cancel the play -->
    <audio
      #audio
      (ended)="next()"
      (error)="skip()"
      (playing)="failures.set(0)"
      (play)="playing.set(true)"
      (pause)="playing.set(false)"
    ></audio>

    <button
      hlmBtn
      variant="outline"
      size="icon"
      [attr.aria-label]="(playing() ? 'ui.pause' : 'ui.play') | t"
      (click)="toggle()"
    >
      <ng-icon [name]="playing() ? 'lucidePause' : 'lucidePlay'" />
    </button>

    @if (tracks().length > 1) {
      <div class="relative">
        <button
          type="button"
          class="hl press flex w-40 min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
          [attr.data-active]="open()"
          [attr.aria-label]="'ui.choose_track' | t"
          aria-haspopup="listbox"
          [attr.aria-expanded]="open()"
          (click)="open.set(!open())"
        >
          <ng-container *ngTemplateOutlet="nowPlaying" />
          <ng-icon
            name="lucideChevronUp"
            class="shrink-0 text-muted-foreground transition-transform duration-200 ease-out"
            [class.rotate-180]="open()"
          />
        </button>

        @if (open()) {
          <div
            class="popover-panel absolute bottom-full left-0 mb-3 w-72 rounded-xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
            role="listbox"
            [attr.aria-label]="'ui.tracks' | t"
            style="--popover-origin: 5rem 100%"
            animate.enter="popover-enter"
            animate.leave="popover-leave"
          >
            <div
              class="flex items-center justify-between px-2 pt-1 pb-2 text-xs text-muted-foreground"
            >
              <span>{{ 'ui.tracks' | t }}</span>
              <span>{{ tracks().length }}</span>
            </div>
            <ng-scrollbar hlm class="max-h-64">
              <div class="flex flex-col gap-0.5 pr-2.5">
                @for (item of tracks(); track $index; let i = $index) {
                  <button
                    type="button"
                    role="option"
                    class="hl press flex items-center gap-3 rounded-md px-2 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    [attr.data-active]="i === index()"
                    [attr.aria-selected]="i === index()"
                    (click)="choose(i)"
                  >
                    <span
                      class="flex w-4 shrink-0 justify-center text-xs tabular-nums text-muted-foreground"
                    >
                      @if (i === index() && playing()) {
                        <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
                      } @else {
                        {{ i + 1 }}
                      }
                    </span>
                    <span class="flex min-w-0 flex-col leading-tight">
                      <span class="truncate text-sm" [class.font-medium]="i === index()">{{
                        item.title || item.url
                      }}</span>
                      @if (item.artist) {
                        <span class="truncate text-xs text-muted-foreground">{{
                          item.artist
                        }}</span>
                      }
                    </span>
                  </button>
                }
              </div>
            </ng-scrollbar>
          </div>
        }
      </div>
    } @else {
      <div class="flex w-36 min-w-0">
        <ng-container *ngTemplateOutlet="nowPlaying" />
      </div>
    }

    <button
      hlmBtn
      variant="ghost"
      size="icon-sm"
      [attr.aria-label]="(volume() === 0 ? 'ui.unmute' : 'ui.mute') | t"
      (click)="toggleMute()"
    >
      <ng-icon [name]="volume() === 0 ? 'lucideVolumeX' : 'lucideVolume2'" />
    </button>
    <input
      type="range"
      min="0"
      max="1"
      step="0.01"
      class="volume mr-2 w-20"
      [attr.aria-label]="'ui.volume' | t"
      [value]="volume()"
      [style.--fill.%]="volume() * 100"
      (input)="onVolumeInput($event)"
    />
  `,
  styles: `
    .press {
      transition:
        background-color 150ms ease,
        transform 150ms var(--ease-out);
    }
    .press:active {
      transform: scale(0.98);
    }
    .eq {
      display: inline-flex;
      align-items: flex-end;
      gap: 2px;
      height: 0.75rem;
    }
    .eq i {
      width: 2px;
      height: 100%;
      border-radius: 1px;
      background: var(--primary);
      transform-origin: bottom;
      animation: eq 900ms ease-in-out infinite;
    }
    .eq i:nth-child(2) {
      animation-delay: -300ms;
    }
    .eq i:nth-child(3) {
      animation-delay: -600ms;
    }
    @keyframes eq {
      0%,
      100% {
        transform: scaleY(0.3);
      }
      50% {
        transform: scaleY(1);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .eq i {
        animation: none;
        transform: scaleY(0.7);
      }
    }
    .volume {
      appearance: none;
      height: 0.25rem;
      border-radius: 999px;
      background: linear-gradient(
        to right,
        var(--foreground) var(--fill),
        oklch(1 0 0 / 0.24) var(--fill)
      );
      cursor: pointer;
    }
    .volume::-webkit-slider-thumb {
      appearance: none;
      width: 0.75rem;
      height: 0.75rem;
      border-radius: 999px;
      background: var(--foreground);
    }
  `,
})
export class Music {
  readonly config = input<LoadingConfig['Music']>();

  private readonly audio = viewChild.required<ElementRef<HTMLAudioElement>>('audio');
  /** Tracks that failed in a row; playback stops once every track has. */
  protected readonly failures = signal(0);
  private lastVolume = DEFAULT_VOLUME;

  protected readonly tracks = computed(() => {
    const tracks = list(this.config()?.Tracks).filter((track) => !!track.url);

    return this.config()?.Shuffle ? shuffled(tracks) : tracks;
  });
  protected readonly index = signal(0);
  protected readonly track = computed(() => this.tracks()[this.index()]);
  protected readonly src = computed(() => mediaUrl(this.track()?.url));
  protected readonly playing = signal(false);
  protected readonly volume = signal(DEFAULT_VOLUME);
  protected readonly open = popoverState();

  constructor() {
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat) return;
      event.preventDefault();
      this.toggle();
    };

    afterNextRender(() => {
      this.setVolume(this.config()?.Volume ?? DEFAULT_VOLUME);
      this.load();
    });

    window.addEventListener('keydown', onKey);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('keydown', onKey));
  }

  protected toggle(): void {
    const audio = this.audio().nativeElement;

    if (audio.paused) audio.play().catch(() => undefined);
    else audio.pause();
  }

  protected next(): void {
    const total = this.tracks().length;
    if (total === 0) return;

    this.index.update((i) => (i + 1) % total);
    this.load();
  }

  protected choose(i: number): void {
    this.open.set(false);
    if (i === this.index()) {
      const audio = this.audio().nativeElement;
      if (audio.paused) audio.play().catch(() => undefined);
      return;
    }

    this.failures.set(0);
    this.index.set(i);
    this.load();
  }

  protected skip(): void {
    if (!this.src()) return;

    this.failures.update((n) => n + 1);
    this.playing.set(false);
    if (this.failures() < this.tracks().length) this.next();
  }

  protected onVolumeInput(event: Event): void {
    this.setVolume((event.target as HTMLInputElement).valueAsNumber);
  }

  protected toggleMute(): void {
    this.setVolume(this.volume() === 0 ? this.lastVolume : 0);
  }

  private setVolume(value: number): void {
    const volume = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));

    this.volume.set(volume);
    this.audio().nativeElement.volume = volume;
    if (volume > 0) this.lastVolume = volume;
  }

  private load(): void {
    const audio = this.audio().nativeElement;
    if (!this.src()) return;

    audio.src = this.src();
    audio.play().catch(() => this.playing.set(false));
  }
}

import {
  ChangeDetectionStrategy,
  afterNextRender,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { list, LoadingConfig, mediaUrl } from './handover';

@Component({
  selector: 'app-background',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'absolute inset-0 overflow-hidden bg-black' },
  template: `
    @if (video()) {
      <!-- [muted] as a property: the attribute alone doesn't mute a video created by script -->
      <video
        class="size-full object-cover"
        [src]="video()"
        [muted]="true"
        autoplay
        muted
        loop
        playsinline
      ></video>
    } @else {
      @if (!images().length) {
        <div class="backdrop absolute inset-0"></div>
      }
      @for (image of images(); track image; let i = $index) {
        <img
          class="kenburns absolute inset-0 size-full object-cover transition-opacity duration-[1600ms] ease-in-out"
          [src]="image"
          alt=""
          [class.opacity-100]="i === current()"
          [class.opacity-0]="i !== current()"
          [class.moving]="i === current() || i === previous()"
          [style.--kenburns-duration.s]="interval() + 2"
          (error)="drop(image)"
        />
      }
    }
    <div class="absolute inset-0 bg-black" [style.opacity]="dim()"></div>
    <div
      class="absolute inset-0 bg-[linear-gradient(0deg,rgb(0_0_0/0.55)_0%,transparent_36%)]"
    ></div>
  `,
  styles: `
    .backdrop {
      background:
        radial-gradient(
          ellipse 80% 70% at 75% 35%,
          color-mix(in srgb, var(--primary) 28%, transparent),
          transparent 70%
        ),
        radial-gradient(
          ellipse 60% 60% at 20% 90%,
          color-mix(in srgb, var(--primary) 14%, transparent),
          transparent 70%
        ),
        #05070b;
    }
    .kenburns {
      transform: scale(1);
      transform-origin: 60% 50%;
    }
    .kenburns.moving {
      animation: push var(--kenburns-duration) linear forwards;
    }
    @keyframes push {
      to {
        transform: scale(1.08);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .kenburns.moving {
        animation: none;
      }
    }
  `,
})
export class Background {
  readonly config = input<LoadingConfig['Background']>();

  protected readonly video = computed(() =>
    this.config()?.Type === 'video' ? mediaUrl(this.config()?.Video) : '',
  );
  private readonly failed = signal<ReadonlySet<string>>(new Set());
  protected readonly images = computed(() =>
    list(this.config()?.Images)
      .map(mediaUrl)
      .filter((image) => !!image && !this.failed().has(image)),
  );
  protected readonly interval = computed(() => Math.max(3, this.config()?.Interval ?? 9));
  protected readonly dim = computed(() => Math.min(1, Math.max(0, this.config()?.Dim ?? 0)));

  // ?bg=N picks the first picture (browser preview)
  protected readonly current = signal(Number(new URLSearchParams(location.search).get('bg')) || 0);
  protected readonly previous = signal(-1);

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => this.schedule());
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected drop(image: string): void {
    this.failed.update((failed) => new Set(failed).add(image));
    this.previous.set(-1);
    if (this.current() >= this.images().length) this.current.set(0);
  }

  private schedule(): void {
    this.timer = setTimeout(() => {
      const count = this.images().length;

      if (count > 1) {
        this.previous.set(this.current());
        this.current.update((i) => (i + 1) % count);
      }

      this.schedule();
    }, this.interval() * 1000);
  }
}

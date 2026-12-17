import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { Background } from './background';
import { TranslatePipe } from './i18n';
import { LoadingStore } from './loading.store';
import { BrandHeader, Dock, FeedList, KeyHints, SectionLabel, Stepper } from './parts';
import { ScreenData } from './screen';

/** Layout is drawn for 1080p; taller screens scale it up so it keeps its size on the screen (1440p 1.33x, 4K 2x). */
const DESIGN_HEIGHT = 1080;

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HlmCardImports,
    Background,
    BrandHeader,
    Dock,
    FeedList,
    KeyHints,
    SectionLabel,
    Stepper,
    TranslatePipe,
  ],
  host: {
    class: 'fixed inset-0 block overflow-clip transition-opacity duration-400 ease-out',
    '[class.opacity-0]': 'store.fadingOut()',
  },
  template: `
    <app-background [config]="data.config.Background" />

    <div
      class="pointer-events-none absolute inset-y-0 right-0 w-[max(46%,760px)] bg-[linear-gradient(270deg,rgb(0_0_0/0.74)_0%,rgb(0_0_0/0.62)_25%,rgb(0_0_0/0.4)_50%,rgb(0_0_0/0.18)_72%,rgb(0_0_0/0.05)_88%,transparent_100%)]"
    ></div>

    <div
      class="absolute top-0 left-0 origin-top-left"
      [style.width.px]="frame().width"
      [style.height.px]="frame().height"
      [style.transform]="'scale(' + frame().scale + ')'"
    >
      <section class="absolute top-12 bottom-12 left-12 flex w-[380px] flex-col">
        <div
          hlmCard
          size="sm"
          class="min-h-0 animate-in fade-in-0 slide-in-from-left-2 duration-300 ease-out"
        >
          <app-brand-header />

          @if (data.posts.length) {
            <app-section-label>{{ 'ui.announcements' | t }}</app-section-label>
            <app-feed-list class="-mt-2 min-h-0 shrink overflow-y-auto [scrollbar-width:none]" />
          }

          <div hlmCardContent class="shrink-0">
            <app-stepper />
          </div>

          <app-key-hints />
        </div>
      </section>

      <div
        class="absolute right-12 bottom-12 flex max-w-[calc(100%-500px)] flex-col items-end gap-6"
      >
        @if (data.post(); as item) {
          @for (post of [item]; track post.id) {
            <article
              class="flex w-[460px] max-w-full flex-col items-start gap-3 self-start animate-in fade-in-0 slide-in-from-bottom-1 duration-300 ease-out"
            >
              <span class="flex items-center gap-1.5 text-sm text-scene/70">
                @if (post.avatar) {
                  <img class="size-4 rounded-full" [src]="post.avatar" alt="" />
                }
                <span class="font-medium text-scene/90">{{ post.tag }}</span>
                @if (post.date) {
                  <span>· {{ data.when(post.date) }}</span>
                }
                @if (post.author) {
                  <span>· {{ post.author }}</span>
                }
              </span>
              <h1
                class="leading-[1.05] font-semibold tracking-tight text-balance text-scene"
                [class]="post.title.length > 32 ? 'text-4xl' : 'text-5xl'"
              >
                {{ post.title }}
              </h1>
              @if (post.body) {
                <p
                  class="line-clamp-6 text-lg leading-snug text-pretty whitespace-pre-line text-scene/85"
                >
                  {{ post.body }}
                </p>
              }
            </article>
          }
        }
        <app-dock />
      </div>
    </div>
  `,
})
export class App {
  protected readonly store = inject(LoadingStore);
  protected readonly data = inject(ScreenData);

  protected readonly frame = signal(this.measure());

  constructor() {
    const onResize = () => this.frame.set(this.measure());

    window.addEventListener('resize', onResize);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('resize', onResize));
  }

  private measure() {
    const scale = Math.max(1, window.innerHeight / DESIGN_HEIGHT);

    return { scale, width: window.innerWidth / scale, height: window.innerHeight / scale };
  }
}

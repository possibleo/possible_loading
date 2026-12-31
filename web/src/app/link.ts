import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { copyToClipboard } from './clipboard';
import { LinkIcon } from './handover';
import { TranslatePipe } from './i18n';
import { ICONS, LINK_ICONS } from './icons';
import { popoverState } from './popover';
import { ScreenData } from './screen';

const COPIED_MS = 2000;

/** FiveM covers the screen with its own confirm box on openUrl, so a link offers a copy first. */
@Component({
  selector: 'app-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, HlmButton, TranslatePipe],
  providers: [provideIcons(ICONS)],
  host: { class: 'relative' },
  template: `
    <button
      hlmBtn
      variant="ghost"
      type="button"
      [attr.data-active]="open()"
      class="gap-1.5 data-[active=true]:bg-accent"
      aria-haspopup="dialog"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      <ng-icon [name]="iconName()" />{{ label() }}
    </button>

    @if (open()) {
      <section
        class="popover-panel absolute right-0 bottom-full mb-3 flex w-[320px] flex-col rounded-xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
        role="dialog"
        [attr.aria-label]="label()"
        style="--popover-origin: calc(100% - 3rem) 100%"
        animate.enter="popover-enter"
        animate.leave="popover-leave"
      >
        <header class="flex items-center justify-between py-1 pr-1 pl-3">
          <span class="truncate text-sm font-medium">{{ label() }}</span>
          <button
            hlmBtn
            variant="ghost"
            size="icon-sm"
            type="button"
            [attr.aria-label]="'ui.close' | t"
            (click)="open.set(false)"
          >
            <ng-icon name="lucideX" />
          </button>
        </header>

        <p class="truncate px-3 pb-3 text-xs text-muted-foreground select-text">{{ address() }}</p>

        <footer class="flex gap-1.5 border-t border-border/60 px-1.5 pt-2.5 pb-1.5">
          <button
            hlmBtn
            variant="secondary"
            size="sm"
            type="button"
            class="min-w-0 flex-1"
            (click)="copy()"
          >
            <ng-icon [name]="copied() ? 'lucideCheck' : 'lucideCopy'" />
            <span aria-live="polite">{{ (copied() ? 'ui.copied' : 'ui.copy_link') | t }}</span>
          </button>
          <button hlmBtn variant="ghost" size="sm" type="button" (click)="launch()">
            {{ 'ui.open_browser' | t }}<ng-icon name="lucideExternalLink" />
          </button>
        </footer>
      </section>
    }
  `,
})
export class Link {
  readonly label = input.required<string>();
  readonly url = input.required<string>();
  readonly icon = input<LinkIcon>();

  private readonly data = inject(ScreenData);
  private timer?: ReturnType<typeof setTimeout>;

  protected readonly open = popoverState();
  protected readonly copied = signal(false);
  protected readonly iconName = computed(
    () => LINK_ICONS[this.icon() ?? 'website'] ?? LINK_ICONS.website,
  );
  protected readonly address = computed(() =>
    this.url()
      .replace(/^https?:\/\//i, '')
      .replace(/\/$/, ''),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected copy(): void {
    if (!copyToClipboard(this.url())) return;

    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), COPIED_MS);
  }

  protected launch(): void {
    this.data.open(this.url());
    this.open.set(false);
  }
}

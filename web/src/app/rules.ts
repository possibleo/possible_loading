import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmScrollArea } from '@spartan-ng/helm/scroll-area';
import { NgScrollbar } from 'ngx-scrollbar';
import { TranslatePipe } from './i18n';
import { ICONS, LINK_ICONS } from './icons';
import { popoverState } from './popover';
import { ScreenData } from './screen';

@Component({
  selector: 'app-rules',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, HlmButton, HlmScrollArea, NgScrollbar, TranslatePipe],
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
      <ng-icon [name]="icon" />{{ label() }}
    </button>

    @if (open()) {
      <section
        class="popover-panel absolute right-0 bottom-full mb-3 flex w-[440px] flex-col rounded-xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
        role="dialog"
        [attr.aria-label]="label()"
        style="--popover-origin: calc(100% - 3rem) 100%"
        animate.enter="popover-enter"
        animate.leave="popover-leave"
      >
        <header class="flex items-center justify-between py-1 pr-1 pl-3">
          <span class="text-sm font-medium">{{ label() }}</span>
          <button
            hlmBtn
            variant="ghost"
            size="icon-sm"
            [attr.aria-label]="'ui.close' | t"
            (click)="open.set(false)"
          >
            <ng-icon name="lucideX" />
          </button>
        </header>

        <ng-scrollbar hlm class="max-h-[360px]">
          <ol class="flex flex-col gap-0.5 pr-2.5">
            @for (rule of data.rules; track $index; let i = $index) {
              <li class="flex gap-3 rounded-md px-3 py-2">
                <span
                  class="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium tabular-nums text-muted-foreground"
                >
                  {{ i + 1 }}
                </span>
                <div class="flex min-w-0 flex-col gap-0.5">
                  <span class="text-sm font-medium">{{ rule.title }}</span>
                  @if (rule.body) {
                    <p class="text-xs leading-relaxed text-muted-foreground">{{ rule.body }}</p>
                  }
                </div>
              </li>
            }
          </ol>
        </ng-scrollbar>

        @if (url()) {
          <footer class="mt-1 border-t border-border/60 px-1.5 pt-1.5">
            <button
              hlmBtn
              variant="ghost"
              size="sm"
              type="button"
              class="w-full justify-between"
              (click)="data.open(url())"
            >
              {{ 'ui.full_rules' | t }}<ng-icon name="lucideExternalLink" />
            </button>
          </footer>
        }
      </section>
    }
  `,
})
export class Rules {
  readonly label = input.required<string>();
  readonly url = input('');

  protected readonly data = inject(ScreenData);
  protected readonly open = popoverState();
  protected readonly icon = LINK_ICONS.rules;
}

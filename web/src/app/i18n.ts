import { Injectable, Pipe, PipeTransform, inject, signal } from '@angular/core';
import FALLBACK from '../../../locales/en.json';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly dictionary = signal<Record<string, string>>({});
  private readonly fallback: Record<string, string> = FALLBACK;

  load(locale: Record<string, string> | undefined): void {
    this.dictionary.set(locale ?? {});
  }

  t(key: string, ...args: Array<string | number>): string {
    const template = this.dictionary()[key] ?? this.fallback[key] ?? key;
    let position = 0;

    return template.replace(/%s/g, () => String(args[position++] ?? ''));
  }
}

@Pipe({ name: 't' })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(key: string, ...args: Array<string | number>): string {
    return this.i18n.t(key, ...args);
  }
}

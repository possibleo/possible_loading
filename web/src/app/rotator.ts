import { DestroyRef, afterNextRender, inject, signal } from '@angular/core';

/** Advances every `seconds`; stepping by hand restarts the wait. Call in an injection context. */
export function rotator(count: () => number, seconds: () => number) {
  const index = signal(0);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const schedule = () => {
    clearTimeout(timer);
    if (seconds() <= 0) return;

    timer = setTimeout(() => {
      if (count() > 1) index.update((i) => (i + 1) % count());
      schedule();
    }, seconds() * 1000);
  };

  const go = (i: number) => {
    if (i < 0 || i >= count()) return;

    index.set(i);
    schedule();
  };

  afterNextRender(schedule);
  inject(DestroyRef).onDestroy(() => clearTimeout(timer));

  return { index: index.asReadonly(), go };
}

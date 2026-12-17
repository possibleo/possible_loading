import { DestroyRef, ElementRef, inject, signal } from '@angular/core';

/** Open state for a popover inside the calling component: a click outside it or Escape closes it. */
export function popoverState() {
  const open = signal(false);
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  const onPointer = (event: PointerEvent) => {
    if (open() && !host.contains(event.target as Node)) open.set(false);
  };
  const onKey = (event: KeyboardEvent) => {
    if (open() && event.key === 'Escape') open.set(false);
  };

  window.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKey);
  inject(DestroyRef).onDestroy(() => {
    window.removeEventListener('pointerdown', onPointer);
    window.removeEventListener('keydown', onKey);
  });

  return open;
}

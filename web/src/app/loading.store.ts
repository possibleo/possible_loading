import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { IN_GAME } from './handover';

// FiveM reports no overall figure, so each of its six load phases gets an equal share of the bar.
export const STAGES = [
  { id: 'starting', label: 'ui.stage_starting' }, // INIT_CORE
  { id: 'map_prepare', label: 'ui.stage_map_prepare' }, // INIT_BEFORE_MAP_LOADED
  { id: 'files', label: 'ui.stage_files' }, // data file entries
  { id: 'map', label: 'ui.stage_map' }, // map load functions + loadProgress
  { id: 'world', label: 'ui.stage_world' }, // INIT_AFTER_MAP_LOADED
  { id: 'session', label: 'ui.stage_session' }, // INIT_SESSION
] as const;

const INIT_STAGE: Record<string, number> = {
  INIT_CORE: 0,
  INIT_BEFORE_MAP_LOADED: 1,
  INIT_AFTER_MAP_LOADED: 4,
  INIT_SESSION: 5,
};

interface LoadEvent {
  eventName: string;
  type?: string;
  count?: number;
  idx?: number;
  message?: string;
  loadFraction?: number;
}

/** FiveM sends a phase's init functions in batches; each batch fills this share of what the phase has left. */
const BATCH_SHARE = 0.6;
/** How long after Ready before the bar switches to "waiting for character selection". */
const WAITING_AFTER_MS = 1500;

const PREVIEW_LOG = [
  'Mounting streaming packfile dlc_patchday27ng',
  'Loading level data: x64/levels/gta5/gta5.rpf',
  'Registering streaming file possible_hud.ytd',
  'Creating script environments for 214 resources',
  'Network session established',
];

@Injectable({ providedIn: 'root' })
export class LoadingStore {
  readonly stage = signal(0);
  readonly stageFraction = signal(0);
  readonly ready = signal(false);
  readonly waiting = signal(false);
  readonly logLine = signal('');
  readonly fadingOut = signal(false);

  readonly percent = computed(() => {
    if (this.ready()) return 100;

    const value = ((this.stage() + Math.min(this.stageFraction(), 0.99)) / STAGES.length) * 100;

    return Math.max(this.floor(), Math.min(99, value));
  });

  private readonly floor = signal(0);
  private initCount = 0;
  private batchBase = 0;
  private batchSpan = 1;
  private fileCount = 0;
  private filesLoaded = 0;

  constructor() {
    const onMessage = (event: MessageEvent<LoadEvent>) => this.handle(event.data);

    window.addEventListener('message', onMessage);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('message', onMessage));

    if (!IN_GAME) this.simulate();
  }

  private handle(event: LoadEvent | undefined): void {
    if (!event?.eventName) return;

    switch (event.eventName) {
      case 'startInitFunctionOrder': {
        const stage = INIT_STAGE[event.type ?? ''] ?? this.stage();
        this.initCount = event.count ?? 0;
        this.enter(stage);
        if (stage === this.stage()) {
          this.batchBase = this.stageFraction();
          this.batchSpan = (1 - this.batchBase) * BATCH_SHARE;
        }
        break;
      }

      case 'initFunctionInvoking':
        if (INIT_STAGE[event.type ?? ''] === this.stage() && this.initCount > 0) {
          this.setFraction(
            this.batchBase + this.batchSpan * Math.min(1, (event.idx ?? 0) / this.initCount),
          );
        }
        break;

      case 'endInitFunction':
        if (event.type === 'INIT_SESSION') this.finish();
        else if (INIT_STAGE[event.type ?? ''] === this.stage()) this.setFraction(1);
        break;

      case 'startDataFileEntries':
        this.fileCount = event.count ?? 0;
        this.filesLoaded = 0;
        this.enter(2);
        break;

      case 'onDataFileEntry':
        this.filesLoaded++;
        if (this.stage() === 2 && this.fileCount > 0)
          this.setFraction(this.filesLoaded / this.fileCount);
        break;

      case 'performMapLoadFunction':
        this.enter(3);
        break;

      case 'loadProgress':
        if (this.stage() === 3) this.setFraction(event.loadFraction ?? 0);
        break;

      case 'onLogLine':
        if (event.message) this.logLine.set(event.message.trim());
        break;

      case 'possible_loading:fadeOut':
        this.fadingOut.set(true);
        break;
    }
  }

  // FiveM can repeat or reorder events, so earlier phases are ignored.
  private enter(stage: number): void {
    if (stage < this.stage()) return;

    if (stage > this.stage()) {
      this.floor.set(this.percent());
      this.stage.set(stage);
      this.stageFraction.set(0);
      this.batchBase = 0;
      this.batchSpan = 1;
    }
  }

  private finish(): void {
    if (this.ready()) return;

    this.ready.set(true);
    setTimeout(() => this.waiting.set(true), WAITING_AFTER_MS);
  }

  private setFraction(fraction: number): void {
    this.stageFraction.update((current) => Math.max(current, Math.min(1, fraction)));
  }

  private simulate(): void {
    const steps: LoadEvent[] = [];
    const init = (type: string, count: number, last = true) => {
      steps.push({ eventName: 'startInitFunctionOrder', type, count });
      for (let idx = 1; idx <= count; idx++)
        steps.push({ eventName: 'initFunctionInvoking', type, idx });
      if (last) steps.push({ eventName: 'endInitFunction', type });
    };

    steps.push({ eventName: 'onLogLine', message: PREVIEW_LOG[0] });
    init('INIT_CORE', 6);
    init('INIT_BEFORE_MAP_LOADED', 8);
    steps.push(
      { eventName: 'onLogLine', message: PREVIEW_LOG[1] },
      { eventName: 'startDataFileEntries', count: 24 },
    );
    for (let i = 0; i < 24; i++) steps.push({ eventName: 'onDataFileEntry' });
    steps.push({ eventName: 'onLogLine', message: PREVIEW_LOG[2] });
    for (let i = 0; i <= 20; i++) {
      steps.push(
        { eventName: 'performMapLoadFunction', idx: i },
        { eventName: 'loadProgress', loadFraction: i / 20 },
      );
    }
    steps.push({ eventName: 'onLogLine', message: PREVIEW_LOG[3] });
    init('INIT_AFTER_MAP_LOADED', 7, false);
    init('INIT_AFTER_MAP_LOADED', 5);
    steps.push({ eventName: 'onLogLine', message: PREVIEW_LOG[4] });
    init('INIT_SESSION', 6);

    let i = 0;
    const tick = () => {
      if (i < steps.length) {
        this.handle(steps[i++]);
        setTimeout(tick, 90 + Math.random() * 160);
        return;
      }

      setTimeout(() => {
        i = 0;
        this.floor.set(0);
        this.stage.set(0);
        this.stageFraction.set(0);
        this.batchBase = 0;
        this.batchSpan = 1;
        this.ready.set(false);
        this.waiting.set(false);
        tick();
      }, 6000);
    };

    setTimeout(tick, 600);
  }
}

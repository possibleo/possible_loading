export type LinkIcon =
  'discord' | 'website' | 'store' | 'rules' | 'tiktok' | 'youtube' | 'x' | 'instagram';

export interface LoadingConfig {
  Branding?: { Name?: string; Tagline?: string; Logo?: string | false };
  Links?: Array<{ label: string; icon?: LinkIcon; url: string }>;
  Background?: {
    Type?: 'images' | 'video';
    Images?: string[];
    Interval?: number;
    Video?: string;
    Dim?: number;
  };
  News?: {
    Interval?: number;
    Posts?: Array<{ tag?: string; date?: string; title: string; body?: string }>;
  };
  Keybinds?: Array<{ keys: string[]; label: string; category?: string }>;
  Rules?: Array<{ title: string; body?: string }>;
  Music?: {
    Enabled?: boolean;
    Volume?: number;
    Shuffle?: boolean;
    Tracks?: Array<{ title?: string; artist?: string; url: string }>;
  };
  Theme?: { Primary?: string };
}

export interface DiscordPost {
  id: string;
  channel: string;
  content: string;
  embedTitle?: string;
  embedDescription?: string;
  author: string;
  avatar?: string;
  timestamp: string;
  mentions?: Record<string, string> | [];
}

export interface Handover {
  config: LoadingConfig;
  locale: Record<string, string>;
  language?: string;
  discord?: DiscordPost[] | Record<string, never>;
  player?: { name?: string };
  server?: { players?: number; maxPlayers?: number };
}

declare global {
  interface Window {
    nuiHandoverData?: { possible_loading?: Handover };
    invokeNative?: (native: string, ...args: string[]) => void;
  }
}

export const IN_GAME = typeof window.invokeNative === 'function';

// In the game without a handover (the server side failed) show just the load, never the preview's mock data.
export function readHandover(): Handover {
  return (
    window.nuiHandoverData?.possible_loading ??
    (IN_GAME ? { config: {}, locale: {} } : MOCK_HANDOVER)
  );
}

/** URLs pass through; media/ paths are resolved from web/dist/browser/index.html, three folders up. */
export function mediaUrl(path: string | false | undefined): string {
  if (!path || typeof path !== 'string') return '';
  if (/^(https?:|nui:|data:|blob:)/i.test(path)) return path;

  return `../../../${path.replace(/^\/+/, '')}`;
}

/** Lists from Lua arrive as arrays, or as an empty object when the table is empty. */
export function list<T>(value: T[] | Record<string, never> | undefined | null): T[] {
  return Array.isArray(value) ? value : [];
}

export function openUrl(url: string): void {
  if (window.invokeNative) window.invokeNative('openUrl', url);
  else window.open(url, '_blank', 'noopener');
}

// Browser preview only.
const MOCK_HANDOVER: Handover = {
  player: { name: 'Player' },
  server: { players: 87, maxPlayers: 128 },
  locale: {},
  discord: [
    {
      id: '1',
      channel: 'Announcements',
      content:
        '# Winter update is live\n**Snow** is falling across the state. New winter tyres at every mechanic, and the ice rink at Legion Square is open until January <:snowflake:1234>\n\nFull list in <#998877> @everyone',
      author: 'Possible',
      timestamp: new Date(Date.now() - 2 * 3600_000).toISOString(),
      mentions: [],
    },
    {
      id: '2',
      channel: 'Changelog',
      content: '',
      embedTitle: 'Changelog 2.4.1',
      embedDescription:
        '- Fixed fuel draining while parked\n- Mechanics can now repair tyres at the roadside\n- Faster garage loading',
      author: 'Possible Bot',
      timestamp: new Date(Date.now() - 26 * 3600_000).toISOString(),
      mentions: [],
    },
    {
      id: '3',
      channel: 'Events',
      content:
        'Street race series is back this Saturday! Sign up at the Pillbox parking lot from 20:00 with <@4455>. Four rounds, $250,000 for the winner.',
      author: 'Staff',
      timestamp: new Date(Date.now() - 74 * 3600_000).toISOString(),
      mentions: { '4455': 'Marcus' },
    },
  ],
  config: {
    Branding: {
      Name: 'Possible Roleplay',
      Tagline: 'A serious roleplay community in Los Santos.',
      Logo: 'media/logo.png',
    },
    Links: [
      { label: 'Discord', icon: 'discord', url: 'https://discord.gg/yourserver' },
      { label: 'Store', icon: 'store', url: 'https://yourserver.tebex.io' },
      { label: 'Rules', icon: 'rules', url: 'https://yourserver.com/rules' },
    ],
    Rules: [
      {
        title: 'Respect everyone',
        body: 'No harassment, hate speech or targeting anyone for real-life traits.',
      },
      { title: 'Stay in character', body: 'Keep out-of-character talk to /ooc and the Discord.' },
      {
        title: 'No metagaming',
        body: 'Only act on what your character learned in the city, never on streams or Discord.',
      },
    ],
    Background: {
      Type: 'images',
      Images: [
        'media/backgrounds/1.jpg',
        'media/backgrounds/2.jpg',
        'media/backgrounds/3.jpg',
        'media/backgrounds/4.jpg',
        'media/backgrounds/5.jpg',
      ],
      Interval: 9,
      Dim: 0,
    },
    News: {
      Interval: 12,
      Posts: [
        {
          tag: 'Update',
          date: '2026-12-08',
          title: 'Winter update is live',
          body: 'Snow across the state, new winter tyres at every mechanic, and the ice rink at Legion Square is open until January.',
        },
        {
          tag: 'Event',
          date: '2026-12-05',
          title: 'Street race series',
          body: 'Sign up at the Pillbox parking lot on Saturday at 20:00. Four rounds, $250,000 for the winner.',
        },
        {
          tag: 'Jobs',
          date: '2026-11-28',
          title: 'Trucking is hiring',
          body: 'New long-haul routes up to Paleto Bay, with better pay for night deliveries.',
        },
      ],
    },
    Keybinds: [
      { keys: ['F1'], label: 'Phone', category: 'General' },
      { keys: ['TAB'], label: 'Inventory' },
      { keys: ['T'], label: 'Chat' },
      { keys: ['L'], label: 'Lock vehicle', category: 'Vehicle' },
      { keys: ['B'], label: 'Seatbelt' },
      { keys: ['X'], label: 'Hands up', category: 'Social' },
    ],
    Music: {
      Enabled: true,
      Volume: 0.35,
      Tracks: [
        { title: 'Keeping Cool', artist: 'Holizna', url: 'media/music/keeping-cool.mp3' },
        { title: 'Windows Down', artist: 'Holizna', url: 'media/music/windows-down.mp3' },
        {
          title: 'Laundry On The Wire',
          artist: 'Holizna',
          url: 'media/music/laundry-on-the-wire.mp3',
        },
        { title: '2 Hour Delay', artist: 'Holizna', url: 'media/music/2-hour-delay.mp3' },
      ],
    },
    Theme: { Primary: '' },
  },
};

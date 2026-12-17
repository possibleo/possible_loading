function parseColour(value: string | undefined): [number, number, number] | null {
  if (!value) return null;

  const trimmed = value.trim();
  const triplet = /^(?:rgba?\()?\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(trimmed);

  if (triplet) return [Number(triplet[1]), Number(triplet[2]), Number(triplet[3])];

  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed)?.[1];

  if (!hex) return null;

  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;

  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

/** Text on the accent: near-black on light accents, white on dark ones (WCAG relative luminance). */
function foregroundFor([r, g, b]: [number, number, number]): string {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

  return luminance > 0.36 ? '#05070b' : '#ffffff';
}

const ACCENT_TOKENS = ['--primary', '--ring'];

export function applyTheme(primary: string | undefined): void {
  const accent = parseColour(primary);
  if (!accent) return;

  const root = document.documentElement;

  const css = `rgb(${accent.join(' ')})`;

  for (const token of ACCENT_TOKENS) root.style.setProperty(token, css);
  root.style.setProperty('--primary-foreground', foregroundFor(accent));
}

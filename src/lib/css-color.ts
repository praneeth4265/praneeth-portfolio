/**
 * Resolves a colour token (any CSS colour, oklch included) to an sRGB hex string that
 * three.js can parse, by painting one pixel. Cached per token.
 */
const cache = new Map<string, string>();
let ctx: CanvasRenderingContext2D | null = null;

export function tokenHex(token: string, fallback = '#888888'): string {
  const hit = cache.get(token);
  if (hit) return hit;
  if (typeof document === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  if (!value) return fallback;
  ctx ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!ctx) return fallback;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  cache.set(token, hex);
  return hex;
}

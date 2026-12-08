import type { SVGProps } from 'react';

export type IconName =
  | 'search'
  | 'x'
  | 'chevron-right'
  | 'swords'
  | 'shield'
  | 'sparkles'
  | 'footprints'
  | 'heart-pulse'
  | 'coins'
  | 'gauge'
  | 'crosshair'
  | 'heart'
  | 'shield-check'
  | 'timer'
  | 'droplets'
  | 'wand';

const paths: Record<IconName, string> = {
  search: 'm21 21-4.35-4.35M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z',
  x: 'm6 6 12 12M18 6 6 18',
  'chevron-right': 'm9 18 6-6-6-6',
  swords: 'm14.5 5.5 4-4 1.5 1.5-4 4M4 20l7.5-7.5M8 4l12 12M4 4l16 16M4 4l4 4',
  shield: 'M12 3 20 6v5c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V6l8-3Z',
  sparkles:
    'm12 3 1.2 5.8L19 10l-5.8 1.2L12 17l-1.2-5.8L5 10l5.8-1.2L12 3ZM19 16l.6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6L19 16Z',
  footprints:
    'M8 4c2 0 3 2 2.5 4.2S8.8 12 7 11.5 4.5 9.6 5 7.4 6 4 8 4Zm8 8c2 0 3 2 2.5 4.2s-1.7 3.8-3.5 3.3-2.5-1.9-2-4.1 1-3.4 3-3.4Z',
  'heart-pulse':
    'M20.8 8.8a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2C3.2 13 12 20 12 20s8.8-7 8.8-11.2ZM3 12h4l2-4 3 8 2-4h7',
  coins:
    'M7 6c0 1.7 2.2 3 5 3s5-1.3 5-3-2.2-3-5-3-5 1.3-5 3Zm0 0v4c0 1.7 2.2 3 5 3s5-1.3 5-3V6M7 10c-2.8 0-5 1.3-5 3s2.2 3 5 3 5-1.3 5-3M2 13v4c0 1.7 2.2 3 5 3s5-1.3 5-3v-4',
  gauge: 'M4 16a8 8 0 1 1 16 0M12 12l4-4M6 18h12',
  crosshair: 'M12 2v4M12 18v4M2 12h4M18 12h4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
  heart: 'M20.8 8.8C20.8 13 12 20 12 20S3.2 13 3.2 8.8A5 5 0 0 1 12 5.6a5 5 0 0 1 8.8 3.2Z',
  'shield-check': 'M12 3 20 6v5c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V6l8-3Zm-4 9 2.5 2.5L16 9',
  timer: 'M9 2h6M12 6v6l4 2M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z',
  droplets: 'M12 2s6 7 6 12a6 6 0 1 1-12 0c0-5 6-12 6-12Z',
  wand: 'm15 4 5 5M4 20 17 7M5 5v4M3 7h4M19 16v4M17 18h4',
};

export function Icon({
  name,
  size = 18,
  ...props
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}

import type { ReactNode } from 'react';

function bars(value: string) {
  const seed = Array.from(value).map((char) => char.charCodeAt(0));
  const source = seed.length ? seed : [83];
  const rects: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; i < 46; i += 1) {
    const code = source[i % source.length] + i * 7;
    const width = 1 + (code % 3);
    const gap = 1 + ((code >> 2) % 2);
    rects.push({ x, w: width });
    x += width + gap;
  }
  return { rects, width: x };
}

export function Barcode({ value }: { value: string }) {
  const { rects, width } = bars(value);
  return (
    <svg
      className="barcode"
      viewBox={`0 0 ${width} 44`}
      preserveAspectRatio="none"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {rects.map((bar) => (
        <rect key={bar.x} x={bar.x} y="0" width={bar.w} height="44" />
      ))}
    </svg>
  );
}

export function Stamp({ children }: { children: ReactNode }) {
  return <span className="stamp">{children}</span>;
}

import { useMemo } from 'react';
import { palette } from '../data/idleSprites';

/**
 * Pixel art drawn in code (thought bubbles, Z's, seasonal props): one <rect>
 * per horizontal run of same-colored pixels. Rows use the keys of `palette`.
 */
export const PixelSprite = ({ rows, className }: { rows: string[]; className?: string }) => {
  const rects = useMemo(() => {
    const out: { x: number; y: number; w: number; fill: string }[] = [];
    rows.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        let w = 1;
        while (row[x + w] === ch) w++;
        if (ch !== '.') out.push({ x, y, w, fill: palette[ch] });
        x += w;
      }
    });
    return out;
  }, [rows]);

  return (
    <svg
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      className={className}
    >
      {rects.map((r) => (
        <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </svg>
  );
};

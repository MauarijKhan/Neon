import React from 'react';
import Svg, { Rect } from 'react-native-svg';
import { QR_PATTERN } from '../constants/gameConfig';

export default function QRCode({ color = '#03b4d8', cellSize = 5 }) {
  const rows = QR_PATTERN.length;
  const cols = QR_PATTERN[0].length;
  const w = cols * cellSize;
  const h = rows * cellSize;

  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {QR_PATTERN.map((row, r) =>
        row.map((v, c) =>
          v ? (
            <Rect
              key={`${r}-${c}`}
              x={c * cellSize}
              y={r * cellSize}
              width={cellSize - 0.5}
              height={cellSize - 0.5}
              fill={color}
              rx={0.4}
            />
          ) : null
        )
      )}
    </Svg>
  );
}

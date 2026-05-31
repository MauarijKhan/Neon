import React from 'react';
import Svg, { Path, Circle, Line, G } from 'react-native-svg';

export default function GhostSprite({ color = '#f684af', frightened = false, flash = false, size = 28 }) {
  const fill = frightened ? (flash ? '#ffffff' : '#1133cc') : color;
  const s = size;

  // Dome top: arc from left to right
  const r = s * 0.42;
  const cx = s / 2, domeY = s * 0.4;

  // Wavy skirt bottom via quadratic bezier
  const skirtPath = [
    `M ${s * 0.08} ${domeY}`,
    `A ${r} ${r} 0 0 1 ${s * 0.92} ${domeY}`,
    `L ${s * 0.92} ${s * 0.82}`,
    // 4 waves
    `Q ${s * 0.83} ${s * 0.65} ${s * 0.75} ${s * 0.82}`,
    `Q ${s * 0.66} ${s * 0.65} ${s * 0.58} ${s * 0.82}`,
    `Q ${s * 0.50} ${s * 0.65} ${s * 0.42} ${s * 0.82}`,
    `Q ${s * 0.34} ${s * 0.65} ${s * 0.25} ${s * 0.82}`,
    `L ${s * 0.08} ${s * 0.82}`,
    'Z',
  ].join(' ');

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Path d={skirtPath} fill={fill} />

      {!frightened ? (
        <G>
          {/* Eyes */}
          <Circle cx={s * 0.33} cy={s * 0.37} r={s * 0.11} fill="#fff" />
          <Circle cx={s * 0.67} cy={s * 0.37} r={s * 0.11} fill="#fff" />
          <Circle cx={s * 0.35} cy={s * 0.37} r={s * 0.055} fill="#0044ff" />
          <Circle cx={s * 0.69} cy={s * 0.37} r={s * 0.055} fill="#0044ff" />
        </G>
      ) : (
        <G>
          {/* X eyes */}
          <Line x1={s*0.25} y1={s*0.30} x2={s*0.41} y2={s*0.44} stroke="#fff" strokeWidth={2} />
          <Line x1={s*0.41} y1={s*0.30} x2={s*0.25} y2={s*0.44} stroke="#fff" strokeWidth={2} />
          <Line x1={s*0.59} y1={s*0.30} x2={s*0.75} y2={s*0.44} stroke="#fff" strokeWidth={2} />
          <Line x1={s*0.75} y1={s*0.30} x2={s*0.59} y2={s*0.44} stroke="#fff" strokeWidth={2} />
        </G>
      )}
    </Svg>
  );
}

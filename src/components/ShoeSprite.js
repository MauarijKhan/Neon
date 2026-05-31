import React from 'react';
import { Image } from 'react-native';
import Svg, { Path, Ellipse, Circle, Line, G } from 'react-native-svg';

// Use the light/dark shoe PNGs from assets.
const shoeLight = require('../../assets/shoe-light.png');
const shoeDark = require('../../assets/shoe-dark.png');

const DIRS = { right: 0, down: 90, left: 180, up: -90 };

function ShoeSVG({ dir = 'right', mouthPct = 50, size = 30, color = '#f9c13f' }) {
  const cx = size / 2, cy = size / 2, r = size * 0.42;
  const rotation = DIRS[dir] ?? 0;
  const mouthAngleDeg = (mouthPct / 100) * 38;
  const mouthRad = (mouthAngleDeg * Math.PI) / 180;
  const startAngle = mouthRad;
  const endAngle   = 2 * Math.PI - mouthRad;

  function px(a) { return cx + r * Math.cos(a); }
  function py(a) { return cy + r * Math.sin(a); }

  const x1 = px(startAngle), y1 = py(startAngle);
  const x2 = px(endAngle),   y2 = py(endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

  const bodyPath = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <G rotation={rotation} origin={`${cx},${cy}`}>
        {/* Sole shadow */}
        <Ellipse cx={cx} cy={cy + r * 0.62} rx={r * 0.66} ry={r * 0.18} fill="#00000055" />
        {/* Body */}
        <Path d={bodyPath} fill={color} />
        {/* Lace details */}
        {[0,1,2].map(i => (
          <Line key={i}
            x1={cx - 5 + i * 5} y1={cy - 4}
            x2={cx - 5 + i * 5} y2={cy + 2}
            stroke="#ffffff99" strokeWidth={1.5}
          />
        ))}
        {/* Eye */}
        <Circle cx={cx + r * 0.44} cy={cy - r * 0.32} r={r * 0.18} fill="#fff" />
        <Circle cx={cx + r * 0.47} cy={cy - r * 0.32} r={r * 0.09} fill="#111" />
      </G>
    </Svg>
  );
}

export default function ShoeSprite({ dir = 'right', mouthPct = 50, size = 30, color = '#f9c13f', darkMode = true }) {
  const asset = darkMode ? shoeDark : shoeLight;
  if (asset) {
    // Custom image: flip for left/right, rotate for up/down.
    const rotation = dir === 'up' ? -90 : dir === 'down' ? 90 : 0;
    const flipX = dir === 'left' ? -1 : 1;
    return (
      <Image
        source={asset}
        style={{
          width: size, height: size,
          transform: [{ scaleX: flipX }, { rotate: `${rotation}deg` }],
          tintColor: undefined, // remove to keep original colours
        }}
        resizeMode="contain"
      />
    );
  }
  return <ShoeSVG dir={dir} mouthPct={mouthPct} size={size} color={color} />;
}

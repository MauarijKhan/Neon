import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, Dimensions,
  PanResponder, ImageBackground,
} from 'react-native';
import {
  Footprints,
  Cherry,
  Bomb,
} from 'lucide-react-native';
import ShoeSprite from '../components/ShoeSprite';
import GhostSprite from '../components/GhostSprite';
import { playSound } from '../constants/audio';
import { buildState, tick } from '../constants/gameEngine';
import {
  LEVEL_CONFIGS, GHOST_COLORS_NEON, GHOST_COLORS_PASTEL,
  GHOST_NAMES, COLS, ROWS,
} from '../constants/gameConfig';

const { width: SW, height: SH } = Dimensions.get('window');

// Layout (landscape, no scroll)
const HUD_H     = 42;
const BOTTOM_H  = 28;
const MAZE_W    = SW;
const MAZE_H    = SH - HUD_H - BOTTOM_H;
const CELL      = Math.floor(Math.min(MAZE_W / COLS, MAZE_H / ROWS));
const GW        = CELL * COLS;
const GH        = CELL * ROWS;

// Background assets (user provides; graceful fallback)
let BG_DARK  = null;
let BG_LIGHT = null;
try { BG_DARK  = require('../../assets/bg_dark.png');  } catch(_) {}
try { BG_LIGHT = require('../../assets/bg_light.png'); } catch(_) {}

// Themes
const DARK = {
  overlay:    '#0a001599',
  hudBg:      '#0d002299',
  hudBorder:  '#c00e22',
  mazeBg:     '#04000e',
  wallFill:   '#0c0028',
  dotColor:   '#f9c13f',
  pelletColor:'#f9753f',
  scoreColor: '#ffffff',
  sub:        '#aaaacc',
  bottomBg:   '#0d002299',
  bottomBord: '#03b4d8',
  fallbackBg: '#0a0015',
};
const LIGHT = {
  overlay:    '#FFF0F888',
  hudBg:      '#FFE4F0cc',
  hudBorder:  '#f684af',
  mazeBg:     '#FFF8FC',
  wallFill:   '#D4C0FF',
  dotColor:   '#f9c13f',
  pelletColor:'#f9753f',
  scoreColor: '#222244',
  sub:        '#665577',
  bottomBg:   '#FFE4F0cc',
  bottomBord: '#03b4d8',
  fallbackBg: '#FFF0F8',
};

// Determine which edges of a wall cell face open space (for neon border)
function isWallCell(value) {
  return value === 1 || value === 4;
}

function wallEdges(maze, r, c) {
  const open = (dr, dc) => {
    const nr = r+dr, nc = c+dc;
    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return false;
    return !isWallCell(maze[nr][nc]);
  };
  return { top:open(-1,0), bottom:open(1,0), left:open(0,-1), right:open(0,1) };
}

export default function GameScreen({ level, playerName, onLevelClear, onGameOver, darkMode, onActivity }) {
  const T   = darkMode ? DARK : LIGHT;
  const BG  = darkMode ? BG_DARK : BG_LIGHT;
  const GC  = darkMode ? GHOST_COLORS_NEON : GHOST_COLORS_PASTEL;
  const cfg = LEVEL_CONFIGS[level];
  const neon = darkMode ? cfg.neonTheme : cfg.pastelTheme;

  const stateRef    = useRef(null);
  const rafRef      = useRef(null);
  const prevNowRef  = useRef(null);
  const doneRef     = useRef(false);
  const [, redraw]  = useState(0);
  const repaint     = useCallback(() => redraw(n => n+1), []);

  useEffect(() => {
    doneRef.current   = false;
    stateRef.current  = buildState(level);
    prevNowRef.current= null;
  }, [level]);

  useEffect(() => {
    doneRef.current = false;
    const loop = (now) => {
      if (doneRef.current) return;
      const dt = prevNowRef.current != null ? Math.min(now - prevNowRef.current, 80) : 16;
      prevNowRef.current = now;
      const s = stateRef.current;
      if (s) {
        const ev = tick(s, now, dt);
        repaint();
        if (ev.includes('power')) playSound('power');
        if (ev.includes('dead')) playSound('dead');
        if (ev.includes('cleared') && !doneRef.current) {
          doneRef.current = true;
          cancelAnimationFrame(rafRef.current);
          setTimeout(() => onLevelClear(s.score), 600);
          return;
        }
        if (ev.includes('gameover') && !doneRef.current) {
          doneRef.current = true;
          cancelAnimationFrame(rafRef.current);
          setTimeout(() => onGameOver(s.score), 1100);
          return;
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { doneRef.current = true; cancelAnimationFrame(rafRef.current); };
  }, [level, onLevelClear, onGameOver, repaint]);

  const origin = useRef(null);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder:  () => true,
    onPanResponderGrant: e => {
      onActivity?.();
      origin.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
    },
    onPanResponderMove: e => {
      onActivity?.();
      if (!origin.current) return;
      const dx = e.nativeEvent.pageX - origin.current.x;
      const dy = e.nativeEvent.pageY - origin.current.y;
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
      const dir = Math.abs(dx) > Math.abs(dy)
        ? (dx > 0 ? 'right' : 'left')
        : (dy > 0 ? 'down'  : 'up');
      if (stateRef.current) stateRef.current.player.nextDir = dir;
      origin.current = null;
    },
    onPanResponderRelease: () => { origin.current = null; },
  })).current;

  const s = stateRef.current;
  if (!s) return null;

  const inner = (
    <View
      style={st.root}
      {...pan.panHandlers}
      onStartShouldSetResponderCapture={() => {
        onActivity?.();
        return false;
      }}
    >
      {/* Background overlay tint */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: T.overlay }]} />

      {/* ── HUD ── */}
      <View style={[st.hud, {
        backgroundColor: T.hudBg,
        borderBottomColor: T.hudBorder, borderBottomWidth: 2,
      }]}>
        <Text style={[st.hudScore, {
          color: T.scoreColor,
          ...(darkMode ? { textShadowColor:neon, textShadowRadius:8, textShadowOffset:{width:0,height:0} } : {}),
        }]}>
          {String(s.score).padStart(6,'0')}
        </Text>
        <View style={st.hudCenter}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={[st.hudLevel, { color: darkMode?'#03b4d8':'#f9753f' }]}
          >
            LEVEL {s.lvl+1}: {cfg.name}
          </Text>
          <View style={[st.progTrack, { borderColor: neon+'44' }]}>
            <View style={[st.progFill, {
              width:`${(s.dotsEaten/s.dotsTotal)*100}%`,
              backgroundColor: neon,
            }]} />
          </View>
        </View>
        <View style={st.hudRight}>
          <ShoeSprite dir="right" mouthPct={60} size={20} color={neon} darkMode={darkMode} />
          <Text style={[st.hudLives, { color: T.hudBorder }]}>{s.lives}</Text>
          <Cherry size={16} color={T.dotColor} strokeWidth={2.4} />
        </View>
      </View>

      {/* ── MAIN ROW ── */}
      <View style={st.mainRow}>
        {/* MAZE */}
        <View style={[st.mazeFrame, { height: MAZE_H }]}
        >
          <View
            style={[st.mazeOuter, {
              width: GW, height: GH,
              borderColor: neon, borderWidth: 3,
              borderRadius: Math.max(10, Math.floor(CELL * 0.45)),
              backgroundColor: T.mazeBg,
              shadowColor: neon,
              shadowOffset:{width:0,height:0}, shadowOpacity:darkMode?0.9:0.3, shadowRadius:16,
              elevation:12,
            }]}
            {...pan.panHandlers}
          >
          {/* Cells */}
          {s.maze.map((row, r) => row.map((cell, c) => {
            const x = c*CELL, y = r*CELL;

            if (cell === 1 || cell === 4) {
              const edges = wallEdges(s.maze, r, c);
              return (
                <View key={`w${r}_${c}`} style={[{
                  position:'absolute', left:x, top:y, width:CELL, height:CELL,
                  backgroundColor: T.wallFill,
                  borderRadius: Math.max(4, Math.floor(CELL * 0.28)),
                  borderTopWidth:    edges.top    ? 2 : 0,
                  borderBottomWidth: edges.bottom ? 2 : 0,
                  borderLeftWidth:   edges.left   ? 2 : 0,
                  borderRightWidth:  edges.right  ? 2 : 0,
                  borderColor: neon,
                }]} />
              );
            }
            if (cell === 0) return (
              <View key={`d${r}_${c}`} style={{
                position:'absolute',
                left: x+CELL/2-2.5, top: y+CELL/2-2.5,
                width:5, height:5, borderRadius:2.5,
                backgroundColor: T.dotColor,
                shadowColor: T.dotColor,
                shadowOffset:{width:0,height:0},
                shadowOpacity:darkMode?0.9:0.5, shadowRadius:3, elevation:1,
              }} />
            );
            if (cell === 3) return (
              <View key={`pp${r}_${c}`} style={{
                position:'absolute',
                left: x+CELL/2-5.5, top: y+CELL/2-5.5,
                width:11, height:11, borderRadius:6,
                backgroundColor: T.pelletColor,
                shadowColor: T.pelletColor,
                shadowOffset:{width:0,height:0},
                shadowOpacity:1, shadowRadius:darkMode?10:5, elevation:3,
              }} />
            );
            return null;
          }))}

          {/* Player */}
          {!s.dead ? (
            <View style={{
              position:'absolute',
              left: s.player.c*CELL + CELL/2 - CELL*0.43,
              top:  s.player.r*CELL + CELL/2 - CELL*0.43,
              zIndex:10,
              shadowColor: neon, shadowOffset:{width:0,height:0},
              shadowOpacity:darkMode?1:0.5, shadowRadius:10, elevation:8,
            }}>
              <ShoeSprite
                dir={s.player.dir} mouthPct={s.mouthPct}
                size={CELL*0.86} color={neon} darkMode={darkMode}
              />
            </View>
          ) : (
            <View style={{
              position:'absolute',
              left: s.player.c*CELL + CELL*0.1, top: s.player.r*CELL + CELL*0.1,
              zIndex:10,
            }}>
              <Bomb size={CELL*0.55} color="#f9753f" strokeWidth={2.2} />
            </View>
          )}

          {/* Ghosts */}
          {s.ghosts.map(g => (
            <View key={g.id} style={{
              position:'absolute',
              left: g.c*CELL + CELL/2 - CELL*0.38,
              top:  g.r*CELL + CELL/2 - CELL*0.42,
              alignItems:'center', zIndex:9,
              shadowColor: g.frightened?neon:GC[g.id],
              shadowOffset:{width:0,height:0},
              shadowOpacity:darkMode?0.9:0.3, shadowRadius:7, elevation:6,
            }}>
              <GhostSprite
                color={GC[g.id]} frightened={g.frightened}
                flash={s.frightFlash} size={CELL*0.76}
              />
            </View>
          ))}

          {/* Float scores */}
          {s.floats.map(f => (
            <Text key={f.id} style={{
              position:'absolute', left:f.col*CELL, top:f.row*CELL-8,
              color:'#f9c13f', fontFamily:'monospace',
              fontSize:9, fontWeight:'700', zIndex:20,
            }}>{f.text}</Text>
          ))}

          {/* Fright bar */}
          {s.frightMs > 0 && (
            <View style={{
              position:'absolute', bottom:0, left:0, height:3,
              width:`${Math.min(1,s.frightMs/9000)*100}%`,
              backgroundColor:'#03b4d8',
            }} />
          )}
          </View>
        </View>
      </View>

      {/* ── BOTTOM BAR ── */}
      <View style={[st.bottomBar, {
        backgroundColor: T.bottomBg,
        borderTopColor: T.bottomBord, borderTopWidth:2,
        height: BOTTOM_H,
      }]}>
        <Footprints size={16} color={darkMode ? '#03b4d8' : '#f9753f'} strokeWidth={2.4} />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[st.bottomTxt, { color:darkMode?'#03b4d8':'#f9753f' }]}
        >
          VOUCHERS EARNED: {s.lvl}
        </Text>
        <Cherry size={16} color={T.dotColor} strokeWidth={2.4} />
      </View>
    </View>
  );

  if (BG) {
    return (
      <ImageBackground source={BG} style={StyleSheet.absoluteFill} resizeMode="cover">
        {inner}
      </ImageBackground>
    );
  }
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: T.fallbackBg }]}>
      {inner}
    </View>
  );
}

const st = StyleSheet.create({
  root:    { width: SW, height: SH },
  hud: {
    height:HUD_H, flexDirection:'row',
    alignItems:'center', paddingHorizontal:10, gap:8,
  },
  hudScore: { fontFamily:'monospace', fontSize:14, fontWeight:'900', minWidth:70 },
  hudCenter:{ flex:1, alignItems:'center', gap:3 },
  hudLevel: { fontFamily:'monospace', fontSize:8, fontWeight:'700', letterSpacing:1 },
  progTrack:{ width:'88%', height:5, borderRadius:3, borderWidth:1, overflow:'hidden' },
  progFill: { height:5, borderRadius:3 },
  hudRight: { flexDirection:'row', alignItems:'center', gap:4, minWidth:70, justifyContent:'flex-end' },
  hudLives: { fontFamily:'monospace', fontSize:14, fontWeight:'900' },

  mainRow:  { flex:1, alignItems:'center', justifyContent:'center' },

  mazeFrame:{ width:'100%', alignItems:'center', justifyContent:'center' },
  mazeOuter:{ position:'relative', overflow:'hidden' },

  bottomBar: {
    flexDirection:'row', alignItems:'center',
    justifyContent:'center', gap:10,
  },
  bottomTxt:{ fontFamily:'monospace', fontSize:10, fontWeight:'900', letterSpacing:2 },
});

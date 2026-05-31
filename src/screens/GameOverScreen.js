import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, ImageBackground,
} from 'react-native';
import {
  CheckCircle2,
  Ticket,
  Frown,
} from 'lucide-react-native';
import ShoeSprite from '../components/ShoeSprite';
import { LEVEL_CONFIGS } from '../constants/gameConfig';

const { width: SW, height: SH } = Dimensions.get('window');

let BG_DARK  = null;
let BG_LIGHT = null;
try { BG_DARK  = require('../../assets/bg_dark.png');  } catch(_) {}
try { BG_LIGHT = require('../../assets/bg_light.png'); } catch(_) {}

export default function GameOverScreen({ level, score, playerName, onCoupon, onMenu, darkMode, onActivity }) {
  const cfg          = LEVEL_CONFIGS[level];
  const levelsCleared= level;
  const bestDiscount = levelsCleared > 0 ? LEVEL_CONFIGS[levelsCleared-1].discount : 0;
  const bestCode     = levelsCleared > 0 ? LEVEL_CONFIGS[levelsCleared-1].code    : null;
  const neon         = darkMode ? cfg.neonTheme : cfg.pastelTheme;
  const canClaimCoupon = bestDiscount > 0;

  const T = darkMode ? {
    overlay:'#0a0015cc', card:'#0d002299', txt:'#fff', sub:'#888',
    menuBg:'#0d002299', menuBord:'#333', menuTxt:'#666', fallback:'#0a0015',
  } : {
    overlay:'#FFF0F4cc', card:'#ffffffdd', txt:'#222244', sub:'#666',
    menuBg:'#f0e8ffcc', menuBord:'#ccc', menuTxt:'#446', fallback:'#FFF0F4',
  };

  // Fixed height zones
  const TOP_H  = Math.round(SH * 0.30);  // title + player info
  const MID_H  = Math.round(SH * 0.44);  // coupon + progress
  const BOT_H  = SH - TOP_H - MID_H;     // buttons

  const inner = (
    <View
      style={[st.canvas, { backgroundColor:(BG_DARK||BG_LIGHT)?'transparent':T.fallback }]}
      onStartShouldSetResponderCapture={() => {
        onActivity?.();
        return false;
      }}
    > 
      <View style={[StyleSheet.absoluteFill, { backgroundColor: T.overlay }]} />

      {/* ── TOP: Title + info ── */}
      <View style={[st.topZone, { height: TOP_H }]}> 
        <ShoeSprite dir="right" mouthPct={0} size={36} color="#c00e22" darkMode={darkMode} />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[st.title, {
            textShadowColor:darkMode?'#c00e22':'transparent',
            textShadowRadius:28, textShadowOffset:{width:0,height:0},
          }]}
          >GAME OVER</Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[st.playerName, { color: neon }]}
        >{playerName}</Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[st.scoreRow, { color: T.sub }]}
        >
          SCORE  <Text style={{ color:darkMode?'#f9c13f':'#f9753f', fontWeight:'900' }}>{score}</Text>
          {'   '}Reached: Level {level+1} · <Text style={{ color:neon }}>{cfg.name}</Text>
        </Text>
      </View>

      {/* ── MID: Coupon + Progress ── */}
      <View style={[st.midZone, { height: MID_H }]}>

        {/* Coupon or no-discount message */}
        <View style={[st.coupon, {
          backgroundColor:T.card,
          borderColor:neon, borderWidth:2, borderStyle:'dashed', borderRadius:12,
          shadowColor:neon, shadowOffset:{width:0,height:0},
          shadowOpacity:darkMode?0.6:0.2, shadowRadius:14, elevation:8,
        }]}>
          {bestDiscount > 0 ? (
            <>
              <Text style={[st.couponTitle, { color:T.sub }]}>YOU STILL EARNED</Text>
              <Text style={[st.couponPct, {
                color:neon,
                textShadowColor:darkMode?neon:'transparent',
                textShadowRadius:20, textShadowOffset:{width:0,height:0},
              }]}>{bestDiscount}% OFF</Text>
              <View style={[st.codeBox, { borderColor:neon+'88', backgroundColor:neon+'22', borderRadius:8 }]}>
                <Text style={[st.codeText, { color:neon }]}>{bestCode}</Text>
              </View>
              <Text style={[st.couponSub, { color:T.sub }]}>neonfootwear.com</Text>
            </>
          ) : (
            <>
              <Text style={[st.couponTitle, { color:T.sub }]}>NO DISCOUNT YET</Text>
              <Text style={[st.noDiscTxt, { color:T.sub }]}>
                Clear Level 1 to earn{'\n'}your first discount!
              </Text>
            </>
          )}
        </View>

        {/* Level progress dots */}
        <View style={st.progressSide}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={[st.progressTitle, { color:darkMode?'#03b4d8':'#f9753f' }]}
          >PROGRESS</Text>
          {LEVEL_CONFIGS.map((lc, i) => {
            const col  = darkMode ? lc.neonTheme : lc.pastelTheme;
            const done = i < levelsCleared;
            return (
              <View key={i} style={[st.progRow, {
                backgroundColor: done ? col+'33' : (darkMode?'#0a002066':'#fff6'),
                borderColor: col, borderWidth:1, borderRadius:6,
              }]}>
                <View style={[st.progDot, {
                  backgroundColor: done ? col : 'transparent',
                  borderColor: col, borderWidth:1, borderRadius:12,
                }]}>
                  <Text style={[st.progDotTxt, { color: done?'#000':col }]}>{i+1}</Text>
                </View>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                  style={[st.progName, { color:darkMode?'#fff':'#222244' }]}
                >{lc.name}</Text>
                <Text style={[st.progPct,  { color:col }]}>{lc.discount}%</Text>
                  {done && <CheckCircle2 size={10} color="#2ecc71" strokeWidth={2.5} />}
              </View>
            );
          })}
          <Text style={[st.progSummary, { color:T.sub }]}>{levelsCleared} / 5 levels cleared</Text>
        </View>
      </View>

      {/* ── BOTTOM: Buttons ── */}
      <View style={[st.botZone, { height: BOT_H }]}> 
        <TouchableOpacity style={[st.retryBtn, {
          backgroundColor:neon,
          shadowColor:neon, shadowOffset:{width:0,height:0},
          shadowOpacity:darkMode?0.9:0.4, shadowRadius:14, elevation:10,
        }]} onPress={() => {
          onActivity?.();
          onCoupon();
        }}>
          <View style={st.retryContent}>
            {canClaimCoupon ? (
              <Ticket size={14} color="#fff" strokeWidth={2.5} />
            ) : (
              <Frown size={14} color="#fff" strokeWidth={2.5} />
            )}
            <Text style={st.retryTxt}>{canClaimCoupon ? 'GENERATE COUPON' : 'BETTER LUCK NEXT TIME'}</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={[st.menuBtn, {
          backgroundColor:T.menuBg, borderColor:T.menuBord, borderWidth:1,
        }]} onPress={() => {
          onActivity?.();
          onMenu();
        }}>
          <Text style={[st.menuTxt, { color:T.menuTxt }]}>MAIN MENU</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const bg = darkMode ? BG_DARK : BG_LIGHT;
  if (bg) return <ImageBackground source={bg} style={{ flex:1 }} resizeMode="cover">{inner}</ImageBackground>;
  return inner;
}

const st = StyleSheet.create({
  canvas: { width: SW, height: SH },
  topZone: { alignItems:'center', justifyContent:'center', gap:6, paddingHorizontal:20, paddingVertical:14 },
  title: { fontFamily:'monospace', fontSize:24, fontWeight:'900', color:'#c00e22', letterSpacing:3, textAlign:'center', lineHeight:28 },
  playerName:{ fontFamily:'monospace', fontSize:12, fontWeight:'700', letterSpacing:1, textAlign:'center' },
  scoreRow:  { fontFamily:'monospace', fontSize:10, textAlign:'center', lineHeight:16 },

  midZone: { flexDirection:'row', paddingHorizontal:16, gap:12, alignItems:'center' },

  coupon: { flex:1.2, padding:14, alignItems:'center', gap:6 },
  couponTitle:{ fontFamily:'monospace', fontSize:9, letterSpacing:3 },
  couponPct:  { fontFamily:'monospace', fontSize:36, fontWeight:'900', letterSpacing:2 },
  codeBox:    { paddingHorizontal:20, paddingVertical:7, borderWidth:1 },
  codeText:   { fontFamily:'monospace', fontSize:18, fontWeight:'900', letterSpacing:4 },
  couponSub:  { fontFamily:'monospace', fontSize:8 },
  noDiscTxt:  { fontFamily:'monospace', fontSize:11, textAlign:'center', lineHeight:18 },

  progressSide: { flex:1, gap:6 },
  progressTitle:{ fontFamily:'monospace', fontSize:9, fontWeight:'900', letterSpacing:3, textAlign:'center' },
  progRow: {
    flexDirection:'row', alignItems:'center',
    paddingHorizontal:8, paddingVertical:5, gap:8,
  },
  progDot:    { width:22, height:22, alignItems:'center', justifyContent:'center' },
  progDotTxt: { fontFamily:'monospace', fontSize:9, fontWeight:'900' },
  progName:   { fontFamily:'monospace', fontSize:8, flex:1 },
  progPct:    { fontFamily:'monospace', fontSize:9, fontWeight:'900' },
  progSummary:{ fontFamily:'monospace', fontSize:8, textAlign:'center', letterSpacing:2 },

  botZone: { flexDirection:'row', alignItems:'center', justifyContent:'center', paddingHorizontal:16, gap:12 },
  retryBtn: { flex:1, maxWidth:300, borderRadius:10, paddingVertical:13, alignItems:'center' },
  retryContent: { flexDirection:'row', alignItems:'center', gap:8 },
  retryTxt: { color:'#fff', fontFamily:'monospace', fontSize:12, fontWeight:'900', letterSpacing:2 },
  menuBtn:  { flex:0.5, borderRadius:10, paddingVertical:13, alignItems:'center' },
  menuTxt:  { fontFamily:'monospace', fontSize:11, letterSpacing:2 },
});

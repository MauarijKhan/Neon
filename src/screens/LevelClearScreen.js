import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, ImageBackground,
} from 'react-native';
import {
  Trophy,
  Star,
  CheckCircle2,
  FlagTriangleRight,
  Ticket,
  ArrowRight,
} from 'lucide-react-native';
import ShoeSprite from '../components/ShoeSprite';
import QRCode from '../components/QRCode';
import { LEVEL_CONFIGS } from '../constants/gameConfig';

const { width: SW, height: SH } = Dimensions.get('window');

let BG_DARK  = null;
let BG_LIGHT = null;
try { BG_DARK  = require('../../assets/bg_dark.png');  } catch(_) {}
try { BG_LIGHT = require('../../assets/bg_light.png'); } catch(_) {}

export default function LevelClearScreen({ level, score, onNext, onCoupon, onMenu, darkMode, onActivity }) {
  const cfg    = LEVEL_CONFIGS[level];
  const isLast = level === LEVEL_CONFIGS.length - 1;
  const nextCfg = !isLast ? LEVEL_CONFIGS[level + 1] : null;
  const neon   = darkMode ? cfg.neonTheme : cfg.pastelTheme;

  const T = darkMode ? {
    overlay:'#0a0015bb', card:'#0d002299', txt:'#fff', sub:'#aaaacc',
    shopBg:'#f9c13f', shopTxt:'#000',
    menuBg:'#0d002299', menuBord:'#444', menuTxt:'#888',
    fallback:'#0a0015',
  } : {
    overlay:'#FFF0F8cc', card:'#ffffffdd', txt:'#222244', sub:'#665577',
    shopBg:'#f9c13f', shopTxt:'#222244',
    menuBg:'#f0e8ffcc', menuBord:'#ccc', menuTxt:'#446',
    fallback:'#FFF0F8',
  };

  // Fixed zones: top title bar, centre content row, bottom nav
  const TITLE_H  = Math.round(SH * 0.22);
  const NAV_H    = Math.round(SH * 0.16);
  const BODY_H   = SH - TITLE_H - NAV_H;

  const inner = (
    <View
      style={[st.canvas, { backgroundColor: (BG_DARK||BG_LIGHT)?'transparent':T.fallback }]}
      onStartShouldSetResponderCapture={() => {
        onActivity?.();
        return false;
      }}
    >
      <View style={[StyleSheet.absoluteFill, { backgroundColor: T.overlay }]} />

      {/* ── TITLE BAR ── */}
      <View style={[st.titleBar, { height: TITLE_H }]}
      >
        <View style={st.headerRow}>
          {isLast ? (
            <Trophy size={18} color="#f9c13f" strokeWidth={2.5} />
          ) : (
            <Star size={18} color="#f9c13f" strokeWidth={2.5} />
          )}
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={[st.header, {
              color:'#f9c13f',
              textShadowColor: darkMode?'#f9c13f':'transparent',
              textShadowRadius:20, textShadowOffset:{width:0,height:0},
            }]}
          >
            {isLast ? 'NEON BOSS DEFEATED!' : `LEVEL ${level+1} COMPLETE!`}
          </Text>
        </View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[st.subScore, { color: T.sub }]}
        >
          SCORE  <Text style={{ color:darkMode?'#f9c13f':'#f9753f', fontWeight:'900' }}>{score}</Text>
        </Text>
      </View>

      {/* ── BODY ROW ── */}
      <View style={[st.bodyRow, { height: BODY_H }]}
      >

        {/* COUPON CARD */}
        <View style={[st.couponCard, {
          backgroundColor: T.card,
          borderColor: neon, borderWidth:2,
          shadowColor:neon, shadowOffset:{width:0,height:0},
          shadowOpacity:darkMode?0.7:0.2, shadowRadius:16, elevation:10,
        }]}
        >
          <View style={[st.couponHeader, { backgroundColor: neon }]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={st.couponHeaderTxt}
            >LEVEL {level+1} COMPLETE!</Text>
          </View>
          <View style={st.shoeArea}
          >
            <ShoeSprite dir="right" mouthPct={70} size={56} color={neon} darkMode={darkMode} />
          </View>
          <Text style={[st.youWon, { color:T.sub }]}
          >YOU WON A DISCOUNT VOUCHER!</Text>
          <View style={[st.codeBox, {
            backgroundColor: darkMode?'#1a003566':'#FFF0F8',
            borderColor:neon, borderWidth:2, borderStyle:'dashed',
          }]}
          >
            <Text style={[st.codeText, {
              color:neon,
              ...(darkMode?{textShadowColor:neon,textShadowRadius:12,textShadowOffset:{width:0,height:0}}:{}),
            }]}
            >{cfg.code}</Text>
            <Text style={[st.codePct, { color:neon }]}
            >{cfg.discount}% OFF</Text>
          </View>
          {isLast && (
            <View style={st.qrWrap}
            >
              <View style={{ backgroundColor:'#fff', padding:4, borderRadius:4 }}
              >
                <QRCode color="#000" cellSize={3} />
              </View>
              <Text style={[st.qrSub, { color:T.sub }]}
              >neonfootwear.com/50off</Text>
            </View>
          )}
        </View>

        {/* 5 LEVEL DOTS */}
        <View style={st.levelDots}
        >
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={[st.levelDotsTitle, { color:darkMode?'#03b4d8':'#f9753f' }]}
          >5 LEVELS</Text>
          {LEVEL_CONFIGS.map((lc, i) => {
            const col    = darkMode ? lc.neonTheme : lc.pastelTheme;
            const done   = i <= level;
            const isCurr = i === level;
            return (
              <View key={i} style={[st.levelDotRow, {
                borderColor: col,
                borderWidth: isCurr ? 2 : 1,
                backgroundColor: done ? col+'33' : (darkMode?'#0a002066':'#fff6'),
                shadowColor: isCurr?col:'transparent',
                shadowOffset:{width:0,height:0}, shadowOpacity:isCurr?0.8:0, shadowRadius:8, elevation:isCurr?5:0,
              }]}
              >
                <Text style={[st.dotNum,  { color:col }]}
                >{i+1}</Text>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                  style={[st.dotName, { color:darkMode?'#fff':'#222244' }]}
                >{lc.name}</Text>
                <Text style={[st.dotPct,  { color:col }]}
                >{lc.discount}%</Text>
                {done && <CheckCircle2 size={10} color="#2ecc71" strokeWidth={2.5} />}
              </View>
            );
          })}
        </View>

      </View>

      {/* ── NAV BAR ── */}
      <View style={[st.navBar, { height: NAV_H }]}
      >
        <TouchableOpacity style={[st.nextBtn, {
          backgroundColor: isLast ? '#f9c13f' : (darkMode ? nextCfg.neonTheme : nextCfg.pastelTheme),
          shadowColor: isLast ? '#f9c13f' : (darkMode ? nextCfg.neonTheme : nextCfg.pastelTheme),
          shadowOffset:{width:0,height:0}, shadowOpacity:darkMode?0.8:0.3, shadowRadius:12, elevation:8,
        }]} onPress={() => {
          onActivity?.();
          if (isLast) onMenu();
          else onNext();
        }}
        >
          <View style={st.buttonLabelRow}>
            {isLast ? (
              <FlagTriangleRight size={14} color={darkMode ? '#000' : '#fff'} strokeWidth={2.5} />
            ) : (
              <ArrowRight size={14} color={darkMode ? '#000' : '#fff'} strokeWidth={2.5} />
            )}
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={[st.nextBtnTxt, { color:darkMode?'#000':'#fff' }]}
            >{isLast ? 'MAIN MENU' : `LEVEL ${level+2}: ${nextCfg.name}`}</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={[st.menuBtn, {
          backgroundColor:'#f9753f', borderColor:'#f9753f', borderWidth:1,
          shadowColor:'#f9753f', shadowOffset:{width:0,height:0}, shadowOpacity:darkMode?0.9:0.4, shadowRadius:12, elevation:8,
        }]} onPress={() => {
          onActivity?.();
          onCoupon();
        }}
        >
          <View style={st.buttonLabelRow}>
            <Ticket size={14} color="#fff" strokeWidth={2.5} />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={[st.menuBtnTxt, { color:'#fff' }]}
            >GENERATE COUPON</Text>
          </View>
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
  titleBar: { justifyContent:'center', alignItems:'center', paddingHorizontal:20, gap:4 },
  headerRow: { flexDirection:'row', alignItems:'center', gap:8 },
  header: { fontFamily:'monospace', fontSize:18, fontWeight:'900', letterSpacing:2 },
  subScore:{ fontFamily:'monospace', fontSize:11 },

  bodyRow: { flexDirection:'row', paddingHorizontal:14, gap:12, alignItems:'stretch' },

  couponCard: { flex:1.1, borderRadius:10, overflow:'hidden', alignItems:'center' },
  couponHeader: { width:'100%', paddingVertical:5, alignItems:'center' },
  couponHeaderTxt: { fontFamily:'monospace', fontSize:9, fontWeight:'900', color:'#fff', letterSpacing:1 },
  shoeArea:   { paddingVertical:6, alignItems:'center' },
  youWon:     { fontFamily:'monospace', fontSize:7, textAlign:'center', marginBottom:4 },
  codeBox:    { width:'92%', padding:7, alignItems:'center', borderRadius:8, marginBottom:6 },
  codeText:   { fontFamily:'monospace', fontSize:15, fontWeight:'900', letterSpacing:3 },
  codePct:    { fontFamily:'monospace', fontSize:12, fontWeight:'900' },
  qrWrap:     { alignItems:'center', gap:4, marginTop:4 },
  qrSub:      { fontFamily:'monospace', fontSize:7 },

  levelDots:  { flex:1, justifyContent:'space-between', paddingVertical:4 },
  levelDotsTitle: { fontFamily:'monospace', fontSize:9, fontWeight:'900', letterSpacing:2, textAlign:'center', marginBottom:4 },
  levelDotRow: {
    flexDirection:'row', alignItems:'center',
    borderRadius:6, paddingHorizontal:8, paddingVertical:5, gap:8,
  },
  dotNum:  { fontFamily:'monospace', fontSize:10, fontWeight:'900', width:16 },
  dotName: { fontFamily:'monospace', fontSize:8, flex:1 },
  dotPct:  { fontFamily:'monospace', fontSize:9, fontWeight:'900' },

  navBar: { flexDirection:'row', alignItems:'center', justifyContent:'center', gap:12, paddingHorizontal:20 },
  nextBtn:    { flex:1, borderRadius:10, paddingVertical:12, alignItems:'center', maxWidth:340 },
  buttonLabelRow: { flexDirection:'row', alignItems:'center', gap:6 },
  nextBtnTxt: { fontFamily:'monospace', fontSize:12, fontWeight:'900', letterSpacing:1 },
  menuBtn:    { flex:0.65, borderRadius:10, paddingVertical:12, alignItems:'center' },
  menuBtnTxt: { fontFamily:'monospace', fontSize:11, letterSpacing:2 },
});

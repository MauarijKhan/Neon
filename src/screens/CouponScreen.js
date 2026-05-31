import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, ImageBackground,
} from 'react-native';
import QRCode from '../components/QRCode';

const { width: SW, height: SH } = Dimensions.get('window');

let BG_DARK  = null;
let BG_LIGHT = null;
try { BG_DARK  = require('../../assets/bg_dark.png');  } catch(_) {}
try { BG_LIGHT = require('../../assets/bg_light.png'); } catch(_) {}

export default function CouponScreen({ coupon, score, onMenu, darkMode, onActivity }) {
  const earned = !!coupon?.earned;
  const discount = coupon?.discount ?? 0;
  const code = coupon?.code ?? '';
  const level = coupon?.level ?? 0;
  const neon = earned ? '#f9753f' : (darkMode ? '#888' : '#665577');

  const T = darkMode ? {
    overlay:'#0a0015cc', card:'#0d002299', txt:'#fff', sub:'#aaaacc', fallback:'#0a0015',
    menuBg:'#f9753f', menuBord:'#f9753f', menuTxt:'#000',
  } : {
    overlay:'#FFF0F8cc', card:'#ffffffdd', txt:'#222244', sub:'#665577', fallback:'#FFF0F8',
    menuBg:'#f9753f', menuBord:'#f9753f', menuTxt:'#000',
  };

  const inner = (
    <View
      style={[st.canvas, { backgroundColor:(BG_DARK||BG_LIGHT)?'transparent':T.fallback }]}
      onStartShouldSetResponderCapture={() => {
        onActivity?.();
        return false;
      }}
    > 
      <View style={[StyleSheet.absoluteFill, { backgroundColor: T.overlay }]} />
      <View style={[st.card, { borderColor: earned ? neon : T.sub, backgroundColor: T.card }]}> 
        {earned ? (
          <>
            <Text style={[st.title, { color: neon }]}>COUPON QR</Text>
            <Text style={[st.sub, { color: T.sub }]}>Scan this code at checkout</Text>
            <View style={st.qrWrap}>
              <QRCode color="#000" cellSize={4} />
            </View>
            <Text style={[st.code, { color: neon }]}>{code}</Text>
            <Text style={[st.pct, { color: neon }]}>{discount}% OFF</Text>
            <Text style={[st.info, { color: T.sub }]}>Score: {score} · Level {level + 1}</Text>
            <Text style={[st.url, { color: T.sub }]}>neonfootwear.com</Text>
          </>
        ) : (
          <>
            <Text style={[st.title, { color: T.sub }]}>BETTER LUCK NEXT TIME</Text>
            <Text style={[st.sub, { color: T.sub, textAlign:'center', lineHeight:16 }]}>No coupon unlocked yet. Clear a level to earn a discount.</Text>
            <View style={[st.noCouponBadge, { borderColor: T.sub }]}> 
              <Text style={[st.noCouponText, { color: T.sub }]}>NO COUPON AVAILABLE</Text>
            </View>
            <Text style={[st.info, { color: T.sub }]}>Score: {score}</Text>
          </>
        )}
      </View>
      <TouchableOpacity style={[st.menuBtn, { backgroundColor: T.menuBg, borderColor: T.menuBord }]} onPress={() => {
        onActivity?.();
        onMenu();
      }}>
        <Text style={[st.menuTxt, { color: T.menuTxt }]}>BACK TO MENU</Text>
      </TouchableOpacity>
    </View>
  );

  const bg = darkMode ? BG_DARK : BG_LIGHT;
  if (bg) return <ImageBackground source={bg} style={{ flex:1 }} resizeMode="cover">{inner}</ImageBackground>;
  return inner;
}

const st = StyleSheet.create({
  canvas: { width: SW, height: SH, alignItems:'center', justifyContent:'center', gap:18 },
  card: { width: Math.min(SW * 0.72, 820), padding:24, borderWidth:2, borderRadius:18, alignItems:'center', gap:10 },
  title: { fontFamily:'monospace', fontSize:26, fontWeight:'900', letterSpacing:3 },
  sub: { fontFamily:'monospace', fontSize:11, letterSpacing:2 },
  qrWrap: { backgroundColor:'#fff', padding:10, borderRadius:12 },
  code: { fontFamily:'monospace', fontSize:28, fontWeight:'900', letterSpacing:4 },
  pct: { fontFamily:'monospace', fontSize:18, fontWeight:'900', letterSpacing:3 },
  info: { fontFamily:'monospace', fontSize:11 },
  url: { fontFamily:'monospace', fontSize:10, letterSpacing:2 },
  noCouponBadge: { borderWidth:1, borderRadius:12, paddingVertical:10, paddingHorizontal:16 },
  noCouponText: { fontFamily:'monospace', fontSize:11, fontWeight:'900', letterSpacing:2 },
  menuBtn: { borderWidth:1, borderRadius:12, paddingVertical:14, paddingHorizontal:24 },
  menuTxt: { fontFamily:'monospace', fontSize:12, fontWeight:'900', letterSpacing:2 },
});

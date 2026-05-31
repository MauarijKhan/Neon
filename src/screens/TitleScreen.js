import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Dimensions, Switch, ImageBackground,
} from 'react-native';
import {
  Moon,
  SunMedium,
  Footprints,
  Ticket,
  ShoppingCart,
  Star,
  ArrowRight,
} from 'lucide-react-native';
import ShoeSprite from '../components/ShoeSprite';
import { LEVEL_CONFIGS } from '../constants/gameConfig';

// Fixed 16:9 landscape canvas
const { width: SW, height: SH } = Dimensions.get('window');
const W = SW;
const H = SH;

let BG_DARK  = null;
let BG_LIGHT = null;
try { BG_DARK  = require('../../assets/bg_dark.png');  } catch(_) {}
try { BG_LIGHT = require('../../assets/bg_light.png'); } catch(_) {}

export default function TitleScreen({ onStart, darkMode, onToggleDark, onActivity }) {
  const [name, setName] = useState('');

  const T = darkMode ? {
    overlay:  '#0a0015cc',
    card:     '#0d002299',
    cardBord: '#c00e22',
    txt:      '#ffffff',
    sub:      '#aaaacc',
    inputBg:  '#1a003599',
    inputBord:'#c00e2288',
    playBg:   '#f9753f',
    playTxt:  '#ffffff',
    featureBg:'#0d002299',
    fallback:  '#0a0015',
    badgeBg:  '#0a002588',
  } : {
    overlay:  '#FFF0F8cc',
    card:     '#FFE4F0cc',
    cardBord: '#f684af',
    txt:      '#222244',
    sub:      '#665577',
    inputBg:  '#ffffffcc',
    inputBord:'#f684af88',
    playBg:   '#f684af',
    playTxt:  '#ffffff',
    featureBg:'#FFE4F0cc',
    fallback:  '#FFF0F8',
    badgeBg:  '#ffffff88',
  };

  // Row heights as fractions of H
  const TOP_H     = Math.round(H * 0.22);
  const MID_H     = Math.round(H * 0.52);
  const BOTTOM_H  = H - TOP_H - MID_H;

  const neonColors = ['#f9753f', '#03b4d8', '#f684af'];

  const inner = (
    <View
      style={[st.canvas, { backgroundColor: (BG_DARK||BG_LIGHT) ? 'transparent' : T.fallback }]}
      onStartShouldSetResponderCapture={() => {
        onActivity?.();
        return false;
      }}
    >
      {/* dim overlay over BG image */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: T.overlay }]} />

      {/* ── ROW 1: LOGO + TOGGLE ── */}
      <View style={[st.topRow, { height: TOP_H }]}
      >
        <View style={st.logoArea}
        >
          <View style={st.logoLine}
          >
            {['NEON ', 'SNEAKER ', 'SAFARI'].map((w, i) => (
              <Text
                key={i}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={[st.logoWord, {
                  color: neonColors[i],
                  textShadowColor: darkMode ? neonColors[i] : 'transparent',
                  textShadowRadius: 16, textShadowOffset: { width:0, height:0 },
                }]}
              >{w}</Text>
            ))}
          </View>
          <View style={[st.taglineWrap, { borderColor: '#f9c13f' }]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={[st.tagline, {
                color: '#f9c13f',
                textShadowColor: darkMode ? '#f9c13f' : 'transparent',
                textShadowRadius: 8, textShadowOffset: { width:0, height:0 },
              }]}
            >PLAY  •  WIN  •  GET DISCOUNT</Text>
          </View>
        </View>

        {/* Shoe decorations */}
        <View style={st.logoDeco}
        >
          <ShoeSprite dir="right" mouthPct={60} size={40} color="#03b4d8" darkMode={darkMode} />
        </View>
        <View style={[st.logoDeco, { transform:[{scaleX:-1}] }]}
        >
          <ShoeSprite dir="right" mouthPct={60} size={40} color="#f9c13f" darkMode={darkMode} />
        </View>

        {/* Toggle */}
        <View style={[st.toggleWrap, { backgroundColor: T.card, borderColor: T.cardBord, borderWidth:1, borderRadius:20 }]}
        >
          {darkMode ? (
            <Moon size={14} color={T.sub} strokeWidth={2.5} />
          ) : (
            <SunMedium size={14} color={T.sub} strokeWidth={2.5} />
          )}
          <Switch
            value={darkMode}
            onValueChange={() => {
              onActivity?.();
              onToggleDark();
            }}
            trackColor={{ false:'#f684af', true:'#c00e2255' }}
            thumbColor={darkMode ? '#c00e22' : '#f684af'}
          />
        </View>
      </View>

      {/* ── ROW 2: LEVEL BADGES  +  NAME/PLAY ── */}
      <View style={[st.midRow, { height: MID_H }]}
      >
        {/* Level badge strip — 5 cards side by side */}
        <View style={st.badgeStrip}
        >
          {LEVEL_CONFIGS.map((lc, i) => {
            const col = darkMode ? lc.neonTheme : lc.pastelTheme;
            return (
              <View key={i} style={[st.badge, {
                backgroundColor: T.badgeBg,
                borderColor: col, borderWidth: 1.5,
                shadowColor: col,
                shadowOffset:{width:0,height:0}, shadowOpacity:darkMode?0.7:0.2, shadowRadius:8, elevation:4,
              }]}
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                  style={[st.badgeLvl,  { color: col }]}
                >LVL {i+1}</Text>
                <ShoeSprite dir="right" mouthPct={50} size={22} color={col} darkMode={darkMode} />
                <Text style={[st.badgeName, { color: T.sub }]} numberOfLines={2}
                >{lc.name}</Text>
                <Text style={[st.badgePct,  { color: col }]}
                >{lc.discount}%{`\n`}OFF</Text>
              </View>
            );
          })}
        </View>

        {/* Divider */}
        <View style={[st.divider, { backgroundColor: T.cardBord + '44' }]} />

        {/* Name + Play */}
        <View style={st.inputArea}
        >
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={[st.inputLabel, { color: T.sub }]}
          >ENTER YOUR NAME</Text>
          <TextInput
            style={[st.input, { backgroundColor: T.inputBg, borderColor: T.inputBord, color: T.txt }]}
            placeholder="YOUR NAME..."
            placeholderTextColor={T.sub}
            value={name}
            onChangeText={t => {
              onActivity?.();
              setName(t.toUpperCase());
            }}
            maxLength={14}
            autoCapitalize="characters"
            returnKeyType="done"
            onSubmitEditing={() => {
              onActivity?.();
              onStart(name.trim() || 'PLAYER');
            }}
          />
          <TouchableOpacity
            style={[st.playBtn, {
              backgroundColor: T.playBg,
              shadowColor: T.playBg, shadowOffset:{width:0,height:0},
              shadowOpacity: darkMode?0.9:0.5, shadowRadius:16, elevation:10,
            }]}
            activeOpacity={0.8}
            onPress={() => {
              onActivity?.();
              onStart(name.trim() || 'PLAYER');
            }}
          >
            <View style={st.playBtnContent}>
              <ArrowRight size={14} color={T.playTxt} strokeWidth={2.5} />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={[st.playBtnTxt, { color: T.playTxt }]}
              >START GAME</Text>
            </View>
          </TouchableOpacity>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={[st.hint, { color: T.sub }]}
          >Swipe to move · Eat all dots to win!</Text>
        </View>
      </View>

      {/* ── ROW 3: FEATURE STRIP ── */}
      <View style={[st.featureRow, { height: BOTTOM_H, backgroundColor: T.featureBg, borderTopColor: T.cardBord, borderTopWidth:1 }]}
      >
        {[
          { icon: Footprints, title:'FUN GAMEPLAY',    sub:'5 exciting levels' },
          { icon: Ticket,     title:'WIN VOUCHERS',     sub:'Discount each level' },
          { icon: ShoppingCart, title:'SHOP ONLINE',    sub:"neonfootwear.com" },
          { icon: Star,       title:'STYLISH FOOTWEAR', sub:'Kids & adults' },
        ].map((f, i) => (
          <View key={i} style={st.featureItem}
          >
            <f.icon size={20} color={darkMode ? '#03b4d8' : '#f9753f'} strokeWidth={2.3} />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={[st.featureTitle, { color: darkMode?'#03b4d8':'#f9753f' }]}
            >{f.title}</Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={[st.featureSub,   { color: T.sub }]}
            >{f.sub}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const bg = darkMode ? BG_DARK : BG_LIGHT;
  if (bg) return <ImageBackground source={bg} style={{ flex:1 }} resizeMode="cover">{inner}</ImageBackground>;
  return inner;
}

const st = StyleSheet.create({
  canvas: { width: W, height: H },
  topRow: {
    flexDirection:'row', alignItems:'center',
    paddingHorizontal:16, gap:12,
  },
  logoArea:   { flex:1, justifyContent:'center' },
  logoLine:   { flexDirection:'row', flexWrap:'nowrap', alignItems:'center' },
  logoWord:   { fontFamily:'monospace', fontSize:24, fontWeight:'900', letterSpacing:2 },
  taglineWrap:{ borderTopWidth:1, borderBottomWidth:1, marginTop:4, paddingVertical:2, alignSelf:'flex-start' },
  tagline:    { fontFamily:'monospace', fontSize:9, fontWeight:'700', letterSpacing:3 },

  logoDeco:   { width:44, alignItems:'center' },
  toggleWrap: { flexDirection:'row', alignItems:'center', paddingHorizontal:10, paddingVertical:6, gap:6 },

  midRow: {
    flexDirection:'row', alignItems:'stretch',
    paddingHorizontal:12, paddingVertical:6, gap:10,
  },

  badgeStrip: {
    flex:1, flexDirection:'row', gap:6, alignItems:'stretch',
  },
  badge: {
    flex:1, borderRadius:10, padding:8,
    alignItems:'center', justifyContent:'space-around',
  },
  badgeLvl:  { fontFamily:'monospace', fontSize:8,  fontWeight:'900', letterSpacing:1 },
  badgeName: { fontFamily:'monospace', fontSize:6.5, textAlign:'center', lineHeight:9 },
  badgePct:  { fontFamily:'monospace', fontSize:11, fontWeight:'900', textAlign:'center', lineHeight:14 },

  divider: { width:1.5, marginVertical:4 },

  inputArea: {
    width: SW * 0.28, justifyContent:'center', gap:10,
  },
  inputLabel: { fontFamily:'monospace', fontSize:9, letterSpacing:3, textAlign:'center' },
  input: {
    borderWidth:1.5, borderRadius:8,
    fontFamily:'monospace', fontSize:13, letterSpacing:2,
    paddingHorizontal:12, paddingVertical:10, textAlign:'center',
  },
  playBtn:    { borderRadius:10, paddingVertical:14, alignItems:'center' },
  playBtnContent: { flexDirection:'row', alignItems:'center', gap:6 },
  playBtnTxt: { fontFamily:'monospace', fontSize:14, fontWeight:'900', letterSpacing:3 },
  hint:       { fontFamily:'monospace', fontSize:8, textAlign:'center', letterSpacing:1 },

  featureRow: {
    flexDirection:'row', alignItems:'center',
    paddingHorizontal:16,
  },
  featureItem:  { flex:1, alignItems:'center', gap:2 },
  featureTitle: { fontFamily:'monospace', fontSize:7, fontWeight:'900', textAlign:'center', letterSpacing:0.5 },
  featureSub:   { fontFamily:'monospace', fontSize:6, textAlign:'center' },
});

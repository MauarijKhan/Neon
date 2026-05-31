import React, { useEffect, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, Dimensions,
  Pressable, Animated, Easing, Image, ImageBackground,
} from 'react-native';
import ShoeSprite from '../components/ShoeSprite';

const { width: SW, height: SH } = Dimensions.get('window');

const LOGO = require('../../assets/logo.png');
const IDLE_BG = require('../../assets/idle-bg.png');

const SHOE_COUNT = 40;
const MIN_SIZE = 24;
const MAX_SIZE = 54;
const MIN_DISTANCE = Math.min(SW, SH) * 0.38;
const MAX_DISTANCE = Math.min(SW, SH) * 0.98;

const NEON = ['#f684af', '#f9753f', '#f9c13f', '#03b4d8', '#c00e22'];

function makeShoes() {
  return Array.from({ length: SHOE_COUNT }, (_, i) => {
    const angle = (Math.PI * 2 * i) / SHOE_COUNT + (i % 2 ? 0.25 : 0);
    const distance = MIN_DISTANCE + (i % 4) * ((MAX_DISTANCE - MIN_DISTANCE) / 3);
    const size = MIN_SIZE + (i % 5) * ((MAX_SIZE - MIN_SIZE) / 4);
    const duration = 5200 + (i % 6) * 420;
    const delay = i * 140;
    return { angle, distance, size, duration, delay, color: NEON[i % NEON.length] };
  });
}

export default function IdleScreen({ onContinue, darkMode, onActivity }) {
  const shoes = useMemo(() => makeShoes(), []);
  const progressRef = useRef([]);
  if (progressRef.current.length !== shoes.length) {
    progressRef.current = shoes.map(() => new Animated.Value(0));
  }
  const progress = progressRef.current;

  useEffect(() => {
    const animations = progress.map((val, i) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(shoes[i].delay),
          Animated.timing(val, {
            toValue: 1,
            duration: shoes[i].duration,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(val, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      );
    });

    animations.forEach(a => a.start());
    return () => animations.forEach(a => a.stop());
  }, [progress, shoes]);

  const T = darkMode ? {
    bg: '#060010',
    glowA: '#2a0055',
    glowB: '#001c2e',
    txt: '#ffffff',
    sub: '#aaaacc',
  } : {
    bg: '#FFF2F8',
    glowA: '#FFD6E7',
    glowB: '#D7F4FF',
    txt: '#222244',
    sub: '#665577',
  };

  const inner = (
    <Pressable
      style={[st.root, { backgroundColor: 'transparent' }]}
      onPress={() => {
        onActivity?.();
        onContinue();
      }}
    >
      <View style={[st.glow, st.glowA, { backgroundColor: T.glowA }]} />
      <View style={[st.glow, st.glowB, { backgroundColor: T.glowB }]} />

      {shoes.map((s, i) => {
        const x = Math.cos(s.angle) * s.distance;
        const y = Math.sin(s.angle) * s.distance;
        const tx = progress[i].interpolate({ inputRange: [0, 1], outputRange: [0, x] });
        const ty = progress[i].interpolate({ inputRange: [0, 1], outputRange: [0, y] });
        const op = progress[i].interpolate({
          inputRange: [0, 0.1, 0.9, 1],
          outputRange: [0, 1, 1, 0],
        });
        const sc = progress[i].interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.1] });

        return (
          <Animated.View
            key={`shoe-${i}`}
            style={{
              position: 'absolute',
              left: SW / 2 - s.size / 2,
              top: SH / 2 - s.size / 2,
              opacity: op,
              transform: [{ translateX: tx }, { translateY: ty }, { scale: sc }],
            }}
          >
            <ShoeSprite dir="right" size={s.size} color={s.color} darkMode={darkMode} />
          </Animated.View>
        );
      })}

      <View style={st.center}>
        <View style={[st.logoWrap, { backgroundColor: darkMode ? '#000000' : '#ffffff' }]}
        >
          <Image source={LOGO} style={st.logo} resizeMode="contain" />
        </View>
        <Text style={[st.tapTxt, { color: T.sub }]}
        >TAP TO START</Text>
      </View>
    </Pressable>
  );

  if (IDLE_BG) {
    return (
      <ImageBackground source={IDLE_BG} style={[st.root, { backgroundColor: T.bg }]} resizeMode="cover">
        {inner}
      </ImageBackground>
    );
  }
  return inner;
}

const st = StyleSheet.create({
  root: { width: SW, height: SH, overflow: 'hidden' },
  glow: {
    position: 'absolute',
    width: Math.min(SW, SH) * 1.1,
    height: Math.min(SW, SH) * 1.1,
    borderRadius: Math.min(SW, SH) * 0.55,
    opacity: 0.35,
  },
  glowA: { left: -SW * 0.2, top: -SH * 0.25 },
  glowB: { right: -SW * 0.2, bottom: -SH * 0.2 },
  center: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 12 },
  logoWrap: {
    paddingVertical: 6,
    paddingHorizontal: 0,
    borderRadius: 16,
    shadowColor: '#000000',
    shadowOpacity: 0.6,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  logo: { width: Math.min(SW * 0.5, 520), height: Math.min(SH * 0.28, 240) },
  tapTxt: { fontFamily: 'monospace', fontSize: 12, letterSpacing: 3 },
});

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { LEVEL_CONFIGS } from './src/constants/gameConfig';
import { playLoop, stopSound, unloadAudio } from './src/constants/audio';
import IdleScreen       from './src/screens/IdleScreen';
import TitleScreen      from './src/screens/TitleScreen';
import GameScreen       from './src/screens/GameScreen';
import LevelClearScreen from './src/screens/LevelClearScreen';
import CouponScreen     from './src/screens/CouponScreen';
import GameOverScreen   from './src/screens/GameOverScreen';

const INACTIVITY_MS = 30000;

export default function App() {
  const [screen, setScreen]         = useState('idle');
  const [level, setLevel]           = useState(0);
  const [playerName, setPlayerName] = useState('PLAYER');
  const [lastScore, setLastScore]   = useState(0);
  const [couponInfo, setCouponInfo] = useState({ earned: false, level: 0, code: '', discount: 0 });
  const [darkMode, setDarkMode]     = useState(true);
  const musicRef = useRef({ track: null, level: null });
  const inactivityRef = useRef(null);

  const clearInactivityTimer = useCallback(() => {
    if (inactivityRef.current) {
      clearTimeout(inactivityRef.current);
      inactivityRef.current = null;
    }
  }, []);

  const handleSessionTimeout = useCallback(() => {
    clearInactivityTimer();
    setLevel(0);
    setPlayerName('PLAYER');
    setLastScore(0);
    setCouponInfo({ earned: false, level: 0, code: '', discount: 0 });
    setScreen('idle');
  }, [clearInactivityTimer]);

  const resetInactivityTimer = useCallback(() => {
    clearInactivityTimer();
    if (screen === 'idle') return;
    inactivityRef.current = setTimeout(handleSessionTimeout, INACTIVITY_MS);
  }, [screen, clearInactivityTimer, handleSessionTimeout]);

  const handleStart = useCallback((name) => {
    setPlayerName(name || 'PLAYER');
    setLevel(0);
    setScreen('game');
  }, []);

  const handleLevelClear = useCallback((score) => {
    setLastScore(score);
    setScreen('levelclear');
  }, []);

  const handleGameOver = useCallback((score) => {
    setLastScore(score);
    setScreen('gameover');
  }, []);

  const handleNext = useCallback(() => {
    const next = level + 1;
    if (next >= LEVEL_CONFIGS.length) { setLevel(0); setScreen('title'); }
    else { setLevel(next); setScreen('game'); }
  }, [level]);

  const handleMenu  = useCallback(() => {
    setLevel(0);
    setLastScore(0);
    setCouponInfo({ earned: false, level: 0, code: '', discount: 0 });
    setScreen('title');
  }, []);
  const handleCoupon = useCallback((coupon) => {
    setCouponInfo({
      earned: !!coupon?.earned,
      level: coupon?.level ?? 0,
      code: coupon?.code ?? '',
      discount: coupon?.discount ?? 0,
    });
    setScreen('coupon');
  }, []);

  const sharedProps = { darkMode, onToggleDark: () => setDarkMode(d => !d) };

  useEffect(() => {
    resetInactivityTimer();
    return clearInactivityTimer;
  }, [resetInactivityTimer, clearInactivityTimer]);

  useEffect(() => {
    let alive = true;

    const syncMusic = async () => {
      if (screen === 'game') {
        const shouldRestart = musicRef.current.track !== 'game' || musicRef.current.level !== level;
        if (!shouldRestart) return;
        await stopSound('menu');
        if (!alive) return;
        await playLoop('game');
        musicRef.current = { track: 'game', level };
        return;
      }

      if (musicRef.current.track === 'menu') return;
      await stopSound('game');
      if (!alive) return;
      await playLoop('menu');
      musicRef.current = { track: 'menu', level: null };
    };

    syncMusic();
    return () => { alive = false; };
  }, [screen, level]);

  useEffect(() => {
    return () => {
      unloadAudio();
    };
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar hidden />

      {screen === 'idle' && (
        <IdleScreen onContinue={() => setScreen('title')} darkMode={darkMode} onActivity={resetInactivityTimer} />
      )}
      {screen === 'title' && (
        <TitleScreen onStart={handleStart} onActivity={resetInactivityTimer} {...sharedProps} />
      )}
      {screen === 'game' && (
        <GameScreen
          key={`game-${level}`}
          level={level}
          playerName={playerName}
          onLevelClear={handleLevelClear}
          onGameOver={handleGameOver}
          darkMode={darkMode}
          onActivity={resetInactivityTimer}
        />
      )}
      {screen === 'levelclear' && (
        <LevelClearScreen
          level={level}
          score={lastScore}
          onNext={handleNext}
          onCoupon={() => handleCoupon({
            earned: true,
            level,
            code: LEVEL_CONFIGS[level].code,
            discount: LEVEL_CONFIGS[level].discount,
          })}
          onMenu={handleMenu}
          darkMode={darkMode}
          onActivity={resetInactivityTimer}
        />
      )}
      {screen === 'coupon' && (
        <CouponScreen
          coupon={couponInfo}
          score={lastScore}
          onMenu={handleMenu}
          darkMode={darkMode}
          onActivity={resetInactivityTimer}
        />
      )}
      {screen === 'gameover' && (
        <GameOverScreen
          level={level}
          score={lastScore}
          playerName={playerName}
          onCoupon={() => handleCoupon({
            earned: level > 0,
            level: Math.max(level - 1, 0),
            code: level > 0 ? LEVEL_CONFIGS[level - 1].code : '',
            discount: level > 0 ? LEVEL_CONFIGS[level - 1].discount : 0,
          })}
          onMenu={handleMenu}
          darkMode={darkMode}
          onActivity={resetInactivityTimer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex:1, backgroundColor:'#0a0015' },
});

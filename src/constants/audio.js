import { Audio } from 'expo-av';

const SOURCES = {
  menu: require('../../assets/Sound/menu.mp3'),
  game: require('../../assets/Sound/game.mp3'),
  power: require('../../assets/Sound/power.mp3'),
  dead: require('../../assets/Sound/dead.mp3'),
};

const sounds = {};
let audioModeReady = false;

async function ensureAudioMode() {
  if (audioModeReady) return;
  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    staysActiveInBackground: false,
    shouldDuckAndroid: true,
  });
  audioModeReady = true;
}

async function getSound(key) {
  const existing = sounds[key];
  if (existing) return existing;

  const sound = new Audio.Sound();
  await sound.loadAsync(SOURCES[key]);
  sounds[key] = sound;
  return sound;
}

export async function playLoop(key) {
  await ensureAudioMode();
  const sound = await getSound(key);
  await sound.setIsLoopingAsync(true);
  await sound.replayAsync();
}

export async function playSound(key) {
  await ensureAudioMode();
  const sound = await getSound(key);
  await sound.setIsLoopingAsync(false);
  await sound.replayAsync();
}

export async function stopSound(key) {
  const sound = sounds[key];
  if (!sound) return;

  try {
    await sound.stopAsync();
    await sound.setPositionAsync(0);
  } catch (_) {}
}

export async function unloadAudio() {
  await Promise.all(Object.values(sounds).map(async sound => {
    try {
      await sound.unloadAsync();
    } catch (_) {}
  }));

  Object.keys(sounds).forEach(key => {
    delete sounds[key];
  });
  audioModeReady = false;
}

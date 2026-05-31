# Neon Sneaker Safari
### A Pac-Man style marketing game for Neon Footwear

---

## Project Structure

```
NeonSneakerSafari/
├── App.js                          ← Root navigator
├── app.json                        ← Expo config / Android package
├── src/
│   ├── constants/
│   │   ├── gameConfig.js           ← Maze, levels, ghost config, QR pattern
│   │   └── gameEngine.js           ← Pure JS game logic (no React)
│   ├── components/
│   │   ├── ShoeSprite.js           ← SVG shoe (replace with your real sprite)
│   │   ├── GhostSprite.js          ← SVG ghost with frightened state
│   │   └── QRCode.js               ← Static QR SVG (swap pattern in gameConfig.js)
│   └── screens/
│       ├── TitleScreen.js          ← Start screen + name entry
│       ├── GameScreen.js           ← Main game (maze, HUD, d-pad, swipe)
│       ├── LevelClearScreen.js     ← Coupon card + QR on final level
│       └── GameOverScreen.js       ← Game over + partial discount earned
```

---

## 5 Levels

| Level | Name             | Ghosts | Speed  | Discount |
|-------|-----------------|--------|--------|----------|
| 1     | Street Starter   | 2      | Slow   | 10% OFF  |
| 2     | Neon Alley       | 2      | Medium | 20% OFF  |
| 3     | Sneaker Factory  | 3      | Fast   | 30% OFF  |
| 4     | Hyperdrive       | 3      | Faster | 40% OFF  |
| 5     | Safari Finale    | 4      | Max    | 50% OFF  |

---

## Coupon Codes (Static)

| Level | Code         |
|-------|-------------|
| 1     | NEON10OFF   |
| 2     | NEON20OFF   |
| 3     | NEON30OFF   |
| 4     | NEON40OFF   |
| 5     | NEON50OFF   |

---

## How to Replace the QR Code

Edit `src/constants/gameConfig.js` → `QR_PATTERN` array.
Each row is an array of `1` (dark cell) or `0` (light cell).
Generate a real QR matrix from https://qrcode.io or any QR library and paste it in.

---

## How to Add Your Real Shoe Sprite

Option A — Keep SVG:
- Edit `src/components/ShoeSprite.js`, replace the SVG path/shapes with your design.

Option B — Use an image file:
```js
// In GameScreen.js, replace <ShoeSprite> with:
import { Image } from 'react-native';
<Image source={require('../../assets/shoe.png')} style={{ width: CELL*0.9, height: CELL*0.9 }} />
```
Then drop your `shoe.png` in the `assets/` folder.

---

## Build & Run

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- EAS CLI (for APK): `npm install -g eas-cli`

### Run locally (Expo Go app)
```bash
cd NeonSneakerSafari
npm install
npx expo start
```
Scan the QR code with Expo Go on your Android device.

### Build APK (Android)

**Option 1 — EAS Build (recommended, free tier available)**
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```
This produces a `.apk` you can sideload, or use `--profile production` for Play Store `.aab`.

**Option 2 — Local build (requires Android Studio + SDK)**
```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
# APK at: android/app/build/outputs/apk/release/app-release.apk
```

### EAS Preview profile (already set up in eas.json after `eas build:configure`)
```json
{
  "build": {
    "preview": {
      "android": { "buildType": "apk" }
    }
  }
}
```

---

## Controls

| Input        | Action        |
|-------------|---------------|
| Swipe up     | Move up       |
| Swipe down   | Move down     |
| Swipe left   | Move left     |
| Swipe right  | Move right    |
| D-Pad ▲▼◄►  | Move (touch)  |

---

## Customisation

| What                  | Where                              |
|-----------------------|------------------------------------|
| Level count/speed     | `src/constants/gameConfig.js`      |
| Discount amounts      | `src/constants/gameConfig.js`      |
| Coupon codes          | `src/screens/LevelClearScreen.js`  |
| QR pattern            | `src/constants/gameConfig.js`      |
| Maze layout           | `src/constants/gameConfig.js`      |
| Brand colours         | `LEVEL_CONFIGS[].theme`            |
| App name / package    | `app.json`                         |

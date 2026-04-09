# FitTrack

A full-featured calorie and fitness tracking app built with React Native and Expo. Track your food intake, exercise, weight, and hit your fitness goals — all offline-first with no subscription required.

## Features

- **Food Logging** — Search 1M+ foods via Open Food Facts & USDA databases, or create custom foods
- **Barcode Scanner** — Scan any food barcode for instant nutrition lookup
- **Macro Tracking** — Track protein, carbs, and fat with customizable goals
- **Exercise Logging** — 100+ exercises with MET-based calorie burn calculations
- **Weight Tracking** — Log weight daily with trend charts and BMI tracking
- **Water Tracker** — Track daily water intake with visual glass indicators
- **Recipe Builder** — Create recipes from ingredients with auto-calculated nutrition
- **Smart Goals** — Auto-calculated calorie goals using Mifflin-St Jeor equation
- **Offline-First** — All data stored locally in SQLite, works without internet
- **CSV Export** — Export your food log data for external analysis
- **Dark Mode** — Beautiful dark theme with green accent

## Tech Stack

- **Framework:** React Native + Expo SDK 54
- **Navigation:** Expo Router (file-based routing)
- **Database:** SQLite via expo-sqlite
- **State:** Zustand + MMKV for persistence
- **Charts:** react-native-gifted-charts
- **APIs:** Open Food Facts + USDA FoodData Central

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- EAS CLI (`npm install -g eas-cli`)
- Xcode (for iOS builds)

### Development

```bash
# Install dependencies
npm install

# Start the development server
npx expo start

# Run on iOS simulator
npx expo start --ios
```

### Environment Variables

Create a `.env` file in the project root:

```
EXPO_PUBLIC_USDA_API_KEY=DEMO_KEY
```

The `DEMO_KEY` works for low-volume usage. For higher limits, get a free key at:
https://fdc.nal.usda.gov/api-key-signup.html

## Building for iOS (Sideloading)

FitTrack is designed to be sideloaded onto your iPhone — no App Store or Apple Developer Program required.

### Step 1: Build the IPA

```bash
# Install EAS CLI if you haven't
npm install -g eas-cli

# Log in to your Expo account
eas login

# Build for iOS (generates .ipa file)
eas build --platform ios --profile preview --local
```

The build will output a `.ipa` file in your project directory.

### Step 2: Sideload with AltStore

AltStore lets you install apps on your iPhone using your free Apple ID.

1. **Download AltStore** from https://altstore.io
2. **Install AltServer** on your Mac:
   - Open AltServer
   - It will appear in your menu bar
3. **Connect your iPhone** to your Mac via USB
4. **Install AltStore on your iPhone:**
   - Click the AltServer icon in the menu bar
   - Select "Install AltStore" → choose your iPhone
   - Enter your Apple ID when prompted
5. **Trust AltStore on your iPhone:**
   - Go to Settings → General → VPN & Device Management
   - Tap your Apple ID under "Developer App"
   - Tap "Trust"
6. **Install FitTrack:**
   - Open AltStore on your iPhone
   - Go to the "My Apps" tab
   - Tap the "+" button
   - Select the FitTrack `.ipa` file (transfer via AirDrop or Files)
7. **Done!** FitTrack is now installed on your iPhone

### Alternative: Sideloadly

1. Download **Sideloadly** from https://sideloadly.io
2. Connect your iPhone to your computer
3. Drag the `.ipa` file into Sideloadly
4. Enter your Apple ID
5. Click "Start"
6. Trust the app in Settings → General → VPN & Device Management

### Important Notes

- Free Apple IDs can only install 3 sideloaded apps at a time
- Sideloaded apps expire after 7 days — reconnect to AltServer to refresh
- With AltStore, apps auto-refresh when your iPhone is on the same WiFi as your Mac running AltServer
- Your data is stored locally and persists across app refreshes

## Project Structure

```
fittrack/
├── app/                    # Screens (Expo Router)
│   ├── (tabs)/
│   │   ├── index.tsx       # Dashboard/Home
│   │   ├── diary.tsx       # Food Diary
│   │   ├── scan.tsx        # Barcode Scanner
│   │   ├── exercise.tsx    # Exercise Log
│   │   └── progress.tsx    # Weight & Charts
│   ├── profile.tsx         # Profile & Goals
│   ├── food-detail.tsx     # Edit food entry
│   ├── add-recipe.tsx      # Create recipe
│   └── _layout.tsx         # Root layout
├── services/
│   ├── db.ts               # SQLite database
│   ├── foodService.ts      # API integration
│   └── calculations.ts     # BMR, TDEE, macros
├── store/
│   └── useAppStore.ts      # Zustand state
├── components/             # Reusable UI
├── constants/
│   ├── theme.ts            # Colors, spacing
│   └── exercises.ts        # 100+ exercises with MET values
└── .env                    # API keys
```

## License

Personal use only. Not for App Store distribution.

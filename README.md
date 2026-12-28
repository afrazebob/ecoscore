# EcoScore

A gamified mobile application for selective waste collection and urban recycling in **Fortaleza, Ceará (Brazil)**, built with React Native, Expo, Firebase, and the Google Gemini API.

## Features

- **Ecopoints Map & Discovery:** Browse nearby recycling drop-off points (ecopoints) on an interactive map, filter by accepted material types, view details, and register new ecopoints.
- **GPS-Validated Check-In:** Log waste disposals with material category, weight (kg), and optional radius validation via device geolocation.
- **Disposal History & Receipts:** Track, edit, or delete logged disposals and generate shareable PDF receipts.
- **Environmental Impact & Gamification:** Earn XP and points for verified disposals, monitor accumulated environmental impact, and redeem reward coupons.
- **AI Recycling Assistant ("Posso Reciclar?"):** Describe an item or snap a photo to get instant guidance on recyclability, preparation steps, and matching ecopoints via the Gemini API.
- **User Accounts & Profiles:** Email/password authentication with persistent sessions and role profiles (`Cidadão`, `Catador`, `Cooperativa/Associação`, `Microcomerciante`).

## Tech Stack

- **Mobile Framework:** React Native + Expo (SDK 55)
- **Navigation:** React Navigation (Bottom Tabs & Native Stack)
- **Backend & Auth:** Firebase Authentication & Firebase Realtime Database
- **Maps & Location:** `react-native-maps`, `expo-location`
- **AI Integration:** Google Gemini API (`generateContent` with structured JSON output & multimodal image input)
- **Utilities:** `expo-image-picker`, `expo-image-manipulator`, `expo-print`, `expo-sharing`, AsyncStorage

## Project Structure

```text
ecoscore/
├── assets/          # App icons and splash screen
├── components/      # Reusable UI components (cards, map, filters, inputs)
├── constants/       # App config, theme, layout, and domain constants
├── context/         # Authentication state provider
├── data/            # Seed dataset of Fortaleza ecopoints
├── hooks/           # Custom hooks for location, ecopoints, and disposals
├── navigation/      # AppNavigator (auth flow, tabs, and stack screens)
├── screens/         # Application screens
├── services/        # Firebase, Gemini API, auth, coupons, and reporting services
├── utils/           # Gamification logic, geospatial helpers, formatting, and image prep
├── App.js           # Root component
├── app.json         # Expo configuration
└── .env.example     # Environment variable template
```

## Getting Started

### Prerequisites

- Node.js (LTS)
- Expo Go app on your Android/iOS device (or a local emulator)
- A Firebase project with Authentication (Email/Password) and Realtime Database enabled
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/afrazebob/ecoscore.git
   cd ecoscore
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Fill in your Firebase credentials and Gemini API key inside `.env`.

4. **Start the development server**
   ```bash
   npx expo start
   ```
   Scan the QR code with Expo Go to run the app on your device.

> **Testing from home:** To test check-ins without being physically within 300m of an ecopoint, set `VALIDATE_GPS = false` in `constants/config.js`.

## Security Note

This project was developed as an academic prototype. Environment variables prefixed with `EXPO_PUBLIC_` are bundled into the client app by Expo; for a production release, Gemini API calls should be proxied through a backend server or Cloud Function rather than invoked directly from the client.

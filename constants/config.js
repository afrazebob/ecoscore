// ============================================================
//  PROJECT SETTINGS
//  Configure API keys in a local `.env` file (see `.env.example`).
// ============================================================

// 1) Firebase: Console > Project settings > Your apps > Web app > "firebaseConfig"
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
};

// 2) Gemini: key generated at https://aistudio.google.com/apikey
//    Note: in this academic prototype, calls are made client-side via Expo public env vars.
export const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';

// Models are tried in order (if one is unavailable, the next one is used).
// Check current names at https://ai.google.dev/gemini-api/docs/models
export const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

// 3) GPS check-in validation (RF13)
//    Set to false to test from home without being near an ecopoint.
export const VALIDATE_GPS = true;
export const CHECKIN_RADIUS_METERS = 300;

// Initial map region (Fortaleza/CE, Brazil)
export const FORTALEZA = {
  latitude: -3.7319,
  longitude: -38.5267,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

export const MATERIALS = ['Plástico', 'Vidro', 'Papel', 'Metal', 'Eletrônicos', 'Baterias', 'Óleo'];
export const PROFILE_TYPES = ['Cidadão', 'Catador', 'Cooperativa/Associação', 'Microcomerciante'];

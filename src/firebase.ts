import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuration from environment variables (Vercel-native)
const envConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID,
};

// Fallback to local JSON config if environment variables are missing
let firebaseConfig: any = envConfig;

// If API key is missing from environment, try to use the local config file
if (!firebaseConfig.apiKey) {
  try {
    // We use a dynamic import here to avoid build errors if the file is missing
    // @ts-ignore
    const localConfig = await import('../firebase-applet-config.json').then(m => m.default).catch(() => null);
    if (localConfig) {
      firebaseConfig = {
        ...localConfig,
        firestoreDatabaseId: localConfig.firestoreDatabaseId
      };
    }
  } catch (e) {
    console.warn('Firebase configuration missing. Please check environment variables or local config.');
  }
}

// Initialize Firebase SDK
const app = initializeApp(firebaseConfig);

// Initialize services
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');
export const auth = getAuth(app);

export default app;

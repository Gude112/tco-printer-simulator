import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import type { FirebasePublicConfig } from "@/config/runtime";

export function isFirebaseConfigValid(
  config: FirebasePublicConfig | null | undefined
): config is FirebasePublicConfig {
  return Boolean(
    config &&
      config.apiKey &&
      config.authDomain &&
      config.projectId &&
      config.appId
  );
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseServices(
  config: FirebasePublicConfig | null | undefined
): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  googleProvider: GoogleAuthProvider;
} | null {
  if (!isFirebaseConfigValid(config) || typeof window === "undefined") {
    return null;
  }

  const { databaseId, ...firebaseOptions } = config;

  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseOptions);
  }
  if (!cachedAuth) {
    cachedAuth = getAuth(cachedApp);
  }
  if (!cachedDb) {
    cachedDb = databaseId
      ? getFirestore(cachedApp, databaseId)
      : getFirestore(cachedApp);
  }

  return {
    app: cachedApp,
    auth: cachedAuth,
    db: cachedDb,
    googleProvider: new GoogleAuthProvider(),
  };
}

// src/config/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging, getToken, onMessage } from "firebase/messaging";

// Firebase config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth & Provider
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
export const messaging = getMessaging(app);

googleProvider.setCustomParameters({ prompt: 'select_account' });

// Google Sign-In
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    return { success: true, user };
  } catch (error) {
    console.error("Google Sign-In Error:", error);
    return { success: false, error };
  }
};

// ✅ FCM: Request Token
export const requestFCMToken = async () => {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") throw new Error("Notification permission not granted");

    // Explicitly register the service worker
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');

    const token = await getToken(messaging, {
      vapidKey: "BHg4sXb_dKzClCiCoe_G12kPFzTgMXeGW9BkI8fxjLOwGqiC5FjkAuiNo9mvS8otUz7XwAKZFFLu_WXDTQ_uTWM",
      serviceWorkerRegistration: registration
    });

    console.log("FCM Token:", token);
    return token;
  } catch (err) {
    console.error("Error getting FCM token:", err);
    return null;
  }
};

// ✅ Optional: Listen for foreground messages
export const onMessageListener = (callback) => {
  onMessage(messaging, (payload) => {
    console.log("Foreground message received: ", payload);
    callback(payload);
  });
};

export default app;

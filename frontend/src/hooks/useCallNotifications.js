import { useEffect } from "react";
import { requestFCMToken, onMessageListener } from "../config/firebase";
import { useAuth } from "../context/AuthContext";
import { db } from "../config/firebase";
import { doc, setDoc } from "firebase/firestore";

export const useCallNotifications = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    requestFCMToken().then(async (token) => {
      if (!token) return;

      // 🔥 SAVE TOKEN
      await setDoc(doc(db, "fcm_tokens", user.uid), {
        token,
        updatedAt: new Date(),
      });

      console.log("✅ Token saved for user:", user.uid);
    });

    onMessageListener((payload) => {
      console.log("🔔 Incoming foreground notification", payload);
    });
  }, [user]);
};

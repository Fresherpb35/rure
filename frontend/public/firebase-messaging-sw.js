// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/10.3.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.3.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCGwEMrZgmCAH0JEtimSy5plKHtQQNZJpw",
  authDomain: "r-u-ready-a306d.firebaseapp.com",
  projectId: "r-u-ready-a306d",
  storageBucket: "r-u-ready-a306d.firebasestorage.app",
  messagingSenderId: "15536772418",
  appId: "1:15536772418:web:166b404ec1108b07b264db"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification?.title || "Incoming Call";
  const notificationOptions = {
    body: payload.notification?.body || "You have a new call",
    icon: payload.notification?.icon || "/favicon.ico",
  };
  self.registration.showNotification(notificationTitle, notificationOptions);
});

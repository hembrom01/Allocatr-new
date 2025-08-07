// Firebase config and initialization for Expo + Firebase JS SDK
import { initializeApp, getApps, getApp } from 'firebase/app';

// TODO: Replace with your actual Firebase project config
const firebaseConfig = {
    apiKey: "AIzaSyCAWOxm9Ok0-rm6B81IPV2WFTQLVQAU0QU",
    authDomain: "allocatr-ay57d.firebaseapp.com",
    projectId: "allocatr-ay57d",
    storageBucket: "allocatr-ay57d.firebasestorage.app",
    messagingSenderId: "335781480789",
    appId: "1:335781480789:web:9ff07599929cff3b3107dc"
  };

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export { app, firebaseConfig };

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Firebase project: property-app-e3f0a

const firebaseConfig = {
  apiKey: "AIzaSyDq0HJ6SkrRMW1tPwDiFxMRds5Q0eE_cl8",
  authDomain: "property-app-e3f0a.firebaseapp.com",
  projectId: "property-app-e3f0a",
  messagingSenderId: "146833224120",
  appId: "1:146833224120:web:46969b5717bd2125229f4d",
  measurementId: "G-1RZ0JK4VBH",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;

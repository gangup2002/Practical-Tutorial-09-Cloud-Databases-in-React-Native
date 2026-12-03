// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD8h73JwOlSJfwYyvx2lJ3UTMtILzpTwT4",
  authDomain: "campuslostandfound-a6127.firebaseapp.com",
  projectId: "campuslostandfound-a6127",
  storageBucket: "campuslostandfound-a6127.firebasestorage.app",
  messagingSenderId: "1031765466389",
  appId: "1:1031765466389:web:0c7156a2c03d8b8d099d1c",
  measurementId: "G-H3H14SSQ63"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db =getFirestore(app);
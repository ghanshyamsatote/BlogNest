// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDFr0hAriCJyJXSjo4c-6LoSx3nq0VHP0c",
  authDomain: "myblog-392ff.firebaseapp.com",
  projectId: "myblog-392ff",
  storageBucket: "myblog-392ff.firebasestorage.app",
  messagingSenderId: "865722978149",
  appId: "1:865722978149:web:60588949f28df015b69b8c",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
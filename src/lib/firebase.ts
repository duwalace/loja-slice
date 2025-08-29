// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD-EPbKOCHON7H8Xz9Uj4_RzxhAvF0G3Os",
  authDomain: "pizzaria-rcdft.firebaseapp.com",
  projectId: "pizzaria-rcdft",
  storageBucket: "pizzaria-rcdft.appspot.com",
  messagingSenderId: "719739934869",
  appId: "1:719739934869:web:2f53fd30ae1773f4bc639c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCmzx3Jbvv6xk8t1tVi4jiq99KP52DqFmw",
  authDomain: "vitalsense-27e8f.firebaseapp.com",
  databaseURL: "https://vitalsense-27e8f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "vitalsense-27e8f",
  storageBucket: "vitalsense-27e8f.firebasestorage.app",
  messagingSenderId: "563624630984",
  appId: "1:563624630984:web:f8cedb48489b97abac63fd"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      await signInWithEmailAndPassword(
        auth,
        document.getElementById("email").value,
        document.getElementById("password").value
      );

      window.location.href = "dashboard.html";
    } catch (error) {
      message.textContent = "Login failed. Check your details.";
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      await createUserWithEmailAndPassword(
        auth,
        document.getElementById("registerEmail").value,
        document.getElementById("registerPassword").value
      );

      await signOut(auth);

      message.textContent =
        "Account created! Please wait for admin approval.";
      registerForm.reset();

    } catch (error) {
      message.textContent = error.message;
    }
  });
}
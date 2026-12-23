import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCmzx3Jbvv6xk8t1tVi4jiq99KP52DqFmw",
  authDomain: "vitalsense-27e8f.firebaseapp.com",
  databaseURL: "https://vitalsense-27e8f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "vitalsense-27e8f",
  appId: "1:563624630984:web:f8cedb48489b97abac63fd"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const ADMIN_UID = "Jn7x8HwL4tgdhWKLzURcgiBqOKm1";

onAuthStateChanged(auth, async (user) => {
  if (!user || user.uid !== ADMIN_UID) {
    await signOut(auth);
    window.location.href = "index.html";
  }
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});
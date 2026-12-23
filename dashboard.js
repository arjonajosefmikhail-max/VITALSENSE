import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getDatabase,
  ref,
  onValue
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";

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
const db = getDatabase(app);

const heartRateEl = document.getElementById("heartRate");
const spo2El = document.getElementById("spo2");
const temperatureEl = document.getElementById("temperature");
const ecgStatusEl = document.getElementById("ecgStatus");
const ecgSignalEl = document.getElementById("ecgSignal");
const ecgTimestampEl = document.getElementById("ecgTimestamp");

const canvas = document.getElementById("ecgCanvas");
const ctx = canvas.getContext("2d");

let samples = [];
const MAX_SAMPLES = 180;

function drawECG() {
  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = "#244b43";
  ctx.lineWidth = 1;

  for (let x = 0; x < width; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y < height; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  if (samples.length < 2) return;

  ctx.beginPath();
  ctx.strokeStyle = "#00e6a0";
  ctx.lineWidth = 2;

  samples.forEach((value, index) => {
    const x = index * (width / (MAX_SAMPLES - 1));
    const y = height / 2 - (value / 2048) * 90;

    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });

  ctx.stroke();
}

function updateReadings(data) {
  if (!data) return;

  if (data.heartRate !== undefined) {
    heartRateEl.textContent = data.heartRate + " BPM";
  }

  if (data.spo2 !== undefined) {
    spo2El.textContent = data.spo2 + " %";
  }

  if (data.temperature !== undefined) {
    temperatureEl.textContent = Number(data.temperature).toFixed(1) + " °C";
  }

  if (data.ecg && Array.isArray(data.ecg.samples)) {
    samples = data.ecg.samples.slice(-MAX_SAMPLES);
    drawECG();

    ecgStatusEl.textContent = "ECG readings received";
    ecgSignalEl.textContent = "Receiving data";
    ecgTimestampEl.textContent = data.ecg.timestamp
      ? new Date(data.ecg.timestamp).toLocaleString()
      : "Just received";
  }
}

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  const patientPath = `vitalsense/users/${user.uid}/readings`;

  onValue(ref(db, patientPath), (snapshot) => {
    const data = snapshot.val();

    if (!data) {
      ecgStatusEl.textContent = "Waiting for ESP32 readings...";
      return;
    }

    updateReadings(data);
  }, (error) => {
    ecgStatusEl.textContent = "Unable to load readings";
    console.error(error);
  });
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});

drawECG();


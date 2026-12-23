import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getDatabase,
  ref,
  onValue,
  set
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCmzx3Jbvv6xk8t1tVi4jiq99KP52DqFmw",
  authDomain: "vitalsense-27e8f.firebaseapp.com",
  databaseURL: "https://vitalsense-27e8f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "vitalsense-27e8f",
  appId: "1:563624630984:web:f8cedb48489b97abac63fd"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const ADMIN_UID = "Jn7x8HwL4tgdhWKLzURcgiBqOKm1";

const patientSelect = document.getElementById("patientSelect");

onAuthStateChanged(auth, user => {
  if (!user || user.uid !== ADMIN_UID) {
    signOut(auth);
    window.location.href = "index.html";
    return;
  }

  loadPatients();
  monitorDevice();
});

function loadPatients() {
  onValue(ref(db, "vitalsense/users"), snapshot => {
    const users = snapshot.val() || {};

    patientSelect.innerHTML =
      '<option value="">Select a patient</option>';

    Object.entries(users).forEach(([uid, data]) => {
      const option = document.createElement("option");
      option.value = uid;
      option.textContent = data.profile?.name || uid;
      patientSelect.appendChild(option);
    });

    document.getElementById("patientCount").textContent =
      Object.keys(users).length;
  });
}

function monitorDevice() {
  onValue(ref(db, "vitalsense/system/activeMode"), snapshot => {
    document.getElementById("activeModeDisplay").textContent =
      snapshot.val() || "Idle";
  });

  onValue(ref(db, "vitalsense/system/assignedPatient"), snapshot => {
    document.getElementById("assignedPatientDisplay").textContent =
      snapshot.val() || "None";
  });

  onValue(ref(db, "vitalsense/system/deviceStatus/lastSeen"), snapshot => {
    const lastSeen = snapshot.val();
    const status = document.getElementById("deviceStatus");

    if (!lastSeen) {
      status.textContent = "Waiting for device";
      return;
    }

    status.textContent =
      Date.now() - lastSeen < 30000 ? "Connected" : "Offline";
  });
}

document.getElementById("viewPatientButton")
  .addEventListener("click", async () => {
    if (!patientSelect.value) {
      alert("Select a patient first.");
      return;
    }

    await set(
      ref(db, "vitalsense/system/assignedPatient"),
      patientSelect.value
    );

    alert("Patient assigned successfully.");
  });

async function setMode(mode) {
  await set(ref(db, "vitalsense/system/activeMode"), mode);

  document.getElementById("modeStatus").textContent =
    "Active mode: " + mode.toUpperCase();
}

document.getElementById("ecgModeButton")
  .addEventListener("click", () => setMode("ecg"));

document.getElementById("tempModeButton")
  .addEventListener("click", () => setMode("temperature"));

document.getElementById("spo2ModeButton")
  .addEventListener("click", () => setMode("spo2"));

document.getElementById("resetButton")
  .addEventListener("click", async () => {
    if (!confirm("Send emergency reset request?")) return;

    await set(ref(db, "vitalsense/system/resetRequest"), {
      requested: true,
      timestamp: Date.now()
    });

    document.getElementById("resetStatus").textContent =
      "Reset request sent.";
  });

document.getElementById("logoutButton")
  .addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "index.html";
  });
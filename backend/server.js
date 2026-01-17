// server.js
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

/* ---------------- MIDDLEWARE ---------------- */
app.use(cors());
app.use(express.json());

/* ---------------- HEALTH CHECK ---------------- */
app.get("/", (req, res) => {
  res.send("Backend is running successfully");
});

/* ---------------- COMPONENT INTELLIGENCE ---------------- */

/*
Frontend will call:
GET /api/components?q=smart irrigation system
*/

app.get("/api/components", (req, res) => {
  const query = (req.query.q || "").toLowerCase();

  // Base controller (always present)
  const components = {
    power: ["Power Supply"],
    inputs: [],
    control: ["Microcontroller"],
    outputs: [],
    peripherals: []
  };

  // ---- INPUT LOGIC ----
  if (query.includes("temperature")) components.inputs.push("Temperature Sensor");
  if (query.includes("humidity")) components.inputs.push("Humidity Sensor");
  if (query.includes("motion")) components.inputs.push("Motion Sensor");
  if (query.includes("gas")) components.inputs.push("Gas Sensor");
  if (query.includes("camera")) components.inputs.push("Camera Module");
  if (query.includes("light")) components.inputs.push("Light Sensor");

  // ---- OUTPUT LOGIC ----
  if (query.includes("motor") || query.includes("fan")) components.outputs.push("Motor");
  if (query.includes("pump")) components.outputs.push("Water Pump");
  if (query.includes("relay")) components.outputs.push("Relay Module");
  if (query.includes("buzzer")) components.outputs.push("Buzzer");
  if (query.includes("display")) components.outputs.push("LCD Display");
  if (query.includes("led")) components.outputs.push("LED Indicator");

  // ---- PERIPHERALS ----
  if (query.includes("wifi") || query.includes("iot") || query.includes("smart")) {
    components.peripherals.push("WiFi Module");
  }
  if (query.includes("bluetooth")) components.peripherals.push("Bluetooth Module");
  if (query.includes("cloud")) components.peripherals.push("Cloud Service");
  if (query.includes("app")) components.peripherals.push("Mobile App");

  // ---- FALLBACKS ----
  if (components.inputs.length === 0) components.inputs.push("Generic Sensor");
  if (components.outputs.length === 0) components.outputs.push("Generic Actuator");

  res.json({
    success: true,
    source: "backend",
    components
  });
});

/* ---------------- 404 HANDLER ---------------- */
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

/* ---------------- SERVER START ---------------- */
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});

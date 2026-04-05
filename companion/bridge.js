import { io } from "socket.io-client";
import adb from "adbkit";

// Configuration
const CLOUD_URL = process.env.CLOUD_URL || "http://localhost:3000"; // Change this to your deployed URL
const PAIRING_CODE = process.env.PAIRING_CODE || "0000";

console.log("====================================");
console.log("🚀 Nexus Cast - Local Network Bridge");
console.log("====================================");
console.log(`Connecting to Cloud: ${CLOUD_URL}`);
console.log(`Using Pairing Code: ${PAIRING_CODE}`);

const client = adb.createClient();

// Connect to Cloud Server as a "bridge"
const socket = io(CLOUD_URL, {
  auth: { type: "bridge", code: PAIRING_CODE }
});

// Android TV Keycodes Mapping
const KEYCODES = {
  UP: 19,
  DOWN: 20,
  LEFT: 21,
  RIGHT: 22,
  ENTER: 66,
  BACK: 4,
  HOME: 3,
  MENU: 82,
  VOL_UP: 24,
  VOL_DOWN: 25,
  MUTE: 164,
  POWER: 26
};

socket.on("connect", () => {
  console.log("✅ Connected to Cloud Server successfully!");
});

socket.on("disconnect", () => {
  console.log("❌ Disconnected from Cloud Server. Reconnecting...");
});

// Handle Device Scanning
socket.on("bridge_scan_devices", async () => {
  console.log("🔍 Cloud requested device scan...");
  try {
    const devices = await client.listDevices();
    
    // Map ADB devices to our UI format
    const mappedDevices = await Promise.all(devices.map(async (d) => {
      try {
        // Try to get the device model name
        const properties = await client.getProperties(d.id);
        const name = properties['ro.product.model'] || `Device ${d.id}`;
        return { id: d.id, name, ip: d.id, status: "online" };
      } catch (e) {
        return { id: d.id, name: `Device ${d.id}`, ip: d.id, status: "online" };
      }
    }));

    console.log(`Found ${mappedDevices.length} devices.`);
    socket.emit("bridge_devices_found", mappedDevices);
  } catch (error) {
    console.error("Failed to scan devices:", error.message);
    socket.emit("bridge_devices_found", []);
  }
});

// Handle Commands
socket.on("bridge_send_command", async ({ deviceId, command, value }) => {
  console.log(`⚡ Executing command [${command}] on device [${deviceId}]`);
  try {
    if (command === "INPUT_TEXT" && value) {
      // Escape spaces for ADB shell input text
      const escapedText = value.replace(/ /g, "%s");
      await client.shell(deviceId, `input text "${escapedText}"`);
    } else if (KEYCODES[command]) {
      await client.shell(deviceId, `input keyevent ${KEYCODES[command]}`);
    } else {
      console.log(`Unknown command: ${command}`);
    }
    socket.emit("bridge_command_result", { success: true, command });
  } catch (error) {
    console.error(`ADB Error executing ${command}:`, error.message);
    socket.emit("bridge_command_result", { success: false, error: error.message });
  }
});

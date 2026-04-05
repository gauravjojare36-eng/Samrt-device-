# Nexus Cast - Local Network Bridge

Because the Nexus Cast web platform runs in the cloud, it cannot directly communicate with Android TVs on your local Wi-Fi network. 

This **Companion Bridge** solves that by running locally on your computer (or a Raspberry Pi), connecting to your local TVs via ADB, and securely relaying commands from the Cloud UI via WebSockets.

## Setup Instructions

1. Ensure you have [Node.js](https://nodejs.org/) installed on your computer.
2. Ensure your Android TV has **Developer Options** and **Network Debugging (ADB over Wi-Fi)** enabled.
3. Open a terminal in this `companion` folder.
4. Install dependencies:
   ```bash
   npm install
   ```
5. Run the bridge:
   ```bash
   # If running the cloud app locally:
   npm start

   # If running against the deployed cloud app:
   CLOUD_URL=https://your-deployed-app-url.com npm start
   ```

## How it works
1. The bridge connects to the Cloud Server using WebSockets.
2. When you click "Scan" in the Web UI, the cloud tells the bridge to scan.
3. The bridge uses `adbkit` to find local devices and sends them back to the cloud.
4. When you press a button on the Web Remote, the cloud relays it to the bridge, which executes the native Android `input keyevent` command.

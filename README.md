# Nexus Cast - Smart TV Control Platform

A production-grade, scalable, SaaS-level Web-Based Android TV Control Platform.

## 🏗️ System Architecture

The system uses a Modular Monolith architecture, ready to be split into microservices if needed.

- **Presentation Layer**: React + Vite + Tailwind CSS + Framer Motion
- **Application/Domain Layer**: Node.js + Express + Socket.io
- **Infrastructure Layer**: Mocked ADB integration (ready for `adbkit`)

## 🚀 Setup & Run Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   This starts the Express server with Vite middleware on port 3000.

3. **Build for Production**:
   ```bash
   npm run build
   ```

4. **Start Production Server**:
   ```bash
   npm start
   ```

## 📡 API Endpoints & WebSocket Events

### REST API
- `GET /api/health`: Health check endpoint. Returns `{ status: "ok" }`.

### WebSocket Events (Socket.io)
- **Client -> Server**:
  - `scan_devices`: Trigger a network scan for Android TVs.
  - `connect_device` (deviceId): Connect to a specific TV.
  - `send_command` ({ deviceId, command, value }): Send a remote command (e.g., UP, DOWN, ENTER, VOL_UP, INPUT_TEXT, VOICE_COMMAND).
- **Server -> Client**:
  - `devices_found` (Device[]): Returns a list of discovered devices.
  - `device_connected` ({ id, status }): Confirms connection to a device.
  - `command_result` ({ success, command }): Confirms execution of a command.

## 🌍 Deployment Guide

### Frontend & Backend (Combined)
Since this is a full-stack app with a custom Express server, it should be deployed to a platform that supports Node.js, such as **Render**, **Railway**, or **Heroku**.

1. Set the build command to `npm run build`.
2. Set the start command to `npm start`.
3. Ensure the `PORT` environment variable is exposed (the app defaults to 3000).

### Bridge Layer (ADB)
For real ADB communication, the server must be on the same local network as the Android TVs, or a companion app must be installed on the user's local network to act as a bridge between the cloud server and the local TVs.

## 📈 Future Scalability Plan

1. **Microservices Split**: Separate the WebSocket signaling server from the REST API and static file serving.
2. **Redis Pub/Sub**: Implement Redis adapter for Socket.io to allow horizontal scaling of the WebSocket servers across multiple instances.
3. **Companion App**: Build a lightweight Electron or Tauri app that runs on the user's local network to handle actual ADB connections, communicating with the cloud platform via secure WebSockets.
4. **Database Integration**: Add PostgreSQL for user accounts and device metadata, and Redis for session caching.
5. **AI Integration**: Connect the Voice Command and Predictive AI features to a real LLM (e.g., Gemini) for advanced NLP processing.

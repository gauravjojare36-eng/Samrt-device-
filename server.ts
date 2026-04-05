import express from "express";
import { createServer as createViteServer } from "vite";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Socket.io logic (Cloud Relay)
  io.on("connection", (socket) => {
    const type = socket.handshake.auth?.type || "ui";
    const code = socket.handshake.auth?.code || "0000"; // Pairing code

    socket.join(code);

    if (type === "bridge") {
      console.log(`Bridge connected to room ${code}:`, socket.id);
      socket.to(code).emit("bridge_status", "online");

      socket.on("bridge_devices_found", (devices) => {
        socket.to(code).emit("devices_found", devices);
      });

      socket.on("bridge_command_result", (res) => {
        socket.to(code).emit("command_result", res);
      });

      socket.on("disconnect", () => {
        console.log(`Bridge disconnected from room ${code}:`, socket.id);
        socket.to(code).emit("bridge_status", "offline");
      });
    } else {
      console.log(`UI connected to room ${code}:`, socket.id);
      
      // Request bridge status on connect
      io.in(code).fetchSockets().then(sockets => {
        const hasBridge = sockets.some(s => s.handshake.auth?.type === "bridge");
        socket.emit("bridge_status", hasBridge ? "online" : "offline");
      });

      socket.on("scan_devices", () => {
        console.log("UI requesting scan in room", code);
        socket.to(code).emit("bridge_scan_devices");
      });

      socket.on("connect_device", (deviceId) => {
        socket.to(code).emit("bridge_connect_device", deviceId);
        socket.emit("device_connected", { id: deviceId, status: "connected" });
      });

      socket.on("send_command", (data) => {
        console.log("UI sending command:", data);
        socket.to(code).emit("bridge_send_command", data);
      });

      socket.on("disconnect", () => {
        console.log(`UI disconnected from room ${code}:`, socket.id);
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

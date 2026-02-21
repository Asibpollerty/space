import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";

const app = express();
app.use(cors({ origin: "*" }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

io.on("connection", (socket) => {
  socket.on("join", (roomId) => socket.join(roomId));
  socket.on("message", ({ roomId, text, user }) => {
    io.to(roomId).emit("message", { text, user, ts: Date.now() });
  });
});

app.get("/", (_, res) => res.send("OK"));

server.listen(3001, () => console.log("Backend on http://localhost:3001"));
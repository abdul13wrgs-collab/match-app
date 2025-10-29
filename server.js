const express = require("express");
const fs = require("fs");
const path = require("path");
const bodyParser = require("body-parser");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(bodyParser.json());
app.use(express.static("public"));

const usersFile = path.join(__dirname, "users.json");

// Signup route
app.post("/signup", (req, res) => {
  const { username, password } = req.body;
  let users = [];

  if (fs.existsSync(usersFile)) {
    users = JSON.parse(fs.readFileSync(usersFile));
  }

  if (users.find(u => u.username === username)) {
    return res.status(400).json({ message: "Username already exists" });
  }

  users.push({ username, password });
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
  res.json({ message: "Signup successful!" });
});

// Login route
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!fs.existsSync(usersFile)) return res.status(400).json({ message: "No users found" });

  const users = JSON.parse(fs.readFileSync(usersFile));
  const user = users.find(u => u.username === username && u.password === password);

  if (user) res.json({ message: "Login successful!" });
  else res.status(400).json({ message: "Invalid credentials" });
});

// WebRTC Signaling for video calling
io.on("connection", (socket) => {
  socket.on("offer", data => socket.broadcast.emit("offer", data));
  socket.on("answer", data => socket.broadcast.emit("answer", data));
  socket.on("candidate", data => socket.broadcast.emit("candidate", data));
});

server.listen(3000, () => console.log("Server running on http://localhost:3000"));

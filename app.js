const express = require("express");
const { engine } = require("express-handlebars");
const session = require("express-session");
const http = require("http");
const socketio = require("socket.io");
const path = require("path");
const authRoutes = require("./routes/auth");
const { getMessages, saveMessages } = require("./utils/fileDb");

const app = express();
const server = http.createServer(app);
const io = socketio(server);

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.engine("hbs", engine({ extname: ".hbs" }));
app.set("view engine", "hbs");
app.set("views", "./views");

app.use(session({
  secret: "secret-key",
  resave: false,
  saveUninitialized: false,
}));

// Routes
app.use("/", authRoutes);

app.get("/chat", (req, res) => {
  if (!req.session.user) return res.redirect("/login");
  res.render("home", { user: req.session.user });
});

// Socket.io
io.on("connection", (socket) => {
  console.log("New user connected");

  // Load old messages
  socket.emit("loadMessages", getMessages());

  socket.on("chatMessage", (data) => {
    // data = { text, username }
    const messages = getMessages();
    const newMsg = {
      id: Date.now(),
      user: data.username,
      text: data.text,
      time: new Date()
    };
    messages.push(newMsg);
    saveMessages(messages);

    io.emit("chatMessage", newMsg);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

const PORT = 3000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

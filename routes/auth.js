const express = require("express");
const bcrypt = require("bcryptjs");
const { getUsers, saveUsers } = require("../utils/fileDb");

const router = express.Router();

router.get("/login", (req, res) => res.render("login"));
router.get("/register", (req, res) => res.render("register"));

// Register
router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  let users = getUsers();

  if (users.find(u => u.username === username)) {
    return res.send("User already exists");
  }

  const hash = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), username, password: hash };
  users.push(newUser);
  saveUsers(users);

  req.session.user = { id: newUser.id, username: newUser.username };
  res.redirect("/chat");
});

router.get('/',(req,res)=>res.redirect('/chat'));

// Login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  let users = getUsers();

  const user = users.find(u => u.username === username);
  if (!user) return res.send("User not found");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.send("Invalid credentials");

  req.session.user = { id: user.id, username: user.username };
  res.redirect("/chat");
});

// Logout
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

module.exports = router;

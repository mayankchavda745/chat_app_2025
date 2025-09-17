const fs = require("fs");
const path = require("path");

const usersFile = path.join(__dirname, "../data/users.json");
const messagesFile = path.join(__dirname, "../data/messages.json");

// Generic read/write functions
function readJson(file) {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, "utf-8"));
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// User DB
function getUsers() {
  return readJson(usersFile);
}

function saveUsers(users) {
  writeJson(usersFile, users);
}

// Messages DB
function getMessages() {
  return readJson(messagesFile);
}

function saveMessages(messages) {
  writeJson(messagesFile, messages);
}

module.exports = { getUsers, saveUsers, getMessages, saveMessages };

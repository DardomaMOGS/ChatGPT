
const $ = selector => document.querySelector(selector);

const input = $("#messageInput");
const messages = $("#messages");
const welcome = $("#welcome");
const list = $("#conversationList");
const sendButton = $("#sendButton");

// Load saved conversations
let chats = JSON.parse(
  localStorage.getItem("classicChat.chats") || "[]"
);

let active = null;

// Save conversations
function save() {
  localStorage.setItem(
    "classicChat.chats",
    JSON.stringify(chats)
  );
}

// Get active conversation
function current() {
  return chats.find(chat => chat.id === active);
}

// Create a new conversation
function newChat() {
  const chat = {
    id: Date.now().toString(),
    title: "New chat",
    messages: []
  };

  chats.unshift(chat);
  active = chat.id;

  save();
  render();
}

// Display a message
function addMessage(role, text) {
  const row = document.createElement("div");
  row.className = "message " + role;

  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = "✳";
    row.append(avatar);
  }

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  row.append(bubble);
  messages.append(row);
}

// Render conversations and messages
function render() {
  messages.innerHTML = "";

  const chat = current();

  welcome.hidden = !!(
    chat && chat.messages.length
  );

  if (chat) {
    chat.messages.forEach(message => {
      addMessage(message.role, message.text);
    });
  }

  list.innerHTML = "";

  chats.forEach(chat => {
    const button = document.createElement("button");

    button.textContent = "◷  " + chat.title;
    button.title = chat.title;

    button.onclick = () => {
      active = chat.id;
      render();
      closeSidebar();
    };

    list.append(button);
  });
}

// Temporary demo responses
function demoReply(text) {
  if (/^(hi|hello|hey)\b/i.test(text)) {
    return "Hello! Your interface is working. This is a local demo reply, not a real AI response.";
  }

  return "I received your message! This is a placeholder reply so you can test the interface. To get real AI responses, we need to connect a secure backend to an AI service.";
}

// Send a message
function submit(text) {
  text = text.trim();

  if (!text) return;

  if (!current()) {
    newChat();
  }

  const chat = current();

  chat.messages.push({
    role: "user",
    text: text
  });

  if (chat.messages.length === 1) {
    chat.title =
      text.slice(0, 30) +
      (text.length > 30 ? "…" : "");
  }

  chat.messages.push({
    role: "assistant",
    text: demoReply(text)
  });

  save();

  input.value = "";
  resize();
  render();
}

// Automatically resize the input
function resize() {
  input.style.height = "auto";

  input.style.height =
    Math.min(input.scrollHeight, 180) + "px";

  sendButton.disabled = !input.value.trim();
}

// Handle sending messages
$("#composer").addEventListener("submit", event => {
  event.preventDefault();
  submit(input.value);
});

// Update input
input.addEventListener("input", resize);

// Enter sends, Shift + Enter creates a new line
input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    $("#composer").requestSubmit();
  }
});

// New Chat button
$("#newChat").onclick = () => {
  newChat();
  closeSidebar();
  input.focus();
};

// Suggested prompts
document.querySelectorAll("[data-prompt]").forEach(button => {
  button.onclick = () => {
    submit(button.dataset.prompt);
  };
});

// Dark / Light theme
$("#themeToggle").onclick = () => {
  document.body.classList.toggle("light");

  localStorage.setItem(
    "classicChat.theme",
    document.body.classList.contains("light")
      ? "light"
      : "dark"
  );
};

// Mobile sidebar
$("#openSidebar").onclick = () => {
  $("#sidebar").classList.add("open");
};

$("#closeSidebar").onclick = closeSidebar;

function closeSidebar() {
  $("#sidebar").classList.remove("open");
}

// Restore saved theme
if (localStorage.getItem("classicChat.theme") === "light") {
  document.body.classList.add("light");
}

// Initial rendering
render();

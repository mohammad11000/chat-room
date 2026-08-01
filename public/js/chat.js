const socket = io();

const messagesEl = document.getElementById('messages');
const form = document.getElementById('messageForm');
const input = document.getElementById('messageInput');
const typingIndicator = document.getElementById('typingIndicator');
const userListEl = document.getElementById('userList');
const onlineCountEl = document.getElementById('onlineCount');
const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');

const currentUsername = window.CURRENT_USER?.username;

messagesEl.scrollTop = messagesEl.scrollHeight;

if (menuBtn) {
  menuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  socket.emit('chat message', { text });
  input.value = '';
  socket.emit('stop typing');
});

socket.on('chat message', (msg) => {
  appendMessage(msg);
});

socket.on('system message', (text) => {
  appendSystemMessage(text);
});

socket.on('auth error', (msg) => {
  alert(msg);
  window.location.href = '/login';
});

let typingTimeout;
input.addEventListener('input', () => {
  socket.emit('typing');
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => socket.emit('stop typing'), 1200);
});

socket.on('typing', (name) => {
  typingIndicator.textContent = `${name} در حال تایپ است...`;
});

socket.on('stop typing', () => {
  typingIndicator.textContent = '';
});

socket.on('user list', (users) => {
  onlineCountEl.textContent = users.length;
  userListEl.innerHTML = '';

  users.forEach((user) => {
    const li = document.createElement('li');
    li.className = 'user-item';
    li.innerHTML = `
      <span class="avatar" style="background: ${user.color}">
        ${user.username.charAt(0).toUpperCase()}
      </span>
      <span class="user-name"></span>
      <span class="status-dot"></span>
    `;
    li.querySelector('.user-name').textContent = user.username;
    userListEl.appendChild(li);
  });
});

function appendMessage(msg) {
  const isMe = msg.user === currentUsername;
  const wrapper = document.createElement('div');
  wrapper.className = 'message' + (isMe ? ' me' : '');

  wrapper.innerHTML = `
    <div class="message-avatar" style="background: ${msg.color || '#6C5CE7'}">
      ${msg.user.charAt(0).toUpperCase()}
    </div>
    <div class="message-body">
      <div class="message-meta">
        <span class="message-user"></span>
        <span class="message-time"></span>
      </div>
      <div class="message-text"></div>
    </div>
  `;

  wrapper.querySelector('.message-user').textContent = msg.user;
  wrapper.querySelector('.message-time').textContent = msg.time;
  wrapper.querySelector('.message-text').textContent = msg.text;

  messagesEl.appendChild(wrapper);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function appendSystemMessage(text) {
  const div = document.createElement('div');
  div.className = 'system-message';
  div.textContent = text;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}
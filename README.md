# Chat Room

A real-time chat room web app built with **Node.js**, **Express**, **Socket.IO**, and **MongoDB**. Users can register, log in, and chat with others live in a shared room, with typing indicators and an online-user list.

## Features

- 🔐 User registration & login (session-based auth with `express-session` + MongoDB store)
- 🔒 Password hashing with bcrypt
- 💬 Real-time messaging with Socket.IO
- ⌨️ "Typing..." indicator
- 👥 Live online-users list
- 🗄️ Chat history persisted in MongoDB (last 50 messages loaded on join)
- 🎨 Auto-assigned avatar color per user
- 🌐 RTL / Persian-friendly UI (EJS views)

## Tech Stack

- Node.js / Express
- Socket.IO
- MongoDB / Mongoose
- express-session + connect-mongo (session store)
- bcryptjs
- EJS (views)

## Project Structure

```
├── config/
│   └── db.js               # MongoDB connection
├── middleware/
│   └── auth.js               # requireAuth / redirectIfAuth guards
├── models/
│   ├── User.js                # User schema (with password hashing)
│   └── Message.js             # Chat message schema
├── routes/
│   ├── auth.js                # Register / login / logout
│   └── chat.js                 # Chat page route
├── sockets/
│   └── chatSocket.js          # Socket.IO event handlers
├── public/
│   ├── css/                    # Stylesheets
│   └── js/chat.js               # Client-side chat logic
├── views/                    # EJS templates (login, register, chat)
└── server.js                 # App entry point
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- A MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### Installation

```bash
git clone https://github.com/<your-username>/chat-room.git
cd chat-room
npm install
```

### Configuration

Create a `.env` file in the project root (this file is git-ignored and should **never** be committed):

```env
PORT=3000
MONGODB_URI=your-mongodb-connection-string
SESSION_SECRET=a-long-random-secret-string
NODE_ENV=development
```

> ⚠️ Never commit real credentials. Rotate any secret that has been exposed publicly.

### Run

```bash
node server.js
```

The app will be available at `http://localhost:3000`.

## How It Works

1. A user registers or logs in — credentials are validated and the password is hashed with bcrypt before being stored.
2. On successful auth, a session is created and stored in MongoDB via `connect-mongo`.
3. Once in the chat room, the client connects via Socket.IO (authenticated using the same session).
4. Messages sent are broadcast to all connected clients in real time and saved to MongoDB.
5. The online-users list and typing indicators update live via Socket.IO events.

## License

ISC

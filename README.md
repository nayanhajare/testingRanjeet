## Deploy backend to Render

Prereqs:
- Create a MongoDB connection string
- Generate a strong `JWT_SECRET`

Using `render.yaml` (recommended):
1. Push this repo to GitHub.
2. On Render, click New → Blueprint and point to the repo.
3. Render will detect `render.yaml` and create a web service for `server/`.
4. Set environment variables on the service:
   - `CLIENT_URL` → your client origin (e.g. https://your-client.onrender.com)
   - `MONGODB_URI` → your MongoDB connection string
   - `JWT_SECRET` → a long random secret
   - `MONGODB_DB` → optional database name
5. Deploy. Healthcheck is `/health`.

Manual (without Blueprint):
1. Create a Web Service from repo root.
2. Set Root Directory to `server`.
3. Build Command: `npm ci && npm run build || echo no build step`
4. Start Command: `npm start`
5. Add the same environment variables as above.
# Lets Chat (MERN)

A full-featured chat application built with MERN + Socket.io. Includes 1:1 and group chats, admin controls, invite links, view-once messages, emoji and media sharing, basic content moderation alerts, and video calling (WebRTC).

## Features
- **Auth**: Register/Login with JWT cookies
- **1:1 & Group Chats**: Real-time via Socket.io
- **Admin Controls**: Add/remove participants, assign admins
- **Invite Links**: Generate code and join by code
- **Public vs Secured**: Toggle on group creation
- **Tagging**: Tag friends and view in Tagged dashboard (API ready)
- **View Once**: Messages redact to `**` after being viewed by a user
- **Emojis & Media**: Emoji picker, image/file uploads and preview
- **Moderation**: Heuristic content flags; admins receive alerts
- **Video Calling**: WebRTC 1:1 calls with Socket.io signaling
- **Responsive UI**: Tailwind + Dark mode

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Zustand, Socket.io-client
- **Backend**: Node.js, Express, Mongoose, Socket.io
- **DB**: MongoDB (local or Atlas)

## Project Structure
```
Lets_chat/
├─ client/                 # Vite React app
│  ├─ src/
│  │  ├─ components/       # ChatWindow, MessageInput, EmojiButton, GroupModal, AdminPanel, VideoCall
│  │  ├─ pages/            # Login, Register, Chats
│  │  ├─ store/            # Zustand stores (auth, chat)
│  │  └─ lib/              # api (axios), socket helper
│  ├─ index.html
│  └─ .env.example
├─ server/                 # Express + Socket.io API
│  ├─ src/
│  │  ├─ controllers/      # auth, user, chat, message, upload
│  │  ├─ middleware/       # auth, error, injectIo
│  │  ├─ models/           # User, Chat, Message
│  │  ├─ routes/           # auth, users, chats, messages, uploads
│  │  ├─ utils/            # jwt, moderation
│  │  ├─ lib/              # db
│  │  ├─ socket.js
│  │  └─ index.js
│  ├─ uploads/             # local uploads (gitignored)
│  └─ .env.example
└─ .gitignore
```

## Prerequisites
- Node.js 18+
- MongoDB running locally or MongoDB Atlas URI

## Environment
Create env files by copying the provided examples.

- `server/.env` (example values)
```
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/lets_chat
MONGODB_DB=
JWT_SECRET=change_this
```

- `client/.env` (example values)
```
VITE_API_URL=http://localhost:5000
```

Notes:
- If your Mongo URI already includes the database name, leave `MONGODB_DB` empty.
- In production, set `NODE_ENV=production` and use a strong `JWT_SECRET`.

## Install and Run (Development)
Open two terminals.

- Backend (terminal 1)
```
cd server
npm install
npm run dev
```
- Frontend (terminal 2)
```
cd client
npm install
npm run dev
```
- Visit http://localhost:5173

## Using the App
- Register two users and login in two different browsers/incognito.
- Start a **direct chat** by searching name/email in the left sidebar.
- Create a **group** with “+ Group”, manage with “Admin”.
- Send **emoji**, **images/files** (paperclip). 
- Use **View once** for one-time messages.
- **Video Call** button for 1:1 calls.
- **Moderation alerts** appear for group admins when flagged content is posted.

## API Overview (Key Endpoints)
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Users: `GET /api/users/search?q=term`
- Chats: `GET /api/chats`, `POST /api/chats/direct`, `POST /api/chats/group`,
  `POST /api/chats/:chatId/participants`, `DELETE /api/chats/:chatId/participants`,
  `POST /api/chats/:chatId/admins`, `POST /api/chats/:chatId/invite`, `POST /api/chats/join/:code`
- Messages: `GET /api/messages/:chatId/redacted`, `POST /api/messages/:chatId`
- Uploads: `POST /api/uploads` (multipart/form-data field: `file`)

## Deployment
Recommended: **Render** (server) + **Netlify** (client)

1) Deploy server (Render)
- Root directory: `server/`
- Build: `npm install`
- Start: `npm start`
- Env: `CLIENT_URL`, `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`
- For file uploads, add a persistent disk or switch to S3/Cloudinary.

2) Deploy client (Netlify)
- Base directory: `client/`
- Build command: `npm run build`
- Publish directory: `dist`
- Env: `VITE_API_URL=https://your-server.onrender.com`
- Add SPA redirects: `public/_redirects` with `/* /index.html 200`

3) Update CORS
- Set `CLIENT_URL` on server to your final client URL (https).

## Customization & Notes
- Replace moderation heuristic with an AI service if needed.
- Improve uploads by integrating S3/Cloudinary for durable storage and CDN.
- Add TURN servers for reliable video calling across NATs.
- Tailwind is configured with `darkMode: 'class'`. Toggle in UI header.

## Scripts
- Server: `npm run dev`, `npm start`
- Client: `npm run dev`, `npm run build`, `npm run preview`

## License
MIT

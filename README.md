# Real-Time Collaborative Code Editor (TypeScript + Docker + AWS)

A full-stack real-time collaborative code editor built with **TypeScript**, **React**, **Monaco Editor**, **Yjs**, **Socket.io**, and **Express**, packaged in a multi-stage **Docker** image and deployed to **Amazon ECS** behind an **Application Load Balancer (ALB)**.

---

## Features

- **Real-Time Collaborative Editing:** Conflict-free simultaneous editing powered by **Yjs** CRDTs (`yjs`, `y-monaco`, `y-socket.io`) inside **Monaco Editor**.
- **Live Users Sidebar:** Displays all currently connected collaborators in real time using **Yjs Awareness** (`provider.awareness`).
- **Session Persistence on Reload:** Stores the joined `username` in URL query parameters (`?username=...`) so page reloads keep the user in the room.
- **Single-Container Production Build:** Multi-stage `dockerfile` compiles the React + Vite + Tailwind CSS frontend into `dist/` and serves it directly from Express's `public/` directory alongside Socket.io on port `4000`.

---

## Screenshots

### Real-Time Collaboration Across Two Browsers (Deployed on AWS)

**User 1 (`yadnyesh`) — Chrome:**
![Collaborative Session - User 1](./screenshots/collab-session-user1.png)

**User 2 (`User 2`) — Safari:**
![Collaborative Session - User 2](./screenshots/collab-session-user2.png)

### AWS ECS Service Deployment
![AWS ECS Deployment](./screenshots/aws-ecs-deployment.jpg)

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `@monaco-editor/react`, `yjs`, `y-monaco`, `y-socket.io`
- **Backend:** Node.js 20, TypeScript (`tsx` in dev, `tsc` in prod), Express 5, Socket.io, `y-socket.io`
- **Container & Cloud:** Docker (multi-stage build), Amazon ECR, Amazon ECS, Application Load Balancer

---

## Project Structure

```text
.
├── backend/
│   ├── server.ts            # Express + Socket.io + YSocketIO server (port 4000)
│   ├── tsconfig.json
│   ├── package.json
│   └── utils/
│       ├── ApiError.ts
│       └── ApiResponse.ts
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── app.tsx      # Join form, Users Sidebar, Monaco + Yjs binding
│   │   │   └── app.css
│   │   └── main.tsx
│   ├── vite.config.ts
│   └── package.json
├── screenshots/             # Deployment & collaboration screenshots
├── dockerfile               # Multi-stage build (Frontend build -> Backend + public/)
└── .dockerignore
```

---

## Running with Docker

Build and run the combined production container locally:

```bash
docker build -f dockerfile -t collaborative-editor .
docker run -p 4000:4000 collaborative-editor
```

Then open `http://localhost:4000` in two browser tabs to test live editing.

---

## Local Development (Without Docker)

1. **Start the backend** (runs on `http://localhost:4000`):
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Start the frontend** (runs on Vite dev server):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *(Note: `SocketIOProvider` in `frontend/src/app/app.tsx` currently uses `"/"` for same-origin Docker/ALB deployment. For separate local dev servers, point it to `"http://localhost:4000"`.)*

---

## Deploying to AWS (ECR + ECS)

1. **Authenticate Docker with Amazon ECR:**
   ```bash
   aws ecr get-login-password --region <AWS_REGION> | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.<AWS_REGION>.amazonaws.com
   ```

2. **Build for `linux/amd64` (standard x86_64 ECS tasks) and push to ECR:**
   ```bash
   docker buildx build --platform linux/amd64 -f dockerfile -t <AWS_ACCOUNT_ID>.dkr.ecr.<AWS_REGION>.amazonaws.com/<REPO_NAME>:latest --push .
   ```

3. **Deploy on Amazon ECS:**
   - Create an ECS Task Definition pointing to the pushed ECR image and expose container port **`4000`**.
   - Create an ECS Service behind an **Application Load Balancer** forwarding HTTP traffic (port `80`) to target group port **`4000`** (with WebSocket support enabled by default on ALB).

# TaskFlow — Full-Stack Project Management Tool

A full-stack project & task management application built as a portfolio / internship project. Think Trello + Asana lite: JWT-authenticated users create projects, collaborate with teammates, track tasks on a drag-and-drop Kanban board, comment, attach files, and get notified — all in a responsive, dark-mode-ready UI.

## Features

- 🔐 **JWT Authentication** — register/login with hashed passwords (bcrypt) and signed JWTs
- 👤 **User Profiles** — editable name, bio, and avatar color, plus password change
- 📁 **Project Management** — create projects, invite team members, owner permissions
- ✅ **Task Management** — create/edit/delete tasks with priority, due dates, assignees, and descriptions
- 📋 **Kanban Board** — drag-and-drop across Backlog / In Progress / Review / Done
- 📊 **Dashboard Analytics** — task counts by status and priority, overdue tracker, project overview
- 👥 **Team Collaboration** — multi-member projects, per-task assignment, threaded comments
- 📎 **File Attachments** — upload files to any task (Multer, stored on disk)
- 🔔 **Notifications** — in-app feed for assignments, comments, and project invites
- 🌙 **Dark Mode** — toggle with preference saved to `localStorage`
- 📱 **Responsive Design** — usable from mobile through desktop

## Tech stack

**Frontend**
- React 18 + Vite
- Tailwind CSS (custom palette, `class`-based dark mode)
- React Router v6
- Axios (with a JWT request interceptor)
- lucide-react icons

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT (`jsonwebtoken`) + `bcryptjs` for password hashing
- Multer for file uploads
- Morgan for request logging

## Project structure

```
taskflow/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── models/                # User, Project, Task, Notification
│   ├── controllers/           # route handlers
│   ├── routes/                 # express routers
│   ├── middleware/            # JWT auth, error handler, file upload
│   ├── utils/seed.js          # demo data seeder
│   ├── uploads/                # uploaded task attachments
│   └── server.js
└── frontend/
    └── src/
        ├── api/axios.js        # axios instance with JWT interceptor
        ├── context/             # AuthContext, ThemeContext
        ├── components/          # Layout, TaskCard, TaskModal, TaskDetail, ProtectedRoute
        ├── pages/                # Login, Register, Dashboard, Projects, ProjectBoard, Profile
        ├── utils/constants.js
        └── App.jsx
```

## Getting started

### Prerequisites
- Node.js 18+
- A MongoDB instance (local install or a free MongoDB Atlas cluster)

### 1. Backend

```bash
cd backend
cp .env.example .env       # set MONGO_URI and a real JWT_SECRET
npm install
npm run dev                 # runs on http://localhost:5000
```

Optional — seed demo data (one project, three users, four tasks):

```bash
npm run seed
# then log in with alice@taskflow.dev / password123
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                 # runs on http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` requests to `http://localhost:5000`, so no extra frontend env config is needed for local development.

### 3. MongoDB via Docker (optional)

```bash
docker run --name taskflow-db -p 27017:27017 -d mongo:7
```

Then in `backend/.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
```

## API overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account, returns JWT |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Current authenticated user |
| GET | `/api/users` | List all users (for assigning/inviting) |
| PUT | `/api/users/profile` | Update name / bio / avatar color |
| PUT | `/api/users/password` | Change password |
| GET/POST | `/api/projects` | List / create projects |
| GET/PUT/DELETE | `/api/projects/:id` | Project detail / update / delete |
| GET | `/api/projects/stats/dashboard` | Aggregate stats for the dashboard |
| GET/POST | `/api/tasks` | List (filterable) / create tasks |
| GET/PUT/DELETE | `/api/tasks/:id` | Task detail / update / delete |
| POST | `/api/tasks/:id/comments` | Add a comment |
| POST | `/api/tasks/:id/attachments` | Upload a file to a task |
| GET | `/api/notifications` | List notifications + unread count |
| PUT | `/api/notifications/:id/read` | Mark one as read |
| PUT | `/api/notifications/read-all` | Mark all as read |

## Notes for reviewers

This project demonstrates a complete full-stack workflow: schema design, an authenticated REST API, protected routes, file uploads, and a polished, stateful React frontend consuming that API — rather than a static mockup. Authentication, data, and file storage are all real and functional against a live MongoDB instance.

## License

MIT — free to use for learning and portfolio purposes.

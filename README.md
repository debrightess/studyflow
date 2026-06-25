# 🎓 StudyFlow — Smart Study Planner for University Students

A full-stack MERN application that helps university students manage courses, track assignments, use a Pomodoro focus timer, and visualise study analytics.

---

## ✨ Features

- **Dashboard** — Smart daily study plan, weekly stats, and task overview
- **Course Manager** — Track all courses with progress indicators
- **Task Board** — Create, filter, and track assignments by priority and deadline
- **Focus Timer** — Pomodoro-based study sessions (25/5/15 minute modes)
- **Analytics** — Study hours charts, course distribution, streak tracking
- **JWT Authentication** — Secure register/login with persistent sessions

---

## 🛠 Technology Stack

| Layer     | Technology                         |
|-----------|------------------------------------|
| Frontend  | React 18, React Router v6, Recharts, Lucide Icons |
| Backend   | Node.js, Express.js                |
| Database  | MongoDB with Mongoose ODM          |
| Auth      | JSON Web Tokens (JWT) + bcryptjs   |
| HTTP      | Axios with interceptors            |

---

## 🚀 Quick Start

### Prerequisites

- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- npm or yarn

---

### 1. Clone and install

```bash
# Clone the repository
git clone <your-repo-url>
cd studyflow

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

---

### 2. Configure environment variables

```bash
# In /server, copy the example file
cp .env.example .env
```

Edit `server/.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/studyflow
JWT_SECRET=replace_with_a_long_random_secret
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

---

### 3. Run the application

Open two terminals:

```bash
# Terminal 1 — Start the server
cd server
npm run dev

# Terminal 2 — Start the React client
cd client
npm start
```

Visit `http://localhost:3000` in your browser.

---

## 📁 Project Structure

```
studyflow/
├── server/
│   ├── config/        # Database connection
│   ├── middleware/    # JWT authentication middleware
│   ├── models/        # Mongoose schemas
│   ├── routes/        # Express API routes
│   └── server.js      # Entry point
│
└── client/
    ├── public/
    └── src/
        ├── api/       # Axios API service functions
        ├── context/   # React Context (Auth)
        ├── components/
        │   ├── layout/    # Sidebar, Topbar
        │   └── common/    # Reusable UI components
        └── pages/     # Dashboard, Courses, Tasks, Timer, Analytics, Login
```

---

## 🔌 API Endpoints

| Method | Endpoint                     | Description              |
|--------|------------------------------|--------------------------|
| POST   | /api/auth/register           | Register new user        |
| POST   | /api/auth/login              | Login user               |
| GET    | /api/auth/me                 | Get current user         |
| GET    | /api/courses                 | Get all courses          |
| POST   | /api/courses                 | Create a course          |
| PUT    | /api/courses/:id             | Update a course          |
| DELETE | /api/courses/:id             | Delete a course          |
| GET    | /api/tasks                   | Get tasks (filterable)   |
| POST   | /api/tasks                   | Create a task            |
| PUT    | /api/tasks/:id               | Update task / status     |
| DELETE | /api/tasks/:id               | Delete a task            |
| POST   | /api/sessions                | Log a study session      |
| GET    | /api/sessions/weekly-stats   | Get 7-day study data     |
| GET    | /api/analytics/summary       | Get performance summary  |

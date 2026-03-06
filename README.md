# 🚀 Task Management System

A modern Full-Stack Task Management application built with **React**, **Node.js (Express)**, **Prisma**, and **PostgreSQL**. This platform features role-based access control, a sleek minimalist UI, and robust task tracking capabilities.

---

## 🏗️ Project Structure

```text
Task_Assign/
├── backend/          # Express API + Prisma ORM
└── frontend/         # React + Vite + Tailwind CSS
```

---

## ⚡ Quick Start

### 1. Prerequisites
- **Node.js**: v18+ 
- **Package Manager**: npm or yarn
- **Database**: PostgreSQL (Ensure it is running)

### 2. Backend Setup
Navigate to the `backend` directory:
```bash
cd backend
npm install
```

**Environment Configuration:**
Create a `.env` file based on `.env.example`:
```env
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/db?schema=public"
JWT_SECRET="your_shared_secret_key"
JWT_EXPIRES_IN="7d"
NODE_ENV="development"
```

**Database Migration:**
```bash
npx prisma migrate dev --name init
npx prisma generate
```

**Run Server:**
```bash
npm run dev   # Development (Nodemon)
npm start     # Production
```

### 3. Frontend Setup
Navigate to the `frontend` directory:
```bash
cd ../frontend
npm install
```

**Environment Configuration:**
Create a `.env` file:
```env
VITE_API_URL=http://localhost:5000
```

**Run Application:**
```bash
npm run dev   # Local development server
npm run build # Build for production
```

---

## 🧪 Testing

### Backend Tests
Ensure the database is reachable, then run:
```bash
cd backend
npm test        # Run Vitest
```

### Frontend Tests
```bash
cd frontend
npm test        # Component and logic tests
```

---

## 📡 API Documentation

### 🔓 Public Routes
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | Create a new user account |
| `POST` | `/auth/login` | Login and receive JWT token |

### 🔐 Protected Routes (Requires Bearer Token)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/tasks` | List tasks (Users see OWN, Admins see ALL) |
| `POST` | `/tasks` | Create a new task |
| `PUT` | `/tasks/:id` | Update task details or status |
| `DELETE` | `/tasks/:id` | Remove a task |
| `GET` | `/users/me` | Retrieve current user profile |

### 🛡️ Admin Routes
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/users` | List all platform users |
| `DELETE` | `/users/:id` | Administratively remove a user |

---

## 🔑 Test Credentials (Development)
- **User 1**: `user@example.com` / `password123` (Role: USER)
- **User 2**: `test1@user.com` / `password123` (Role: USER)

---

## 📦 Production Best Practices
- **Security**: Environment variables are managed via `.env` and strictly excluded from Git.
- **Logging**: Production uses `combined` Morgan logging format for structured access logs.
- **Optimization**: Frontend is built with Vite and utilizes code-splitting for performance.
- **Error Handling**: Implemented centralized middleware with production-safe error masking.

---


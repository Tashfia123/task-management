# Enterprise Task Management Platform

A comprehensive enterprise-grade task management platform built with the MERN stack, similar to Asana, Monday.com, or ClickUp. Features organization management, project tracking, advanced task management, analytics dashboards, and real-time notifications.

<img width="1200" height="840" alt="Vite-React-TS-07-19-2025_05_44_AM" src="https://github.com/user-attachments/assets/c48af11b-edec-4e4e-bea5-75ea821509de" />


## Features

### 🏢 **Organization Management**
- Multi-tenant organization support
- Role-based permissions across the organization
- User management and team collaboration
- Organization settings and customization
- Subscription plan management

### 📊 **Project Management**
- Create, organize, and track projects
- Project status tracking (planning, active, on hold, completed)
- Team member management and roles
- Project templates and custom fields
- Project analytics and reporting

### 🎯 **Advanced Task Management**
- Assign, update, and monitor tasks with priorities
- Task dependencies and subtasks
- Due dates and deadline tracking
- Task comments and attachments
- Time tracking and estimation
- Task watchers and notifications

### 📈 **Analytics Dashboard**
- Project tracking and performance metrics
- User performance analytics
- Completion rates and timeline analysis
- Team productivity insights
- Custom reporting and data export

### 🚀 **Frontend Features**
- React + TypeScript with Vite
- Real-time validation with custom hooks
- Optimistic UI updates with React Query
- Frontend caching (5min stale time, 10min cache time)
- Responsive, modern UI design
- Protected routes for authenticated users
- Toast notifications

### 🔍 **Backend Features**
- Express.js with comprehensive middleware
- Dual database architecture (PostgreSQL + MongoDB)
- Server-side validation with express-validator
- Comprehensive audit logging system
- Role-based access control middleware
- Real-time notification system
- API rate limiting and security
- Health check endpoints

### 🐳 **DevOps & Deployment**
- Multi-container Docker setup
- Docker Compose for local development
- Nginx reverse proxy configuration
- MongoDB persistence
- Health checks for all services

### 📊 **Monitoring & Testing**
- Complete Postman collection for API testing
- Audit logs for all user actions
- Comprehensive error logging
- API health monitoring

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, React Query, React Toastify
- **Backend:** Node.js, Express.js, JWT, bcryptjs, express-validator
- **Databases:** PostgreSQL (users, roles, audit logs) + MongoDB (projects, tasks, notifications)
- **Styling:** CSS3 with modern features and responsive design
- **DevOps:** Docker, Docker Compose, Nginx
- **Testing:** Comprehensive Postman Collection
- **Security:** Role-based access, API rate limiting, audit logging

## Getting Started

### Prerequisites

- Node.js (v16+ recommended)
- npm
- PostgreSQL database (local or cloud)
- MongoDB database (local or Atlas)

### Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PORT=5000

# PostgreSQL Configuration
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=enterprise_task_manager
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password123

# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/enterprise_task_manager

# JWT Configuration
JWT_SECRET=your_super_secure_jwt_secret_key_here
JWT_EXPIRES_IN=1h

# Application Configuration
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Installation

#### 1. Clone the repository

```sh

cd mern-task-manager
```

#### 2. Install backend dependencies

```sh
cd backend
npm install
```

#### 3. Install frontend dependencies

```sh
cd ../frontend
npm install
```

### Running the Application

#### 1. Start the backend server

```sh
cd backend
npm run dev
```

#### 2. Start the frontend development server

```sh
cd ../frontend
npm run dev
```

- The frontend will be available at [http://localhost:5173](http://localhost:5173)
- The backend API runs at [http://localhost:5000](http://localhost:5000)

### Running with Docker

#### 1. Using Docker Compose (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

#### 2. Individual Docker Commands

```bash
# Build and run MongoDB
docker run -d --name mongo -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password123 mongo:7.0

# Build and run backend
cd backend
docker build -t mern-backend .
docker run -d --name backend -p 5000:5000 --link mongo:mongo -e MONGO_URI=mongodb://admin:password123@mongo:27017/mern_task_manager?authSource=admin mern-backend

# Build and run frontend
cd ../frontend
docker build -t mern-frontend .
docker run -d --name frontend -p 5173:5173 --link backend:backend mern-frontend
```

### API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/logout` - Logout user
- `GET /api/auth/profile` - Get current user profile (protected)

### Organizations
- `POST /api/organizations` - Create organization
- `GET /api/organizations` - Get organization details
- `PUT /api/organizations` - Update organization (admin only)
- `GET /api/organizations/stats` - Get organization statistics

### Projects
- `POST /api/projects` - Create project
- `GET /api/projects` - Get all projects with filtering
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project (admin only)
- `POST /api/projects/:id/team` - Add team member
- `DELETE /api/projects/:id/team` - Remove team member

### Tasks
- `GET /api/tasks` - Get tasks with advanced filtering
- `POST /api/tasks` - Create task with assignments
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard analytics
- `GET /api/analytics/project/:id` - Get project analytics
- `GET /api/analytics/user/:id` - Get user performance (admin only)

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### System
- `GET /api/health` - Health check endpoint

### API Testing

A complete Postman collection is included in the `postman/` directory:

1. Import `postman/MERN_Task_Manager_API.postman_collection.json` into Postman
2. Set the `base_url` variable to `http://localhost:5000`
3. Run the collection to test all endpoints

The collection includes:
- Authentication endpoints (register, login, logout, profile)
- Task management endpoints (CRUD operations)
- Health check endpoint
- Pre-configured request bodies and headers

### Folder Structure

```
mern-task-manager/
  backend/
    controllers/
    middleware/
    models/
    routes/
    config/
    .env
    index.js
    package.json
  frontend/
    src/
      components/
      context/
      css/
      pages/
      App.tsx
      main.tsx
    package.json
    vite.config.ts
```

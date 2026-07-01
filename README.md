# Task Manager Application

A production-ready REST API and React frontend application built for a Senior Backend Engineering Internship Assignment.

## 🚀 Architecture & Tech Stack

### Backend
- **Node.js + Express.js** - Thin controllers, fat services architecture.
- **PostgreSQL + Prisma ORM** - Fully relational database with robust schema definitions.
- **Security**: 
  - `bcryptjs` (timing-safe password hashing)
  - `jsonwebtoken` (JWT for stateless authentication)
  - `helmet` (HTTP header security)
  - `express-rate-limit` (DDoS protection)
  - `cors` (Cross-origin restrictions)
- **Validation**: `Zod` (Strict runtime schema validation via centralized middleware)
- **Logging**: `Morgan`
- **Documentation**: Swagger UI (`yamljs` + `swagger-ui-express`)

### Frontend
- **React + Vite** - Lightning-fast build tooling
- **React Router** - Client-side routing with Protected Route wrappers
- **Axios** - Configured with global request/response interceptors for automatic JWT injection and 401 handling
- **Lucide React** - Modern SVG icons
- **Vanilla CSS** - A highly customized, responsive, and beautiful design system using CSS variables, gradients, and micro-animations.

---

## 🛠️ Design Patterns Used

1. **Controller-Service Layer Separation**
   - **Controllers** are kept intentionally thin (usually 4-5 lines). Their only job is to extract data from the Request, pass it to the Service, and return the Response.
   - **Services** contain all business logic. They do not know about Express `req` or `res` objects. This makes them highly testable.

2. **Role-Based Access Control (RBAC) via Middleware & Services**
   - Authentication (Who are you?) is handled via `auth.middleware.js`.
   - Authorization (What can you do?) is handled via the `authorize.middleware.js` factory function (e.g. `authorize("ADMIN")`).
   - Ownership logic (Can you view *this specific* task?) is deeply embedded in `task.service.js` using Prisma query filters.

3. **Global Error Handling & Validation**
   - A single `errorHandler.middleware.js` catches all exceptions, preventing server crashes and ensuring consistent JSON responses.
   - Zod validation is implemented as an Express middleware factory (`validate.middleware.js`), which cleans and strictly types incoming `req.body`, `req.query`, and `req.params`.

---

## 🔒 Security Highlights

1. **Timing-Safe Auth**: The login endpoint uses `bcrypt.compare` and generic error messages ("Invalid email or password") to prevent user enumeration attacks.
2. **Database Leak Prevention**: Prisma select queries explicitly omit the `password` field. It is never returned in a JSON response.
3. **Optimistic UI Updates**: The frontend assumes success when checking/deleting tasks for instant feedback, reverting silently if the API call fails.

---

## 🏃‍♂️ How to Run the Application

### 1. Database & Environment Setup
Ensure you have a PostgreSQL connection string (we used Supabase connection pooler in this assignment).

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://user:password@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://user:password@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"
JWT_SECRET="your-super-secret-key"
JWT_EXPIRES_IN="7d"
```

### 2. Start the Backend
```bash
cd backend
npm install
npx prisma migrate dev --name init # Run DB migrations
npm run dev
```
The backend will run on `http://localhost:5000`
Swagger API Docs available at `http://localhost:5000/api-docs`

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`

---

## 📈 Scalability Considerations (Senior Level Insights)

If this app needed to scale to 1 million daily active users:

1. **Database Connection Pooling**: We are already using PgBouncer via Supabase to prevent connection exhaustion.
2. **Caching Strategy**: Implement Redis for the `GET /api/v1/tasks` endpoint. Cache invalidation would occur on POST/PUT/DELETE operations.
3. **Horizontal Scaling**: The Node.js application is completely stateless (JWTs instead of session cookies). It can easily run across multiple Docker containers behind a load balancer (NGINX/AWS ALB).
4. **Task Queues**: If task creation triggered heavy processes (like emails), we would offload that to a RabbitMQ/BullMQ worker queue instead of blocking the main Event Loop.

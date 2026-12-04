# SkillConnect — Online Training Course & Enrollment Platform

SkillConnect is a full-stack training course management and student enrollment application built with **React** on the frontend and **Spring Boot Microservices** with **Spring Data JPA** and **MySQL** on the backend.

---

## Architecture Overview

```text
React Frontend (Vite, Port 5173)
        │  (/api/* proxy or direct HTTP)
        ▼
API Gateway (Spring Cloud Gateway MVC, Port 8080)
   ├── /api/auth/**        ──▶ Auth Service (Port 8081)
   ├── /api/courses/**     ──▶ Course Service (Port 8082)
   └── /api/enrollments/** ──▶ Enrollment Service (Port 8083)
                                      │
                                      │ RestClient (GET /api/courses/{id})
                                      ▼
                               Course Service (Port 8082)
```

All three domain microservices (`auth-service`, `course-service`, `enrollment-service`) persist data in MySQL (`skillconnect` database) using Spring Data JPA and share stateless JWT authentication with role-based access control (`STUDENT` and `ADMIN`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router v6, Vite, CSS3 |
| API Gateway | Spring Cloud Gateway MVC |
| Microservices | Java 21+, Spring Boot 3.3.4, Spring Web, Spring Security, Spring Data JPA, Bean Validation |
| Inter-Service Calls | Spring `RestClient` |
| Authentication | JWT (`jjwt` 0.12.5) + BCrypt password hashing |
| Database | MySQL 8.0 (`database/schema.sql`) |
| Testing | JUnit 5, Mockito, Spring MockMvc, H2 in-memory test database |

---

## Project Structure

```text
skillconnect/
├── database/
│   └── schema.sql                  # MySQL DDL + sample course seed data
├── docs/
│   ├── API_DOCUMENTATION.md        # REST endpoints, headers, and payloads
│   └── TEST_RESULTS.md             # JUnit & frontend verification results
├── scripts/
│   ├── start-backend.ps1           # Starts all 4 Spring Boot services
│   └── run-tests.ps1               # Runs Maven tests and frontend build
├── backend/
│   ├── pom.xml                     # Parent Maven aggregator
│   ├── api-gateway/                # Port 8080
│   ├── auth-service/               # Port 8081
│   ├── course-service/             # Port 8082
│   └── enrollment-service/         # Port 8083
└── frontend/                       # React + Vite SPA (Port 5173)
```

---

## Prerequisites

- **Java JDK 21 or 22** (`java -version`)
- **Apache Maven 3.9+** (`mvn -version`)
- **Node.js 18+ and npm** (`node -v`, `npm -v`)
- **MySQL Server 8.0+** running on `localhost:3306`

---

## Setup & Running Locally

### 1. Database Setup

Run the schema script in MySQL (or let Spring Boot auto-create the database/tables via `createDatabaseIfNotExist=true` and Hibernate `ddl-auto: update`):

```sql
SOURCE database/schema.sql;
```

By default, each service reads these environment variables (with defaults):

- `DB_HOST` (default: `localhost`)
- `DB_PORT` (default: `3306`)
- `DB_NAME` (default: `skillconnect`)
- `DB_USER` (default: `root`)
- `DB_PASSWORD` (default: `root`)

Set your MySQL password if different before launching the backend:

```powershell
$env:DB_PASSWORD = "your_mysql_password"
```

### 2. Start Backend Microservices

Using the helper script:

```powershell
.\scripts\start-backend.ps1
```

Or manually in four terminals from `backend/`:

```powershell
mvn -pl auth-service spring-boot:run
mvn -pl course-service spring-boot:run
mvn -pl enrollment-service spring-boot:run
mvn -pl api-gateway spring-boot:run
```

On first startup:
- `auth-service` seeds two demo accounts:
  - **Admin**: `admin@skillconnect.in` / `Admin@123`
  - **Student**: `student@skillconnect.in` / `Student@123`
- `course-service` seeds 6 sample training courses if the `courses` table is empty.

### 3. Start React Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://localhost:8080` (API Gateway).

---

## Running Tests

Run all backend unit/integration tests and verify the frontend build:

```powershell
.\scripts\run-tests.ps1
```

Or individually:

```powershell
cd backend
mvn test

cd ../frontend
npm run build
```

See [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md) for the full test case breakdown.

---

## Key Features Implemented

### Student Workflow
1. Register a new student account or log in with existing credentials
2. Browse all available courses on the catalog page
3. Search courses by title, category, or trainer and filter by category
4. Open a course details page to view syllabus overview, duration, trainer, and fee
5. Enroll in a course (verified against Course Service via `RestClient`, with duplicate enrollment prevention)
6. View or withdraw from courses on the **My Enrollments** page

### Admin Workflow
1. Log in as an Administrator (`ADMIN` role)
2. Access the **Manage Courses** dashboard (protected by role-based routing and JWT verification)
3. Add new courses with client-side and server-side validation
4. Update existing course details
5. Delete courses with confirmation dialog

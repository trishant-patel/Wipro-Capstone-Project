# SkillConnect REST API Documentation

Base URL through API Gateway: `http://localhost:8080`

Direct service ports:
- `auth-service`: `http://localhost:8081`
- `course-service`: `http://localhost:8082`
- `enrollment-service`: `http://localhost:8083`

Protected endpoints expect the header:
```http
Authorization: Bearer <jwt_token>
```

---

## 1. Auth Service (`/api/auth`)

### Register Student
- **POST** `/api/auth/register`
- **Access:** Public
- **Request Body:**
```json
{
  "fullName": "Neha Verma",
  "email": "neha.verma@example.com",
  "password": "Pass@123"
}
```
- **Response (`201 Created`):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "user": {
    "id": 3,
    "fullName": "Neha Verma",
    "email": "neha.verma@example.com",
    "role": "STUDENT"
  }
}
```
- **Errors:** `400 Bad Request` (validation errors), `409 Conflict` (email already exists)

### Login
- **POST** `/api/auth/login`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "student@skillconnect.in",
  "password": "Student@123"
}
```
- **Response (`200 OK`):** Same structure as `/register`
- **Errors:** `401 Unauthorized` (`Invalid email or password`)

### Get Current User Profile
- **GET** `/api/auth/me`
- **Access:** Authenticated
- **Response (`200 OK`):** `{ "id": 2, "fullName": "Aarav Sharma", "email": "student@skillconnect.in", "role": "STUDENT" }`

---

## 2. Course Service (`/api/courses`)

### List / Search Courses
- **GET** `/api/courses`
- **Optional Query Parameters:** `search` (matches title, category, or trainer), `category`
- **GET** `/api/courses/search?keyword=React&category=Frontend+Development`
- **Access:** Public
- **Response (`200 OK`):** Array of course objects

### Get Distinct Categories
- **GET** `/api/courses/categories`
- **Access:** Public
- **Response (`200 OK`):** `["Backend Development", "Cloud & DevOps", ...]`

### Get Course by ID
- **GET** `/api/courses/{id}`
- **Access:** Public
- **Response (`200 OK`):**
```json
{
  "id": 1,
  "title": "Java Full Stack Engineering",
  "category": "Backend Development",
  "description": "Comprehensive training on Core Java, JDBC, Spring Boot...",
  "duration": "12 Weeks",
  "trainer": "Arjun Nair",
  "fee": 14999.00
}
```
- **Errors:** `404 Not Found`

### Create Course
- **POST** `/api/courses`
- **Access:** `ADMIN` role only
- **Request Body:**
```json
{
  "title": "Docker & Kubernetes Basics",
  "category": "Cloud & DevOps",
  "description": "Hands-on introduction to containers and orchestration.",
  "duration": "4 Weeks",
  "trainer": "Siddharth Rao",
  "fee": 8500.00
}
```
- **Response (`201 Created`):** Created course object
- **Errors:** `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`

### Update Course
- **PUT** `/api/courses/{id}`
- **Access:** `ADMIN` role only
- **Response (`200 OK`):** Updated course object

### Delete Course
- **DELETE** `/api/courses/{id}`
- **Access:** `ADMIN` role only
- **Response (`200 OK`):** `{ "message": "Course deleted successfully", "id": 1 }`

---

## 3. Enrollment Service (`/api/enrollments`)

### Enroll Student in Course
- **POST** `/api/enrollments`
- **Access:** Authenticated (`STUDENT` for self, or `ADMIN`)
- **Inter-Service Call:** Calls `Course Service` (`GET /api/courses/{courseId}`) via `RestClient` to verify course existence before saving.
- **Request Body:**
```json
{
  "studentId": 2,
  "courseId": 1
}
```
- **Response (`201 Created`):**
```json
{
  "id": 1,
  "studentId": 2,
  "courseId": 1,
  "enrollmentDate": "2026-12-04",
  "status": "ENROLLED",
  "courseTitle": "Java Full Stack Engineering",
  "courseCategory": "Backend Development",
  "trainer": "Arjun Nair",
  "duration": "12 Weeks",
  "fee": 14999.00
}
```
- **Errors:** `404 Not Found` (course missing), `409 Conflict` (already enrolled), `503 Service Unavailable` (course-service unreachable)

### Get Enrollments by Student
- **GET** `/api/enrollments/student/{studentId}`
- **Access:** Authenticated (`STUDENT` for self, or `ADMIN`)
- **Response (`200 OK`):** List of enriched enrollment records

### Check Enrollment Status
- **GET** `/api/enrollments/check?studentId={studentId}&courseId={courseId}`
- **Access:** Authenticated
- **Response (`200 OK`):**
```json
{
  "enrolled": true,
  "enrollmentId": 1,
  "status": "ENROLLED"
}
```

### Withdraw / Cancel Enrollment
- **DELETE** `/api/enrollments/{id}`
- **Access:** Authenticated (owner or `ADMIN`)
- **Response (`200 OK`):** `{ "message": "Enrollment cancelled successfully", "id": 1 }`

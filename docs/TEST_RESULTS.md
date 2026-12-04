# SkillConnect Test Cases & Execution Results

## 1. Backend Automated Tests (`mvn -B test`)

All backend tests run with JUnit 5, Mockito, Spring MockMvc, and an in-memory H2 database configured in MySQL compatibility mode.

### Summary

| Microservice | Test Suite | Tests Run | Passed | Failed | Skipped |
| --- | --- | ---: | ---: | ---: | ---: |
| `auth-service` | `AuthControllerTest` | 5 | 5 | 0 | 0 |
| `course-service` | `CourseControllerTest` | 4 | 4 | 0 | 0 |
| `enrollment-service` | `EnrollmentControllerTest` | 1 | 1 | 0 | 0 |
| `enrollment-service` | `EnrollmentServiceTest` | 4 | 4 | 0 | 0 |
| **Total** | **All Suites** | **14** | **14** | **0** | **0** |

---

### Detailed Test Cases

#### Auth Service (`com.skillconnect.auth.AuthControllerTest`)
1. **`registerStudent_succeedsWithValidPayload`** — Verifies `POST /api/auth/register` returns `201 Created`, generates a JWT token, and assigns `STUDENT` role.
2. **`registerStudent_returnsBadRequestForInvalidFields`** — Verifies Bean Validation returns `400 Bad Request` with `fieldErrors` for blank name, invalid email, and short password.
3. **`registerStudent_returnsConflictOnDuplicateEmail`** — Verifies registering an existing email returns `409 Conflict`.
4. **`login_succeedsWithValidCredentials`** — Verifies `POST /api/auth/login` with valid credentials returns `200 OK`, JWT token, and user role.
5. **`login_returnsUnauthorizedWithWrongPassword`** — Verifies unsuccessful login with an incorrect password returns `401 Unauthorized`.

#### Course Service (`com.skillconnect.course.CourseControllerTest`)
1. **`getAllCourses_returnsSeededCoursesAndSupportsSearch`** — Verifies `GET /api/courses` returns the seeded catalog and filters correctly with `?search=React`.
2. **`createCourse_succeedsForAdminAndFailsForStudent`** — Verifies role-based access control: `STUDENT` JWT receives `403 Forbidden`, while `ADMIN` JWT receives `201 Created`.
3. **`createCourse_returnsValidationErrorsForBlankFields`** — Verifies `400 Bad Request` with `fieldErrors` when required course fields or negative fee are submitted.
4. **`updateAndDeleteCourse_worksForAdmin`** — Verifies end-to-end `POST` → `PUT` → `DELETE` → `GET` (`404 Not Found`) course lifecycle.

#### Enrollment Service (`com.skillconnect.enrollment.EnrollmentServiceTest` & `EnrollmentControllerTest`)
1. **`enrollStudent_succeedsWhenCourseExistsAndNotAlreadyEnrolled`** — Verifies `CourseClient.getCourseById` is called and enrollment is saved with `ENROLLED` status.
2. **`enrollStudent_throwsDuplicateWhenAlreadyEnrolled`** — Verifies duplicate enrollment throws `DuplicateEnrollmentException` and does not persist a second row.
3. **`enrollStudent_throwsNotFoundWhenCourseDoesNotExist`** — Verifies enrollment fails with `ResourceNotFoundException` when `CourseClient` reports course not found.
4. **`checkEnrollment_returnsExpectedStatus`** — Verifies `checkEnrollment(studentId, courseId)` returns `enrolled=true` or `enrolled=false` accurately.
5. **`enrollAndFetchStudentEnrollments_succeedsAndPreventsDuplicates`** — Integration test over `POST /api/enrollments`, duplicate `409 Conflict`, `GET /api/enrollments/check`, and `GET /api/enrollments/student/{studentId}`.

---

## 2. Frontend Build Verification (`npm run build`)

- **Tool:** Vite 5.4.21 (`vite build`)
- **Result:** Passed (`47 modules transformed`, generated `dist/index.html`, CSS, and JS bundles cleanly with zero errors).
- **Verified Frontend Capabilities:**
  - Client-side field validation on Login, Register, and Admin Add/Edit Course forms
  - Role-based navigation and protected routes (`/my-enrollments` for authenticated users, `/admin/courses` for `ADMIN` only)
  - Course catalog search and category filtering
  - Course details view and enrollment status check

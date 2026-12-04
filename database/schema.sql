-- SkillConnect Database Schema (MySQL 8.0+)
-- Creates the skillconnect database and tables for Auth, Course, and Enrollment microservices.

CREATE DATABASE IF NOT EXISTS skillconnect
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE skillconnect;

-- ---------------------------------------------------------------------------
-- 1. Users Table (Owned by auth-service)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_user_role CHECK (role IN ('STUDENT', 'ADMIN'))
);

-- ---------------------------------------------------------------------------
-- 2. Courses Table (Owned by course-service)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    category VARCHAR(80) NOT NULL,
    description TEXT NOT NULL,
    duration VARCHAR(60) NOT NULL,
    trainer VARCHAR(120) NOT NULL,
    fee DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------------
-- 3. Enrollments Table (Owned by enrollment-service)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enrollments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    enrollment_date DATE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ENROLLED',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_student_course UNIQUE (student_id, course_id),
    CONSTRAINT chk_enrollment_status CHECK (status IN ('ENROLLED', 'COMPLETED', 'CANCELLED'))
);

CREATE INDEX idx_courses_category ON courses (category);
CREATE INDEX idx_courses_title ON courses (title);
CREATE INDEX idx_enrollments_student ON enrollments (student_id);
CREATE INDEX idx_enrollments_course ON enrollments (course_id);

-- ---------------------------------------------------------------------------
-- Seed Data (Sample courses; demo users are seeded via auth-service with BCrypt hashes)
-- ---------------------------------------------------------------------------
INSERT INTO courses (title, category, description, duration, trainer, fee)
SELECT * FROM (
    SELECT 'Java Full Stack Engineering' AS title,
           'Backend Development' AS category,
           'Comprehensive training on Core Java, JDBC, Spring Boot, REST APIs, and relational database integration for enterprise applications.' AS description,
           '12 Weeks' AS duration,
           'Arjun Nair' AS trainer,
           14999.00 AS fee
    UNION ALL
    SELECT 'React JS & Modern Frontend',
           'Frontend Development',
           'Build responsive single-page web applications with React components, hooks, React Router, form validation, and REST API consumption.',
           '8 Weeks',
           'Priya Deshmukh',
           11500.00
    UNION ALL
    SELECT 'Spring Boot Microservices Architecture',
           'Microservices',
           'Design and build modular Spring Boot microservices using Spring Data JPA, RestClient communication, API Gateway, and JWT security.',
           '10 Weeks',
           'Vikram Kulkarni',
           16500.00
    UNION ALL
    SELECT 'MySQL & Relational Database Design',
           'Database',
           'Master schema normalization, indexing, complex joins, query optimization, and transaction management in MySQL 8.',
           '6 Weeks',
           'Sneha Iyer',
           7999.00
    UNION ALL
    SELECT 'Cloud Fundamentals & DevOps Essentials',
           'Cloud & DevOps',
           'Introduction to Linux administration, Git workflows, CI/CD pipelines, containerization basics, and cloud deployment concepts.',
           '6 Weeks',
           'Rohan Mehta',
           9500.00
    UNION ALL
    SELECT 'Software Testing with JUnit & Mockito',
           'Quality Assurance',
           'Write reliable unit and integration tests for Java and Spring Boot services using JUnit 5, Mockito, and MockMvc.',
           '5 Weeks',
           'Kavita Sharma',
           6999.00
) AS seed_data
WHERE NOT EXISTS (SELECT 1 FROM courses LIMIT 1);

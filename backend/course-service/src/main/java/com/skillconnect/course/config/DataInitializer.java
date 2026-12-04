package com.skillconnect.course.config;

import com.skillconnect.course.entity.Course;
import com.skillconnect.course.repository.CourseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDefaultCourses(CourseRepository courseRepository) {
        return args -> {
            if (courseRepository.count() == 0) {
                courseRepository.saveAll(List.of(
                        new Course(
                                "Java Full Stack Engineering",
                                "Backend Development",
                                "Comprehensive training on Core Java, JDBC, Spring Boot, REST APIs, and relational database integration for enterprise applications.",
                                "12 Weeks",
                                "Arjun Nair",
                                new BigDecimal("14999.00")
                        ),
                        new Course(
                                "React JS & Modern Frontend",
                                "Frontend Development",
                                "Build responsive single-page web applications with React components, hooks, React Router, form validation, and REST API consumption.",
                                "8 Weeks",
                                "Priya Deshmukh",
                                new BigDecimal("11500.00")
                        ),
                        new Course(
                                "Spring Boot Microservices Architecture",
                                "Microservices",
                                "Design and build modular Spring Boot microservices using Spring Data JPA, RestClient communication, API Gateway, and JWT security.",
                                "10 Weeks",
                                "Vikram Kulkarni",
                                new BigDecimal("16500.00")
                        ),
                        new Course(
                                "MySQL & Relational Database Design",
                                "Database",
                                "Master schema normalization, indexing, complex joins, query optimization, and transaction management in MySQL 8.",
                                "6 Weeks",
                                "Sneha Iyer",
                                new BigDecimal("7999.00")
                        ),
                        new Course(
                                "Cloud Fundamentals & DevOps Essentials",
                                "Cloud & DevOps",
                                "Introduction to Linux administration, Git workflows, CI/CD pipelines, containerization basics, and cloud deployment concepts.",
                                "6 Weeks",
                                "Rohan Mehta",
                                new BigDecimal("9500.00")
                        ),
                        new Course(
                                "Software Testing with JUnit & Mockito",
                                "Quality Assurance",
                                "Write reliable unit and integration tests for Java and Spring Boot services using JUnit 5, Mockito, and MockMvc.",
                                "5 Weeks",
                                "Kavita Sharma",
                                new BigDecimal("6999.00")
                        )
                ));
            }
        };
    }
}

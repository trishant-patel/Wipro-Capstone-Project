package com.skillconnect.enrollment.controller;

import com.skillconnect.enrollment.dto.EnrollmentCheckResponse;
import com.skillconnect.enrollment.dto.EnrollmentRequest;
import com.skillconnect.enrollment.dto.EnrollmentResponse;
import com.skillconnect.enrollment.security.AuthenticatedUser;
import com.skillconnect.enrollment.service.EnrollmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    @PostMapping
    public ResponseEntity<EnrollmentResponse> enroll(
            @Valid @RequestBody EnrollmentRequest request,
            Authentication authentication) {
        AuthenticatedUser currentUser = extractUser(authentication);
        if (currentUser != null) {
            if (request.getStudentId() == null) {
                request.setStudentId(currentUser.userId());
            } else if (!currentUser.isAdmin() && !request.getStudentId().equals(currentUser.userId())) {
                throw new AccessDeniedException("Students can only enroll themselves");
            }
        }
        if (request.getStudentId() == null) {
            throw new AccessDeniedException("Student ID is required");
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(enrollmentService.enrollStudent(request));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<EnrollmentResponse>> getEnrollmentsByStudent(
            @PathVariable Long studentId,
            Authentication authentication) {
        AuthenticatedUser currentUser = extractUser(authentication);
        if (currentUser != null && !currentUser.isAdmin() && !studentId.equals(currentUser.userId())) {
            throw new AccessDeniedException("Students can only view their own enrollments");
        }
        return ResponseEntity.ok(enrollmentService.getEnrollmentsByStudent(studentId));
    }

    @GetMapping("/check")
    public ResponseEntity<EnrollmentCheckResponse> checkEnrollment(
            @RequestParam Long studentId,
            @RequestParam Long courseId,
            Authentication authentication) {
        AuthenticatedUser currentUser = extractUser(authentication);
        if (currentUser != null && !currentUser.isAdmin() && !studentId.equals(currentUser.userId())) {
            throw new AccessDeniedException("Students can only check their own enrollment status");
        }
        return ResponseEntity.ok(enrollmentService.checkEnrollment(studentId, courseId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> cancelEnrollment(
            @PathVariable Long id,
            Authentication authentication) {
        AuthenticatedUser currentUser = extractUser(authentication);
        Long userId = currentUser != null ? currentUser.userId() : null;
        boolean isAdmin = currentUser != null && currentUser.isAdmin();
        enrollmentService.deleteEnrollment(id, userId, isAdmin);
        return ResponseEntity.ok(Map.of(
                "message", "Enrollment cancelled successfully",
                "id", id
        ));
    }

    private AuthenticatedUser extractUser(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof AuthenticatedUser user) {
            return user;
        }
        return null;
    }
}

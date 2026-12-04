package com.skillconnect.enrollment.service;

import com.skillconnect.enrollment.client.CourseClient;
import com.skillconnect.enrollment.dto.CourseSummaryDto;
import com.skillconnect.enrollment.dto.EnrollmentCheckResponse;
import com.skillconnect.enrollment.dto.EnrollmentRequest;
import com.skillconnect.enrollment.dto.EnrollmentResponse;
import com.skillconnect.enrollment.entity.Enrollment;
import com.skillconnect.enrollment.entity.EnrollmentStatus;
import com.skillconnect.enrollment.exception.DuplicateEnrollmentException;
import com.skillconnect.enrollment.exception.ResourceNotFoundException;
import com.skillconnect.enrollment.repository.EnrollmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseClient courseClient;

    public EnrollmentService(EnrollmentRepository enrollmentRepository, CourseClient courseClient) {
        this.enrollmentRepository = enrollmentRepository;
        this.courseClient = courseClient;
    }

    @Transactional
    public EnrollmentResponse enrollStudent(EnrollmentRequest request) {
        Long studentId = request.getStudentId();
        Long courseId = request.getCourseId();

        CourseSummaryDto course = courseClient.getCourseById(courseId);

        if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new DuplicateEnrollmentException("You are already enrolled in \"" + course.title() + "\"");
        }

        Enrollment enrollment = new Enrollment(
                studentId,
                courseId,
                LocalDate.now(),
                EnrollmentStatus.ENROLLED
        );

        Enrollment saved = enrollmentRepository.save(enrollment);
        return EnrollmentResponse.of(saved, course);
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getEnrollmentsByStudent(Long studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentIdOrderByEnrollmentDateDescIdDesc(studentId);
        return enrollments.stream()
                .map(enrollment -> {
                    CourseSummaryDto course = courseClient.findCourseByIdOptional(enrollment.getCourseId()).orElse(null);
                    return EnrollmentResponse.of(enrollment, course);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public EnrollmentCheckResponse checkEnrollment(Long studentId, Long courseId) {
        Optional<Enrollment> existing = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId);
        return existing
                .map(enrollment -> new EnrollmentCheckResponse(true, enrollment.getId(), enrollment.getStatus()))
                .orElseGet(() -> new EnrollmentCheckResponse(false, null, null));
    }

    @Transactional
    public void deleteEnrollment(Long enrollmentId, Long requestingUserId, boolean isAdmin) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with id: " + enrollmentId));
        if (!isAdmin && !enrollment.getStudentId().equals(requestingUserId)) {
            throw new org.springframework.security.access.AccessDeniedException("You cannot remove another student's enrollment");
        }
        enrollmentRepository.delete(enrollment);
    }
}

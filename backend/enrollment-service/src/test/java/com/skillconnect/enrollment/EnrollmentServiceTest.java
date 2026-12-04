package com.skillconnect.enrollment;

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
import com.skillconnect.enrollment.service.EnrollmentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EnrollmentServiceTest {

    @Mock
    private EnrollmentRepository enrollmentRepository;

    @Mock
    private CourseClient courseClient;

    @InjectMocks
    private EnrollmentService enrollmentService;

    @Test
    void enrollStudent_succeedsWhenCourseExistsAndNotAlreadyEnrolled() {
        CourseSummaryDto course = new CourseSummaryDto(
                10L, "Spring Boot Microservices", "Microservices",
                "Microservices course", "10 Weeks", "Vikram Kulkarni", new BigDecimal("16500.00"));
        when(courseClient.getCourseById(10L)).thenReturn(course);
        when(enrollmentRepository.existsByStudentIdAndCourseId(2L, 10L)).thenReturn(false);

        Enrollment saved = new Enrollment(2L, 10L, LocalDate.now(), EnrollmentStatus.ENROLLED);
        saved.setId(101L);
        when(enrollmentRepository.save(any(Enrollment.class))).thenReturn(saved);

        EnrollmentResponse response = enrollmentService.enrollStudent(new EnrollmentRequest(2L, 10L));

        assertEquals(101L, response.id());
        assertEquals(2L, response.studentId());
        assertEquals(10L, response.courseId());
        assertEquals("Spring Boot Microservices", response.courseTitle());
        assertEquals(EnrollmentStatus.ENROLLED, response.status());
        verify(enrollmentRepository).save(any(Enrollment.class));
    }

    @Test
    void enrollStudent_throwsDuplicateWhenAlreadyEnrolled() {
        CourseSummaryDto course = new CourseSummaryDto(
                10L, "Spring Boot Microservices", "Microservices",
                "Microservices course", "10 Weeks", "Vikram Kulkarni", new BigDecimal("16500.00"));
        when(courseClient.getCourseById(10L)).thenReturn(course);
        when(enrollmentRepository.existsByStudentIdAndCourseId(2L, 10L)).thenReturn(true);

        assertThrows(DuplicateEnrollmentException.class,
                () -> enrollmentService.enrollStudent(new EnrollmentRequest(2L, 10L)));
        verify(enrollmentRepository, never()).save(any());
    }

    @Test
    void enrollStudent_throwsNotFoundWhenCourseDoesNotExist() {
        when(courseClient.getCourseById(999L))
                .thenThrow(new ResourceNotFoundException("Course not found with id: 999"));

        assertThrows(ResourceNotFoundException.class,
                () -> enrollmentService.enrollStudent(new EnrollmentRequest(2L, 999L)));
        verify(enrollmentRepository, never()).save(any());
    }

    @Test
    void checkEnrollment_returnsExpectedStatus() {
        Enrollment existing = new Enrollment(2L, 10L, LocalDate.now(), EnrollmentStatus.ENROLLED);
        existing.setId(55L);
        when(enrollmentRepository.findByStudentIdAndCourseId(2L, 10L)).thenReturn(Optional.of(existing));
        when(enrollmentRepository.findByStudentIdAndCourseId(2L, 99L)).thenReturn(Optional.empty());

        EnrollmentCheckResponse enrolledCheck = enrollmentService.checkEnrollment(2L, 10L);
        assertTrue(enrolledCheck.enrolled());
        assertEquals(55L, enrolledCheck.enrollmentId());

        EnrollmentCheckResponse notEnrolledCheck = enrollmentService.checkEnrollment(2L, 99L);
        assertFalse(notEnrolledCheck.enrolled());
        assertNull(notEnrolledCheck.enrollmentId());
    }
}

package com.skillconnect.enrollment.dto;

import com.skillconnect.enrollment.entity.Enrollment;
import com.skillconnect.enrollment.entity.EnrollmentStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record EnrollmentResponse(
        Long id,
        Long studentId,
        Long courseId,
        LocalDate enrollmentDate,
        EnrollmentStatus status,
        String courseTitle,
        String courseCategory,
        String trainer,
        String duration,
        BigDecimal fee
) {
    public static EnrollmentResponse of(Enrollment enrollment, CourseSummaryDto course) {
        return new EnrollmentResponse(
                enrollment.getId(),
                enrollment.getStudentId(),
                enrollment.getCourseId(),
                enrollment.getEnrollmentDate(),
                enrollment.getStatus(),
                course != null ? course.title() : "Course #" + enrollment.getCourseId(),
                course != null ? course.category() : "Unavailable",
                course != null ? course.trainer() : "N/A",
                course != null ? course.duration() : "N/A",
                course != null ? course.fee() : null
        );
    }
}

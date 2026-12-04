package com.skillconnect.enrollment.dto;

import com.skillconnect.enrollment.entity.EnrollmentStatus;

public record EnrollmentCheckResponse(
        boolean enrolled,
        Long enrollmentId,
        EnrollmentStatus status
) {
}

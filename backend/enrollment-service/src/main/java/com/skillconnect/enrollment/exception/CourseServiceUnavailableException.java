package com.skillconnect.enrollment.exception;

public class CourseServiceUnavailableException extends RuntimeException {
    public CourseServiceUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}

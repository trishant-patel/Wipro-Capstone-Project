package com.skillconnect.enrollment.client;

import com.skillconnect.enrollment.dto.CourseSummaryDto;
import com.skillconnect.enrollment.exception.CourseServiceUnavailableException;
import com.skillconnect.enrollment.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Optional;

@Component
public class CourseClient {

    private final RestClient restClient;

    public CourseClient(
            RestClient.Builder restClientBuilder,
            @Value("${services.course-service.url}") String courseServiceUrl) {
        this.restClient = restClientBuilder.baseUrl(courseServiceUrl).build();
    }

    public CourseSummaryDto getCourseById(Long courseId) {
        try {
            CourseSummaryDto course = restClient.get()
                    .uri("/api/courses/{id}", courseId)
                    .retrieve()
                    .body(CourseSummaryDto.class);
            if (course == null) {
                throw new ResourceNotFoundException("Course not found with id: " + courseId);
            }
            return course;
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ResourceNotFoundException("Course not found with id: " + courseId);
        } catch (RestClientException ex) {
            throw new CourseServiceUnavailableException(
                    "Unable to verify course with Course Service. Please ensure course-service is running.", ex);
        }
    }

    public Optional<CourseSummaryDto> findCourseByIdOptional(Long courseId) {
        try {
            return Optional.ofNullable(restClient.get()
                    .uri("/api/courses/{id}", courseId)
                    .retrieve()
                    .body(CourseSummaryDto.class));
        } catch (RestClientException ex) {
            return Optional.empty();
        }
    }
}

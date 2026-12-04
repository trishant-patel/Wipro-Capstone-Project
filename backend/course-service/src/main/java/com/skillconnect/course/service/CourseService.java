package com.skillconnect.course.service;

import com.skillconnect.course.dto.CourseRequest;
import com.skillconnect.course.dto.CourseResponse;
import com.skillconnect.course.entity.Course;
import com.skillconnect.course.exception.ResourceNotFoundException;
import com.skillconnect.course.repository.CourseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getCourses(String search, String category) {
        String normalizedSearch = (search != null && !search.isBlank()) ? search.trim() : null;
        String normalizedCategory = (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category.trim()))
                ? category.trim()
                : null;

        return courseRepository.searchCourses(normalizedSearch, normalizedCategory)
                .stream()
                .map(CourseResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Long id) {
        Course course = findCourseOrThrow(id);
        return CourseResponse.from(course);
    }

    @Transactional(readOnly = true)
    public List<String> getCategories() {
        return courseRepository.findDistinctCategories();
    }

    @Transactional
    public CourseResponse createCourse(CourseRequest request) {
        Course course = new Course();
        applyRequest(course, request);
        Course saved = courseRepository.save(course);
        return CourseResponse.from(saved);
    }

    @Transactional
    public CourseResponse updateCourse(Long id, CourseRequest request) {
        Course course = findCourseOrThrow(id);
        applyRequest(course, request);
        Course updated = courseRepository.save(course);
        return CourseResponse.from(updated);
    }

    @Transactional
    public void deleteCourse(Long id) {
        Course course = findCourseOrThrow(id);
        courseRepository.delete(course);
    }

    private Course findCourseOrThrow(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
    }

    private void applyRequest(Course course, CourseRequest request) {
        course.setTitle(request.getTitle().trim());
        course.setCategory(request.getCategory().trim());
        course.setDescription(request.getDescription().trim());
        course.setDuration(request.getDuration().trim());
        course.setTrainer(request.getTrainer().trim());
        course.setFee(request.getFee());
    }
}

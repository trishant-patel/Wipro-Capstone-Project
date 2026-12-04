package com.skillconnect.course.repository;

import com.skillconnect.course.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {

    @Query("""
            SELECT c FROM Course c
            WHERE (:category IS NULL OR LOWER(c.category) = LOWER(:category))
              AND (:keyword IS NULL
                   OR LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(c.category) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(c.trainer) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY c.id ASC
            """)
    List<Course> searchCourses(@Param("keyword") String keyword, @Param("category") String category);

    @Query("SELECT DISTINCT c.category FROM Course c ORDER BY c.category ASC")
    List<String> findDistinctCategories();
}

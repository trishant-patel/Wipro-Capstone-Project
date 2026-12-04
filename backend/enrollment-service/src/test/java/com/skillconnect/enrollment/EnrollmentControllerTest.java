package com.skillconnect.enrollment;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillconnect.enrollment.client.CourseClient;
import com.skillconnect.enrollment.dto.CourseSummaryDto;
import com.skillconnect.enrollment.dto.EnrollmentRequest;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import javax.crypto.SecretKey;
import java.math.BigDecimal;
import java.util.Date;
import java.util.Optional;

import static org.hamcrest.Matchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class EnrollmentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CourseClient courseClient;

    @Value("${jwt.secret}")
    private String jwtSecret;

    private String generateStudentToken(Long userId) {
        SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret));
        return Jwts.builder()
                .subject("student@skillconnect.in")
                .claim("userId", userId)
                .claim("role", "STUDENT")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 600_000))
                .signWith(key)
                .compact();
    }

    @Test
    void enrollAndFetchStudentEnrollments_succeedsAndPreventsDuplicates() throws Exception {
        CourseSummaryDto course = new CourseSummaryDto(
                1L, "Java Full Stack Engineering", "Backend Development",
                "Core Java and Spring Boot", "12 Weeks", "Arjun Nair", new BigDecimal("14999.00"));
        when(courseClient.getCourseById(1L)).thenReturn(course);
        when(courseClient.findCourseByIdOptional(1L)).thenReturn(Optional.of(course));

        String token = generateStudentToken(25L);
        EnrollmentRequest request = new EnrollmentRequest(25L, 1L);

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId", is(25)))
                .andExpect(jsonPath("$.courseId", is(1)))
                .andExpect(jsonPath("$.courseTitle", is("Java Full Stack Engineering")))
                .andExpect(jsonPath("$.status", is("ENROLLED")));

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/enrollments/check")
                        .param("studentId", "25")
                        .param("courseId", "1")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enrolled", is(true)));

        mockMvc.perform(get("/api/enrollments/student/{studentId}", 25L)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].courseTitle", is("Java Full Stack Engineering")));
    }
}

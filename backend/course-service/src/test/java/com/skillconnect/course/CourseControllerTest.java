package com.skillconnect.course;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillconnect.course.dto.CourseRequest;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import javax.crypto.SecretKey;
import java.math.BigDecimal;
import java.util.Date;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CourseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${jwt.secret}")
    private String jwtSecret;

    private String generateToken(String role) {
        SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret));
        return Jwts.builder()
                .subject("test@skillconnect.in")
                .claim("userId", 1L)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 600_000))
                .signWith(key)
                .compact();
    }

    @Test
    void getAllCourses_returnsSeededCoursesAndSupportsSearch() throws Exception {
        mockMvc.perform(get("/api/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(6))));

        mockMvc.perform(get("/api/courses").param("search", "React"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title", containsString("React")));
    }

    @Test
    void createCourse_succeedsForAdminAndFailsForStudent() throws Exception {
        CourseRequest request = new CourseRequest(
                "Docker & Kubernetes Basics",
                "Cloud & DevOps",
                "Hands-on introduction to container packaging, Docker Compose, and cluster concepts.",
                "4 Weeks",
                "Siddharth Rao",
                new BigDecimal("8500.00")
        );

        mockMvc.perform(post("/api/courses")
                        .header("Authorization", "Bearer " + generateToken("STUDENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/courses")
                        .header("Authorization", "Bearer " + generateToken("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.title", is("Docker & Kubernetes Basics")))
                .andExpect(jsonPath("$.trainer", is("Siddharth Rao")));
    }

    @Test
    void createCourse_returnsValidationErrorsForBlankFields() throws Exception {
        CourseRequest invalid = new CourseRequest("", "", "short", "", "", new BigDecimal("-10"));

        mockMvc.perform(post("/api/courses")
                        .header("Authorization", "Bearer " + generateToken("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title", notNullValue()))
                .andExpect(jsonPath("$.fieldErrors.fee", notNullValue()));
    }

    @Test
    void updateAndDeleteCourse_worksForAdmin() throws Exception {
        CourseRequest createReq = new CourseRequest(
                "Temporary Course",
                "Backend Development",
                "Temporary description for update and delete lifecycle verification.",
                "3 Weeks",
                "Ananya Sen",
                new BigDecimal("4999.00")
        );

        String createdJson = mockMvc.perform(post("/api/courses")
                        .header("Authorization", "Bearer " + generateToken("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long createdId = objectMapper.readTree(createdJson).get("id").asLong();

        CourseRequest updateReq = new CourseRequest(
                "Updated Course Title",
                "Backend Development",
                "Updated course description with revised modules and hands-on lab work.",
                "5 Weeks",
                "Ananya Sen",
                new BigDecimal("5999.00")
        );

        mockMvc.perform(put("/api/courses/{id}", createdId)
                        .header("Authorization", "Bearer " + generateToken("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title", is("Updated Course Title")))
                .andExpect(jsonPath("$.duration", is("5 Weeks")));

        mockMvc.perform(delete("/api/courses/{id}", createdId)
                        .header("Authorization", "Bearer " + generateToken("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Course deleted successfully")));

        mockMvc.perform(get("/api/courses/{id}", createdId))
                .andExpect(status().isNotFound());
    }
}

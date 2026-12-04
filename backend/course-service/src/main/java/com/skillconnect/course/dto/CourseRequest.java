package com.skillconnect.course.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class CourseRequest {

    @NotBlank(message = "Course title is required")
    @Size(min = 3, max = 180, message = "Title must be between 3 and 180 characters")
    private String title;

    @NotBlank(message = "Category is required")
    @Size(min = 2, max = 80, message = "Category must be between 2 and 80 characters")
    private String category;

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 3000, message = "Description must be between 10 and 3000 characters")
    private String description;

    @NotBlank(message = "Duration is required")
    @Size(max = 60, message = "Duration must not exceed 60 characters")
    private String duration;

    @NotBlank(message = "Trainer name is required")
    @Size(min = 2, max = 120, message = "Trainer name must be between 2 and 120 characters")
    private String trainer;

    @NotNull(message = "Course fee is required")
    @DecimalMin(value = "0.00", inclusive = true, message = "Fee cannot be negative")
    @Digits(integer = 8, fraction = 2, message = "Fee must have at most 8 integer digits and 2 decimals")
    private BigDecimal fee;

    public CourseRequest() {
    }

    public CourseRequest(String title, String category, String description, String duration, String trainer, BigDecimal fee) {
        this.title = title;
        this.category = category;
        this.description = description;
        this.duration = duration;
        this.trainer = trainer;
        this.fee = fee;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getTrainer() {
        return trainer;
    }

    public void setTrainer(String trainer) {
        this.trainer = trainer;
    }

    public BigDecimal getFee() {
        return fee;
    }

    public void setFee(BigDecimal fee) {
        this.fee = fee;
    }
}

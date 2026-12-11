package com.traveltour.review.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ReviewRequest(
        @NotNull @Positive Long tourId,
        @NotNull @Positive Long customerId,
        @Min(1) @Max(5) int rating,
        @Size(max = 150) String title,
        @NotBlank @Size(max = 5000) String comment) {
}

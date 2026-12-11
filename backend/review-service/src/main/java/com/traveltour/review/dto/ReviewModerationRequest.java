package com.traveltour.review.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ReviewModerationRequest(
        @NotBlank @Pattern(regexp = "PENDING|APPROVED|REJECTED") String status,
        @Size(max = 5000) String adminResponse,
        @NotNull Boolean reported) {
}

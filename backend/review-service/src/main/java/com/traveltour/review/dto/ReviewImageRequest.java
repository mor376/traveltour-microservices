package com.traveltour.review.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReviewImageRequest(
        @NotBlank @Size(max = 2048) String imageUrl,
        @Size(max = 255) String caption) {
}

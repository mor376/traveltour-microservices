package com.traveltour.tour.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TourImageRequest(
        @NotBlank @Size(max = 1000) String imageUrl,
        Boolean isThumbnail) {
}

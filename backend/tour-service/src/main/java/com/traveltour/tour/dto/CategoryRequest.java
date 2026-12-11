package com.traveltour.tour.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank @Size(max = 150) String name,
        @Size(max = 2000) String description,
        Boolean status,
        @Size(max = 50) String icon) {
}

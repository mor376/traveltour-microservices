package com.traveltour.tour.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DestinationRequest(
        @NotBlank @Size(max = 150) String name,
        @Size(max = 100) String province,
        @Size(max = 100) String country,
        @Size(max = 2000) String description) {
}

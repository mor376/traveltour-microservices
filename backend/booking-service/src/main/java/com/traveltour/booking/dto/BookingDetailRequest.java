package com.traveltour.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record BookingDetailRequest(
        @NotBlank @Size(max = 150) String fullName,
        @Size(max = 20) String gender,
        LocalDate dateOfBirth,
        @Size(max = 30) String identityNumber) {
}

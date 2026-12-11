package com.traveltour.booking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record BookingUpdateRequest(
        @NotBlank @Size(max = 150) String customerName,
        @NotBlank @Email @Size(max = 254) String customerEmail,
        @NotBlank @Size(max = 30) String customerPhone,
        @NotNull LocalDate travelDate,
        @Size(max = 20) String status) {

    public BookingUpdateRequest(
            String customerName,
            String customerEmail,
            String customerPhone,
            LocalDate travelDate) {
        this(customerName, customerEmail, customerPhone, travelDate, null);
    }
}

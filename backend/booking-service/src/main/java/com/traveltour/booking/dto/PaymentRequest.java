package com.traveltour.booking.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record PaymentRequest(
        @NotNull @DecimalMin("0.0") BigDecimal amount,
        @NotBlank @Size(max = 30) String paymentMethod,
        @NotBlank @Size(max = 30) String paymentStatus,
        @Size(max = 100) String transactionCode) {
}

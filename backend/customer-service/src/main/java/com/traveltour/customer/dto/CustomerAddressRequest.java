package com.traveltour.customer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CustomerAddressRequest(
        @NotBlank @Size(max = 300) String addressLine,
        @NotBlank @Size(max = 100) String city,
        @Size(max = 100) String stateProvince,
        @NotBlank @Size(max = 100) String country,
        @Size(max = 20) String postalCode,
        boolean defaultAddress) {
}

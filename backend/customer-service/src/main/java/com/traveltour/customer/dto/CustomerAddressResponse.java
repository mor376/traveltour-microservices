package com.traveltour.customer.dto;

import com.traveltour.customer.entity.CustomerAddress;

public record CustomerAddressResponse(
        Long id,
        Long customerId,
        String addressLine,
        String city,
        String stateProvince,
        String country,
        String postalCode,
        boolean defaultAddress) {
    public static CustomerAddressResponse from(CustomerAddress address) {
        return new CustomerAddressResponse(
                address.getId(),
                address.getCustomer().getId(),
                address.getAddressLine(),
                address.getCity(),
                address.getStateProvince(),
                address.getCountry(),
                address.getPostalCode(),
                address.isDefaultAddress());
    }
}

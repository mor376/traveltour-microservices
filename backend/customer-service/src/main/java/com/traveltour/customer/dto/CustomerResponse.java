package com.traveltour.customer.dto;

import com.traveltour.customer.entity.Customer;
import java.util.List;

public record CustomerResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        List<CustomerAddressResponse> addresses) {
    public static CustomerResponse from(Customer customer) {
        return new CustomerResponse(
                customer.getId(),
                customer.getFullName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getAddresses().stream().map(CustomerAddressResponse::from).toList());
    }
}

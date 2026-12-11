package com.traveltour.customer.controller;

import com.traveltour.customer.dto.CustomerAddressRequest;
import com.traveltour.customer.dto.CustomerAddressResponse;
import com.traveltour.customer.service.CustomerService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/customers/{customerId}/addresses")
public class CustomerAddressController {
    private final CustomerService service;

    public CustomerAddressController(CustomerService service) {
        this.service = service;
    }

    @GetMapping
    public List<CustomerAddressResponse> getAll(@PathVariable Long customerId) {
        return service.getAddresses(customerId);
    }

    @PostMapping
    public ResponseEntity<CustomerAddressResponse> create(
            @PathVariable Long customerId,
            @Valid @RequestBody CustomerAddressRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addAddress(customerId, request));
    }

    @PutMapping("/{addressId}")
    public CustomerAddressResponse update(
            @PathVariable Long customerId,
            @PathVariable Long addressId,
            @Valid @RequestBody CustomerAddressRequest request) {
        return service.updateAddress(customerId, addressId, request);
    }

    @DeleteMapping("/{addressId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long customerId,
            @PathVariable Long addressId) {
        service.deleteAddress(customerId, addressId);
        return ResponseEntity.noContent().build();
    }
}

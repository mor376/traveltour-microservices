package com.traveltour.customer.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.traveltour.customer.dto.CustomerAddressRequest;
import com.traveltour.customer.dto.CustomerRequest;
import com.traveltour.customer.exception.CustomerConflictException;
import com.traveltour.customer.exception.ResourceNotFoundException;
import jakarta.validation.Validator;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class CustomerServiceIntegrationTest {
    @Autowired
    private CustomerService service;

    @Autowired
    private Validator validator;

    @Test
    void managesCustomerAddressesAndRejectsDuplicateEmail() {
        String email = UUID.randomUUID() + "@example.com";
        CustomerRequest customerRequest = new CustomerRequest("Nguyen Van An", email, "0901234567");
        var customer = service.create(customerRequest);

        var address = service.addAddress(
                customer.id(),
                new CustomerAddressRequest(
                        "12 Nguyen Hue", "Ho Chi Minh City", "Ho Chi Minh",
                        "Vietnam", "700000", true));

        assertEquals(customer.id(), address.customerId());
        assertTrue(address.defaultAddress());
        service.addAddress(
                customer.id(),
                new CustomerAddressRequest(
                        "24 Le Loi", "Ho Chi Minh City", "Ho Chi Minh",
                        "Vietnam", "700000", true));
        var addresses = service.getById(customer.id()).addresses();
        assertEquals(2, addresses.size());
        assertFalse(addresses.getFirst().defaultAddress());
        assertTrue(addresses.getLast().defaultAddress());
        assertEquals("Ho Chi Minh City", addresses.getFirst().city());
        assertThrows(CustomerConflictException.class, () -> service.create(customerRequest));
    }

    @Test
    void deletesCustomerAndItsAddresses() {
        var customer = service.create(new CustomerRequest(
                "Delete Customer", UUID.randomUUID() + "@example.com", "0900000000"));
        service.addAddress(customer.id(), new CustomerAddressRequest(
                "1 Main Street", "Da Nang", null, "Vietnam", null, false));

        service.delete(customer.id());

        assertThrows(ResourceNotFoundException.class, () -> service.getById(customer.id()));
    }

    @Test
    void findsCustomerByEmailAndReturnsNotFoundForUnknownEmail() {
        String email = UUID.randomUUID() + "@example.com";
        var customer = service.create(new CustomerRequest("Lookup Customer", email, "0900000000"));

        assertEquals(customer.id(), service.getByEmail(email.toUpperCase()).id());
        assertThrows(ResourceNotFoundException.class,
                () -> service.getByEmail(UUID.randomUUID() + "@example.com"));
    }

    @Test
    void validatesCustomerRequestConstraints() {
        assertFalse(validator.validate(new CustomerRequest("", "bad-email", "")).isEmpty());
    }

    @Test
    void upsertsCustomerByEmailWithoutDuplicatingRecords() {
        String email = UUID.randomUUID() + "@example.com";

        var created = service.upsert(new CustomerRequest("Original Name", email, "0900000000"));
        var updated = service.upsert(new CustomerRequest("Updated Name", email.toUpperCase(), "0911111111"));

        assertEquals(created.id(), updated.id());
        assertEquals("Updated Name", updated.fullName());
        assertEquals("0911111111", updated.phone());
        assertEquals(1, service.getAll().stream()
                .filter(customer -> customer.email().equalsIgnoreCase(email))
                .count());
    }
}

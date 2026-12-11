package com.traveltour.booking.client;

import com.traveltour.booking.client.dto.CustomerProfileResponse;
import com.traveltour.booking.client.dto.CustomerProfileRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class CustomerClient {

    private final RestClient restClient;

    public CustomerClient(RestClient customerRestClient) {
        this.restClient = customerRestClient;
    }

    public CustomerProfileResponse getByEmail(String email) {
        CustomerProfileResponse customer;
        try {
            customer = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/customers")
                            .queryParam("email", "{email}")
                            .build(email.trim()))
                    .retrieve()
                    .body(CustomerProfileResponse.class);
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() == HttpStatus.NOT_FOUND.value()) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found for the supplied email", exception);
            }
            throw exception;
        }
        if (customer == null
                || customer.id() == null
                || customer.id() <= 0
                || customer.fullName() == null
                || customer.fullName().isBlank()
                || customer.email() == null
                || !customer.email().equalsIgnoreCase(email.trim())
                || customer.phone() == null
                || customer.phone().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Customer Service returned invalid customer data");
        }
        return customer;
    }

    public CustomerProfileResponse upsert(String fullName, String email, String phone) {
        CustomerProfileResponse customer = restClient.post()
                .uri("/api/customers/sync")
                .body(new CustomerProfileRequest(fullName, email, phone))
                .retrieve()
                .body(CustomerProfileResponse.class);
        if (customer == null
                || customer.id() == null
                || customer.id() <= 0
                || customer.fullName() == null
                || customer.fullName().isBlank()
                || customer.email() == null
                || !customer.email().equalsIgnoreCase(email.trim())
                || customer.phone() == null
                || customer.phone().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Customer Service returned invalid customer data");
        }
        return customer;
    }
}

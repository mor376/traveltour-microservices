package com.traveltour.booking.client;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.traveltour.booking.client.dto.CustomerProfileResponse;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

class CustomerClientTest {

    private static final String BASE_URL = "http://customer.test";

    @Test
    void getByEmailReturnsCustomerIdentityFromCustomerService() {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/customers?email=an%40example.com"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("""
                        {
                          "id": 11,
                          "fullName": "Nguyen Van An",
                          "email": "an@example.com",
                          "phone": "0901234567",
                          "addresses": []
                        }
                        """, MediaType.APPLICATION_JSON));

        CustomerProfileResponse customer =
                new CustomerClient(builder.build()).getByEmail("an@example.com");

        assertEquals(11L, customer.id());
        assertEquals("an@example.com", customer.email());
        server.verify();
    }

    @Test
    void getByEmailRejectsCustomerServiceResponseForDifferentEmail() {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/customers?email=an%40example.com"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("""
                        {
                          "id": 11,
                          "fullName": "Nguyen Van An",
                          "email": "other@example.com",
                          "phone": "0901234567"
                        }
                        """, MediaType.APPLICATION_JSON));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> new CustomerClient(builder.build()).getByEmail("an@example.com"));

        assertEquals(HttpStatus.BAD_GATEWAY, exception.getStatusCode());
        server.verify();
    }

    @Test
    void getByEmailPropagatesCustomerNotFound() {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/customers?email=missing%40example.com"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> new CustomerClient(builder.build()).getByEmail("missing@example.com"));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
        assertEquals("Customer not found for the supplied email", exception.getReason());
        server.verify();
    }

    @Test
    void upsertCreatesOrUpdatesCustomerByEmail() {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/customers/sync"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("""
                        {
                          "id": 11,
                          "fullName": "Nguyen Van An",
                          "email": "an@example.com",
                          "phone": "0901234567",
                          "addresses": []
                        }
                        """, MediaType.APPLICATION_JSON));

        CustomerProfileResponse customer = new CustomerClient(builder.build())
                .upsert("Nguyen Van An", "an@example.com", "0901234567");

        assertEquals(11L, customer.id());
        assertEquals("an@example.com", customer.email());
        server.verify();
    }
}

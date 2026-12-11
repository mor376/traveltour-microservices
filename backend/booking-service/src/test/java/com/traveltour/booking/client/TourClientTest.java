package com.traveltour.booking.client;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withException;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withNoContent;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;

import com.traveltour.booking.client.dto.TourResponse;
import com.traveltour.booking.exception.GlobalExceptionHandler;
import java.io.IOException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

class TourClientTest {

    private static final String BASE_URL = "http://tour.test";
    private static final String ACTIVE_TOUR = """
            {
              "id": 7,
              "name": "Da Lat Weekend",
              "price": 125.00,
              "availableSeats": 3,
              "startDate": "2027-01-15",
              "endDate": "2027-01-17",
              "status": "ACTIVE"
            }
            """;

    @Test
    void reserveSeatsReturnsTourDataFromTourService() {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/tours/7/reservations"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().json("{\"participantCount\":2}"))
                .andRespond(withSuccess(ACTIVE_TOUR, MediaType.APPLICATION_JSON));

        TourResponse response = new TourClient(builder.build()).reserveSeats(7L, 2);

        assertEquals(new java.math.BigDecimal("125.00"), response.price());
        assertEquals("ACTIVE", response.status());
        server.verify();
    }

    @Test
    void reserveSeatsReleasesReservationWhenResponseCannotBeDecoded() {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/tours/7/reservations"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("{ invalid json", MediaType.APPLICATION_JSON));
        server.expect(requestTo(BASE_URL + "/api/tours/7/reservations/release"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().json("{\"participantCount\":2}"))
                .andRespond(withNoContent());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> new TourClient(builder.build()).reserveSeats(7L, 2));

        assertEquals(502, exception.getStatusCode().value());
        server.verify();
    }

    @Test
    void getTourRejectsResponseForDifferentTourId() {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/tours/7"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess(ACTIVE_TOUR.replace("\"id\": 7", "\"id\": 8"),
                        MediaType.APPLICATION_JSON));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> new TourClient(builder.build()).getTour(7L));

        assertEquals(502, exception.getStatusCode().value());
        server.verify();
    }

    @Test
    void remoteTourNotFoundRemainsNotFoundInBookingService() {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/tours/7/reservations"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));

        RestClientResponseException exception = assertThrows(
                RestClientResponseException.class,
                () -> new TourClient(builder.build()).reserveSeats(7L, 2));
        var response = new GlobalExceptionHandler().handleTourServiceResponse(exception);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        server.verify();
    }

    @Test
    void remoteTourConflictRemainsConflictInBookingService() {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/tours/7/reservations"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.CONFLICT));

        RestClientResponseException exception = assertThrows(
                RestClientResponseException.class,
                () -> new TourClient(builder.build()).reserveSeats(7L, 2));
        var response = new GlobalExceptionHandler().handleTourServiceResponse(exception);

        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
        server.verify();
    }

    @Test
    void unavailableTourServiceMapsToServiceUnavailable() throws IOException {
        RestClient.Builder builder = RestClient.builder().baseUrl(BASE_URL);
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(BASE_URL + "/api/tours/7/reservations"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withException(new IOException("Connection refused")));

        assertThrows(
                ResourceAccessException.class,
                () -> new TourClient(builder.build()).reserveSeats(7L, 2));
        var response = new GlobalExceptionHandler().handleServiceUnavailable();

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        server.verify();
    }
}

package com.traveltour.booking.client;

import com.traveltour.booking.client.dto.SeatReservationRequest;
import com.traveltour.booking.client.dto.TourResponse;
import java.math.BigDecimal;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class TourClient {

    private static final Logger LOGGER = LoggerFactory.getLogger(TourClient.class);

    private final RestClient restClient;

    public TourClient(RestClient tourRestClient) {
        this.restClient = tourRestClient;
    }

    public TourResponse reserveSeats(Long tourId, int participantCount) {
        TourResponse tour;
        try {
            tour = restClient.post()
                    .uri("/api/tours/{id}/reservations", tourId)
                    .body(new SeatReservationRequest(participantCount))
                    .retrieve()
                    .body(TourResponse.class);
        } catch (RestClientResponseException | ResourceAccessException remoteFailure) {
            throw remoteFailure;
        } catch (RestClientException invalidResponse) {
            ResponseStatusException integrationFailure = new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Tour Service returned invalid tour data", invalidResponse);
            releaseAfterFailedReservation(tourId, participantCount, integrationFailure);
            throw integrationFailure;
        }
        try {
            validateTour(tour, tourId);
            if (!"ACTIVE".equals(tour.status().trim().toUpperCase(Locale.ROOT))) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Tour is not active");
            }
            return tour;
        } catch (RuntimeException invalidTourResponse) {
            releaseAfterFailedReservation(tourId, participantCount, invalidTourResponse);
            throw invalidTourResponse;
        }
    }

    public TourResponse getTour(Long tourId) {
        TourResponse tour = restClient.get()
                .uri("/api/tours/{id}", tourId)
                .retrieve()
                .body(TourResponse.class);
        validateTour(tour, tourId);
        return tour;
    }

    public void releaseSeats(Long tourId, int participantCount) {
        restClient.post()
                .uri("/api/tours/{id}/reservations/release", tourId)
                .body(new SeatReservationRequest(participantCount))
                .retrieve()
                .toBodilessEntity();
    }

    private void validateTour(TourResponse tour, Long requestedTourId) {
        if (tour == null
                || tour.id() == null
                || !requestedTourId.equals(tour.id())
                || tour.name() == null
                || tour.name().isBlank()
                || tour.price() == null
                || tour.price().compareTo(BigDecimal.ZERO) < 0
                || tour.availableSeats() == null
                || tour.availableSeats() < 0
                || tour.startDate() == null
                || tour.endDate() == null
                || tour.endDate().isBefore(tour.startDate())
                || tour.status() == null
                || tour.status().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Tour Service returned invalid tour data");
        }
    }

    private void releaseAfterFailedReservation(
            Long tourId,
            int participantCount,
            RuntimeException reservationFailure) {
        try {
            releaseSeats(tourId, participantCount);
        } catch (RuntimeException releaseFailure) {
            reservationFailure.addSuppressed(releaseFailure);
            LOGGER.error("Could not release Tour seats after an invalid reservation response", releaseFailure);
        }
    }
}

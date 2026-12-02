package com.traveltour.booking.client;

import com.traveltour.booking.client.dto.SeatReservationRequest;
import com.traveltour.booking.client.dto.TourResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class TourClient {

    private final RestClient restClient;

    public TourClient(@Value("${services.tour.url}") String tourServiceUrl) {
        this.restClient = RestClient.builder()
                .baseUrl(tourServiceUrl)
                .build();
    }

    public TourResponse reserveSeats(Long tourId, int participantCount) {
        return restClient.post()
                .uri("/api/tours/{id}/reservations", tourId)
                .body(new SeatReservationRequest(participantCount))
                .retrieve()
                .body(TourResponse.class);
    }

    public TourResponse getTour(Long tourId) {
        return restClient.get()
                .uri("/api/tours/{id}", tourId)
                .retrieve()
                .body(TourResponse.class);
    }

    public void releaseSeats(Long tourId, int participantCount) {
        restClient.post()
                .uri("/api/tours/{id}/reservations/release", tourId)
                .body(new SeatReservationRequest(participantCount))
                .retrieve()
                .toBodilessEntity();
    }
}

package com.traveltour.tour.dto;

import com.traveltour.tour.entity.Tour;
import java.math.BigDecimal;
import java.time.LocalDate;

public record TourResponse(
        Long id,
        String name,
        String destination,
        Long categoryId,
        Long destinationId,
        String description,
        String itinerary,
        Integer durationDays,
        BigDecimal price,
        Integer availableSeats,
        LocalDate startDate,
        LocalDate endDate,
        String status) {

    public static TourResponse from(Tour tour) {
        return new TourResponse(
                tour.getId(),
                tour.getName(),
                tour.getDestination(),
                tour.getCategoryId(),
                tour.getDestinationId(),
                tour.getDescription(),
                tour.getItinerary(),
                tour.getDurationDays(),
                tour.getPrice(),
                tour.getAvailableSeats(),
                tour.getStartDate(),
                tour.getEndDate(),
                tour.getStatus());
    }
}

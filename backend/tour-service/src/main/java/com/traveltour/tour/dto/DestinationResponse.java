package com.traveltour.tour.dto;

import com.traveltour.tour.entity.Destination;

public record DestinationResponse(
        Long id,
        String name,
        String province,
        String country,
        String description) {

    public static DestinationResponse from(Destination destination) {
        return new DestinationResponse(
                destination.getId(),
                destination.getName(),
                destination.getProvince(),
                destination.getCountry(),
                destination.getDescription());
    }
}

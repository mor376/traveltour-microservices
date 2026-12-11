package com.traveltour.tour.dto;

import com.traveltour.tour.entity.TourImage;

public record TourImageResponse(Long id, Long tourId, String imageUrl, Boolean isThumbnail) {

    public static TourImageResponse from(TourImage image) {
        return new TourImageResponse(
                image.getId(),
                image.getTourId(),
                image.getImageUrl(),
                image.getIsThumbnail());
    }
}

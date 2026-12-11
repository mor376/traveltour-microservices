package com.traveltour.review.dto;

import com.traveltour.review.entity.ReviewImage;

public record ReviewImageResponse(Long id, Long reviewId, String imageUrl, String caption) {
    public static ReviewImageResponse from(ReviewImage image) {
        return new ReviewImageResponse(
                image.getId(),
                image.getReview().getId(),
                image.getImageUrl(),
                image.getCaption());
    }
}

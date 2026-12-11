package com.traveltour.review.dto;

import com.traveltour.review.entity.Review;
import java.time.LocalDateTime;
import java.util.List;

public record ReviewResponse(
        Long id,
        Long tourId,
        Long customerId,
        int rating,
        String title,
        String comment,
        LocalDateTime createdAt,
        List<ReviewImageResponse> images) {
    public static ReviewResponse from(Review review) {
        return new ReviewResponse(
                review.getId(),
                review.getTourId(),
                review.getCustomerId(),
                review.getRating(),
                review.getTitle(),
                review.getComment(),
                review.getCreatedAt(),
                review.getImages().stream().map(ReviewImageResponse::from).toList());
    }
}

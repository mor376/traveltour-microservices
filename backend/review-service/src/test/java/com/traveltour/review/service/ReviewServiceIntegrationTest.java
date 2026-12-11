package com.traveltour.review.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.traveltour.review.dto.ReviewImageRequest;
import com.traveltour.review.dto.ReviewRequest;
import com.traveltour.review.exception.ResourceNotFoundException;
import com.traveltour.review.repository.ReviewRepository;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class ReviewServiceIntegrationTest {
    @Autowired
    private ReviewService service;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private Validator validator;

    @Test
    void managesReviewImagesAndFiltersByTour() {
        var review = service.create(new ReviewRequest(15L, 9L, 5, "Great trip", "The guide was excellent."));
        var image = service.addImage(
                review.id(),
                new ReviewImageRequest("https://example.com/tour.jpg", "Mountain view"));

        assertEquals(review.id(), image.reviewId());
        assertEquals(1, service.getById(review.id()).images().size());
        assertEquals(1, service.getAll(15L, null).size());
        assertEquals(0, service.getAll(99L, null).size());

        service.delete(review.id());

        assertFalse(reviewRepository.existsById(review.id()));
        assertThrows(ResourceNotFoundException.class, () -> service.getById(review.id()));
    }

    @Test
    void validatesRatingRange() {
        assertFalse(validator.validate(new ReviewRequest(1L, 1L, 6, null, "Invalid rating")).isEmpty());
    }
}
